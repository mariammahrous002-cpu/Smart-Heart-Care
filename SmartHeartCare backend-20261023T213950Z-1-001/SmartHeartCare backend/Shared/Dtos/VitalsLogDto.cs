namespace Shared.Dtos
{
    public class VitalsLogDto
    {
        public int Id { get; set; }
        public int PatientId { get; set; }
        public int? HeartRate { get; set; }
        public string? BloodPressure { get; set; }
        public decimal? Weight { get; set; }
        public DateTime CreatedAt { get; set; }
        public string RiskLevel { get; set; } = "Normal";
        public string? RiskMessage { get; set; }
    }
}
