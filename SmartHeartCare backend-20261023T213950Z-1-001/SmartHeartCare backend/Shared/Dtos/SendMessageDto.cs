using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class SendMessageDto
    {
        // Ignored by the API. Sender is resolved from the JWT token.
        public int? SenderId { get; set; }

        [Required]
        public int ReceiverId { get; set; }

        [Required, MaxLength(2000)]
        public string MessageText { get; set; } = string.Empty;
    }
}
