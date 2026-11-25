namespace Domain.Entities
{
    public class MedicalTest : IAuditableEntity
    {
        public int Test_id { get; set; }

        public int Patient_id { get; set; }
        public Patient Patient { get; set; } = null!;

        public int Doctor_id { get; set; }
        public Doctor Doctor { get; set; } = null!;

        public string Test_type { get; set; } = string.Empty;

        public string? File_path { get; set; }
        public string? Doctor_notes { get; set; }

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
