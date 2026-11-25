using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class CreateNotificationDto
    {
        [Required]
        public int UserId { get; set; }

        [Required, MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Message { get; set; }

        [MaxLength(50)]
        public string? Type { get; set; }
    }
}
