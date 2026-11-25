using AutoMapper;
using Domain.Contracts;
using Domain.Entities;
using Domain.Enums;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Services
{
    public class AppointmentService : IAppointmentService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;

        public AppointmentService(IUnitOfWork uow, IMapper mapper)
        {
            _uow = uow;
            _mapper = mapper;
        }

        public async Task<IEnumerable<AppointmentDto>> GetVisibleAsync(int currentUserId, string currentRole)
        {
            var appointments = await _uow.Repository<Appointment>().FindAsync(
                x => true,
                x => x.Doctor,
                x => x.Patient,
                x => x.Doctor.User,
                x => x.Patient.User);

            if (IsPatient(currentRole))
            {
                var patient = await GetPatientByUserId(currentUserId);
                appointments = patient == null ? [] : appointments.Where(a => a.Patient_id == patient.Patient_id);
            }
            else if (IsDoctor(currentRole))
            {
                var doctor = await GetDoctorByUserId(currentUserId);
                appointments = doctor == null ? [] : appointments.Where(a => a.Doctor_id == doctor.Doctor_id);
            }

            return _mapper.Map<IEnumerable<AppointmentDto>>(appointments.OrderByDescending(a => a.App_date));
        }

        public async Task<IEnumerable<AppointmentSlotDto>> GetAvailableSlotsAsync(int doctorId, DateTime date, int slotMinutes = 30)
        {
            var doctor = (await _uow.Repository<Doctor>().FindAsync(x => x.Doctor_id == doctorId)).FirstOrDefault();
            if (doctor == null || doctor.Availability_status.Equals("Unavailable", StringComparison.OrdinalIgnoreCase))
                return [];

            var workingHours = await GetWorkingHoursForDateAsync(doctorId, date);
            if (!workingHours.Any())
                return [];

            var day = DateTime.SpecifyKind(date.Date, DateTimeKind.Utc);
            var dayStart = day;
            var dayEnd = day.AddDays(1);
            var appointments = await _uow.Repository<Appointment>().FindAsync(x =>
                x.Doctor_id == doctorId &&
                x.Status != AppointmentStatus.Cancelled &&
                x.App_date >= dayStart &&
                x.App_date < dayEnd);

            var slots = new List<AppointmentSlotDto>();
            var now = DateTime.UtcNow.AddMinutes(5);

            foreach (var workingHour in workingHours)
            {
                var effectiveSlotMinutes = slotMinutes is >= 15 and <= 120 ? slotMinutes : workingHour.Slot_minutes;
                if (effectiveSlotMinutes < 15 || effectiveSlotMinutes > 120)
                    effectiveSlotMinutes = 30;

                var workStart = day.Add(workingHour.Start_time.ToTimeSpan());
                var workEnd = day.Add(workingHour.End_time.ToTimeSpan());

                for (var slotStart = workStart; slotStart.AddMinutes(effectiveSlotMinutes) <= workEnd; slotStart = slotStart.AddMinutes(effectiveSlotMinutes))
                {
                    var slotEnd = slotStart.AddMinutes(effectiveSlotMinutes);
                    var isBooked = appointments.Any(a => a.App_date < slotEnd && a.App_date.AddMinutes(effectiveSlotMinutes) > slotStart);

                    slots.Add(new AppointmentSlotDto
                    {
                        DoctorId = doctorId,
                        SlotStart = slotStart,
                        SlotEnd = slotEnd,
                        IsAvailable = slotStart > now && !isBooked
                    });
                }
            }

            return slots.OrderBy(x => x.SlotStart);
        }

        public async Task<AppointmentDto?> GetByIdAsync(int id, int currentUserId, string currentRole)
        {
            var appointment = (await _uow.Repository<Appointment>().FindAsync(
                x => x.App_id == id,
                x => x.Doctor,
                x => x.Patient,
                x => x.Doctor.User,
                x => x.Patient.User)).FirstOrDefault();

            if (appointment == null || !await CanAccessAppointment(appointment, currentUserId, currentRole))
                return null;

            return _mapper.Map<AppointmentDto>(appointment);
        }

        public async Task<AppointmentDto?> BookAsync(CreateAppointmentDto dto, int currentUserId)
        {
            if (dto.AppDate <= DateTime.UtcNow.AddMinutes(5))
                return null;

            var patient = await GetPatientByUserId(currentUserId);
            if (patient == null)
                return null;

            var doctor = (await _uow.Repository<Doctor>().FindAsync(x => x.Doctor_id == dto.DoctorId, x => x.User)).FirstOrDefault();
            if (doctor == null || doctor.Availability_status.Equals("Unavailable", StringComparison.OrdinalIgnoreCase))
                return null;

            var slotStart = DateTime.SpecifyKind(dto.AppDate, DateTimeKind.Utc);
            var workingHour = (await GetWorkingHoursForDateAsync(dto.DoctorId, slotStart))
                .FirstOrDefault(x => IsInsideWorkingHour(slotStart, x));

            if (workingHour == null)
                return null;

            var slotMinutes = workingHour.Slot_minutes is >= 15 and <= 120 ? workingHour.Slot_minutes : 30;
            var minutesFromStart = (slotStart.TimeOfDay - workingHour.Start_time.ToTimeSpan()).TotalMinutes;
            if (minutesFromStart < 0 || minutesFromStart % slotMinutes != 0)
                return null;

            var slotEnd = slotStart.AddMinutes(slotMinutes);
            var existing = await _uow.Repository<Appointment>().FindAsync(x =>
                x.Doctor_id == dto.DoctorId &&
                x.Status != AppointmentStatus.Cancelled &&
                x.App_date < slotEnd &&
                x.App_date.AddMinutes(slotMinutes) > slotStart);

            if (existing.Any())
                return null;

            var duplicatedPatientSlot = await _uow.Repository<Appointment>().FindAsync(x =>
                x.Patient_id == patient.Patient_id &&
                x.Status != AppointmentStatus.Cancelled &&
                x.App_date < slotEnd &&
                x.App_date.AddMinutes(slotMinutes) > slotStart);

            if (duplicatedPatientSlot.Any())
                return null;

            var appointment = new Appointment
            {
                Doctor_id = dto.DoctorId,
                Patient_id = patient.Patient_id,
                App_date = slotStart,
                Status = AppointmentStatus.Pending
            };

            await _uow.Repository<Appointment>().AddAsync(appointment);
            await _uow.CompleteAsync();

            await CreateNotification(doctor.User_id, "New appointment request", $"{patient.User.Full_Name} requested an appointment on {slotStart:g}.", "Appointment");
            await CreateNotification(patient.User_id, "Appointment requested", $"Your appointment request with Dr. {doctor.User.Full_Name} is pending.", "Appointment");

            var saved = await GetAppointmentEntity(appointment.App_id);
            return saved == null ? null : _mapper.Map<AppointmentDto>(saved);
        }

        public async Task<bool> UpdateStatusAsync(int id, AppointmentStatus status, int currentUserId, string currentRole)
        {
            var appointment = await GetAppointmentEntity(id);
            if (appointment == null)
                return false;

            var isAdmin = IsAdmin(currentRole);
            var isDoctorOwner = IsDoctor(currentRole) && appointment.Doctor.User_id == currentUserId;
            var isPatientOwner = IsPatient(currentRole) && appointment.Patient.User_id == currentUserId;

            if (!isAdmin && !isDoctorOwner && !(isPatientOwner && status == AppointmentStatus.Cancelled))
                return false;

            appointment.Status = status;
            _uow.Repository<Appointment>().Update(appointment);
            await _uow.CompleteAsync();

            await CreateNotification(appointment.Patient.User_id, "Appointment updated", $"Your appointment status is now {status}.", "Appointment");
            await CreateNotification(appointment.Doctor.User_id, "Appointment updated", $"Appointment with {appointment.Patient.User.Full_Name} is now {status}.", "Appointment");
            return true;
        }

        public async Task<bool> DeleteAsync(int id, int currentUserId, string currentRole)
        {
            var appointment = await GetAppointmentEntity(id);
            if (appointment == null || !IsAdmin(currentRole))
                return false;

            _uow.Repository<Appointment>().Delete(appointment);
            return await _uow.CompleteAsync() > 0;
        }

        private async Task<bool> CanAccessAppointment(Appointment appointment, int currentUserId, string currentRole)
        {
            if (IsAdmin(currentRole))
                return true;
            if (IsPatient(currentRole))
                return appointment.Patient.User_id == currentUserId;
            if (IsDoctor(currentRole))
                return appointment.Doctor.User_id == currentUserId;
            return await Task.FromResult(false);
        }

        private async Task<IEnumerable<DoctorWorkingHour>> GetWorkingHoursForDateAsync(int doctorId, DateTime date)
        {
            var dayOfWeek = date.DayOfWeek;
            var hours = await _uow.Repository<DoctorWorkingHour>().FindAsync(x =>
                x.Doctor_id == doctorId && x.Day_of_week == dayOfWeek && x.Is_active);

            if (hours.Any())
                return hours;

            // Safe fallback for old seeded doctors before working-hours are created.
            if (dayOfWeek is DayOfWeek.Sunday or DayOfWeek.Monday or DayOfWeek.Tuesday or DayOfWeek.Wednesday or DayOfWeek.Thursday)
            {
                return [new DoctorWorkingHour
                {
                    Doctor_id = doctorId,
                    Day_of_week = dayOfWeek,
                    Start_time = new TimeOnly(9, 0),
                    End_time = new TimeOnly(17, 0),
                    Slot_minutes = 30,
                    Is_active = true
                }];
            }

            return [];
        }

        private static bool IsInsideWorkingHour(DateTime slotStart, DoctorWorkingHour workingHour)
        {
            var time = TimeOnly.FromDateTime(slotStart);
            var slotEnd = time.AddMinutes(workingHour.Slot_minutes);
            return time >= workingHour.Start_time && slotEnd <= workingHour.End_time;
        }

        private async Task<Appointment?> GetAppointmentEntity(int id)
            => (await _uow.Repository<Appointment>().FindAsync(
                x => x.App_id == id,
                x => x.Doctor,
                x => x.Patient,
                x => x.Doctor.User,
                x => x.Patient.User)).FirstOrDefault();

        private async Task<Patient?> GetPatientByUserId(int userId)
            => (await _uow.Repository<Patient>().FindAsync(x => x.User_id == userId, x => x.User)).FirstOrDefault();

        private async Task<Doctor?> GetDoctorByUserId(int userId)
            => (await _uow.Repository<Doctor>().FindAsync(x => x.User_id == userId, x => x.User)).FirstOrDefault();

        private async Task CreateNotification(int userId, string title, string message, string type)
        {
            await _uow.Repository<Notification>().AddAsync(new Notification
            {
                User_id = userId,
                Title = title,
                Message = message,
                Type = type,
                Is_read = false,
                Created_at = DateTime.UtcNow
            });
            await _uow.CompleteAsync();
        }

        private static bool IsAdmin(string role) => role.Equals("Admin", StringComparison.OrdinalIgnoreCase);
        private static bool IsDoctor(string role) => role.Equals("Doctor", StringComparison.OrdinalIgnoreCase);
        private static bool IsPatient(string role) => role.Equals("Patient", StringComparison.OrdinalIgnoreCase);
    }
}
