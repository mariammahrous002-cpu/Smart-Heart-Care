namespace Shared.Dtos
{
    public class ChatMessageDto
    {
        public int Id { get; set; }
        public string MessageText { get; set; } = string.Empty;
        public DateTime SentAt { get; set; }
        public int SenderId { get; set; }
        public int ReceiverId { get; set; }
        public string SenderName { get; set; } = string.Empty;
        public string ReceiverName { get; set; } = string.Empty;
        public bool IsRead { get; set; }
        public DateTime? SeenAt { get; set; }
    }
}
