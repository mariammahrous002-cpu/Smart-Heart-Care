using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Presentation.Extensions;
using ServicesAbstraction.Contracts;
using Shared.Dtos;

namespace Presentation.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class PatientsController : ControllerBase
    {
        private readonly IPatientService _patientService;

        public PatientsController(IPatientService patientService)
        {
            _patientService = patientService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var patients = await _patientService.GetAllAsync(User.GetUserId(), User.GetRole());
            return Ok(ApiResponse<IEnumerable<PatientDto>>.Ok(patients));
        }

        [HttpGet("me")]
        [Authorize(Roles = "Patient")]
        public async Task<IActionResult> GetMe()
        {
            var patient = await _patientService.GetMeAsync(User.GetUserId());
            return patient == null
                ? NotFound(ApiResponse.Fail("Patient profile not found."))
                : Ok(ApiResponse<PatientDto>.Ok(patient));
        }

        [HttpPut("me")]
        [Authorize(Roles = "Patient")]
        public async Task<IActionResult> UpdateMe([FromBody] UpdatePatientProfileDto dto)
        {
            var result = await _patientService.UpdateMeAsync(User.GetUserId(), dto);
            return result
                ? Ok(ApiResponse.Ok("Profile updated successfully."))
                : NotFound(ApiResponse.Fail("Patient profile not found."));
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var patient = await _patientService.GetByIdAsync(id, User.GetUserId(), User.GetRole());
            return patient == null
                ? NotFound(ApiResponse.Fail("Patient not found or access denied."))
                : Ok(ApiResponse<PatientDto>.Ok(patient));
        }
    }
}
