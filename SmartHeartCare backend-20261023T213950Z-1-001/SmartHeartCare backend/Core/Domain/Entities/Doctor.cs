namespace Domain.Entities
{
    public class Doctor : IAuditableEntity
    {
        public int Doctor_id { get; set; }

        public int User_id { get; set; }
        public User User { get; set; } = null!;

        public string Specialization { get; set; } = string.Empty;
        public string License_number { get; set; } = string.Empty;

        public string Availability_status { get; set; } = "Available";

        public ICollection<DoctorWorkingHour> WorkingHours { get; set; } = [];
        public ICollection<Appointment> Appointments { get; set; } = [];
        public ICollection<HealthPlan> HealthPlans { get; set; } = [];
        public ICollection<MedicalTest> MedicalTests { get; set; } = [];

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
