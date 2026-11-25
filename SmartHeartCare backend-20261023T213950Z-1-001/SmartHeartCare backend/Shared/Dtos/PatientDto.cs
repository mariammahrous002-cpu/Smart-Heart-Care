namespace Shared.Dtos
{
    public class PatientDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public DateTime? BirthDate { get; set; }
        public string? BloodType { get; set; }
    }
}
