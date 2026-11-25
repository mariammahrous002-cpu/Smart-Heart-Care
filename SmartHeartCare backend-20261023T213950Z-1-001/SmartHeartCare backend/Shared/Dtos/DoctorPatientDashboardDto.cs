namespace Shared.Dtos
{
    public class DoctorPatientDashboardDto
    {
        public PatientDto Profile { get; set; } = new();
        public PatientDashboardDto Summary { get; set; } = new();
        public IEnumerable<AppointmentDto> Appointments { get; set; } = [];
        public IEnumerable<MedicationDto> Medications { get; set; } = [];
        public IEnumerable<VitalsLogDto> Vitals { get; set; } = [];
        public IEnumerable<MedicalTestDto> MedicalTests { get; set; } = [];
        public IEnumerable<HealthPlanDto> HealthPlans { get; set; } = [];
        public IEnumerable<BloodRequestDto> BloodRequests { get; set; } = [];
    }
}
