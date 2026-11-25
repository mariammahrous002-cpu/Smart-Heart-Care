namespace Domain.Entities
{
    public class Notification : IAuditableEntity
    {
        public int Notification_id { get; set; }

        public int User_id { get; set; }
        public User User { get; set; } = null!;

        public string Title { get; set; } = string.Empty;
        public string? Message { get; set; }
        public string? Type { get; set; }

        public bool Is_read { get; set; } = false;

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
