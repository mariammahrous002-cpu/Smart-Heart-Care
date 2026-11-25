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
    public class HealthPlanConfiguration : IEntityTypeConfiguration<HealthPlan>
    {
        public void Configure(EntityTypeBuilder<HealthPlan> builder)
        {
            builder.HasKey(h => h.Plan_id);

            builder.HasOne(h => h.Doctor)
                .WithMany(d => d.HealthPlans)
                .HasForeignKey(h => h.Doctor_id)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(h => h.Patient)
                .WithMany(p => p.HealthPlans)
                .HasForeignKey(h => h.Patient_id)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Property(h => h.Created_at)
                .HasDefaultValueSql("GETUTCDATE()");

            builder.HasIndex(h => new { h.Patient_id, h.Doctor_id });
        }
    }
}
