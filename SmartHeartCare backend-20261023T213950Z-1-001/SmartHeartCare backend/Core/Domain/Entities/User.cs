using Domain.Enums;

namespace Domain.Entities
{
    public class User : IAuditableEntity
    {
        public int User_id { get; set; }

        public string Full_Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Phone { get; set; }

        public string PasswordHash { get; set; } = string.Empty;

        public UserRole Role { get; set; } = UserRole.Patient;

        public Doctor? Doctor { get; set; }
        public Patient? Patient { get; set; }

        public ICollection<RefreshToken> RefreshTokens { get; set; } = [];
        public ICollection<Notification> Notifications { get; set; } = [];
        public ICollection<ChatMessage> SentMessages { get; set; } = [];
        public ICollection<ChatMessage> ReceivedMessages { get; set; } = [];

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
