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
    public class VitalsController : ControllerBase
    {
        private readonly IVitalsService _vitalsService;

        public VitalsController(IVitalsService vitalsService)
        {
            _vitalsService = vitalsService;
        }

        [Authorize(Roles = "Patient")]
        [HttpGet("me")]
        public async Task<IActionResult> GetMine()
        {
            var logs = await _vitalsService.GetMineAsync(User.GetUserId());
            return Ok(ApiResponse<IEnumerable<VitalsLogDto>>.Ok(logs));
        }

        [HttpGet("patient/{patientId:int}")]
        public async Task<IActionResult> GetForPatient(int patientId)
        {
            var logs = await _vitalsService.GetForPatientAsync(patientId, User.GetUserId(), User.GetRole());
            return Ok(ApiResponse<IEnumerable<VitalsLogDto>>.Ok(logs));
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateVitalsLogDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid vitals data."));

            var log = await _vitalsService.CreateAsync(dto, User.GetUserId(), User.GetRole());
            return log == null
                ? BadRequest(ApiResponse.Fail("Could not create vitals log. Check patient access and provided values."))
                : StatusCode(201, ApiResponse<VitalsLogDto>.Ok(log, "Vitals log created successfully."));
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _vitalsService.DeleteAsync(id, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Vitals log deleted successfully."))
                : NotFound(ApiResponse.Fail("Vitals log not found or access denied."));
        }
    }
}
