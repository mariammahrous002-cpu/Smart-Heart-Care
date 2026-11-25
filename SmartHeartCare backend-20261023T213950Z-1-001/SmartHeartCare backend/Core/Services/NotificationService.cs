using AutoMapper;
using Domain.Contracts;
using Domain.Entities;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Services
{
    public class NotificationService : INotificationService
    {
        private readonly IUnitOfWork _uow;
        private readonly IMapper _mapper;

        public NotificationService(IUnitOfWork uow, IMapper mapper)
        {
            _uow = uow;
            _mapper = mapper;
        }

        public async Task<IEnumerable<NotificationDto>> GetUserNotifications(int currentUserId)
        {
            var notifications = await _uow.Repository<Notification>().FindAsync(x => x.User_id == currentUserId);
            return _mapper.Map<IEnumerable<NotificationDto>>(notifications.OrderByDescending(n => n.Created_at));
        }

        public async Task<NotificationDto?> CreateForUserAsync(CreateNotificationDto dto)
        {
            var user = await _uow.Repository<User>().GetByIdAsync(dto.UserId);
            if (user == null)
                return null;

            var notification = new Notification
            {
                User_id = dto.UserId,
                Title = dto.Title.Trim(),
                Message = dto.Message,
                Type = dto.Type,
                Is_read = false,
                Created_at = DateTime.UtcNow
            };

            await _uow.Repository<Notification>().AddAsync(notification);
            await _uow.CompleteAsync();
            return _mapper.Map<NotificationDto>(notification);
        }

        public async Task<bool> MarkAsReadAsync(int notificationId, int currentUserId)
        {
            var notification = (await _uow.Repository<Notification>().FindAsync(x => x.Notification_id == notificationId && x.User_id == currentUserId)).FirstOrDefault();
            if (notification == null)
                return false;

            notification.Is_read = true;
            _uow.Repository<Notification>().Update(notification);
            return await _uow.CompleteAsync() > 0;
        }

        public async Task<int> MarkAllAsReadAsync(int currentUserId)
        {
            var notifications = (await _uow.Repository<Notification>().FindAsync(x => x.User_id == currentUserId && !x.Is_read)).ToList();
            foreach (var notification in notifications)
            {
                notification.Is_read = true;
                _uow.Repository<Notification>().Update(notification);
            }

            return await _uow.CompleteAsync();
        }

        public async Task<bool> DeleteAsync(int notificationId, int currentUserId)
        {
            var notification = (await _uow.Repository<Notification>().FindAsync(x => x.Notification_id == notificationId && x.User_id == currentUserId)).FirstOrDefault();
            if (notification == null)
                return false;

            _uow.Repository<Notification>().Delete(notification);
            return await _uow.CompleteAsync() > 0;
        }
    }
}
