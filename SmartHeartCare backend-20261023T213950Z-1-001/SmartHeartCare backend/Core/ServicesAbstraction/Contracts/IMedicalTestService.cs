using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IMedicalTestService
    {
        Task<IEnumerable<MedicalTestDto>> GetVisibleAsync(int currentUserId, string currentRole);
        Task<IEnumerable<MedicalTestDto>> GetForPatientAsync(int patientId, int currentUserId, string currentRole);
        Task<MedicalTestDto?> CreateAsync(CreateMedicalTestDto dto, int currentUserId, string currentRole);
        Task<MedicalTestDto?> CreateByPatientAsync(int doctorId, string testType, string? filePath, int currentUserId);
        Task<bool> UpdateNotesAsync(int testId, UpdateMedicalTestNotesDto dto, int currentUserId, string currentRole);
        Task<bool> DeleteAsync(int testId, int currentUserId, string currentRole);
    }
}
