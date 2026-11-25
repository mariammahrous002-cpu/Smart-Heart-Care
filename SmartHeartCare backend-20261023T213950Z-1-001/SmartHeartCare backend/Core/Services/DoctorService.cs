using AutoMapper;
using Domain.Contracts;
using Domain.Entities;
using Domain.Enums;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Services
{
    public class DoctorService : IDoctorService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;
        private readonly IPasswordHasherService _passwordHasher;

        public DoctorService(IUnitOfWork uow, IMapper mapper, IPasswordHasherService passwordHasher)
        {
            _uow = uow;
            _mapper = mapper;
            _passwordHasher = passwordHasher;
        }

        public async Task<IEnumerable<DoctorDto>> GetAllAsync()
        {
            var doctors = await _uow.Repository<Doctor>().FindAsync(x => true, x => x.User);
            return _mapper.Map<IEnumerable<DoctorDto>>(doctors.OrderBy(d => d.User.Full_Name));
        }

        public async Task<DoctorDto?> GetByIdAsync(int id)
        {
            var doctor = (await _uow.Repository<Doctor>().FindAsync(x => x.Doctor_id == id, x => x.User)).FirstOrDefault();
            return doctor == null ? null : _mapper.Map<DoctorDto>(doctor);
        }

        public async Task<DoctorDto?> GetByUserIdAsync(int userId)
        {
            var doctor = (await _uow.Repository<Doctor>().FindAsync(x => x.User_id == userId, x => x.User)).FirstOrDefault();
            return doctor == null ? null : _mapper.Map<DoctorDto>(doctor);
        }

        public async Task<DoctorDto?> CreateAsync(CreateDoctorDto dto)
        {
            var email = dto.Email.Trim().ToLowerInvariant();
            var existing = (await _uow.Repository<User>().FindAsync(x => x.Email == email)).FirstOrDefault();
            if (existing != null)
                return null;

            var user = new User
            {
                Full_Name = dto.FullName.Trim(),
                Email = email,
                Phone = dto.Phone,
                PasswordHash = _passwordHasher.HashPassword(dto.Password),
                Role = UserRole.Doctor,
                Created_at = DateTime.UtcNow
            };

            await _uow.Repository<User>().AddAsync(user);
            await _uow.CompleteAsync();

            var doctor = new Doctor
            {
                User_id = user.User_id,
                User = user,
                Specialization = dto.Specialization.Trim(),
                License_number = dto.LicenseNumber.Trim(),
                Availability_status = string.IsNullOrWhiteSpace(dto.AvailabilityStatus) ? "Available" : dto.AvailabilityStatus.Trim()
            };

            await _uow.Repository<Doctor>().AddAsync(doctor);
            await _uow.CompleteAsync();

            await SeedDefaultWorkingHoursAsync(doctor.Doctor_id);

            return _mapper.Map<DoctorDto>(doctor);
        }

        public async Task<bool> UpdateAvailabilityAsync(int doctorId, string availabilityStatus, int currentUserId, string currentRole)
        {
            var doctor = (await _uow.Repository<Doctor>().FindAsync(x => x.Doctor_id == doctorId, x => x.User)).FirstOrDefault();
            if (doctor == null)
                return false;

            if (!CanModifyDoctor(doctor, currentUserId, currentRole))
                return false;

            doctor.Availability_status = availabilityStatus.Trim();
            _uow.Repository<Doctor>().Update(doctor);
            return await _uow.CompleteAsync() > 0;
        }

        public async Task<IEnumerable<DoctorWorkingHourDto>> GetWorkingHoursAsync(int doctorId)
        {
            var hours = await _uow.Repository<DoctorWorkingHour>().FindAsync(x => x.Doctor_id == doctorId);
            return hours.OrderBy(x => x.Day_of_week).ThenBy(x => x.Start_time).Select(ToDto);
        }

        public async Task<DoctorWorkingHourDto?> AddWorkingHourAsync(int doctorId, UpsertDoctorWorkingHourDto dto, int currentUserId, string currentRole)
        {
            var doctor = (await _uow.Repository<Doctor>().FindAsync(x => x.Doctor_id == doctorId)).FirstOrDefault();
            if (doctor == null || !CanModifyDoctor(doctor, currentUserId, currentRole))
                return null;

            if (!TryParseTimeRange(dto, out var start, out var end) || start >= end)
                return null;

            var existing = await _uow.Repository<DoctorWorkingHour>().FindAsync(x =>
                x.Doctor_id == doctorId && x.Day_of_week == dto.DayOfWeek && x.Is_active);

            if (existing.Any(x => TimeRangesOverlap(start, end, x.Start_time, x.End_time)))
                return null;

            var workingHour = new DoctorWorkingHour
            {
                Doctor_id = doctorId,
                Day_of_week = dto.DayOfWeek,
                Start_time = start,
                End_time = end,
                Slot_minutes = dto.SlotMinutes,
                Is_active = dto.IsActive
            };

            await _uow.Repository<DoctorWorkingHour>().AddAsync(workingHour);
            await _uow.CompleteAsync();

            return ToDto(workingHour);
        }

        public async Task<bool> UpdateWorkingHourAsync(int doctorId, int workingHourId, UpsertDoctorWorkingHourDto dto, int currentUserId, string currentRole)
        {
            var doctor = (await _uow.Repository<Doctor>().FindAsync(x => x.Doctor_id == doctorId)).FirstOrDefault();
            var workingHour = (await _uow.Repository<DoctorWorkingHour>().FindAsync(x => x.DoctorWorkingHour_id == workingHourId && x.Doctor_id == doctorId)).FirstOrDefault();
            if (doctor == null || workingHour == null || !CanModifyDoctor(doctor, currentUserId, currentRole))
                return false;

            if (!TryParseTimeRange(dto, out var start, out var end) || start >= end)
                return false;

            var existing = await _uow.Repository<DoctorWorkingHour>().FindAsync(x =>
                x.Doctor_id == doctorId && x.DoctorWorkingHour_id != workingHourId && x.Day_of_week == dto.DayOfWeek && x.Is_active);

            if (dto.IsActive && existing.Any(x => TimeRangesOverlap(start, end, x.Start_time, x.End_time)))
                return false;

            workingHour.Day_of_week = dto.DayOfWeek;
            workingHour.Start_time = start;
            workingHour.End_time = end;
            workingHour.Slot_minutes = dto.SlotMinutes;
            workingHour.Is_active = dto.IsActive;

            _uow.Repository<DoctorWorkingHour>().Update(workingHour);
            return await _uow.CompleteAsync() > 0;
        }

        public async Task<bool> DeleteWorkingHourAsync(int doctorId, int workingHourId, int currentUserId, string currentRole)
        {
            var doctor = (await _uow.Repository<Doctor>().FindAsync(x => x.Doctor_id == doctorId)).FirstOrDefault();
            var workingHour = (await _uow.Repository<DoctorWorkingHour>().FindAsync(x => x.DoctorWorkingHour_id == workingHourId && x.Doctor_id == doctorId)).FirstOrDefault();
            if (doctor == null || workingHour == null || !CanModifyDoctor(doctor, currentUserId, currentRole))
                return false;

            _uow.Repository<DoctorWorkingHour>().Delete(workingHour);
            return await _uow.CompleteAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int doctorId)
        {
            var doctor = (await _uow.Repository<Doctor>().FindAsync(x => x.Doctor_id == doctorId)).FirstOrDefault();
            if (doctor == null)
                return false;

            _uow.Repository<Doctor>().Delete(doctor);
            return await _uow.CompleteAsync() > 0;
        }

        private async Task SeedDefaultWorkingHoursAsync(int doctorId)
        {
            var defaultDays = new[] { DayOfWeek.Sunday, DayOfWeek.Monday, DayOfWeek.Tuesday, DayOfWeek.Wednesday, DayOfWeek.Thursday };
            foreach (var day in defaultDays)
            {
                await _uow.Repository<DoctorWorkingHour>().AddAsync(new DoctorWorkingHour
                {
                    Doctor_id = doctorId,
                    Day_of_week = day,
                    Start_time = new TimeOnly(9, 0),
                    End_time = new TimeOnly(17, 0),
                    Slot_minutes = 30,
                    Is_active = true
                });
            }
            await _uow.CompleteAsync();
        }

        private static DoctorWorkingHourDto ToDto(DoctorWorkingHour hour) => new()
        {
            Id = hour.DoctorWorkingHour_id,
            DoctorId = hour.Doctor_id,
            DayOfWeek = hour.Day_of_week,
            StartTime = hour.Start_time.ToString("HH:mm"),
            EndTime = hour.End_time.ToString("HH:mm"),
            SlotMinutes = hour.Slot_minutes,
            IsActive = hour.Is_active
        };

        private static bool TryParseTimeRange(UpsertDoctorWorkingHourDto dto, out TimeOnly start, out TimeOnly end)
        {
            var hasStart = TimeOnly.TryParse(dto.StartTime, out start);
            var hasEnd = TimeOnly.TryParse(dto.EndTime, out end);
            return hasStart && hasEnd;
        }

        private static bool TimeRangesOverlap(TimeOnly start1, TimeOnly end1, TimeOnly start2, TimeOnly end2)
            => start1 < end2 && start2 < end1;

        private static bool CanModifyDoctor(Doctor doctor, int currentUserId, string currentRole)
            => IsAdmin(currentRole) || (IsDoctor(currentRole) && doctor.User_id == currentUserId);

        private static bool IsAdmin(string role) => role.Equals("Admin", StringComparison.OrdinalIgnoreCase);
        private static bool IsDoctor(string role) => role.Equals("Doctor", StringComparison.OrdinalIgnoreCase);
    }
}
