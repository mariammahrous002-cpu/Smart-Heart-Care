namespace Shared.Dtos
{
    public class DoctorDashboardDto
    {
        public int DoctorId { get; set; }
        public string DoctorName { get; set; } = string.Empty;
        public string AvailabilityStatus { get; set; } = string.Empty;
        public int TotalPatients { get; set; }
        public int TodayAppointments { get; set; }
        public int UpcomingAppointments { get; set; }
        public int PendingAppointments { get; set; }
        public int UnreadNotifications { get; set; }
        public int UnreadMessages { get; set; }
        public int UnhandledEmergencyAlerts { get; set; }
        public IEnumerable<AppointmentDto> NextAppointments { get; set; } = [];
    }
}
