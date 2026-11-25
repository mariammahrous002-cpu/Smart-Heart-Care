using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IUserService
    {
        Task<IEnumerable<UserDto>> GetAllAsync();
    }
}
