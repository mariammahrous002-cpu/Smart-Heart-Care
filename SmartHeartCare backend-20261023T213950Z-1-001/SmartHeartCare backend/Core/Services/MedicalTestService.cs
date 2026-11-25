using AutoMapper;
using Domain.Contracts;
using Domain.Entities;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Services
{
    public class MedicalTestService : IMedicalTestService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;

        public MedicalTestService(IUnitOfWork uow, IMapper mapper)
        {
            _uow = uow;
            _mapper = mapper;
        }

        public async Task<IEnumerable<MedicalTestDto>> GetVisibleAsync(int currentUserId, string currentRole)
        {
            var tests = await _uow.Repository<MedicalTest>().FindAsync(
                x => true,
                x => x.Patient,
                x => x.Doctor,
                x => x.Patient.User,
                x => x.Doctor.User);

            if (IsPatient(currentRole))
            {
                var patient = await GetPatientByUserId(currentUserId);
                tests = patient == null ? [] : tests.Where(t => t.Patient_id == patient.Patient_id);
            }
            else if (IsDoctor(currentRole))
            {
                var doctor = await GetDoctorByUserId(currentUserId);
                tests = doctor == null ? [] : tests.Where(t => t.Doctor_id == doctor.Doctor_id);
            }

            return _mapper.Map<IEnumerable<MedicalTestDto>>(tests.OrderByDescending(t => t.Created_at));
        }

        public async Task<IEnumerable<MedicalTestDto>> GetForPatientAsync(int patientId, int currentUserId, string currentRole)
        {
            if (!await CanAccessPatient(patientId, currentUserId, currentRole))
                return [];

            var tests = await _uow.Repository<MedicalTest>().FindAsync(
                x => x.Patient_id == patientId,
                x => x.Patient,
                x => x.Doctor,
                x => x.Patient.User,
                x => x.Doctor.User);

            return _mapper.Map<IEnumerable<MedicalTestDto>>(tests.OrderByDescending(t => t.Created_at));
        }

        public async Task<MedicalTestDto?> CreateAsync(CreateMedicalTestDto dto, int currentUserId, string currentRole)
        {
            if (!IsDoctor(currentRole) && !IsAdmin(currentRole))
                return null;

            var doctor = IsDoctor(currentRole)
                ? await GetDoctorByUserId(currentUserId)
                : dto.DoctorId.HasValue
                    ? (await _uow.Repository<Doctor>().FindAsync(x => x.Doctor_id == dto.DoctorId.Value, x => x.User)).FirstOrDefault()
                    : null;
            if (doctor == null || !await CanAccessPatient(dto.PatientId, currentUserId, currentRole))
                return null;

            var test = new MedicalTest
            {
                Patient_id = dto.PatientId,
                Doctor_id = doctor.Doctor_id,
                Test_type = dto.TestType.Trim(),
                File_path = dto.FilePath,
                Doctor_notes = dto.DoctorNotes,
                Created_at = DateTime.UtcNow
            };

            await _uow.Repository<MedicalTest>().AddAsync(test);
            await _uow.CompleteAsync();
            await NotifyPatient(dto.PatientId, "New medical test", "A new medical test/report was added to your profile.", "MedicalTest");

            var saved = (await _uow.Repository<MedicalTest>().FindAsync(
                x => x.Test_id == test.Test_id,
                x => x.Patient,
                x => x.Doctor,
                x => x.Patient.User,
                x => x.Doctor.User)).FirstOrDefault();

            return saved == null ? null : _mapper.Map<MedicalTestDto>(saved);
        }

        public async Task<MedicalTestDto?> CreateByPatientAsync(int doctorId, string testType, string? filePath, int currentUserId)
        {
            if (string.IsNullOrWhiteSpace(testType))
                return null;

            var patient = await GetPatientByUserId(currentUserId);
            var doctor = (await _uow.Repository<Doctor>().FindAsync(x => x.Doctor_id == doctorId, x => x.User)).FirstOrDefault();
            if (patient == null || doctor == null)
                return null;

            var test = new MedicalTest
            {
                Patient_id = patient.Patient_id,
                Doctor_id = doctor.Doctor_id,
                Test_type = testType.Trim(),
                File_path = filePath,
                Doctor_notes = null,
                Created_at = DateTime.UtcNow
            };

            await _uow.Repository<MedicalTest>().AddAsync(test);
            await _uow.CompleteAsync();

            await _uow.Repository<Notification>().AddAsync(new Notification
            {
                User_id = doctor.User_id,
                Title = "New patient medical test",
                Message = $"{patient.User.Full_Name} uploaded/added a medical test for review.",
                Type = "MedicalTest",
                Created_at = DateTime.UtcNow
            });
            await _uow.CompleteAsync();

            var saved = (await _uow.Repository<MedicalTest>().FindAsync(
                x => x.Test_id == test.Test_id,
                x => x.Patient,
                x => x.Doctor,
                x => x.Patient.User,
                x => x.Doctor.User)).FirstOrDefault();

            return saved == null ? null : _mapper.Map<MedicalTestDto>(saved);
        }

        public async Task<bool> UpdateNotesAsync(int testId, UpdateMedicalTestNotesDto dto, int currentUserId, string currentRole)
        {
            var test = (await _uow.Repository<MedicalTest>().FindAsync(x => x.Test_id == testId, x => x.Doctor)).FirstOrDefault();
            if (test == null)
                return false;

            var canEdit = IsAdmin(currentRole) || (IsDoctor(currentRole) && test.Doctor.User_id == currentUserId);
            if (!canEdit)
                return false;

            test.Doctor_notes = dto.DoctorNotes;
            _uow.Repository<MedicalTest>().Update(test);
            var result = await _uow.CompleteAsync() > 0;
            if (result)
                await NotifyPatient(test.Patient_id, "Medical test updated", "Doctor notes were updated on one of your medical tests.", "MedicalTest");
            return result;
        }

        public async Task<bool> DeleteAsync(int testId, int currentUserId, string currentRole)
        {
            var test = (await _uow.Repository<MedicalTest>().FindAsync(x => x.Test_id == testId, x => x.Doctor)).FirstOrDefault();
            if (test == null)
                return false;

            var canDelete = IsAdmin(currentRole) || (IsDoctor(currentRole) && test.Doctor.User_id == currentUserId);
            if (!canDelete)
                return false;

            _uow.Repository<MedicalTest>().Delete(test);
            return await _uow.CompleteAsync() > 0;
        }

        private async Task NotifyPatient(int patientId, string title, string message, string type)
        {
            var patient = (await _uow.Repository<Patient>().FindAsync(x => x.Patient_id == patientId)).FirstOrDefault();
            if (patient == null)
                return;

            await _uow.Repository<Notification>().AddAsync(new Notification
            {
                User_id = patient.User_id,
                Title = title,
                Message = message,
                Type = type,
                Created_at = DateTime.UtcNow
            });
            await _uow.CompleteAsync();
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
            => (await _uow.Repository<Patient>().FindAsync(x => x.User_id == userId, x => x.User)).FirstOrDefault();
        private async Task<Doctor?> GetDoctorByUserId(int userId)
            => (await _uow.Repository<Doctor>().FindAsync(x => x.User_id == userId, x => x.User)).FirstOrDefault();
        private static bool IsAdmin(string role) => role.Equals("Admin", StringComparison.OrdinalIgnoreCase);
        private static bool IsDoctor(string role) => role.Equals("Doctor", StringComparison.OrdinalIgnoreCase);
        private static bool IsPatient(string role) => role.Equals("Patient", StringComparison.OrdinalIgnoreCase);

    }
}
