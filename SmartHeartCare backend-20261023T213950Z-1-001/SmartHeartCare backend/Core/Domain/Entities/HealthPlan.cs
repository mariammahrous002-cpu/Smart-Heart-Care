namespace Domain.Entities
{
    public class HealthPlan : IAuditableEntity
    {
        public int Plan_id { get; set; }

        public int Patient_id { get; set; }
        public Patient Patient { get; set; } = null!;

        public int Doctor_id { get; set; }
        public Doctor Doctor { get; set; } = null!;

        public string? Diet_plan { get; set; }
        public string? Exercise_plan { get; set; }

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
