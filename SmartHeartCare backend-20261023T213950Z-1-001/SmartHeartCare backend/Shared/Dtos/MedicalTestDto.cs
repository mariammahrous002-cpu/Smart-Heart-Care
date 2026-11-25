namespace Shared.Dtos
{
    public class MedicalTestDto
    {
        public int Id { get; set; }
        public int PatientId { get; set; }
        public int DoctorId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public string DoctorName { get; set; } = string.Empty;
        public string TestType { get; set; } = string.Empty;
        public string? FilePath { get; set; }
        public string? DoctorNotes { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
