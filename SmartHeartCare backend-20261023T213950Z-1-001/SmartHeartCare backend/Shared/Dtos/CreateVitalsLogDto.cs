using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class CreateVitalsLogDto
    {
        public int? PatientId { get; set; }

        [Range(20, 250)]
        public int? HeartRate { get; set; }

        [RegularExpression(@"^\s*\d{2,3}\s*/\s*\d{2,3}\s*$", ErrorMessage = "Blood pressure must be like 120/80.")]
        public string? BloodPressure { get; set; }

        [Range(1, 500)]
        public decimal? Weight { get; set; }
    }
}
