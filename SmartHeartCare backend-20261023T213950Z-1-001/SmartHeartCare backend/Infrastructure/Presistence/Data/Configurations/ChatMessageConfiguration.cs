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
    public class ChatMessageConfiguration : IEntityTypeConfiguration<ChatMessage>
    {
        public void Configure(EntityTypeBuilder<ChatMessage> builder)
        {
            builder.HasKey(m => m.Message_id);

            builder.HasOne(m => m.Sender)
                .WithMany(u => u.SentMessages)
                .HasForeignKey(m => m.Sender_id)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(m => m.Receiver)
                .WithMany(u => u.ReceivedMessages)
                .HasForeignKey(m => m.Receiver_id)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Property(m => m.Is_read)
                .HasDefaultValue(false);

            builder.Property(m => m.Sent_at)
                .HasDefaultValueSql("GETUTCDATE()");

            builder.Property(m => m.Created_at)
                .HasDefaultValueSql("GETUTCDATE()");

            builder.HasIndex(m => new { m.Sender_id, m.Receiver_id, m.Sent_at });
        }
    }
}
