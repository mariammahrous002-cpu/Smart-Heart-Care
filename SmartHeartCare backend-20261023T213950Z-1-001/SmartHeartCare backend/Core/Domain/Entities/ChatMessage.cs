namespace Domain.Entities
{
    public class ChatMessage : IAuditableEntity
    {
        public int Message_id { get; set; }

        public int Sender_id { get; set; }
        public User Sender { get; set; } = null!;

        public int Receiver_id { get; set; }
        public User Receiver { get; set; } = null!;

        public string Message_text { get; set; } = string.Empty;

        public DateTime Sent_at { get; set; } = DateTime.UtcNow;

        public bool Is_read { get; set; } = false;
        public DateTime? Seen_at { get; set; }

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
