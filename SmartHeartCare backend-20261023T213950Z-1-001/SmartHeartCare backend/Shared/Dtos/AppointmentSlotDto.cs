namespace Shared.Dtos
{
    public class AppointmentSlotDto
    {
        public int DoctorId { get; set; }
        public DateTime SlotStart { get; set; }
        public DateTime SlotEnd { get; set; }
        public bool IsAvailable { get; set; }
    }
}
