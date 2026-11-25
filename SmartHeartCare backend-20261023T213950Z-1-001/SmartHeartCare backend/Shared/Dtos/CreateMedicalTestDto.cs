using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class CreateMedicalTestDto
    {
        [Required]
        public int PatientId { get; set; }

        // Optional for Admin users. Doctor users are resolved from JWT.
        public int? DoctorId { get; set; }

        [Required, MaxLength(100)]
        public string TestType { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? FilePath { get; set; }

        [MaxLength(2000)]
        public string? DoctorNotes { get; set; }
    }
}
