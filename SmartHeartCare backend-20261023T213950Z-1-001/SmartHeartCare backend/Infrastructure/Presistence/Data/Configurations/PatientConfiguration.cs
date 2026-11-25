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
    public class PatientConfiguration : IEntityTypeConfiguration<Patient>
    {
        public void Configure(EntityTypeBuilder<Patient> builder)
        {
            builder.HasKey(p => p.Patient_id);

            builder.HasIndex(p => p.User_id).IsUnique();

            builder.Property(p => p.Created_at)
                .HasDefaultValueSql("GETUTCDATE()");

            // 🔥 الحل هنا
            builder.HasOne(p => p.User)
                .WithOne(u => u.Patient)
                .HasForeignKey<Patient>(p => p.User_id)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
