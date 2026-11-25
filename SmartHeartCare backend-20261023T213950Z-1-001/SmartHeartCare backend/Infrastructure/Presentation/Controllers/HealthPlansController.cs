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
    public class HealthPlansController : ControllerBase
    {
        private readonly IHealthPlanService _healthPlanService;

        public HealthPlansController(IHealthPlanService healthPlanService)
        {
            _healthPlanService = healthPlanService;
        }

        [HttpGet]
        public async Task<IActionResult> GetVisible()
        {
            var plans = await _healthPlanService.GetVisibleAsync(User.GetUserId(), User.GetRole());
            return Ok(ApiResponse<IEnumerable<HealthPlanDto>>.Ok(plans));
        }

        [HttpGet("patient/{patientId:int}")]
        public async Task<IActionResult> GetForPatient(int patientId)
        {
            var plans = await _healthPlanService.GetForPatientAsync(patientId, User.GetUserId(), User.GetRole());
            return Ok(ApiResponse<IEnumerable<HealthPlanDto>>.Ok(plans));
        }

        [Authorize(Roles = "Doctor,Admin")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateHealthPlanDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid health plan data."));

            var plan = await _healthPlanService.CreateAsync(dto, User.GetUserId(), User.GetRole());
            return plan == null
                ? BadRequest(ApiResponse.Fail("Could not create health plan. Patient access may be denied."))
                : StatusCode(201, ApiResponse<HealthPlanDto>.Ok(plan, "Health plan created successfully."));
        }

        [Authorize(Roles = "Doctor,Admin")]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateHealthPlanDto dto)
        {
            var result = await _healthPlanService.UpdateAsync(id, dto, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Health plan updated successfully."))
                : BadRequest(ApiResponse.Fail("Health plan not found or access denied."));
        }

        [Authorize(Roles = "Doctor,Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _healthPlanService.DeleteAsync(id, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Health plan deleted successfully."))
                : NotFound(ApiResponse.Fail("Health plan not found or access denied."));
        }
    }
}
