namespace Shared.Dtos
{
    public class CurrentUserDto
    {
        public int UserId { get; set; }
        public int? PatientId { get; set; }
        public int? DoctorId { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string Role { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
