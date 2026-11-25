using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class UpdatePatientProfileDto
    {
        [MaxLength(100)]
        public string? FullName { get; set; }

        [Phone]
        public string? Phone { get; set; }

        public DateTime? BirthDate { get; set; }
        public string? BloodType { get; set; }
    }
}
