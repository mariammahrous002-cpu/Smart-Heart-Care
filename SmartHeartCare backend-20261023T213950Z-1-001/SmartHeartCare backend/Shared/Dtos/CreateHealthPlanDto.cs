using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class CreateHealthPlanDto
    {
        [Required]
        public int PatientId { get; set; }

        // Optional for Admin users. Doctor users are resolved from JWT.
        public int? DoctorId { get; set; }

        [MaxLength(4000)]
        public string? DietPlan { get; set; }

        [MaxLength(4000)]
        public string? ExercisePlan { get; set; }
    }
}
