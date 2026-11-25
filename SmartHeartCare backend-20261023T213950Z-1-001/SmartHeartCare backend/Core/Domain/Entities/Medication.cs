namespace Domain.Entities
{
    public class Medication : IAuditableEntity
    {
        public int Medication_id { get; set; }

        public int Patient_id { get; set; }
        public Patient Patient { get; set; } = null!;

        public string Drug_name { get; set; } = string.Empty;

        public string? Dosage { get; set; }
        public string? Frequency { get; set; }
        public TimeOnly? Reminder_time { get; set; }
        public DateTime? Last_reminder_sent_at { get; set; }

        public DateTime? Start_date { get; set; }
        public DateTime? End_date { get; set; }

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
