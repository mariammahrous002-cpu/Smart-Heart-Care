using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Presistence.Data.Configurations
{
    public class DoctorWorkingHourConfiguration : IEntityTypeConfiguration<DoctorWorkingHour>
    {
        public void Configure(EntityTypeBuilder<DoctorWorkingHour> builder)
        {
            builder.HasKey(x => x.DoctorWorkingHour_id);

            builder.HasOne(x => x.Doctor)
                .WithMany(d => d.WorkingHours)
                .HasForeignKey(x => x.Doctor_id)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Property(x => x.Day_of_week)
                .HasConversion<int>();

            builder.Property(x => x.Start_time)
                .HasColumnType("time");

            builder.Property(x => x.End_time)
                .HasColumnType("time");

            builder.Property(x => x.Slot_minutes)
                .HasDefaultValue(30);

            builder.Property(x => x.Is_active)
                .HasDefaultValue(true);

            builder.Property(x => x.Created_at)
                .HasDefaultValueSql("GETUTCDATE()");

            builder.HasIndex(x => new { x.Doctor_id, x.Day_of_week, x.Is_active });
        }
    }
}
