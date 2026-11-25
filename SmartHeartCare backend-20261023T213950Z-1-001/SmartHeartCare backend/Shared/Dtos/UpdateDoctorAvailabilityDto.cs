using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class UpdateDoctorAvailabilityDto
    {
        [Required, MaxLength(50)]
        public string AvailabilityStatus { get; set; } = "Available";
    }
}
