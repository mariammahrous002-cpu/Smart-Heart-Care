using System.ComponentModel.DataAnnotations.Schema;

namespace Domain.Entities
{
    public class RefreshToken : IAuditableEntity
    {
        public int RefreshToken_id { get; set; }
        public int User_id { get; set; }
        public User User { get; set; } = null!;
        public string Token_hash { get; set; } = string.Empty;
        public string? Jwt_id { get; set; }
        public DateTime Expires_at { get; set; }
        public DateTime? Revoked_at { get; set; }
        public string? Replaced_by_token_hash { get; set; }
        public string? Created_by_ip { get; set; }
        public string? Revoked_by_ip { get; set; }
        [NotMapped]
        public bool Is_active => Revoked_at == null && Expires_at > DateTime.UtcNow && !Is_deleted;

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
