using Shared.Dtos;

namespace ServicesAbstraction.Contracts
{
    public interface IMedicationService
    {
        Task<IEnumerable<MedicationDto>> GetMineAsync(int currentUserId);
        Task<IEnumerable<MedicationDto>> GetForPatientAsync(int patientId, int currentUserId, string currentRole);
        Task<MedicationDto?> CreateAsync(CreateMedicationDto dto, int currentUserId, string currentRole);
        Task<bool> UpdateAsync(int medicationId, UpdateMedicationDto dto, int currentUserId, string currentRole);
        Task<bool> DeleteAsync(int medicationId, int currentUserId, string currentRole);
    }
}
