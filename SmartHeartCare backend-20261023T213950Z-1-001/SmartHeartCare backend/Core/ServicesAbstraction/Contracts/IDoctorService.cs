using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IDoctorService
    {
        Task<IEnumerable<DoctorDto>> GetAllAsync();
        Task<DoctorDto?> GetByIdAsync(int id);
        Task<DoctorDto?> GetByUserIdAsync(int userId);
        Task<DoctorDto?> CreateAsync(CreateDoctorDto dto);
        Task<bool> UpdateAvailabilityAsync(int doctorId, string availabilityStatus, int currentUserId, string currentRole);
        Task<IEnumerable<DoctorWorkingHourDto>> GetWorkingHoursAsync(int doctorId);
        Task<DoctorWorkingHourDto?> AddWorkingHourAsync(int doctorId, UpsertDoctorWorkingHourDto dto, int currentUserId, string currentRole);
        Task<bool> UpdateWorkingHourAsync(int doctorId, int workingHourId, UpsertDoctorWorkingHourDto dto, int currentUserId, string currentRole);
        Task<bool> DeleteWorkingHourAsync(int doctorId, int workingHourId, int currentUserId, string currentRole);
        Task<bool> DeleteAsync(int doctorId);
    }
}
