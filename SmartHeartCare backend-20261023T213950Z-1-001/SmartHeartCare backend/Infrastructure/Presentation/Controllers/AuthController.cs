using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Presentation.Extensions;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Presentation.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [AllowAnonymous]
        [EnableRateLimiting("auth")]
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            var result = await _authService.RegisterAsync(dto);
            if (result == null)
                return BadRequest(ApiResponse.Fail("Email already exists or role is not allowed for public registration."));

            return Ok(ApiResponse<UserDto>.Ok(result, "Account created successfully."));
        }

        [AllowAnonymous]
        [EnableRateLimiting("auth")]
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            var result = await _authService.LoginAsync(dto, GetIpAddress());
            if (result == null)
                return Unauthorized(ApiResponse.Fail("Invalid email or password."));

            return Ok(ApiResponse<AuthResponseDto>.Ok(result, "Logged in successfully."));
        }

        [AllowAnonymous]
        [EnableRateLimiting("auth")]
        [HttpPost("refresh-token")]
        public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenRequestDto dto)
        {
            var result = await _authService.RefreshTokenAsync(dto.RefreshToken, GetIpAddress());
            if (result == null)
                return Unauthorized(ApiResponse.Fail("Refresh token is invalid, expired, or revoked."));

            return Ok(ApiResponse<AuthResponseDto>.Ok(result, "Token refreshed successfully."));
        }

        [Authorize]
        [HttpPost("revoke-refresh-token")]
        public async Task<IActionResult> RevokeRefreshToken([FromBody] RevokeRefreshTokenDto dto)
        {
            var result = await _authService.RevokeRefreshTokenAsync(dto.RefreshToken, User.GetUserId(), GetIpAddress());
            return result
                ? Ok(ApiResponse.Ok("Refresh token revoked successfully."))
                : BadRequest(ApiResponse.Fail("Refresh token was not found or does not belong to the current user."));
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> GetMe()
        {
            var currentUser = await _authService.GetCurrentUserAsync(User.GetUserId());
            return currentUser == null
                ? NotFound(ApiResponse.Fail("Current user was not found."))
                : Ok(ApiResponse<CurrentUserDto>.Ok(currentUser));
        }

        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
        {
            var result = await _authService.ChangePasswordAsync(User.GetUserId(), dto);
            return result
                ? Ok(ApiResponse.Ok("Password changed successfully. All refresh tokens were revoked."))
                : BadRequest(ApiResponse.Fail("Current password is incorrect or new password confirmation does not match."));
        }

        [AllowAnonymous]
        [EnableRateLimiting("auth")]
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
        {
            var result = await _authService.ResetPasswordAsync(dto);
            return result
                ? Ok(ApiResponse.Ok("Password reset successfully. You can now sign in with your new password."))
                : BadRequest(ApiResponse.Fail("Account was not found or password confirmation does not match."));
        }

        [AllowAnonymous]
        [EnableRateLimiting("auth")]
        [HttpPost("google")]
        public async Task<IActionResult> GoogleAuth([FromBody] GoogleAuthDto dto)
        {
            var result = await _authService.GoogleAuthAsync(dto, GetIpAddress());
            return result == null
                ? BadRequest(ApiResponse.Fail("Google registration could not be completed."))
                : Ok(ApiResponse<AuthResponseDto>.Ok(result, "Google sign-in completed successfully."));
        }

        private string? GetIpAddress()
            => Request.Headers.TryGetValue("X-Forwarded-For", out var forwardedFor)
                ? forwardedFor.ToString().Split(',').FirstOrDefault()?.Trim()
                : HttpContext.Connection.RemoteIpAddress?.ToString();
    }
}
