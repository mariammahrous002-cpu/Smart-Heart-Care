namespace Domain.Entities
{
    public class EmergencyAlert : IAuditableEntity
    {
        public int Alert_id { get; set; }

        public int Patient_id { get; set; }
        public Patient Patient { get; set; } = null!;

        public decimal? Latitude { get; set; }
        public decimal? Longitude { get; set; }

        public DateTime Alert_time { get; set; } = DateTime.UtcNow;

        public bool Is_handled { get; set; } = false;

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
