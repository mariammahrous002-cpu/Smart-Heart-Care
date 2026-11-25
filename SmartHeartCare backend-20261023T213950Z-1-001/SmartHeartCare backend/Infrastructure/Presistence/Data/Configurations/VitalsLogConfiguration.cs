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
    public class VitalsLogConfiguration : IEntityTypeConfiguration<VitalsLog>
    {
        public void Configure(EntityTypeBuilder<VitalsLog> builder)
        {
            builder.HasKey(v => v.Log_id);

            builder.HasOne(v => v.Patient)
                .WithMany(p => p.VitalsLogs)
                .HasForeignKey(v => v.Patient_id)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Property(v => v.Weight)
                .HasColumnType("decimal(5,2)");

            builder.Property(v => v.Created_at)
                .HasDefaultValueSql("GETUTCDATE()")
                .ValueGeneratedOnAdd()
                .Metadata.SetAfterSaveBehavior(
                    Microsoft.EntityFrameworkCore.Metadata.PropertySaveBehavior.Ignore
                );
        }
    }
}
