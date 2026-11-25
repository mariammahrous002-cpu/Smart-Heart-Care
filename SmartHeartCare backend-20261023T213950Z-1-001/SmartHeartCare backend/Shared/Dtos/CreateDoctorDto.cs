using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class CreateDoctorDto
    {
        [Required, MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required, EmailAddress, MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required, MinLength(8)]
        public string Password { get; set; } = string.Empty;

        [Phone]
        public string? Phone { get; set; }

        [Required, MaxLength(100)]
        public string Specialization { get; set; } = string.Empty;

        [Required, MaxLength(100)]
        public string LicenseNumber { get; set; } = string.Empty;

        [MaxLength(50)]
        public string AvailabilityStatus { get; set; } = "Available";
    }
}
