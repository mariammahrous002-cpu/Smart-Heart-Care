using AutoMapper;
using Domain.Contracts;
using Domain.Entities;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Services
{
    public class MedicationService : IMedicationService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;

        public MedicationService(IUnitOfWork uow, IMapper mapper)
        {
            _uow = uow;
            _mapper = mapper;
        }

        public async Task<IEnumerable<MedicationDto>> GetMineAsync(int currentUserId)
        {
            var patient = await GetPatientByUserId(currentUserId);
            if (patient == null)
                return [];

            var items = await _uow.Repository<Medication>().FindAsync(x => x.Patient_id == patient.Patient_id, x => x.Patient, x => x.Patient.User);
            return _mapper.Map<IEnumerable<MedicationDto>>(items.OrderBy(m => m.Drug_name));
        }

        public async Task<IEnumerable<MedicationDto>> GetForPatientAsync(int patientId, int currentUserId, string currentRole)
        {
            if (!await CanAccessPatient(patientId, currentUserId, currentRole))
                return [];

            var items = await _uow.Repository<Medication>().FindAsync(x => x.Patient_id == patientId, x => x.Patient, x => x.Patient.User);
            return _mapper.Map<IEnumerable<MedicationDto>>(items.OrderBy(m => m.Drug_name));
        }

        public async Task<MedicationDto?> CreateAsync(CreateMedicationDto dto, int currentUserId, string currentRole)
        {
            var patientId = await ResolvePatientId(dto.PatientId, currentUserId, currentRole);
            if (patientId == null)
                return null;

            if (dto.EndDate.HasValue && dto.StartDate.HasValue && dto.EndDate.Value < dto.StartDate.Value)
                return null;

            var medication = new Medication
            {
                Patient_id = patientId.Value,
                Drug_name = dto.DrugName.Trim(),
                Dosage = dto.Dosage,
                Frequency = dto.Frequency,
                Reminder_time = ParseReminderTime(dto.ReminderTime),
                Start_date = dto.StartDate,
                End_date = dto.EndDate
            };

            await _uow.Repository<Medication>().AddAsync(medication);
            await _uow.CompleteAsync();
            return _mapper.Map<MedicationDto>(medication);
        }

        public async Task<bool> UpdateAsync(int medicationId, UpdateMedicationDto dto, int currentUserId, string currentRole)
        {
            var medication = (await _uow.Repository<Medication>().FindAsync(x => x.Medication_id == medicationId, x => x.Patient)).FirstOrDefault();
            if (medication == null || !await CanAccessPatient(medication.Patient_id, currentUserId, currentRole))
                return false;

            if (dto.EndDate.HasValue && dto.StartDate.HasValue && dto.EndDate.Value < dto.StartDate.Value)
                return false;

            medication.Drug_name = dto.DrugName.Trim();
            medication.Dosage = dto.Dosage;
            medication.Frequency = dto.Frequency;
            medication.Reminder_time = ParseReminderTime(dto.ReminderTime);
            medication.Start_date = dto.StartDate;
            medication.End_date = dto.EndDate;

            _uow.Repository<Medication>().Update(medication);
            return await _uow.CompleteAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int medicationId, int currentUserId, string currentRole)
        {
            var medication = (await _uow.Repository<Medication>().FindAsync(x => x.Medication_id == medicationId, x => x.Patient)).FirstOrDefault();
            if (medication == null || !await CanAccessPatient(medication.Patient_id, currentUserId, currentRole))
                return false;

            _uow.Repository<Medication>().Delete(medication);
            return await _uow.CompleteAsync() > 0;
        }


        private static TimeOnly? ParseReminderTime(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
                return null;
            return TimeOnly.TryParse(value, out var time) ? time : null;
        }

        private async Task<int?> ResolvePatientId(int? requestedPatientId, int currentUserId, string currentRole)
        {
            if (IsPatient(currentRole))
                return (await GetPatientByUserId(currentUserId))?.Patient_id;
            if (requestedPatientId == null)
                return null;
            return await CanAccessPatient(requestedPatientId.Value, currentUserId, currentRole) ? requestedPatientId.Value : null;
        }

        private async Task<bool> CanAccessPatient(int patientId, int currentUserId, string currentRole)
        {
            if (IsAdmin(currentRole))
                return true;
            if (IsPatient(currentRole))
                return (await GetPatientByUserId(currentUserId))?.Patient_id == patientId;
            if (IsDoctor(currentRole))
            {
                var doctor = await GetDoctorByUserId(currentUserId);
                return doctor != null && (await _uow.Repository<Appointment>().FindAsync(x => x.Doctor_id == doctor.Doctor_id && x.Patient_id == patientId)).Any();
            }
            return false;
        }

        private async Task<Patient?> GetPatientByUserId(int userId)
            => (await _uow.Repository<Patient>().FindAsync(x => x.User_id == userId)).FirstOrDefault();
        private async Task<Doctor?> GetDoctorByUserId(int userId)
            => (await _uow.Repository<Doctor>().FindAsync(x => x.User_id == userId)).FirstOrDefault();
        private static bool IsAdmin(string role) => role.Equals("Admin", StringComparison.OrdinalIgnoreCase);
        private static bool IsDoctor(string role) => role.Equals("Doctor", StringComparison.OrdinalIgnoreCase);
        private static bool IsPatient(string role) => role.Equals("Patient", StringComparison.OrdinalIgnoreCase);
    }
}
