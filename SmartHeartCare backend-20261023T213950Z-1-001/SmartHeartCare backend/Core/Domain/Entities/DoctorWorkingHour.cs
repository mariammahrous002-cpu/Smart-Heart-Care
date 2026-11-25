namespace Domain.Entities
{
    public class DoctorWorkingHour : IAuditableEntity
    {
        public int DoctorWorkingHour_id { get; set; }
        public int Doctor_id { get; set; }
        public Doctor Doctor { get; set; } = null!;
        public DayOfWeek Day_of_week { get; set; }
        public TimeOnly Start_time { get; set; }
        public TimeOnly End_time { get; set; }
        public int Slot_minutes { get; set; } = 30;
        public bool Is_active { get; set; } = true;

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
