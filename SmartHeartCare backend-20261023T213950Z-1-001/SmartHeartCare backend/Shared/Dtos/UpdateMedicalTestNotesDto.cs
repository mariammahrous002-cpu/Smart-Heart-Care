using System.ComponentModel.DataAnnotations;

namespace Shared.Dtos
{
    public class UpdateMedicalTestNotesDto
    {
        [MaxLength(2000)]
        public string? DoctorNotes { get; set; }
    }
}
