using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IHealthPlanService
    {
        Task<IEnumerable<HealthPlanDto>> GetVisibleAsync(int currentUserId, string currentRole);
        Task<IEnumerable<HealthPlanDto>> GetForPatientAsync(int patientId, int currentUserId, string currentRole);
        Task<HealthPlanDto?> CreateAsync(CreateHealthPlanDto dto, int currentUserId, string currentRole);
        Task<bool> UpdateAsync(int planId, UpdateHealthPlanDto dto, int currentUserId, string currentRole);
        Task<bool> DeleteAsync(int planId, int currentUserId, string currentRole);
    }
}
