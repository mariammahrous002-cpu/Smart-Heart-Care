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
    public class AppointmentsController : ControllerBase
    {
        private readonly IAppointmentService _appointmentService;

        public AppointmentsController(IAppointmentService appointmentService)
        {
            _appointmentService = appointmentService;
        }

        [HttpGet]
        public async Task<IActionResult> GetVisible()
        {
            var appointments = await _appointmentService.GetVisibleAsync(User.GetUserId(), User.GetRole());
            return Ok(ApiResponse<IEnumerable<AppointmentDto>>.Ok(appointments));
        }

        [HttpGet("doctors/{doctorId:int}/available-slots")]
        public async Task<IActionResult> GetAvailableSlots(int doctorId, [FromQuery] DateTime date, [FromQuery] int slotMinutes = 30)
        {
            if (date == default)
                return BadRequest(ApiResponse.Fail("Date query parameter is required."));

            var slots = await _appointmentService.GetAvailableSlotsAsync(doctorId, date, slotMinutes);
            return Ok(ApiResponse<IEnumerable<AppointmentSlotDto>>.Ok(slots));
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var appointment = await _appointmentService.GetByIdAsync(id, User.GetUserId(), User.GetRole());
            return appointment == null
                ? NotFound(ApiResponse.Fail("Appointment not found or you do not have access."))
                : Ok(ApiResponse<AppointmentDto>.Ok(appointment));
        }

        [Authorize(Roles = "Patient")]
        [HttpPost]
        public async Task<IActionResult> Book([FromBody] CreateAppointmentDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid appointment data."));

            var appointment = await _appointmentService.BookAsync(dto, User.GetUserId());
            return appointment == null
                ? BadRequest(ApiResponse.Fail("Invalid appointment date, doctor not found, or slot already booked."))
                : CreatedAtAction(nameof(GetById), new { id = appointment.Id }, ApiResponse<AppointmentDto>.Ok(appointment, "Appointment booked successfully."));
        }

        [HttpPatch("{id:int}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateAppointmentStatusDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ApiResponse.Fail("Invalid appointment status."));

            var result = await _appointmentService.UpdateStatusAsync(id, dto.Status, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Appointment status updated successfully."))
                : BadRequest(ApiResponse.Fail("Appointment not found or status change is not allowed."));
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _appointmentService.DeleteAsync(id, User.GetUserId(), User.GetRole());
            return result
                ? Ok(ApiResponse.Ok("Appointment deleted successfully."))
                : NotFound(ApiResponse.Fail("Appointment not found."));
        }
    }
}
