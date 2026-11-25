using AutoMapper;
using Domain.Contracts;
using Domain.Entities;
using Domain.Enums;
using Microsoft.Extensions.Configuration;
using ServicesAbstraction.Contracts;
using Shared.Dtos;
using System.Security.Cryptography;
using System.Text;

namespace Services
{
    public class AuthService : IAuthService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;
        private readonly ITokenService _tokenService;
        private readonly IPasswordHasherService _passwordHasher;
        private readonly IConfiguration _configuration;

        public AuthService(
            IUnitOfWork uow,
            IMapper mapper,
            ITokenService tokenService,
            IPasswordHasherService passwordHasher,
            IConfiguration configuration)
        {
            _uow = uow;
            _mapper = mapper;
            _tokenService = tokenService;
            _passwordHasher = passwordHasher;
            _configuration = configuration;
        }

        public async Task<UserDto?> RegisterAsync(RegisterDto dto)
        {
            var email = dto.Email.Trim().ToLowerInvariant();
            var existingUser = (await _uow.Repository<User>().FindAsync(x => x.Email == email)).FirstOrDefault();
            if (existingUser != null)
                return null;

            if (dto.Role == UserRole.Admin)
                return null;

            var user = new User
            {
                Full_Name = dto.FullName.Trim(),
                Email = email,
                Phone = dto.Phone,
                PasswordHash = _passwordHasher.HashPassword(dto.Password),
                Role = dto.Role == UserRole.Doctor ? UserRole.Doctor : UserRole.Patient,
                Created_at = DateTime.UtcNow
            };

            await _uow.Repository<User>().AddAsync(user);
            await _uow.CompleteAsync();

            if (user.Role == UserRole.Doctor)
            {
                var doctor = new Doctor
                {
                    User_id = user.User_id,
                    User = user,
                    Specialization = string.IsNullOrWhiteSpace(dto.Specialization) ? "Cardiology" : dto.Specialization.Trim(),
                    License_number = string.IsNullOrWhiteSpace(dto.LicenseNumber) ? $"PENDING-{user.User_id}" : dto.LicenseNumber.Trim(),
                    Availability_status = string.IsNullOrWhiteSpace(dto.AvailabilityStatus) ? "Available" : dto.AvailabilityStatus.Trim()
                };

                await _uow.Repository<Doctor>().AddAsync(doctor);
            }
            else
            {
                var patient = new Patient
                {
                    User_id = user.User_id,
                    User = user,
                    Birth_date = dto.BirthDate,
                    Blood_type = dto.BloodType
                };

                await _uow.Repository<Patient>().AddAsync(patient);
            }

            await _uow.CompleteAsync();

            return _mapper.Map<UserDto>(user);
        }

        public async Task<AuthResponseDto?> LoginAsync(LoginDto dto, string? ipAddress = null)
        {
            var email = dto.Email.Trim().ToLowerInvariant();
            var user = await FindUserByEmailAsync(email);
            if (user == null || !_passwordHasher.VerifyPassword(dto.Password, user.PasswordHash))
                return null;

            if (!_passwordHasher.IsHashed(user.PasswordHash))
            {
                user.PasswordHash = _passwordHasher.HashPassword(dto.Password);
                _uow.Repository<User>().Update(user);
                await _uow.CompleteAsync();
            }

            return await CreateAuthResponseAsync(user, ipAddress);
        }

        public async Task<AuthResponseDto?> RefreshTokenAsync(string refreshToken, string? ipAddress = null)
        {
            if (string.IsNullOrWhiteSpace(refreshToken))
                return null;

            var refreshTokenHash = HashRefreshToken(refreshToken);
            var storedToken = (await _uow.Repository<RefreshToken>().FindAsync(
                x => x.Token_hash == refreshTokenHash,
                x => x.User,
                x => x.User.Patient!,
                x => x.User.Doctor!)).FirstOrDefault();

            if (storedToken == null || !storedToken.Is_active)
                return null;

            storedToken.Revoked_at = DateTime.UtcNow;
            storedToken.Revoked_by_ip = ipAddress;

            var response = await CreateAuthResponseAsync(storedToken.User, ipAddress, storedToken);
            _uow.Repository<RefreshToken>().Update(storedToken);
            await _uow.CompleteAsync();

            return response;
        }

        public async Task<bool> RevokeRefreshTokenAsync(string refreshToken, int currentUserId, string? ipAddress = null)
        {
            var refreshTokenHash = HashRefreshToken(refreshToken);
            var storedToken = (await _uow.Repository<RefreshToken>().FindAsync(x => x.Token_hash == refreshTokenHash)).FirstOrDefault();
            if (storedToken == null || storedToken.User_id != currentUserId || !storedToken.Is_active)
                return false;

            storedToken.Revoked_at = DateTime.UtcNow;
            storedToken.Revoked_by_ip = ipAddress;
            _uow.Repository<RefreshToken>().Update(storedToken);
            return await _uow.CompleteAsync() > 0;
        }

        public async Task<CurrentUserDto?> GetCurrentUserAsync(int currentUserId)
        {
            var user = (await _uow.Repository<User>().FindAsync(
                x => x.User_id == currentUserId,
                x => x.Patient!,
                x => x.Doctor!)).FirstOrDefault();

            if (user == null)
                return null;

            return new CurrentUserDto
            {
                UserId = user.User_id,
                PatientId = user.Patient?.Patient_id,
                DoctorId = user.Doctor?.Doctor_id,
                FullName = user.Full_Name,
                Email = user.Email,
                Phone = user.Phone,
                Role = user.Role.ToString(),
                CreatedAt = user.Created_at
            };
        }

