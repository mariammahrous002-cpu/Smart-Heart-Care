using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class CreateEmergencyAlertDto
    {
        [Range(-90, 90)]
        public decimal? Latitude { get; set; }

        [Range(-180, 180)]
        public decimal? Longitude { get; set; }
    }
}
