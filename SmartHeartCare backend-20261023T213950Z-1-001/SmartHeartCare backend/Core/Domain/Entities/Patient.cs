namespace Domain.Entities
{
    public class Patient : IAuditableEntity
    {
        public int Patient_id { get; set; }

        public int User_id { get; set; }
        public User User { get; set; } = null!;

        public DateTime? Birth_date { get; set; }
        public string? Blood_type { get; set; }

        public ICollection<Appointment> Appointments { get; set; } = [];
        public ICollection<HealthPlan> HealthPlans { get; set; } = [];
        public ICollection<VitalsLog> VitalsLogs { get; set; } = [];
        public ICollection<MedicalTest> MedicalTests { get; set; } = [];
        public ICollection<Medication> Medications { get; set; } = [];
        public ICollection<EmergencyAlert> EmergencyAlerts { get; set; } = [];

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
