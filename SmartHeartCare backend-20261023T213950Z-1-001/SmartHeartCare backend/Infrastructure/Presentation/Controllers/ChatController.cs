using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Presentation.Extensions;
using Presentation.Hubs;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Presentation.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ChatController : ControllerBase
    {
        private readonly IChatService _chatService;
        private readonly IHubContext<ChatHub> _chatHub;

        public ChatController(IChatService chatService, IHubContext<ChatHub> chatHub)
        {
            _chatService = chatService;
            _chatHub = chatHub;
        }

        [HttpGet("conversations")]
        public async Task<IActionResult> GetConversations()
        {
            var conversations = await _chatService.GetConversationsAsync(User.GetUserId());
            return Ok(ApiResponse<IEnumerable<ChatConversationDto>>.Ok(conversations));
        }

        [HttpPost("send")]
        public async Task<IActionResult> SendMessage([FromBody] SendMessageDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid message data."));

            var message = await _chatService.SendMessageAsync(dto, User.GetUserId());
            if (message == null)
                return BadRequest(ApiResponse.Fail("Failed to send message. Receiver might not exist."));

            var currentUserId = User.GetUserId().ToString();
            var receiverId = message.ReceiverId.ToString();
            var group = ChatHub.GetConversationGroup(currentUserId, receiverId);
            await _chatHub.Clients.Group(group).SendAsync("MessageReceived", message);
            await _chatHub.Clients.User(receiverId).SendAsync("MessageReceived", message);

            return StatusCode(201, ApiResponse<ChatMessageDto>.Ok(message, "Message sent successfully."));
        }

        [HttpGet("conversation/{otherUserId:int}")]
        public async Task<IActionResult> GetConversation(int otherUserId)
        {
            var messages = await _chatService.GetConversationAsync(User.GetUserId(), otherUserId);
            return Ok(ApiResponse<IEnumerable<ChatMessageDto>>.Ok(messages));
        }

        [HttpPatch("conversation/{otherUserId:int}/read")]
        public async Task<IActionResult> MarkConversationAsRead(int otherUserId)
        {
            var count = await _chatService.MarkConversationAsReadAsync(User.GetUserId(), otherUserId);
            return Ok(ApiResponse<int>.Ok(count, "Conversation marked as read."));
        }
    }
}
