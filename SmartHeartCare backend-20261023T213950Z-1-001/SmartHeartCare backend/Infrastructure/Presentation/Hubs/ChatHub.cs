using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace Presentation.Hubs
{
    [Authorize]
    public class ChatHub : Hub
    {
        public Task JoinConversation(string otherUserId)
        {
            var currentUserId = Context.UserIdentifier;
            if (string.IsNullOrWhiteSpace(currentUserId))
                return Task.CompletedTask;

            var group = GetConversationGroup(currentUserId, otherUserId);
            return Groups.AddToGroupAsync(Context.ConnectionId, group);
        }

        public Task LeaveConversation(string otherUserId)
        {
            var currentUserId = Context.UserIdentifier;
            if (string.IsNullOrWhiteSpace(currentUserId))
                return Task.CompletedTask;

            var group = GetConversationGroup(currentUserId, otherUserId);
            return Groups.RemoveFromGroupAsync(Context.ConnectionId, group);
        }

        public static string GetConversationGroup(string userId1, string userId2)
        {
            var ordered = new[] { userId1, userId2 }.OrderBy(x => int.TryParse(x, out var n) ? n : int.MaxValue).ToArray();
            return $"conversation:{ordered[0]}:{ordered[1]}";
        }
    }
}
