using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IBloodRequestService
    {
        Task<IEnumerable<BloodRequestDto>> GetAllAsync();
        Task<BloodRequestDto> CreateAsync(CreateBloodRequestDto dto, int currentUserId, string currentUserName);
        Task<bool> DeleteAsync(int id);
    }
}
