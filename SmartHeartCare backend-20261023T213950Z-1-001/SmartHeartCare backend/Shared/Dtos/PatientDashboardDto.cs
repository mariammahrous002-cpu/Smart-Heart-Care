namespace Shared.Dtos
{
    public class PatientDashboardDto
    {
        public int PatientId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public int UpcomingAppointments { get; set; }
        public int PendingAppointments { get; set; }
        public int ActiveMedications { get; set; }
        public int TotalVitalsLogs { get; set; }
        public int UnreadNotifications { get; set; }
        public int UnhandledEmergencyAlerts { get; set; }
        public string LatestVitalsRiskLevel { get; set; } = "Normal";
        public string? LatestVitalsRiskMessage { get; set; }
        public AppointmentDto? NextAppointment { get; set; }
        public VitalsLogDto? LatestVitals { get; set; }
    }
}
