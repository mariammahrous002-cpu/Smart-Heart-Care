using AutoMapper;
using Domain.Entities;
using Shared.Dtos;

namespace Shared.Mapping
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<User, UserDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.User_id))
                .ForMember(dest => dest.FullName, opt => opt.MapFrom(src => src.Full_Name))
                .ForMember(dest => dest.Role, opt => opt.MapFrom(src => src.Role.ToString()));

            CreateMap<Doctor, DoctorDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Doctor_id))
                .ForMember(dest => dest.UserId, opt => opt.MapFrom(src => src.User_id))
                .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.User.Full_Name))
                .ForMember(dest => dest.Email, opt => opt.MapFrom(src => src.User.Email))
                .ForMember(dest => dest.Phone, opt => opt.MapFrom(src => src.User.Phone))
                .ForMember(dest => dest.Specialization, opt => opt.MapFrom(src => src.Specialization))
                .ForMember(dest => dest.LicenseNumber, opt => opt.MapFrom(src => src.License_number))
                .ForMember(dest => dest.AvailabilityStatus, opt => opt.MapFrom(src => src.Availability_status));

            CreateMap<Patient, PatientDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Patient_id))
                .ForMember(dest => dest.UserId, opt => opt.MapFrom(src => src.User_id))
                .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.User.Full_Name))
                .ForMember(dest => dest.Email, opt => opt.MapFrom(src => src.User.Email))
                .ForMember(dest => dest.Phone, opt => opt.MapFrom(src => src.User.Phone))
                .ForMember(dest => dest.BirthDate, opt => opt.MapFrom(src => src.Birth_date))
                .ForMember(dest => dest.BloodType, opt => opt.MapFrom(src => src.Blood_type));

            CreateMap<Appointment, AppointmentDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.App_id))
                .ForMember(dest => dest.PatientId, opt => opt.MapFrom(src => src.Patient_id))
                .ForMember(dest => dest.DoctorId, opt => opt.MapFrom(src => src.Doctor_id))
                .ForMember(dest => dest.DoctorName, opt => opt.MapFrom(src => src.Doctor.User.Full_Name))
                .ForMember(dest => dest.PatientName, opt => opt.MapFrom(src => src.Patient.User.Full_Name))
                .ForMember(dest => dest.AppDate, opt => opt.MapFrom(src => src.App_date))
                .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()));

            CreateMap<ChatMessage, ChatMessageDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Message_id))
                .ForMember(dest => dest.MessageText, opt => opt.MapFrom(src => src.Message_text))
                .ForMember(dest => dest.SentAt, opt => opt.MapFrom(src => src.Sent_at))
                .ForMember(dest => dest.SenderId, opt => opt.MapFrom(src => src.Sender_id))
                .ForMember(dest => dest.ReceiverId, opt => opt.MapFrom(src => src.Receiver_id))
                .ForMember(dest => dest.SenderName, opt => opt.MapFrom(src => src.Sender.Full_Name))
                .ForMember(dest => dest.ReceiverName, opt => opt.MapFrom(src => src.Receiver.Full_Name))
                .ForMember(dest => dest.IsRead, opt => opt.MapFrom(src => src.Is_read))
                .ForMember(dest => dest.SeenAt, opt => opt.MapFrom(src => src.Seen_at));

            CreateMap<Notification, NotificationDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Notification_id))
                .ForMember(dest => dest.Message, opt => opt.MapFrom(src => src.Message ?? string.Empty))
                .ForMember(dest => dest.Type, opt => opt.MapFrom(src => src.Type ?? string.Empty))
                .ForMember(dest => dest.IsRead, opt => opt.MapFrom(src => src.Is_read))
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => src.Created_at));

            CreateMap<VitalsLog, VitalsLogDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Log_id))
                .ForMember(dest => dest.PatientId, opt => opt.MapFrom(src => src.Patient_id))
                .ForMember(dest => dest.HeartRate, opt => opt.MapFrom(src => src.Heart_rate))
                .ForMember(dest => dest.BloodPressure, opt => opt.MapFrom(src => src.Blood_pressure))
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => src.Created_at));

            CreateMap<Medication, MedicationDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Medication_id))
                .ForMember(dest => dest.PatientId, opt => opt.MapFrom(src => src.Patient_id))
                .ForMember(dest => dest.DrugName, opt => opt.MapFrom(src => src.Drug_name))
                .ForMember(dest => dest.Dosage, opt => opt.MapFrom(src => src.Dosage))
                .ForMember(dest => dest.Frequency, opt => opt.MapFrom(src => src.Frequency))
                .ForMember(dest => dest.ReminderTime, opt => opt.MapFrom(src => src.Reminder_time.HasValue ? src.Reminder_time.Value.ToString("HH:mm") : null))
                .ForMember(dest => dest.LastReminderSentAt, opt => opt.MapFrom(src => src.Last_reminder_sent_at))
                .ForMember(dest => dest.StartDate, opt => opt.MapFrom(src => src.Start_date))
                .ForMember(dest => dest.EndDate, opt => opt.MapFrom(src => src.End_date))
                .ForMember(dest => dest.IsActive, opt => opt.MapFrom(src => !src.End_date.HasValue || src.End_date.Value >= DateTime.UtcNow.Date));

            CreateMap<HealthPlan, HealthPlanDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Plan_id))
                .ForMember(dest => dest.PatientId, opt => opt.MapFrom(src => src.Patient_id))
                .ForMember(dest => dest.DoctorId, opt => opt.MapFrom(src => src.Doctor_id))
                .ForMember(dest => dest.PatientName, opt => opt.MapFrom(src => src.Patient.User.Full_Name))
                .ForMember(dest => dest.DoctorName, opt => opt.MapFrom(src => src.Doctor.User.Full_Name))
                .ForMember(dest => dest.DietPlan, opt => opt.MapFrom(src => src.Diet_plan))
                .ForMember(dest => dest.ExercisePlan, opt => opt.MapFrom(src => src.Exercise_plan))
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => src.Created_at));

            CreateMap<MedicalTest, MedicalTestDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Test_id))
                .ForMember(dest => dest.PatientId, opt => opt.MapFrom(src => src.Patient_id))
                .ForMember(dest => dest.DoctorId, opt => opt.MapFrom(src => src.Doctor_id))
                .ForMember(dest => dest.PatientName, opt => opt.MapFrom(src => src.Patient.User.Full_Name))
                .ForMember(dest => dest.DoctorName, opt => opt.MapFrom(src => src.Doctor.User.Full_Name))
                .ForMember(dest => dest.TestType, opt => opt.MapFrom(src => src.Test_type))
                .ForMember(dest => dest.FilePath, opt => opt.MapFrom(src => src.File_path))
                .ForMember(dest => dest.DoctorNotes, opt => opt.MapFrom(src => src.Doctor_notes))
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(src => src.Created_at));

            CreateMap<DoctorWorkingHour, DoctorWorkingHourDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.DoctorWorkingHour_id))
                .ForMember(dest => dest.DoctorId, opt => opt.MapFrom(src => src.Doctor_id))
                .ForMember(dest => dest.DayOfWeek, opt => opt.MapFrom(src => src.Day_of_week))
                .ForMember(dest => dest.StartTime, opt => opt.MapFrom(src => src.Start_time.ToString("HH:mm")))
                .ForMember(dest => dest.EndTime, opt => opt.MapFrom(src => src.End_time.ToString("HH:mm")))
                .ForMember(dest => dest.SlotMinutes, opt => opt.MapFrom(src => src.Slot_minutes))
                .ForMember(dest => dest.IsActive, opt => opt.MapFrom(src => src.Is_active));

            CreateMap<EmergencyAlert, EmergencyAlertDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Alert_id))
                .ForMember(dest => dest.PatientId, opt => opt.MapFrom(src => src.Patient_id))
                .ForMember(dest => dest.PatientName, opt => opt.MapFrom(src => src.Patient.User.Full_Name))
                .ForMember(dest => dest.AlertTime, opt => opt.MapFrom(src => src.Alert_time))
                .ForMember(dest => dest.IsHandled, opt => opt.MapFrom(src => src.Is_handled));
        }
    }
}
