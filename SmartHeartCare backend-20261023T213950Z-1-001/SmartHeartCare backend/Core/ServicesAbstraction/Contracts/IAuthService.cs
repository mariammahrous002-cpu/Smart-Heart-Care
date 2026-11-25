using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IAuthService
    {
        Task<UserDto?> RegisterAsync(RegisterDto dto);
        Task<AuthResponseDto?> LoginAsync(LoginDto dto, string? ipAddress = null);
        Task<AuthResponseDto?> RefreshTokenAsync(string refreshToken, string? ipAddress = null);
        Task<bool> RevokeRefreshTokenAsync(string refreshToken, int currentUserId, string? ipAddress = null);
        Task<CurrentUserDto?> GetCurrentUserAsync(int currentUserId);
        Task<bool> ChangePasswordAsync(int currentUserId, ChangePasswordDto dto);
        Task<bool> ResetPasswordAsync(ResetPasswordDto dto);
        Task<AuthResponseDto?> GoogleAuthAsync(GoogleAuthDto dto, string? ipAddress = null);
    }
}
