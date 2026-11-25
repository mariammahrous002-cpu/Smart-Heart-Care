using Domain.Enums;

namespace Domain.Entities
{
    public class Appointment : IAuditableEntity
    {
        public int App_id { get; set; }

        public int Patient_id { get; set; }
        public Patient Patient { get; set; } = null!;

        public int Doctor_id { get; set; }
        public Doctor Doctor { get; set; } = null!;

        public DateTime App_date { get; set; }

        public AppointmentStatus Status { get; set; } = AppointmentStatus.Pending;
        public DateTime? Reminder_sent_at { get; set; }

        public DateTime Created_at { get; set; } = DateTime.UtcNow;
        public DateTime? Updated_at { get; set; }
        public DateTime? Deleted_at { get; set; }
        public bool Is_deleted { get; set; }
    }
}
