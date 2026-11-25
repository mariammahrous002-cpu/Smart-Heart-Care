using Domain.Entities;
using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface ITokenService
    {
        AccessTokenResultDto CreateAccessToken(User user);
        string CreateToken(User user);
    }
}
