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
    public class NotificationsController : ControllerBase
    {
        private readonly INotificationService _notificationService;
        private readonly IHubContext<NotificationHub> _notificationHub;

        public NotificationsController(INotificationService notificationService, IHubContext<NotificationHub> notificationHub)
        {
            _notificationService = notificationService;
            _notificationHub = notificationHub;
        }

        [HttpGet]
        public async Task<IActionResult> GetMine()
        {
            var notifications = await _notificationService.GetUserNotifications(User.GetUserId());
            return Ok(ApiResponse<IEnumerable<NotificationDto>>.Ok(notifications));
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateNotificationDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid notification data."));

            var notification = await _notificationService.CreateForUserAsync(dto);
            if (notification == null)
                return BadRequest(ApiResponse.Fail("Target user not found."));

            await _notificationHub.Clients.User(dto.UserId.ToString()).SendAsync("NotificationReceived", notification);
            return StatusCode(201, ApiResponse<NotificationDto>.Ok(notification, "Notification created successfully."));
        }

        [HttpPatch("{id:int}/read")]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            var result = await _notificationService.MarkAsReadAsync(id, User.GetUserId());
            return result
                ? Ok(ApiResponse.Ok("Notification marked as read."))
                : NotFound(ApiResponse.Fail("Notification not found."));
        }

        [HttpPatch("read-all")]
        public async Task<IActionResult> MarkAllAsRead()
        {
            var count = await _notificationService.MarkAllAsReadAsync(User.GetUserId());
            return Ok(ApiResponse<int>.Ok(count, "All notifications marked as read."));
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _notificationService.DeleteAsync(id, User.GetUserId());
            return result
                ? Ok(ApiResponse.Ok("Notification deleted successfully."))
                : NotFound(ApiResponse.Fail("Notification not found."));
        }
    }
}
