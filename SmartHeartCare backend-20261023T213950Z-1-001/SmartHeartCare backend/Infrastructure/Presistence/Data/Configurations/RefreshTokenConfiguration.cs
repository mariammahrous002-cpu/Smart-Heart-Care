using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Presistence.Data.Configurations
{
    public class RefreshTokenConfiguration : IEntityTypeConfiguration<RefreshToken>
    {
        public void Configure(EntityTypeBuilder<RefreshToken> builder)
        {
            builder.HasKey(x => x.RefreshToken_id);

            builder.HasOne(x => x.User)
                .WithMany(u => u.RefreshTokens)
                .HasForeignKey(x => x.User_id)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Property(x => x.Token_hash)
                .IsRequired()
                .HasMaxLength(128);

            builder.Property(x => x.Jwt_id)
                .HasMaxLength(80);

            builder.Property(x => x.Created_by_ip)
                .HasMaxLength(64);

            builder.Property(x => x.Revoked_by_ip)
                .HasMaxLength(64);

            builder.Property(x => x.Replaced_by_token_hash)
                .HasMaxLength(128);

            builder.Property(x => x.Created_at)
                .HasDefaultValueSql("GETUTCDATE()");

            builder.HasIndex(x => x.Token_hash).IsUnique();
            builder.HasIndex(x => new { x.User_id, x.Expires_at });
        }
    }
}
