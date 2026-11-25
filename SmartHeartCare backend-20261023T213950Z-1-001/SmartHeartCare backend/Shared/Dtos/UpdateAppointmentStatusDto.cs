using Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class UpdateAppointmentStatusDto
    {
        [Required]
        public AppointmentStatus Status { get; set; }
    }
}
