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
    public class MedicationConfiguration : IEntityTypeConfiguration<Medication>
    {
        public void Configure(EntityTypeBuilder<Medication> builder)
        {
            builder.HasKey(m => m.Medication_id);

            builder.HasOne(m => m.Patient)
                .WithMany(p => p.Medications)
                .HasForeignKey(m => m.Patient_id)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Property(m => m.Drug_name)
                .IsRequired()
                .HasMaxLength(150);

            builder.Property(m => m.Reminder_time)
                .HasColumnType("time");

            builder.Property(m => m.Created_at)
                .HasDefaultValueSql("GETUTCDATE()");
        }
    }
}
