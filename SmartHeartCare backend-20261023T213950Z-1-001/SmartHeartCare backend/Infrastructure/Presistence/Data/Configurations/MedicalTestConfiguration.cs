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
    public class MedicalTestConfiguration : IEntityTypeConfiguration<MedicalTest>
    {
        public void Configure(EntityTypeBuilder<MedicalTest> builder)
        {
            builder.HasKey(m => m.Test_id);

            builder.HasOne(m => m.Doctor)
                .WithMany(d => d.MedicalTests)
                .HasForeignKey(m => m.Doctor_id)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(m => m.Patient)
                .WithMany(p => p.MedicalTests)
                .HasForeignKey(m => m.Patient_id)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Property(m => m.Test_type)
                .IsRequired()
                .HasMaxLength(100);

            builder.HasIndex(m => new { m.Patient_id, m.Doctor_id });

            builder.Property(m => m.Created_at)
                .HasDefaultValueSql("GETUTCDATE()")
                .ValueGeneratedOnAdd();
        }
    }
}
