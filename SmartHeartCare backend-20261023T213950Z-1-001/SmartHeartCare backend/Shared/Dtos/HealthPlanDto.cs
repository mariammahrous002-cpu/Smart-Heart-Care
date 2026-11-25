namespace Shared.Dtos
{
    public class HealthPlanDto
    {
        public int Id { get; set; }
        public int PatientId { get; set; }
        public int DoctorId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public string DoctorName { get; set; } = string.Empty;
        public string? DietPlan { get; set; }
        public string? ExercisePlan { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
