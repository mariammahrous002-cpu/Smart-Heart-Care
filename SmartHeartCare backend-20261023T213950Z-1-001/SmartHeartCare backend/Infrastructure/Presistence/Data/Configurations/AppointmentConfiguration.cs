using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Presistence.Data.Configurations
{
    public class AppointmentConfiguration : IEntityTypeConfiguration<Appointment>
    {
        public void Configure(EntityTypeBuilder<Appointment> builder)
        {
            builder.HasKey(a => a.App_id);

            builder.HasOne(a => a.Doctor)
                .WithMany(d => d.Appointments)
                .HasForeignKey(a => a.Doctor_id)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(a => a.Patient)
                .WithMany(p => p.Appointments)
                .HasForeignKey(a => a.Patient_id)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Property(a => a.Status)
                .HasConversion<string>();

            builder.Property(a => a.Created_at)
                .HasDefaultValueSql("GETUTCDATE()");

            builder.HasIndex(a => new { a.Patient_id, a.App_date });
            builder.HasIndex(a => new { a.Doctor_id, a.App_date });
        }
    }
}
