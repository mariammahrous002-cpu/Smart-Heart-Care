using Domain.Enums;
using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IAppointmentService
    {
        Task<IEnumerable<AppointmentDto>> GetVisibleAsync(int currentUserId, string currentRole);
        Task<IEnumerable<AppointmentSlotDto>> GetAvailableSlotsAsync(int doctorId, DateTime date, int slotMinutes = 30);
        Task<AppointmentDto?> GetByIdAsync(int id, int currentUserId, string currentRole);
        Task<AppointmentDto?> BookAsync(CreateAppointmentDto dto, int currentUserId);
        Task<bool> UpdateStatusAsync(int id, AppointmentStatus status, int currentUserId, string currentRole);
        Task<bool> DeleteAsync(int id, int currentUserId, string currentRole);
    }
}
