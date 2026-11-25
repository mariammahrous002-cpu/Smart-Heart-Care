namespace Shared.Dtos
{
    public class BloodRequestDto
    {
        public int Id { get; set; }
        public int CreatedByUserId { get; set; }
        public string CreatedByName { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public string BloodGroup { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public int? Units { get; set; }
        public string? Urgency { get; set; }
        public string? Message { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
