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
    public class EmergencyAlertConfiguration : IEntityTypeConfiguration<EmergencyAlert>
    {
        public void Configure(EntityTypeBuilder<EmergencyAlert> builder)
        {
            builder.HasKey(e => e.Alert_id);

            builder.HasOne(e => e.Patient)
                .WithMany(p => p.EmergencyAlerts)
                .HasForeignKey(e => e.Patient_id)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Property(e => e.Latitude)
                .HasColumnType("decimal(10,7)");

            builder.Property(e => e.Longitude)
                .HasColumnType("decimal(10,7)");

            builder.Property(e => e.Is_handled)
                .HasDefaultValue(false);

            builder.Property(e => e.Created_at)
                .HasDefaultValueSql("GETUTCDATE()");

            builder.Property(e => e.Alert_time)
                .HasDefaultValueSql("GETUTCDATE()")
                .ValueGeneratedOnAdd()
                .Metadata.SetAfterSaveBehavior(
                    Microsoft.EntityFrameworkCore.Metadata.PropertySaveBehavior.Ignore
                );
        }
    }
}
