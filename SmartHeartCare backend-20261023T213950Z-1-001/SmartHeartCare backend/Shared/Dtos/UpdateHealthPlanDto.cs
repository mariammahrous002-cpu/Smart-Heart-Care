using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class UpdateHealthPlanDto
    {
        [MaxLength(4000)]
        public string? DietPlan { get; set; }

        [MaxLength(4000)]
        public string? ExercisePlan { get; set; }
    }
}
