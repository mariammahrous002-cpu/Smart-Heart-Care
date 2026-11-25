using AutoMapper;
using Domain.Contracts;
using Domain.Entities;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Services
{
    public class PatientService : IPatientService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;

        public PatientService(IUnitOfWork uow, IMapper mapper)
        {
            _uow = uow;
            _mapper = mapper;
        }

        public async Task<IEnumerable<PatientDto>> GetAllAsync(int currentUserId, string currentRole)
        {
            if (IsPatient(currentRole))
            {
                var me = await GetMeAsync(currentUserId);
                return me == null ? [] : [me];
            }

            var patients = await _uow.Repository<Patient>().FindAsync(x => true, x => x.User);
            if (IsDoctor(currentRole))
            {
                var doctor = await GetDoctorByUserId(currentUserId);
                if (doctor == null)
                    return [];

                var appointments = await _uow.Repository<Appointment>().FindAsync(x => x.Doctor_id == doctor.Doctor_id);
                var allowedPatientIds = appointments.Select(a => a.Patient_id).Distinct().ToHashSet();
                patients = patients.Where(p => allowedPatientIds.Contains(p.Patient_id));
            }

            return _mapper.Map<IEnumerable<PatientDto>>(patients.OrderBy(p => p.User.Full_Name));
        }

        public async Task<PatientDto?> GetByIdAsync(int id, int currentUserId, string currentRole)
        {
            var patient = (await _uow.Repository<Patient>().FindAsync(x => x.Patient_id == id, x => x.User)).FirstOrDefault();
            if (patient == null)
                return null;

            if (!await CanAccessPatient(id, currentUserId, currentRole))
                return null;

            return _mapper.Map<PatientDto>(patient);
        }

        public async Task<PatientDto?> GetMeAsync(int currentUserId)
        {
            var patient = (await _uow.Repository<Patient>().FindAsync(x => x.User_id == currentUserId, x => x.User)).FirstOrDefault();
            return patient == null ? null : _mapper.Map<PatientDto>(patient);
        }

        public async Task<bool> UpdateMeAsync(int currentUserId, UpdatePatientProfileDto dto)
        {
            var patient = (await _uow.Repository<Patient>().FindAsync(x => x.User_id == currentUserId, x => x.User)).FirstOrDefault();
            if (patient == null)
                return false;

            if (!string.IsNullOrWhiteSpace(dto.FullName))
                patient.User.Full_Name = dto.FullName.Trim();

            if (dto.Phone != null)
                patient.User.Phone = dto.Phone;

            patient.Birth_date = dto.BirthDate ?? patient.Birth_date;
            if (dto.BloodType != null)
                patient.Blood_type = dto.BloodType;

            _uow.Repository<Patient>().Update(patient);
            return await _uow.CompleteAsync() > 0;
        }

        private async Task<bool> CanAccessPatient(int patientId, int currentUserId, string currentRole)
        {
            if (IsAdmin(currentRole))
                return true;

            if (IsPatient(currentRole))
            {
                var patient = (await _uow.Repository<Patient>().FindAsync(x => x.Patient_id == patientId)).FirstOrDefault();
                return patient?.User_id == currentUserId;
            }

            if (IsDoctor(currentRole))
            {
                var doctor = await GetDoctorByUserId(currentUserId);
                if (doctor == null)
                    return false;

                var appointments = await _uow.Repository<Appointment>().FindAsync(x => x.Doctor_id == doctor.Doctor_id && x.Patient_id == patientId);
                return appointments.Any();
            }

            return false;
        }

        private async Task<Doctor?> GetDoctorByUserId(int userId)
            => (await _uow.Repository<Doctor>().FindAsync(x => x.User_id == userId)).FirstOrDefault();

        private static bool IsAdmin(string role) => role.Equals("Admin", StringComparison.OrdinalIgnoreCase);
        private static bool IsDoctor(string role) => role.Equals("Doctor", StringComparison.OrdinalIgnoreCase);
        private static bool IsPatient(string role) => role.Equals("Patient", StringComparison.OrdinalIgnoreCase);
    }
}
