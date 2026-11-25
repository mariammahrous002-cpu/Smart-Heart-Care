namespace Shared.Dtos
{
    public class AccessTokenResultDto
    {
        public string Token { get; set; } = string.Empty;
        public DateTime ExpiresAt { get; set; }
        public string JwtId { get; set; } = string.Empty;
    }
}
