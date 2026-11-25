using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Presentation.Extensions;
using ServicesAbstraction.Contracts;
using Shared.Dtos;
using System.Security.Claims;

namespace Presentation.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class BloodRequestsController : ControllerBase
    {
        private readonly IBloodRequestService _bloodRequestService;

        public BloodRequestsController(IBloodRequestService bloodRequestService)
        {
            _bloodRequestService = bloodRequestService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var requests = await _bloodRequestService.GetAllAsync();
            return Ok(ApiResponse<IEnumerable<BloodRequestDto>>.Ok(requests));
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateBloodRequestDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid blood request data."));

            var fullName = User.FindFirstValue(ClaimTypes.Name) ?? string.Empty;
            var request = await _bloodRequestService.CreateAsync(dto, User.GetUserId(), fullName);
            return StatusCode(201, ApiResponse<BloodRequestDto>.Ok(request, "Blood request published successfully."));
        }

        [Authorize(Roles = "Doctor,Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _bloodRequestService.DeleteAsync(id);
            return deleted
                ? Ok(ApiResponse.Ok("Blood request deleted successfully."))
                : NotFound(ApiResponse.Fail("Blood request not found."));
        }
    }
}
