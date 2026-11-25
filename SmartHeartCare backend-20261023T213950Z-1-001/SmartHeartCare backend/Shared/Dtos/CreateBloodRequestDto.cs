using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class CreateBloodRequestDto
    {
        [Required]
        public string Type { get; set; } = "Need";

        [Required, MaxLength(5)]
        public string BloodGroup { get; set; } = string.Empty;

        [Required, MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required, EmailAddress, MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required, MaxLength(40)]
        public string Phone { get; set; } = string.Empty;

        [Required, MaxLength(200)]
        public string Location { get; set; } = string.Empty;

        public int? Units { get; set; }

        [MaxLength(40)]
        public string? Urgency { get; set; }

        [MaxLength(1000)]
        public string? Message { get; set; }
    }
}
