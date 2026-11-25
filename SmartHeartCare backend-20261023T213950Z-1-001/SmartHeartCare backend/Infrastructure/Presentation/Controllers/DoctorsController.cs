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
    public class DoctorsController : ControllerBase
    {
        private readonly IDoctorService _doctorService;

        public DoctorsController(IDoctorService doctorService)
        {
            _doctorService = doctorService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllDoctors()
        {
            var doctors = await _doctorService.GetAllAsync();
            return Ok(ApiResponse<IEnumerable<DoctorDto>>.Ok(doctors));
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var doctor = await _doctorService.GetByIdAsync(id);
            return doctor == null
                ? NotFound(ApiResponse.Fail("Doctor not found."))
                : Ok(ApiResponse<DoctorDto>.Ok(doctor));
        }

        [HttpGet("me")]
        [Authorize(Roles = "Doctor")]
        public async Task<IActionResult> GetMe()
        {
            var doctor = await _doctorService.GetByUserIdAsync(User.GetUserId());
            return doctor == null
                ? NotFound(ApiResponse.Fail("Doctor profile not found."))
                : Ok(ApiResponse<DoctorDto>.Ok(doctor));
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateDoctorDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid doctor data."));

            var doctor = await _doctorService.CreateAsync(dto);
            return doctor == null
                ? BadRequest(ApiResponse.Fail("Email already exists."))
                : CreatedAtAction(nameof(GetById), new { id = doctor.Id }, ApiResponse<DoctorDto>.Ok(doctor, "Doctor created successfully."));
        }

        [Authorize(Roles = "Doctor,Admin")]
        [HttpPatch("{id:int}/availability")]
        public async Task<IActionResult> UpdateAvailability(int id, [FromBody] UpdateDoctorAvailabilityDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid availability status."));

            var result = await _doctorService.UpdateAvailabilityAsync(id, dto.AvailabilityStatus, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Doctor availability updated successfully."))
                : BadRequest(ApiResponse.Fail("Doctor not found or access denied."));
        }


        [HttpGet("{id:int}/working-hours")]
        public async Task<IActionResult> GetWorkingHours(int id)
        {
            var hours = await _doctorService.GetWorkingHoursAsync(id);
            return Ok(ApiResponse<IEnumerable<DoctorWorkingHourDto>>.Ok(hours));
        }

        [Authorize(Roles = "Doctor,Admin")]
        [HttpPost("{id:int}/working-hours")]
        public async Task<IActionResult> AddWorkingHour(int id, [FromBody] UpsertDoctorWorkingHourDto dto)
        {
            var hour = await _doctorService.AddWorkingHourAsync(id, dto, User.GetUserId(), User.GetRole());
            return hour == null
                ? BadRequest(ApiResponse.Fail("Could not add working hour. Check access, time range, and overlapping slots."))
                : StatusCode(201, ApiResponse<DoctorWorkingHourDto>.Ok(hour, "Working hour added successfully."));
        }

        [Authorize(Roles = "Doctor,Admin")]
        [HttpPut("{id:int}/working-hours/{workingHourId:int}")]
        public async Task<IActionResult> UpdateWorkingHour(int id, int workingHourId, [FromBody] UpsertDoctorWorkingHourDto dto)
        {
            var result = await _doctorService.UpdateWorkingHourAsync(id, workingHourId, dto, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Working hour updated successfully."))
                : BadRequest(ApiResponse.Fail("Working hour not found, invalid, overlapping, or access denied."));
        }

        [Authorize(Roles = "Doctor,Admin")]
        [HttpDelete("{id:int}/working-hours/{workingHourId:int}")]
        public async Task<IActionResult> DeleteWorkingHour(int id, int workingHourId)
        {
            var result = await _doctorService.DeleteWorkingHourAsync(id, workingHourId, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Working hour deleted successfully."))
                : NotFound(ApiResponse.Fail("Working hour not found or access denied."));
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _doctorService.DeleteAsync(id);
            return result
                ? Ok(ApiResponse.Ok("Doctor deleted successfully."))
                : NotFound(ApiResponse.Fail("Doctor not found."));
        }
    }
}
