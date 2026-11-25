using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IChatService
    {
        Task<IEnumerable<ChatConversationDto>> GetConversationsAsync(int currentUserId);
        Task<IEnumerable<ChatMessageDto>> GetConversationAsync(int currentUserId, int otherUserId);
        Task<ChatMessageDto?> SendMessageAsync(SendMessageDto dto, int currentUserId);
        Task<int> MarkConversationAsReadAsync(int currentUserId, int otherUserId);
    }
}
