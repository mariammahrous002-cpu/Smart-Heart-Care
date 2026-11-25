using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Presistence.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Doctor> Doctors { get; set; }
        public DbSet<Patient> Patients { get; set; }
        public DbSet<Appointment> Appointments { get; set; }
        public DbSet<HealthPlan> HealthPlans { get; set; }
        public DbSet<ChatMessage> ChatMessages { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<VitalsLog> VitalsLogs { get; set; }
        public DbSet<MedicalTest> MedicalTests { get; set; }
        public DbSet<Medication> Medications { get; set; }
        public DbSet<EmergencyAlert> EmergencyAlerts { get; set; }
        public DbSet<RefreshToken> RefreshTokens { get; set; }
        public DbSet<DoctorWorkingHour> DoctorWorkingHours { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

            modelBuilder.Entity<User>().HasQueryFilter(x => !x.Is_deleted);
            modelBuilder.Entity<Doctor>().HasQueryFilter(x => !x.Is_deleted);
            modelBuilder.Entity<Patient>().HasQueryFilter(x => !x.Is_deleted);
            modelBuilder.Entity<Appointment>().HasQueryFilter(x => !x.Is_deleted);
            modelBuilder.Entity<HealthPlan>().HasQueryFilter(x => !x.Is_deleted);
            modelBuilder.Entity<ChatMessage>().HasQueryFilter(x => !x.Is_deleted);
            modelBuilder.Entity<Notification>().HasQueryFilter(x => !x.Is_deleted);
            modelBuilder.Entity<VitalsLog>().HasQueryFilter(x => !x.Is_deleted);
            modelBuilder.Entity<MedicalTest>().HasQueryFilter(x => !x.Is_deleted);
            modelBuilder.Entity<Medication>().HasQueryFilter(x => !x.Is_deleted);
            modelBuilder.Entity<EmergencyAlert>().HasQueryFilter(x => !x.Is_deleted);
            modelBuilder.Entity<RefreshToken>().HasQueryFilter(x => !x.Is_deleted);
            modelBuilder.Entity<DoctorWorkingHour>().HasQueryFilter(x => !x.Is_deleted);
        }

        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            var now = DateTime.UtcNow;

            foreach (var entry in ChangeTracker.Entries<IAuditableEntity>())
            {
                if (entry.State == EntityState.Added)
                {
                    if (entry.Entity.Created_at == default)
                        entry.Entity.Created_at = now;
                }
                else if (entry.State == EntityState.Modified)
                {
                    entry.Entity.Updated_at = now;
                }
            }

            return base.SaveChangesAsync(cancellationToken);
        }
    }
}
