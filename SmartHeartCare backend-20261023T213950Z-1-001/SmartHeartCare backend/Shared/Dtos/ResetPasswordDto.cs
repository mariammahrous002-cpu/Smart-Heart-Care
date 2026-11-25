using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class ResetPasswordDto
    {
        [Required, EmailAddress, MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required, MinLength(8)]
        public string NewPassword { get; set; } = string.Empty;

        [Required, Compare(nameof(NewPassword), ErrorMessage = "Confirm password must match new password.")]
        public string ConfirmNewPassword { get; set; } = string.Empty;
    }
}
