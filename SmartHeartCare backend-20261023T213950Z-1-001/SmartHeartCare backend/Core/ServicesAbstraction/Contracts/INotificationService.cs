using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface INotificationService
    {
        Task<IEnumerable<NotificationDto>> GetUserNotifications(int currentUserId);
        Task<NotificationDto?> CreateForUserAsync(CreateNotificationDto dto);
        Task<bool> MarkAsReadAsync(int notificationId, int currentUserId);
        Task<int> MarkAllAsReadAsync(int currentUserId);
        Task<bool> DeleteAsync(int notificationId, int currentUserId);
    }
}
