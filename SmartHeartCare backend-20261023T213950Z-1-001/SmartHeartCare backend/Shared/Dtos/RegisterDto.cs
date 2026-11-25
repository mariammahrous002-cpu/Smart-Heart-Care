using Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class RegisterDto
    {
        [Required, MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required, EmailAddress, MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required, MinLength(8)]
        public string Password { get; set; } = string.Empty;

        [Phone]
        public string? Phone { get; set; }

        public DateTime? BirthDate { get; set; }
        public string? BloodType { get; set; }

        [MaxLength(120)]
        public string? Specialization { get; set; }

        [MaxLength(80)]
        public string? LicenseNumber { get; set; }

        [MaxLength(40)]
        public string? AvailabilityStatus { get; set; }

        public UserRole Role { get; set; } = UserRole.Patient;
    }
}
