namespace Shared.Dtos
{
    public class AdminDashboardDto
    {
        public int TotalUsers { get; set; }
        public int TotalPatients { get; set; }
        public int TotalDoctors { get; set; }
        public int TotalAppointments { get; set; }
        public int PendingAppointments { get; set; }
        public int ConfirmedAppointments { get; set; }
        public int CompletedAppointments { get; set; }
        public int CancelledAppointments { get; set; }
        public int TotalEmergencyAlerts { get; set; }
        public int UnhandledEmergencyAlerts { get; set; }
        public int TotalVitalsLogs { get; set; }
        public int TotalMedicalTests { get; set; }
        public int TotalHealthPlans { get; set; }
        public int TotalMedications { get; set; }
        public int TotalUnreadNotifications { get; set; }
        public int TotalChatMessages { get; set; }
    }
}
