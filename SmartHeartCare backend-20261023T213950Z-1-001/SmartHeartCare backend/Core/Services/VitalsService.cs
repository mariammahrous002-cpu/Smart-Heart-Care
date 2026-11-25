using AutoMapper;
using Domain.Contracts;
using Domain.Entities;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Services
{
    public class VitalsService : IVitalsService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;

        public VitalsService(IUnitOfWork uow, IMapper mapper)
        {
            _uow = uow;
            _mapper = mapper;
        }

        public async Task<IEnumerable<VitalsLogDto>> GetMineAsync(int currentUserId)
        {
            var patient = await GetPatientByUserId(currentUserId);
            if (patient == null)
                return [];

            var logs = await _uow.Repository<VitalsLog>().FindAsync(x => x.Patient_id == patient.Patient_id, x => x.Patient, x => x.Patient.User);
            return logs.OrderByDescending(x => x.Created_at).Select(ToDto);
        }

        public async Task<IEnumerable<VitalsLogDto>> GetForPatientAsync(int patientId, int currentUserId, string currentRole)
        {
            if (!await CanAccessPatient(patientId, currentUserId, currentRole))
                return [];

            var logs = await _uow.Repository<VitalsLog>().FindAsync(x => x.Patient_id == patientId, x => x.Patient, x => x.Patient.User);
            return logs.OrderByDescending(x => x.Created_at).Select(ToDto);
        }

        public async Task<VitalsLogDto?> CreateAsync(CreateVitalsLogDto dto, int currentUserId, string currentRole)
        {
            var patientId = await ResolvePatientId(dto.PatientId, currentUserId, currentRole);
            if (patientId == null)
                return null;

            if (dto.HeartRate == null && dto.BloodPressure == null && dto.Weight == null)
                return null;

            var log = new VitalsLog
            {
                Patient_id = patientId.Value,
                Heart_rate = dto.HeartRate,
                Blood_pressure = dto.BloodPressure,
                Weight = dto.Weight
            };

            await _uow.Repository<VitalsLog>().AddAsync(log);
            await _uow.CompleteAsync();

            var savedLog = (await _uow.Repository<VitalsLog>().FindAsync(x => x.Log_id == log.Log_id, x => x.Patient, x => x.Patient.User)).FirstOrDefault() ?? log;
            var dtoResult = ToDto(savedLog);
            if (dtoResult.RiskLevel != "Normal")
            {
                var patient = (await _uow.Repository<Patient>().FindAsync(x => x.Patient_id == patientId.Value, x => x.User)).FirstOrDefault();
                if (patient != null)
                {
                    await _uow.Repository<Notification>().AddAsync(new Notification
                    {
                        User_id = patient.User_id,
                        Title = "Vitals warning",
                        Message = dtoResult.RiskMessage,
                        Type = "Vitals",
                        Created_at = DateTime.UtcNow
                    });
                    await _uow.CompleteAsync();
                }
            }

            return dtoResult;
        }

        public async Task<bool> DeleteAsync(int logId, int currentUserId, string currentRole)
        {
            var log = (await _uow.Repository<VitalsLog>().FindAsync(x => x.Log_id == logId, x => x.Patient)).FirstOrDefault();
            if (log == null || !await CanAccessPatient(log.Patient_id, currentUserId, currentRole))
                return false;

            _uow.Repository<VitalsLog>().Delete(log);
            return await _uow.CompleteAsync() > 0;
        }

        private VitalsLogDto ToDto(VitalsLog log)
        {
            var dto = _mapper.Map<VitalsLogDto>(log);
            var risk = CalculateRisk(log);
            dto.RiskLevel = risk.Level;
            dto.RiskMessage = risk.Message;
            return dto;
        }

        private static (string Level, string? Message) CalculateRisk(VitalsLog log)
        {
            var warnings = new List<string>();
            var critical = false;

            if (log.Heart_rate is < 50 or > 120)
            {
                warnings.Add($"Heart rate is {log.Heart_rate} bpm.");
                critical = log.Heart_rate is < 40 or > 140;
            }

            if (TryParseBloodPressure(log.Blood_pressure, out var systolic, out var diastolic))
            {
                if (systolic >= 140 || diastolic >= 90 || systolic < 90 || diastolic < 60)
                {
                    warnings.Add($"Blood pressure is {systolic}/{diastolic}.");
                    critical = critical || systolic >= 180 || diastolic >= 120 || systolic < 80 || diastolic < 50;
                }
            }

            if (!warnings.Any())
                return ("Normal", null);

            return (critical ? "Critical" : "Warning", string.Join(" ", warnings));
        }

        private static bool TryParseBloodPressure(string? value, out int systolic, out int diastolic)
        {
            systolic = 0;
            diastolic = 0;
            if (string.IsNullOrWhiteSpace(value) || !value.Contains('/'))
                return false;

            var parts = value.Split('/');
            return parts.Length == 2 && int.TryParse(parts[0].Trim(), out systolic) && int.TryParse(parts[1].Trim(), out diastolic);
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
                if (doctor == null)
                    return false;

                return (await _uow.Repository<Appointment>().FindAsync(x => x.Doctor_id == doctor.Doctor_id && x.Patient_id == patientId)).Any();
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
