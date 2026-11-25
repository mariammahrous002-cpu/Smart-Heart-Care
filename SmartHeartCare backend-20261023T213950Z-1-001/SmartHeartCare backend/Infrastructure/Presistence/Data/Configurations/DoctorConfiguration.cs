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
    public class DoctorConfiguration : IEntityTypeConfiguration<Doctor>
    {
        public void Configure(EntityTypeBuilder<Doctor> builder)
        {
            builder.HasKey(d => d.Doctor_id);

            builder.HasIndex(d => d.User_id).IsUnique();

            builder.Property(d => d.Specialization)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(d => d.License_number)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(d => d.Created_at)
                .HasDefaultValueSql("GETUTCDATE()");

            // 🔥 الحل هنا
            builder.HasOne(d => d.User)
                .WithOne(u => u.Doctor)
                .HasForeignKey<Doctor>(d => d.User_id)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
