namespace Shared.Dtos
{
    public class EmergencyAlertDto
    {
        public int Id { get; set; }
        public int PatientId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public decimal? Latitude { get; set; }
        public decimal? Longitude { get; set; }
        public DateTime AlertTime { get; set; }
        public bool IsHandled { get; set; }
    }
}
