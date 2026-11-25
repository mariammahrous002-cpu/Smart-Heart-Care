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
    public class EmergencyAlertsController : ControllerBase
    {
        private readonly IEmergencyAlertService _emergencyAlertService;

        public EmergencyAlertsController(IEmergencyAlertService emergencyAlertService)
        {
            _emergencyAlertService = emergencyAlertService;
        }

        [HttpGet]
        public async Task<IActionResult> GetVisible()
        {
            var alerts = await _emergencyAlertService.GetVisibleAsync(User.GetUserId(), User.GetRole());
            return Ok(ApiResponse<IEnumerable<EmergencyAlertDto>>.Ok(alerts));
        }

        [Authorize(Roles = "Patient")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateEmergencyAlertDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid emergency alert data."));

            var alert = await _emergencyAlertService.CreateAsync(dto, User.GetUserId());
            return alert == null
                ? BadRequest(ApiResponse.Fail("Could not create emergency alert. Patient profile not found."))
                : StatusCode(201, ApiResponse<EmergencyAlertDto>.Ok(alert, "Emergency alert sent successfully."));
        }

        [Authorize(Roles = "Doctor,Admin")]
        [HttpPatch("{id:int}/handled")]
        public async Task<IActionResult> MarkHandled(int id)
        {
            var result = await _emergencyAlertService.MarkHandledAsync(id, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Emergency alert marked as handled."))
                : NotFound(ApiResponse.Fail("Emergency alert not found or access denied."));
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _emergencyAlertService.DeleteAsync(id, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Emergency alert deleted successfully."))
                : NotFound(ApiResponse.Fail("Emergency alert not found or access denied."));
        }
    }
}
