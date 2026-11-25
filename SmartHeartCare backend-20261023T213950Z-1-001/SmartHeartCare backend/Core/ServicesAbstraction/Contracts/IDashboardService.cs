using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IDashboardService
    {
        Task<AdminDashboardDto> GetAdminDashboardAsync();
        Task<PatientDashboardDto?> GetPatientDashboardAsync(int currentUserId);
        Task<DoctorDashboardDto?> GetDoctorDashboardAsync(int currentUserId);
        Task<DoctorPatientDashboardDto?> GetDoctorPatientDashboardAsync(int currentUserId, string query);
    }
}
