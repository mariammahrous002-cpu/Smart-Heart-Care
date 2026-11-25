using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;

namespace Shared.Dtos
{
    public class UploadMedicalTestDto
        {
            public int DoctorId { get; set; }

            public string TestType { get; set; } = string.Empty;

            public IFormFile? File { get; set; }
    }
}
