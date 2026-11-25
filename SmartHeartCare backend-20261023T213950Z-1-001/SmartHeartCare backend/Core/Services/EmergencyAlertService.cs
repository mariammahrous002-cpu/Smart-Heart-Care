using AutoMapper;
using Domain.Contracts;
using Domain.Entities;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Services
{
    public class EmergencyAlertService : IEmergencyAlertService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;

        public EmergencyAlertService(IUnitOfWork uow, IMapper mapper)
        {
            _uow = uow;
            _mapper = mapper;
        }

        public async Task<IEnumerable<EmergencyAlertDto>> GetVisibleAsync(int currentUserId, string currentRole)
        {
            var alerts = await _uow.Repository<EmergencyAlert>().FindAsync(x => true, x => x.Patient, x => x.Patient.User);

            if (IsPatient(currentRole))
            {
                var patient = await GetPatientByUserId(currentUserId);
                alerts = patient == null ? [] : alerts.Where(a => a.Patient_id == patient.Patient_id);
            }

            return _mapper.Map<IEnumerable<EmergencyAlertDto>>(alerts.OrderByDescending(a => a.Alert_time));
        }

        public async Task<EmergencyAlertDto?> CreateAsync(CreateEmergencyAlertDto dto, int currentUserId)
        {
            var patient = await GetPatientByUserId(currentUserId);
            if (patient == null)
                return null;

            var alert = new EmergencyAlert
            {
                Patient_id = patient.Patient_id,
                Latitude = dto.Latitude,
                Longitude = dto.Longitude,
                Is_handled = false
            };

            await _uow.Repository<EmergencyAlert>().AddAsync(alert);
            await _uow.CompleteAsync();

            var doctors = await _uow.Repository<Doctor>().FindAsync(x => true, x => x.User);
            foreach (var doctor in doctors)
            {
                await _uow.Repository<Notification>().AddAsync(new Notification
                {
                    User_id = doctor.User_id,
                    Title = "Emergency alert",
                    Message = $"Emergency alert from patient {patient.User.Full_Name}.",
                    Type = "Emergency",
                    Created_at = DateTime.UtcNow
                });
            }
            await _uow.CompleteAsync();

            var savedAlert = (await _uow.Repository<EmergencyAlert>().FindAsync(x => x.Alert_id == alert.Alert_id, x => x.Patient, x => x.Patient.User)).FirstOrDefault() ?? alert;
            savedAlert.Patient = savedAlert.Patient ?? patient;
            return _mapper.Map<EmergencyAlertDto>(savedAlert);
        }

        public async Task<bool> MarkHandledAsync(int alertId, int currentUserId, string currentRole)
        {
            if (!IsDoctor(currentRole) && !IsAdmin(currentRole))
                return false;

            var alert = (await _uow.Repository<EmergencyAlert>().FindAsync(x => x.Alert_id == alertId, x => x.Patient)).FirstOrDefault();
            if (alert == null)
                return false;

            alert.Is_handled = true;
            _uow.Repository<EmergencyAlert>().Update(alert);
            return await _uow.CompleteAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int alertId, int currentUserId, string currentRole)
        {
            var alert = (await _uow.Repository<EmergencyAlert>().FindAsync(x => x.Alert_id == alertId, x => x.Patient)).FirstOrDefault();
            if (alert == null)
                return false;

            var canDelete = IsAdmin(currentRole) || (IsPatient(currentRole) && alert.Patient.User_id == currentUserId);
            if (!canDelete)
                return false;

            _uow.Repository<EmergencyAlert>().Delete(alert);
            return await _uow.CompleteAsync() > 0;
        }

        private async Task<Patient?> GetPatientByUserId(int userId)
            => (await _uow.Repository<Patient>().FindAsync(x => x.User_id == userId, x => x.User)).FirstOrDefault();

        private static bool IsAdmin(string role) => role.Equals("Admin", StringComparison.OrdinalIgnoreCase);
        private static bool IsDoctor(string role) => role.Equals("Doctor", StringComparison.OrdinalIgnoreCase);
        private static bool IsPatient(string role) => role.Equals("Patient", StringComparison.OrdinalIgnoreCase);
    }
}
