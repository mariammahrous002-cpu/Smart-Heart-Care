using Domain.Entities;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using ServicesAbstraction.Contracts;
using Shared.Dtos;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace Services
{
    public class TokenService : ITokenService
    {
        private readonly IConfiguration _configuration;

        public TokenService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string CreateToken(User user) => CreateAccessToken(user).Token;

        public AccessTokenResultDto CreateAccessToken(User user)
        {
            var jwtId = Guid.NewGuid().ToString("N");
            var expires = DateTime.UtcNow.AddMinutes(GetAccessTokenMinutes());

            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, user.User_id.ToString()),
                new(ClaimTypes.Email, user.Email),
                new(ClaimTypes.Role, user.Role.ToString()),
                new(ClaimTypes.Name, user.Full_Name),
                new(JwtRegisteredClaimNames.Jti, jwtId)
            };

            if (user.Patient != null)
                claims.Add(new Claim("patientId", user.Patient.Patient_id.ToString()));

            if (user.Doctor != null)
                claims.Add(new Claim("doctorId", user.Doctor.Doctor_id.ToString()));

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["JWT:Key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["JWT:Issuer"],
                audience: _configuration["JWT:Audience"],
                claims: claims,
                expires: expires,
                signingCredentials: creds);

            return new AccessTokenResultDto
            {
                Token = new JwtSecurityTokenHandler().WriteToken(token),
                ExpiresAt = expires,
                JwtId = jwtId
            };
        }

        private int GetAccessTokenMinutes()
        {
            var configuredMinutes = _configuration["JWT:AccessTokenMinutes"];
            if (int.TryParse(configuredMinutes, out var minutes) && minutes > 0)
                return minutes;

            var configuredDays = _configuration["JWT:DurationInDays"];
            if (double.TryParse(configuredDays, out var days) && days > 0)
                return (int)Math.Ceiling(days * 24 * 60);

            return 60;
        }
    }
}
