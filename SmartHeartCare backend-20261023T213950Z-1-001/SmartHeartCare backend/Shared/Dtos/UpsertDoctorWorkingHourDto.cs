using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class UpsertDoctorWorkingHourDto
    {
        [Required]
        public DayOfWeek DayOfWeek { get; set; }

        [Required]
        [RegularExpression(@"^([01]?[0-9]|2[0-3]):[0-5][0-9]$", ErrorMessage = "StartTime must be HH:mm.")]
        public string StartTime { get; set; } = string.Empty;

        [Required]
        [RegularExpression(@"^([01]?[0-9]|2[0-3]):[0-5][0-9]$", ErrorMessage = "EndTime must be HH:mm.")]
        public string EndTime { get; set; } = string.Empty;

        [Range(15, 120)]
        public int SlotMinutes { get; set; } = 30;

        public bool IsActive { get; set; } = true;
    }
}
