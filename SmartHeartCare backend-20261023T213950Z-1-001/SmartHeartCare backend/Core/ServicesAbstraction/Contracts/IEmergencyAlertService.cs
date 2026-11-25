using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IEmergencyAlertService
    {
        Task<IEnumerable<EmergencyAlertDto>> GetVisibleAsync(int currentUserId, string currentRole);
        Task<EmergencyAlertDto?> CreateAsync(CreateEmergencyAlertDto dto, int currentUserId);
        Task<bool> MarkHandledAsync(int alertId, int currentUserId, string currentRole);
        Task<bool> DeleteAsync(int alertId, int currentUserId, string currentRole);
    }
}
