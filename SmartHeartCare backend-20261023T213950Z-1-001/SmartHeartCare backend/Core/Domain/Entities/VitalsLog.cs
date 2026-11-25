namespace Domain.Entities
{
    public class VitalsLog : IAuditableEntity
    {
        public int Log_id { get; set; }

        public int Patient_id { get; set; }
        public Patient Patient { get; set; } = null!;

        public int? Heart_rate { get; set; }
        public string? Blood_pressure { get; set; }
        public decimal? Weight { get; set; }

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
