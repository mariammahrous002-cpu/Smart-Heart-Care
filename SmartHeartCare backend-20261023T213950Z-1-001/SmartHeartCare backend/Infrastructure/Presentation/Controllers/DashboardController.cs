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
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardService _dashboardService;

        public DashboardController(IDashboardService dashboardService)
        {
            _dashboardService = dashboardService;
        }

        [Authorize(Roles = "Patient")]
        [HttpGet("patient")]
        public async Task<IActionResult> GetPatientDashboard()
        {
            var dashboard = await _dashboardService.GetPatientDashboardAsync(User.GetUserId());
            return dashboard == null
                ? NotFound(ApiResponse.Fail("Patient dashboard was not found."))
                : Ok(ApiResponse<PatientDashboardDto>.Ok(dashboard));
        }

        [Authorize(Roles = "Doctor")]
        [HttpGet("doctor")]
        public async Task<IActionResult> GetDoctorDashboard()
        {
            var dashboard = await _dashboardService.GetDoctorDashboardAsync(User.GetUserId());
            return dashboard == null
                ? NotFound(ApiResponse.Fail("Doctor dashboard was not found."))
                : Ok(ApiResponse<DoctorDashboardDto>.Ok(dashboard));
        }

        [Authorize(Roles = "Doctor")]
        [HttpGet("doctor/patient")]
        public async Task<IActionResult> GetDoctorPatientDashboard([FromQuery] string query)
        {
            if (string.IsNullOrWhiteSpace(query))
                return BadRequest(ApiResponse.Fail("Patient name or ID is required."));

            var dashboard = await _dashboardService.GetDoctorPatientDashboardAsync(User.GetUserId(), query);
            return dashboard == null
                ? NotFound(ApiResponse.Fail("Patient was not found."))
                : Ok(ApiResponse<DoctorPatientDashboardDto>.Ok(dashboard));
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("admin")]
        public async Task<IActionResult> GetAdminDashboard()
        {
            var dashboard = await _dashboardService.GetAdminDashboardAsync();
            return Ok(ApiResponse<AdminDashboardDto>.Ok(dashboard));
        }
    }
}
