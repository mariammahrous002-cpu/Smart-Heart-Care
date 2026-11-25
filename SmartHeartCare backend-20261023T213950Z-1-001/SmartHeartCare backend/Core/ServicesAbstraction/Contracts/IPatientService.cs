using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IPatientService
    {
        Task<IEnumerable<PatientDto>> GetAllAsync(int currentUserId, string currentRole);
        Task<PatientDto?> GetByIdAsync(int id, int currentUserId, string currentRole);
        Task<PatientDto?> GetMeAsync(int currentUserId);
        Task<bool> UpdateMeAsync(int currentUserId, UpdatePatientProfileDto dto);
    }
}
