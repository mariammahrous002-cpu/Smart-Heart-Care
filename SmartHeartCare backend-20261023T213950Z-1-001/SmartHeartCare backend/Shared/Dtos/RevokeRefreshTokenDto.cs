using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class RevokeRefreshTokenDto
    {
        [Required]
        public string RefreshToken { get; set; } = string.Empty;
    }
}
