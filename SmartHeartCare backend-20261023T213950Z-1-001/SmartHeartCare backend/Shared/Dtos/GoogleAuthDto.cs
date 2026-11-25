using Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class GoogleAuthDto
    {
        [Required, EmailAddress, MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required, MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [MaxLength(200)]
        public string? GoogleId { get; set; }

        public UserRole Role { get; set; } = UserRole.Patient;

        [MaxLength(120)]
        public string? Specialization { get; set; }

        [MaxLength(80)]
        public string? LicenseNumber { get; set; }
    }
}
