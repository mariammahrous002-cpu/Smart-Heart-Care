using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Presentation.Extensions;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Presentation.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class MedicalTestsController : ControllerBase
    {
        private readonly IMedicalTestService _medicalTestService;
        private readonly IWebHostEnvironment _environment;
        private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase)
        {
            ".pdf", ".jpg", ".jpeg", ".png", ".webp"
        };

        public MedicalTestsController(IMedicalTestService medicalTestService, IWebHostEnvironment environment)
        {
            _medicalTestService = medicalTestService;
            _environment = environment;
        }

        [HttpGet]
        public async Task<IActionResult> GetVisible()
        {
            var tests = await _medicalTestService.GetVisibleAsync(User.GetUserId(), User.GetRole());
            return Ok(ApiResponse<IEnumerable<MedicalTestDto>>.Ok(tests));
        }

        [HttpGet("patient/{patientId:int}")]
        public async Task<IActionResult> GetForPatient(int patientId)
        {
            var tests = await _medicalTestService.GetForPatientAsync(patientId, User.GetUserId(), User.GetRole());
            return Ok(ApiResponse<IEnumerable<MedicalTestDto>>.Ok(tests));
        }

        [Authorize(Roles = "Patient")]
        [HttpPost("upload")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(10 * 1024 * 1024)]
        public async Task<IActionResult> UploadByPatient([FromForm] UploadMedicalTestDto dto) // استخدمنا الـ DTO هنا
        {
            // بنتشيك على الـ DTO بدل الـ parameters المنفصلة
            if (dto.DoctorId <= 0 || string.IsNullOrWhiteSpace(dto.TestType))
                return BadRequest(ApiResponse.Fail("Doctor and test type are required."));

            if (dto.File == null || dto.File.Length == 0)
                return BadRequest(ApiResponse.Fail("Medical test file is required."));

            if (dto.File.Length > 10 * 1024 * 1024)
                return BadRequest(ApiResponse.Fail("File size cannot exceed 10 MB."));

            var extension = Path.GetExtension(dto.File.FileName);
            if (!AllowedExtensions.Contains(extension))
                return BadRequest(ApiResponse.Fail("Only PDF, JPG, JPEG, PNG, and WEBP files are allowed."));

            var webRoot = _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot");
            var uploadsFolder = Path.Combine(webRoot, "uploads", "medical-tests");
            Directory.CreateDirectory(uploadsFolder);

            var storedFileName = $"{Guid.NewGuid():N}{extension}";
            var physicalPath = Path.Combine(uploadsFolder, storedFileName);

            await using (var stream = System.IO.File.Create(physicalPath))
            {
                await dto.File.CopyToAsync(stream);
            }

            var relativePath = $"/uploads/medical-tests/{storedFileName}";

            // تمرير البيانات من الـ dto للمواصفات (Service)
            var test = await _medicalTestService.CreateByPatientAsync(dto.DoctorId, dto.TestType, relativePath, User.GetUserId());

            if (test == null)
            {
                System.IO.File.Delete(physicalPath);
                return BadRequest(ApiResponse.Fail("Could not create medical test. Doctor or patient profile was not found."));
            }

            return StatusCode(201, ApiResponse<MedicalTestDto>.Ok(test, "Medical test uploaded successfully."));
        }

        [Authorize(Roles = "Doctor,Admin")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateMedicalTestDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid medical test data."));

            var test = await _medicalTestService.CreateAsync(dto, User.GetUserId(), User.GetRole());
            return test == null
                ? BadRequest(ApiResponse.Fail("Could not create medical test. Patient access may be denied."))
                : StatusCode(201, ApiResponse<MedicalTestDto>.Ok(test, "Medical test created successfully."));
        }

        [Authorize(Roles = "Doctor,Admin")]
        [HttpPatch("{id:int}/notes")]
        public async Task<IActionResult> UpdateNotes(int id, [FromBody] UpdateMedicalTestNotesDto dto)
        {
            var result = await _medicalTestService.UpdateNotesAsync(id, dto, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Medical test notes updated successfully."))
                : BadRequest(ApiResponse.Fail("Medical test not found or access denied."));
        }

        [Authorize(Roles = "Doctor,Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _medicalTestService.DeleteAsync(id, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Medical test deleted successfully."))
                : NotFound(ApiResponse.Fail("Medical test not found or access denied."));
        }
    }
}
