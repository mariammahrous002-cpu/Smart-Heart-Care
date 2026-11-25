using Domain.Entities;
using Domain.Enums;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Presentation.Hubs;
using Presistence.Data;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Smart_Heart_Care.BackgroundServices
{
    public class ReminderBackgroundService : BackgroundService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<ReminderBackgroundService> _logger;
        private readonly IConfiguration _configuration;

        public ReminderBackgroundService(
            IServiceScopeFactory scopeFactory,
            ILogger<ReminderBackgroundService> logger,
            IConfiguration configuration)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
            _configuration = configuration;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            var intervalSeconds = _configuration.GetValue<int?>("Reminders:CheckIntervalSeconds") ?? 60;
            intervalSeconds = Math.Clamp(intervalSeconds, 30, 3600);

            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await ProcessRemindersAsync(stoppingToken);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Reminder processing failed.");
                }

                await Task.Delay(TimeSpan.FromSeconds(intervalSeconds), stoppingToken);
            }
        }

        private async Task ProcessRemindersAsync(CancellationToken cancellationToken)
        {
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var emailSender = scope.ServiceProvider.GetRequiredService<IEmailSender>();
            var smsSender = scope.ServiceProvider.GetRequiredService<ISmsSender>();
            var notificationHub = scope.ServiceProvider.GetRequiredService<IHubContext<NotificationHub>>();
            var now = DateTime.UtcNow;
            var medicationWindowMinutes = _configuration.GetValue<int?>("Reminders:MedicationWindowMinutes") ?? 5;

            await ProcessMedicationRemindersAsync(db, emailSender, smsSender, notificationHub, now, medicationWindowMinutes, cancellationToken);
            await ProcessAppointmentRemindersAsync(db, emailSender, smsSender, notificationHub, now, cancellationToken);
        }

        private static async Task ProcessMedicationRemindersAsync(
            AppDbContext db,
            IEmailSender emailSender,
            ISmsSender smsSender,
            IHubContext<NotificationHub> notificationHub,
            DateTime now,
            int windowMinutes,
            CancellationToken cancellationToken)
        {
            var today = now.Date;
            var activeMedications = await db.Medications
                .Include(m => m.Patient).ThenInclude(p => p.User)
                .Where(m => m.Reminder_time != null)
                .Where(m => !m.Start_date.HasValue || m.Start_date.Value.Date <= today)
                .Where(m => !m.End_date.HasValue || m.End_date.Value.Date >= today)
                .Where(m => m.Last_reminder_sent_at == null || m.Last_reminder_sent_at.Value.Date < today)
                .ToListAsync(cancellationToken);

            foreach (var medication in activeMedications)
            {
                var reminderAt = today.Add(medication.Reminder_time!.Value.ToTimeSpan());
                if (Math.Abs((now - reminderAt).TotalMinutes) > windowMinutes)
                    continue;

                var title = "Medication reminder";
                var message = $"Time to take {medication.Drug_name}{(string.IsNullOrWhiteSpace(medication.Dosage) ? string.Empty : $" - {medication.Dosage}")}.";

                var notification = new Notification
                {
                    User_id = medication.Patient.User_id,
                    Title = title,
                    Message = message,
                    Type = "Medication",
                    Created_at = now
                };

                db.Notifications.Add(notification);
                medication.Last_reminder_sent_at = now;

                await emailSender.SendAsync(medication.Patient.User.Email, title, message, cancellationToken);
                await smsSender.SendAsync(medication.Patient.User.Phone ?? string.Empty, message, cancellationToken);
                await db.SaveChangesAsync(cancellationToken);

                await notificationHub.Clients.User(medication.Patient.User_id.ToString()).SendAsync("NotificationReceived", new NotificationDto
                {
                    Id = notification.Notification_id,
                    Title = notification.Title,
                    Message = notification.Message ?? string.Empty,
                    Type = notification.Type ?? string.Empty,
                    IsRead = notification.Is_read,
                    CreatedAt = notification.Created_at
                }, cancellationToken);
            }
        }

        private static async Task ProcessAppointmentRemindersAsync(
            AppDbContext db,
            IEmailSender emailSender,
            ISmsSender smsSender,
            IHubContext<NotificationHub> notificationHub,
            DateTime now,
            CancellationToken cancellationToken)
        {
            var maxTime = now.AddHours(24);
            var appointments = await db.Appointments
                .Include(a => a.Patient).ThenInclude(p => p.User)
                .Include(a => a.Doctor).ThenInclude(d => d.User)
                .Where(a => a.Status == AppointmentStatus.Confirmed || a.Status == AppointmentStatus.Pending)
                .Where(a => a.App_date > now && a.App_date <= maxTime)
                .Where(a => a.Reminder_sent_at == null)
                .ToListAsync(cancellationToken);

            foreach (var appointment in appointments)
            {
                var title = "Appointment reminder";
                var patientMessage = $"Reminder: your appointment with Dr. {appointment.Doctor.User.Full_Name} is on {appointment.App_date:g}.";
                var doctorMessage = $"Reminder: appointment with {appointment.Patient.User.Full_Name} is on {appointment.App_date:g}.";

                var patientNotification = new Notification
                {
                    User_id = appointment.Patient.User_id,
                    Title = title,
                    Message = patientMessage,
                    Type = "Appointment",
                    Created_at = now
                };

                var doctorNotification = new Notification
                {
                    User_id = appointment.Doctor.User_id,
                    Title = title,
                    Message = doctorMessage,
                    Type = "Appointment",
                    Created_at = now
                };

                db.Notifications.AddRange(patientNotification, doctorNotification);
                appointment.Reminder_sent_at = now;

                await emailSender.SendAsync(appointment.Patient.User.Email, title, patientMessage, cancellationToken);
                await emailSender.SendAsync(appointment.Doctor.User.Email, title, doctorMessage, cancellationToken);
                await smsSender.SendAsync(appointment.Patient.User.Phone ?? string.Empty, patientMessage, cancellationToken);
                await smsSender.SendAsync(appointment.Doctor.User.Phone ?? string.Empty, doctorMessage, cancellationToken);
                await db.SaveChangesAsync(cancellationToken);

                await notificationHub.Clients.User(appointment.Patient.User_id.ToString()).SendAsync("NotificationReceived", patientNotification, cancellationToken);
                await notificationHub.Clients.User(appointment.Doctor.User_id.ToString()).SendAsync("NotificationReceived", doctorNotification, cancellationToken);
            }
        }
    }
}
