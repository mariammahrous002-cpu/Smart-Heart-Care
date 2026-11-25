namespace Shared.Dtos
{
    public class DoctorWorkingHourDto
    {
        public int Id { get; set; }
        public int DoctorId { get; set; }
        public DayOfWeek DayOfWeek { get; set; }
        public string StartTime { get; set; } = string.Empty;
        public string EndTime { get; set; } = string.Empty;
        public int SlotMinutes { get; set; }
        public bool IsActive { get; set; }
    }
}