        public async Task<bool> ChangePasswordAsync(int currentUserId, ChangePasswordDto dto)
        {
            if (dto.NewPassword != dto.ConfirmNewPassword)
                return false;

            var user = await _uow.Repository<User>().GetByIdAsync(currentUserId);
            if (user == null)
                return false;

            if (!_passwordHasher.VerifyPassword(dto.CurrentPassword, user.PasswordHash))
                return false;

            user.PasswordHash = _passwordHasher.HashPassword(dto.NewPassword);
            _uow.Repository<User>().Update(user);

            var refreshTokens = await _uow.Repository<RefreshToken>().FindAsync(x => x.User_id == currentUserId && x.Revoked_at == null);
            foreach (var token in refreshTokens)
            {
                token.Revoked_at = DateTime.UtcNow;
                token.Revoked_by_ip = "password-change";
                _uow.Repository<RefreshToken>().Update(token);
            }

            return await _uow.CompleteAsync() > 0;
        }

        public async Task<bool> ResetPasswordAsync(ResetPasswordDto dto)
        {
            if (dto.NewPassword != dto.ConfirmNewPassword)
                return false;

            var email = dto.Email.Trim().ToLowerInvariant();
            var user = await FindUserByEmailAsync(email);
            if (user == null)
                return false;

            user.PasswordHash = _passwordHasher.HashPassword(dto.NewPassword);
            _uow.Repository<User>().Update(user);

            var refreshTokens = await _uow.Repository<RefreshToken>().FindAsync(x => x.User_id == user.User_id && x.Revoked_at == null);
            foreach (var token in refreshTokens)
            {
                token.Revoked_at = DateTime.UtcNow;
                token.Revoked_by_ip = "password-reset";
                _uow.Repository<RefreshToken>().Update(token);
            }

            return await _uow.CompleteAsync() > 0;
        }

        public async Task<AuthResponseDto?> GoogleAuthAsync(GoogleAuthDto dto, string? ipAddress = null)
        {
            var email = dto.Email.Trim().ToLowerInvariant();
            var name = dto.FullName.Trim();
            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(name))
                return null;

            var user = await FindUserByEmailAsync(email);
            if (user == null)
            {
                user = new User
                {
                    Full_Name = name,
                    Email = email,
                    PasswordHash = _passwordHasher.HashPassword(GenerateSecureToken()),
                    Role = dto.Role == UserRole.Doctor ? UserRole.Doctor : UserRole.Patient,
                    Created_at = DateTime.UtcNow
                };

                await _uow.Repository<User>().AddAsync(user);
                await _uow.CompleteAsync();

                if (user.Role == UserRole.Doctor)
                {
                    await _uow.Repository<Doctor>().AddAsync(new Doctor
                    {
                        User_id = user.User_id,
                        User = user,
                        Specialization = string.IsNullOrWhiteSpace(dto.Specialization) ? "Cardiology" : dto.Specialization.Trim(),
                        License_number = string.IsNullOrWhiteSpace(dto.LicenseNumber) ? $"GOOGLE-{user.User_id}" : dto.LicenseNumber.Trim(),
                        Availability_status = "Available"
                    });
                }
                else
                {
                    await _uow.Repository<Patient>().AddAsync(new Patient
                    {
                        User_id = user.User_id,
                        User = user
                    });
                }

                await _uow.CompleteAsync();
                user = await FindUserByEmailAsync(email);
            }

            return user == null ? null : await CreateAuthResponseAsync(user, ipAddress);
        }

        private async Task<AuthResponseDto> CreateAuthResponseAsync(User user, string? ipAddress, RefreshToken? rotatedToken = null)
        {
            var accessToken = _tokenService.CreateAccessToken(user);
            var rawRefreshToken = GenerateSecureToken();
            var refreshTokenHash = HashRefreshToken(rawRefreshToken);
            var expiresAt = DateTime.UtcNow.AddDays(GetRefreshTokenDays());

            var refreshToken = new RefreshToken
            {
                User_id = user.User_id,
                Token_hash = refreshTokenHash,
                Jwt_id = accessToken.JwtId,
                Expires_at = expiresAt,
                Created_by_ip = ipAddress,
                Created_at = DateTime.UtcNow
            };

            if (rotatedToken != null)
                rotatedToken.Replaced_by_token_hash = refreshTokenHash;

            await _uow.Repository<RefreshToken>().AddAsync(refreshToken);
            await _uow.CompleteAsync();

            return new AuthResponseDto
            {
                Token = accessToken.Token,
                RefreshToken = rawRefreshToken,
                TokenExpiresAt = accessToken.ExpiresAt,
                RefreshTokenExpiresAt = expiresAt,
                UserId = user.User_id,
                PatientId = user.Patient?.Patient_id,
                DoctorId = user.Doctor?.Doctor_id,
                Email = user.Email,
                Role = user.Role.ToString(),
                FullName = user.Full_Name
            };
        }

        private async Task<User?> FindUserByEmailAsync(string email)
            => (await _uow.Repository<User>().FindAsync(
                x => x.Email == email,
                x => x.Patient!,
                x => x.Doctor!)).FirstOrDefault();

        private static string GenerateSecureToken()
        {
            var randomBytes = RandomNumberGenerator.GetBytes(64);
            return Convert.ToBase64String(randomBytes);
        }

        private static string HashRefreshToken(string token)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(token));
            return Convert.ToHexString(bytes);
        }

        private int GetRefreshTokenDays()
        {
            var configured = _configuration["JWT:RefreshTokenDays"];
            return int.TryParse(configured, out var days) && days > 0 ? days : 14;
        }
    }
}
