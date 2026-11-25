using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class CreateAppointmentDto
    {
        [Required]
        public int DoctorId { get; set; }

        // Ignored for patient users. The API resolves the patient from the JWT token.
        public int? PatientId { get; set; }

        [Required]
        public DateTime AppDate { get; set; }
    }
}
