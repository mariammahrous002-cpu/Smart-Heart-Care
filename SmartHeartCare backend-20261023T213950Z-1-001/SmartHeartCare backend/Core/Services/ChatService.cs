using AutoMapper;
using Domain.Contracts;
using Domain.Entities;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Services
{
    public class ChatService : IChatService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;

        public ChatService(IUnitOfWork uow, IMapper mapper)
        {
            _uow = uow;
            _mapper = mapper;
        }

        public async Task<IEnumerable<ChatConversationDto>> GetConversationsAsync(int currentUserId)
        {
            var currentUser = await _uow.Repository<User>().GetByIdAsync(currentUserId);
            if (currentUser == null)
                return [];

            var messages = await _uow.Repository<ChatMessage>().FindAsync(
                x => x.Sender_id == currentUserId || x.Receiver_id == currentUserId,
                x => x.Sender,
                x => x.Receiver);

            return messages
                .GroupBy(m => m.Sender_id == currentUserId ? m.Receiver_id : m.Sender_id)
                .Select(group =>
                {
                    var last = group.OrderByDescending(m => m.Sent_at).First();
                    var other = last.Sender_id == currentUserId ? last.Receiver : last.Sender;

                    return new ChatConversationDto
                    {
                        OtherUserId = other.User_id,
                        OtherUserName = other.Full_Name,
                        OtherUserRole = other.Role.ToString(),
                        LastMessage = last.Message_text,
                        LastMessageAt = last.Sent_at,
                        UnreadCount = group.Count(m => m.Receiver_id == currentUserId && !m.Is_read)
                    };
                })
                .OrderByDescending(x => x.LastMessageAt)
                .ToList();
        }

        public async Task<IEnumerable<ChatMessageDto>> GetConversationAsync(int currentUserId, int otherUserId)
        {
            if (currentUserId == otherUserId)
                return [];

            var otherUser = await _uow.Repository<User>().GetByIdAsync(otherUserId);
            if (otherUser == null)
                return [];

            var messages = await _uow.Repository<ChatMessage>().FindAsync(
                x => (x.Sender_id == currentUserId && x.Receiver_id == otherUserId) ||
                     (x.Sender_id == otherUserId && x.Receiver_id == currentUserId),
                x => x.Sender,
                x => x.Receiver);

            return _mapper.Map<IEnumerable<ChatMessageDto>>(messages.OrderBy(m => m.Sent_at));
        }

        public async Task<ChatMessageDto?> SendMessageAsync(SendMessageDto dto, int currentUserId)
        {
            if (dto.ReceiverId == currentUserId || string.IsNullOrWhiteSpace(dto.MessageText))
                return null;

            var sender = await _uow.Repository<User>().GetByIdAsync(currentUserId);
            var receiver = await _uow.Repository<User>().GetByIdAsync(dto.ReceiverId);
            if (sender == null || receiver == null)
                return null;

            var message = new ChatMessage
            {
                Sender_id = currentUserId,
                Receiver_id = dto.ReceiverId,
                Message_text = dto.MessageText.Trim(),
                Sent_at = DateTime.UtcNow,
                Is_read = false
            };

            await _uow.Repository<ChatMessage>().AddAsync(message);
            await _uow.CompleteAsync();

            await _uow.Repository<Notification>().AddAsync(new Notification
            {
                User_id = dto.ReceiverId,
                Title = "New message",
                Message = $"You have a new message from {sender.Full_Name}.",
                Type = "Chat",
                Created_at = DateTime.UtcNow
            });
            await _uow.CompleteAsync();

            message.Sender = sender;
            message.Receiver = receiver;
            return _mapper.Map<ChatMessageDto>(message);
        }

        public async Task<int> MarkConversationAsReadAsync(int currentUserId, int otherUserId)
        {
            var unread = (await _uow.Repository<ChatMessage>().FindAsync(x =>
                x.Sender_id == otherUserId &&
                x.Receiver_id == currentUserId &&
                !x.Is_read)).ToList();

            foreach (var message in unread)
            {
                message.Is_read = true;
                message.Seen_at = DateTime.UtcNow;
                _uow.Repository<ChatMessage>().Update(message);
            }

            return await _uow.CompleteAsync();
        }
    }
}
