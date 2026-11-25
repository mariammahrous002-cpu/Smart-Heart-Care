using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class CreateMedicationDto
    {
        public int? PatientId { get; set; }

        [Required, MaxLength(150)]
        public string DrugName { get; set; } = string.Empty;

        [MaxLength(100)]
        public string? Dosage { get; set; }

        [MaxLength(100)]
        public string? Frequency { get; set; }

        [RegularExpression(@"^$|^([01]?[0-9]|2[0-3]):[0-5][0-9]$", ErrorMessage = "ReminderTime must be HH:mm.")]
        public string? ReminderTime { get; set; }

        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
    }
}
