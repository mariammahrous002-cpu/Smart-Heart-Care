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
    public class MedicationsController : ControllerBase
    {
        private readonly IMedicationService _medicationService;

        public MedicationsController(IMedicationService medicationService)
        {
            _medicationService = medicationService;
        }

        [Authorize(Roles = "Patient")]
        [HttpGet("me")]
        public async Task<IActionResult> GetMine()
        {
            var medications = await _medicationService.GetMineAsync(User.GetUserId());
            return Ok(ApiResponse<IEnumerable<MedicationDto>>.Ok(medications));
        }

        [HttpGet("patient/{patientId:int}")]
        public async Task<IActionResult> GetForPatient(int patientId)
        {
            var medications = await _medicationService.GetForPatientAsync(patientId, User.GetUserId(), User.GetRole());
            return Ok(ApiResponse<IEnumerable<MedicationDto>>.Ok(medications));
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateMedicationDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid medication data."));

            var medication = await _medicationService.CreateAsync(dto, User.GetUserId(), User.GetRole());
            return medication == null
                ? BadRequest(ApiResponse.Fail("Could not create medication. Check dates and patient access."))
                : StatusCode(201, ApiResponse<MedicationDto>.Ok(medication, "Medication created successfully."));
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateMedicationDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid medication data."));

            var result = await _medicationService.UpdateAsync(id, dto, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Medication updated successfully."))
                : BadRequest(ApiResponse.Fail("Medication not found, invalid dates, or access denied."));
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _medicationService.DeleteAsync(id, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Medication deleted successfully."))
                : NotFound(ApiResponse.Fail("Medication not found or access denied."));
        }
    }
}
