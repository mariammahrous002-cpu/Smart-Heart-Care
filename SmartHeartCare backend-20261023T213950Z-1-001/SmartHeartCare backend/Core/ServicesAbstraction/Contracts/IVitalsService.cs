using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IVitalsService
    {
        Task<IEnumerable<VitalsLogDto>> GetMineAsync(int currentUserId);
        Task<IEnumerable<VitalsLogDto>> GetForPatientAsync(int patientId, int currentUserId, string currentRole);
        Task<VitalsLogDto?> CreateAsync(CreateVitalsLogDto dto, int currentUserId, string currentRole);
        Task<bool> DeleteAsync(int logId, int currentUserId, string currentRole);
    }
}
