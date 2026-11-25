using Domain.Contracts;
using Domain.Entities;
using Domain.Enums;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Services
{
    public class DashboardService : IDashboardService
    {
        private readonly IUnitOfWork _uow;
        private readonly IBloodRequestService _bloodRequestService;

        public DashboardService(IUnitOfWork uow, IBloodRequestService bloodRequestService)
        {
            _uow = uow;
            _bloodRequestService = bloodRequestService;
        }

        public async Task<AdminDashboardDto> GetAdminDashboardAsync()
        {
            var users = await _uow.Repository<User>().GetAllAsync();
            var patients = await _uow.Repository<Patient>().GetAllAsync();
            var doctors = await _uow.Repository<Doctor>().GetAllAsync();
            var appointments = await _uow.Repository<Appointment>().GetAllAsync();
            var alerts = await _uow.Repository<EmergencyAlert>().GetAllAsync();
            var vitals = await _uow.Repository<VitalsLog>().GetAllAsync();
            var tests = await _uow.Repository<MedicalTest>().GetAllAsync();
            var plans = await _uow.Repository<HealthPlan>().GetAllAsync();
            var medications = await _uow.Repository<Medication>().GetAllAsync();
            var notifications = await _uow.Repository<Notification>().GetAllAsync();
            var messages = await _uow.Repository<ChatMessage>().GetAllAsync();

            return new AdminDashboardDto
            {
                TotalUsers = users.Count(),
                TotalPatients = patients.Count(),
                TotalDoctors = doctors.Count(),
                TotalAppointments = appointments.Count(),
                PendingAppointments = appointments.Count(a => a.Status == AppointmentStatus.Pending),
                ConfirmedAppointments = appointments.Count(a => a.Status == AppointmentStatus.Confirmed),
                CompletedAppointments = appointments.Count(a => a.Status == AppointmentStatus.Completed),
                CancelledAppointments = appointments.Count(a => a.Status == AppointmentStatus.Cancelled),
                TotalEmergencyAlerts = alerts.Count(),
                UnhandledEmergencyAlerts = alerts.Count(a => !a.Is_handled),
                TotalVitalsLogs = vitals.Count(),
                TotalMedicalTests = tests.Count(),
                TotalHealthPlans = plans.Count(),
                TotalMedications = medications.Count(),
                TotalUnreadNotifications = notifications.Count(n => !n.Is_read),
                TotalChatMessages = messages.Count()
            };
        }

        public async Task<PatientDashboardDto?> GetPatientDashboardAsync(int currentUserId)
        {
            var patient = (await _uow.Repository<Patient>().FindAsync(x => x.User_id == currentUserId, x => x.User)).FirstOrDefault();
            if (patient == null)
                return null;

            var now = DateTime.UtcNow;
            var appointments = (await _uow.Repository<Appointment>().FindAsync(
                x => x.Patient_id == patient.Patient_id,
                x => x.Patient,
                x => x.Doctor,
                x => x.Patient.User,
                x => x.Doctor.User)).ToList();

            var medications = await _uow.Repository<Medication>().FindAsync(x => x.Patient_id == patient.Patient_id);
            var notifications = await _uow.Repository<Notification>().FindAsync(x => x.User_id == currentUserId);
            var alerts = await _uow.Repository<EmergencyAlert>().FindAsync(x => x.Patient_id == patient.Patient_id);
            var vitals = (await _uow.Repository<VitalsLog>().FindAsync(x => x.Patient_id == patient.Patient_id, x => x.Patient, x => x.Patient.User))
                .OrderByDescending(x => x.Created_at)
                .ToList();

            var nextAppointment = appointments
                .Where(a => a.App_date >= now && a.Status != AppointmentStatus.Cancelled)
                .OrderBy(a => a.App_date)
                .FirstOrDefault();

            var latestVitals = vitals.FirstOrDefault();
            var latestVitalsDto = latestVitals == null ? null : ToVitalsDto(latestVitals);

            return new PatientDashboardDto
            {
                PatientId = patient.Patient_id,
                PatientName = patient.User.Full_Name,
                UpcomingAppointments = appointments.Count(a => a.App_date >= now && a.Status != AppointmentStatus.Cancelled),
                PendingAppointments = appointments.Count(a => a.Status == AppointmentStatus.Pending),
                ActiveMedications = medications.Count(m => !m.End_date.HasValue || m.End_date.Value.Date >= now.Date),
                TotalVitalsLogs = vitals.Count,
                UnreadNotifications = notifications.Count(n => !n.Is_read),
                UnhandledEmergencyAlerts = alerts.Count(a => !a.Is_handled),
                LatestVitalsRiskLevel = latestVitalsDto?.RiskLevel ?? "Normal",
                LatestVitalsRiskMessage = latestVitalsDto?.RiskMessage,
                NextAppointment = nextAppointment == null ? null : ToAppointmentDto(nextAppointment),
                LatestVitals = latestVitalsDto
            };
        }

        public async Task<DoctorDashboardDto?> GetDoctorDashboardAsync(int currentUserId)
        {
            var doctor = (await _uow.Repository<Doctor>().FindAsync(x => x.User_id == currentUserId, x => x.User)).FirstOrDefault();
            if (doctor == null)
                return null;

            var now = DateTime.UtcNow;
            var todayStart = now.Date;
            var tomorrowStart = todayStart.AddDays(1);

            var appointments = (await _uow.Repository<Appointment>().FindAsync(
                x => x.Doctor_id == doctor.Doctor_id,
                x => x.Patient,
                x => x.Doctor,
                x => x.Patient.User,
                x => x.Doctor.User)).ToList();

            var patientIds = appointments.Select(a => a.Patient_id).Distinct().ToHashSet();
            var notifications = await _uow.Repository<Notification>().FindAsync(x => x.User_id == currentUserId);
            var messages = await _uow.Repository<ChatMessage>().FindAsync(x => x.Receiver_id == currentUserId && !x.Is_read);
            var alerts = await _uow.Repository<EmergencyAlert>().FindAsync(x => patientIds.Contains(x.Patient_id) && !x.Is_handled);

            var nextAppointments = appointments
                .Where(a => a.App_date >= now && a.Status != AppointmentStatus.Cancelled)
                .OrderBy(a => a.App_date)
                .Take(5)
                .Select(ToAppointmentDto)
                .ToList();

            return new DoctorDashboardDto
            {
                DoctorId = doctor.Doctor_id,
                DoctorName = doctor.User.Full_Name,
                AvailabilityStatus = doctor.Availability_status,
                TotalPatients = patientIds.Count,
                TodayAppointments = appointments.Count(a => a.App_date >= todayStart && a.App_date < tomorrowStart && a.Status != AppointmentStatus.Cancelled),
                UpcomingAppointments = appointments.Count(a => a.App_date >= now && a.Status != AppointmentStatus.Cancelled),
                PendingAppointments = appointments.Count(a => a.Status == AppointmentStatus.Pending),
                UnreadNotifications = notifications.Count(n => !n.Is_read),
                UnreadMessages = messages.Count(),
                UnhandledEmergencyAlerts = alerts.Count(),
                NextAppointments = nextAppointments
            };
        }

        public async Task<DoctorPatientDashboardDto?> GetDoctorPatientDashboardAsync(int currentUserId, string query)
        {
            var doctor = (await _uow.Repository<Doctor>().FindAsync(x => x.User_id == currentUserId, x => x.User)).FirstOrDefault();
            if (doctor == null || string.IsNullOrWhiteSpace(query))
                return null;

            var term = query.Trim();
            var patients = (await _uow.Repository<Patient>().FindAsync(x => true, x => x.User)).ToList();
            Patient? patient;

            if (int.TryParse(term, out var id))
            {
                patient = patients.FirstOrDefault(x => x.Patient_id == id || x.User_id == id);
            }
            else
            {
                patient = patients.FirstOrDefault(x =>
                    x.User.Full_Name.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    x.User.Email.Contains(term, StringComparison.OrdinalIgnoreCase));
            }

            if (patient == null)
                return null;

            var now = DateTime.UtcNow;
            var appointments = (await _uow.Repository<Appointment>().FindAsync(
                x => x.Patient_id == patient.Patient_id,
                x => x.Patient,
                x => x.Doctor,
                x => x.Patient.User,
                x => x.Doctor.User))
                .OrderByDescending(x => x.App_date)
                .ToList();

            var medications = (await _uow.Repository<Medication>().FindAsync(x => x.Patient_id == patient.Patient_id))
                .OrderByDescending(x => x.Created_at)
                .ToList();

            var vitals = (await _uow.Repository<VitalsLog>().FindAsync(x => x.Patient_id == patient.Patient_id, x => x.Patient, x => x.Patient.User))
                .OrderByDescending(x => x.Created_at)
                .ToList();

            var tests = (await _uow.Repository<MedicalTest>().FindAsync(
                x => x.Patient_id == patient.Patient_id,
                x => x.Patient,
                x => x.Doctor,
                x => x.Patient.User,
                x => x.Doctor.User))
                .OrderByDescending(x => x.Created_at)
                .ToList();

            var plans = (await _uow.Repository<HealthPlan>().FindAsync(
                x => x.Patient_id == patient.Patient_id,
                x => x.Patient,
                x => x.Doctor,
                x => x.Patient.User,
                x => x.Doctor.User))
                .OrderByDescending(x => x.Created_at)
                .ToList();

            var alerts = await _uow.Repository<EmergencyAlert>().FindAsync(x => x.Patient_id == patient.Patient_id);
            var notifications = await _uow.Repository<Notification>().FindAsync(x => x.User_id == patient.User_id);
            var bloodRequests = (await _bloodRequestService.GetAllAsync())
                .Where(x =>
                    x.CreatedByUserId == patient.User_id ||
                    x.Email.Equals(patient.User.Email, StringComparison.OrdinalIgnoreCase) ||
                    (!string.IsNullOrWhiteSpace(patient.User.Phone) && x.Phone.Contains(patient.User.Phone, StringComparison.OrdinalIgnoreCase)) ||
                    x.Name.Contains(patient.User.Full_Name, StringComparison.OrdinalIgnoreCase) ||
                    patient.User.Full_Name.Contains(x.Name, StringComparison.OrdinalIgnoreCase))
                .OrderByDescending(x => x.CreatedAt)
                .ToList();
            var latestVitals = vitals.FirstOrDefault();
            var nextAppointment = appointments
                .Where(a => a.App_date >= now && a.Status != AppointmentStatus.Cancelled)
                .OrderBy(a => a.App_date)
                .FirstOrDefault();

            return new DoctorPatientDashboardDto
            {
                Profile = ToPatientDto(patient),
                Summary = new PatientDashboardDto
                {
                    PatientId = patient.Patient_id,
                    PatientName = patient.User.Full_Name,
                    UpcomingAppointments = appointments.Count(a => a.App_date >= now && a.Status != AppointmentStatus.Cancelled),
                    PendingAppointments = appointments.Count(a => a.Status == AppointmentStatus.Pending),
                    ActiveMedications = medications.Count(m => !m.End_date.HasValue || m.End_date.Value.Date >= now.Date),
                    TotalVitalsLogs = vitals.Count,
                    UnreadNotifications = notifications.Count(n => !n.Is_read),
                    UnhandledEmergencyAlerts = alerts.Count(a => !a.Is_handled),
                    LatestVitalsRiskLevel = latestVitals == null ? "Normal" : ToVitalsDto(latestVitals).RiskLevel,
                    LatestVitalsRiskMessage = latestVitals == null ? null : ToVitalsDto(latestVitals).RiskMessage,
                    NextAppointment = nextAppointment == null ? null : ToAppointmentDto(nextAppointment),
                    LatestVitals = latestVitals == null ? null : ToVitalsDto(latestVitals)
                },
                Appointments = appointments.Select(ToAppointmentDto).ToList(),
                Medications = medications.Select(ToMedicationDto).ToList(),
                Vitals = vitals.Select(ToVitalsDto).ToList(),
                MedicalTests = tests.Select(ToMedicalTestDto).ToList(),
                HealthPlans = plans.Select(ToHealthPlanDto).ToList(),
                BloodRequests = bloodRequests
            };
        }

        private static AppointmentDto ToAppointmentDto(Appointment appointment)
            => new()
            {
                Id = appointment.App_id,
                PatientId = appointment.Patient_id,
                DoctorId = appointment.Doctor_id,
                AppDate = appointment.App_date,
                Status = appointment.Status.ToString(),
                DoctorName = appointment.Doctor?.User?.Full_Name ?? string.Empty,
                PatientName = appointment.Patient?.User?.Full_Name ?? string.Empty
            };

        private static PatientDto ToPatientDto(Patient patient)
            => new()
            {
                Id = patient.Patient_id,
                UserId = patient.User_id,
                Name = patient.User.Full_Name,
                Email = patient.User.Email,
                Phone = patient.User.Phone,
                BirthDate = patient.Birth_date,
                BloodType = patient.Blood_type
            };

        private static MedicationDto ToMedicationDto(Medication medication)
            => new()
            {
                Id = medication.Medication_id,
                PatientId = medication.Patient_id,
                DrugName = medication.Drug_name,
                Dosage = medication.Dosage,
                Frequency = medication.Frequency,
                ReminderTime = medication.Reminder_time?.ToString("HH:mm"),
                LastReminderSentAt = medication.Last_reminder_sent_at,
                StartDate = medication.Start_date,
                EndDate = medication.End_date,
                IsActive = !medication.End_date.HasValue || medication.End_date.Value.Date >= DateTime.UtcNow.Date
            };

        private static MedicalTestDto ToMedicalTestDto(MedicalTest test)
            => new()
            {
                Id = test.Test_id,
                PatientId = test.Patient_id,
                DoctorId = test.Doctor_id,
                PatientName = test.Patient?.User?.Full_Name ?? string.Empty,
                DoctorName = test.Doctor?.User?.Full_Name ?? string.Empty,
                TestType = test.Test_type,
                FilePath = test.File_path,
                DoctorNotes = test.Doctor_notes,
                CreatedAt = test.Created_at
            };

        private static HealthPlanDto ToHealthPlanDto(HealthPlan plan)
            => new()
            {
                Id = plan.Plan_id,
                PatientId = plan.Patient_id,
                DoctorId = plan.Doctor_id,
                PatientName = plan.Patient?.User?.Full_Name ?? string.Empty,
                DoctorName = plan.Doctor?.User?.Full_Name ?? string.Empty,
                DietPlan = plan.Diet_plan,
                ExercisePlan = plan.Exercise_plan,
                CreatedAt = plan.Created_at
            };

        private static VitalsLogDto ToVitalsDto(VitalsLog log)
        {
            var risk = CalculateRisk(log);
            return new VitalsLogDto
            {
                Id = log.Log_id,
                PatientId = log.Patient_id,
                HeartRate = log.Heart_rate,
                BloodPressure = log.Blood_pressure,
                Weight = log.Weight,
                CreatedAt = log.Created_at,
                RiskLevel = risk.Level,
                RiskMessage = risk.Message
            };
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
    }
}
