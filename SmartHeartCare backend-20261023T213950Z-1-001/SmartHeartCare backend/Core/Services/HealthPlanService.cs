using AutoMapper;
using Domain.Contracts;
using Domain.Entities;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Services
{
    public class HealthPlanService : IHealthPlanService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;

        public HealthPlanService(IUnitOfWork uow, IMapper mapper)
        {
            _uow = uow;
            _mapper = mapper;
        }

        public async Task<IEnumerable<HealthPlanDto>> GetVisibleAsync(int currentUserId, string currentRole)
        {
            var plans = await _uow.Repository<HealthPlan>().FindAsync(
                x => true,
                x => x.Patient,
                x => x.Doctor,
                x => x.Patient.User,
                x => x.Doctor.User);

            if (IsPatient(currentRole))
            {
                var patient = await GetPatientByUserId(currentUserId);
                plans = patient == null ? [] : plans.Where(p => p.Patient_id == patient.Patient_id);
            }
            else if (IsDoctor(currentRole))
            {
                var doctor = await GetDoctorByUserId(currentUserId);
                plans = doctor == null ? [] : plans.Where(p => p.Doctor_id == doctor.Doctor_id);
            }

            return _mapper.Map<IEnumerable<HealthPlanDto>>(plans.OrderByDescending(p => p.Created_at));
        }

        public async Task<IEnumerable<HealthPlanDto>> GetForPatientAsync(int patientId, int currentUserId, string currentRole)
        {
            if (!await CanAccessPatient(patientId, currentUserId, currentRole))
                return [];

            var plans = await _uow.Repository<HealthPlan>().FindAsync(
                x => x.Patient_id == patientId,
                x => x.Patient,
                x => x.Doctor,
                x => x.Patient.User,
                x => x.Doctor.User);

            return _mapper.Map<IEnumerable<HealthPlanDto>>(plans.OrderByDescending(p => p.Created_at));
        }

        public async Task<HealthPlanDto?> CreateAsync(CreateHealthPlanDto dto, int currentUserId, string currentRole)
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

            var plan = new HealthPlan
            {
                Patient_id = dto.PatientId,
                Doctor_id = doctor.Doctor_id,
                Diet_plan = dto.DietPlan,
                Exercise_plan = dto.ExercisePlan,
                Created_at = DateTime.UtcNow
            };

            await _uow.Repository<HealthPlan>().AddAsync(plan);
            await _uow.CompleteAsync();
            await NotifyPatient(dto.PatientId, "New health plan", "Your doctor added a new health plan.", "HealthPlan");

            var saved = (await _uow.Repository<HealthPlan>().FindAsync(
                x => x.Plan_id == plan.Plan_id,
                x => x.Patient,
                x => x.Doctor,
                x => x.Patient.User,
                x => x.Doctor.User)).FirstOrDefault();

            return saved == null ? null : _mapper.Map<HealthPlanDto>(saved);
        }

        public async Task<bool> UpdateAsync(int planId, UpdateHealthPlanDto dto, int currentUserId, string currentRole)
        {
            var plan = (await _uow.Repository<HealthPlan>().FindAsync(x => x.Plan_id == planId, x => x.Doctor, x => x.Patient)).FirstOrDefault();
            if (plan == null)
                return false;

            var canEdit = IsAdmin(currentRole) || (IsDoctor(currentRole) && plan.Doctor.User_id == currentUserId);
            if (!canEdit)
                return false;

            plan.Diet_plan = dto.DietPlan;
            plan.Exercise_plan = dto.ExercisePlan;
            _uow.Repository<HealthPlan>().Update(plan);
            var result = await _uow.CompleteAsync() > 0;
            if (result)
                await NotifyPatient(plan.Patient_id, "Health plan updated", "Your health plan has been updated.", "HealthPlan");
            return result;
        }

        public async Task<bool> DeleteAsync(int planId, int currentUserId, string currentRole)
        {
            var plan = (await _uow.Repository<HealthPlan>().FindAsync(x => x.Plan_id == planId, x => x.Doctor)).FirstOrDefault();
            if (plan == null)
                return false;

            var canDelete = IsAdmin(currentRole) || (IsDoctor(currentRole) && plan.Doctor.User_id == currentUserId);
            if (!canDelete)
                return false;

            _uow.Repository<HealthPlan>().Delete(plan);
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
