using Domain.Contracts;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using ServicesAbstraction.Contracts;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Presistence.Data
{
    public class DataSeeding : IDataSeeding
    {
        private readonly AppDbContext _dbContext;
        private readonly IPasswordHasherService _passwordHasher;
        private readonly JsonSerializerOptions _options;
        private readonly string _basePath;

        public DataSeeding(AppDbContext dbContext, IPasswordHasherService passwordHasher)
        {
            _dbContext = dbContext;
            _passwordHasher = passwordHasher;

            _options = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };

            _options.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase));

            _basePath = ResolveSeedPath();
        }

        private static string ResolveSeedPath()
        {
            var candidates = new[]
            {
                Path.Combine(Directory.GetCurrentDirectory(), "Data", "DataSeed"),
                Path.Combine(AppContext.BaseDirectory, "Data", "DataSeed"),
                Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "..", "Infrastructure", "Presistence", "Data", "DataSeed")),
                Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "Infrastructure", "Presistence", "Data", "DataSeed"))
            };

            return candidates.FirstOrDefault(Directory.Exists) ?? candidates[0];
        }

        public async Task SeedDataAsync()
        {
            try
            {
                Console.WriteLine("Starting Smart Heart Care database seeding...");

                if ((await _dbContext.Database.GetPendingMigrationsAsync()).Any())
                    await _dbContext.Database.MigrateAsync();

                await SeedUsersAsync();
                await EnsureAdminUserAsync();
                await SeedTableAsync(_dbContext.Doctors, "doctors.json");
                await SeedTableAsync(_dbContext.Patients, "patients.json");
                await SeedTableAsync(_dbContext.Appointments, "appointments.json");
                await SeedTableAsync(_dbContext.Notifications, "notifications.json");
                await SeedTableAsync(_dbContext.ChatMessages, "chatmessages.json");
                await EnsureDoctorWorkingHoursAsync();

                await EnsurePlainSeedPasswordsAreHashedAsync();

                Console.WriteLine("Smart Heart Care database seeding completed.");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"ERROR DURING SEEDING: {ex.Message}");
            }
        }

        private async Task SeedUsersAsync()
        {
            if (await _dbContext.Users.AnyAsync())
                return;

            var path = Path.Combine(_basePath, "users.json");
            if (!File.Exists(path))
            {
                Console.WriteLine($"Seed file not found: {path}");
                return;
            }

            var jsonData = await File.ReadAllTextAsync(path);
            var users = JsonSerializer.Deserialize<List<User>>(jsonData, _options) ?? [];

            foreach (var user in users)
            {
                user.Email = user.Email.Trim().ToLowerInvariant();
                if (!_passwordHasher.IsHashed(user.PasswordHash))
                    user.PasswordHash = _passwordHasher.HashPassword(user.PasswordHash);
            }

            await _dbContext.Users.AddRangeAsync(users);
            await _dbContext.SaveChangesAsync();
            Console.WriteLine($"users.json Seeded ({users.Count} records)");
        }


        private async Task EnsureAdminUserAsync()
        {
            var adminExists = await _dbContext.Users.AnyAsync(x => x.Email == "admin@test.com");
            if (adminExists)
                return;

            await _dbContext.Users.AddAsync(new User
            {
                Full_Name = "System Admin",
                Email = "admin@test.com",
                Phone = "01200000000",
                PasswordHash = _passwordHasher.HashPassword("Admin@123"),
                Role = Domain.Enums.UserRole.Admin,
                Created_at = DateTime.UtcNow
            });

            await _dbContext.SaveChangesAsync();
        }


        private async Task EnsureDoctorWorkingHoursAsync()
        {
            var doctors = await _dbContext.Doctors.ToListAsync();
            var defaultDays = new[] { DayOfWeek.Sunday, DayOfWeek.Monday, DayOfWeek.Tuesday, DayOfWeek.Wednesday, DayOfWeek.Thursday };
            var added = 0;

            foreach (var doctor in doctors)
            {
                var hasHours = await _dbContext.DoctorWorkingHours.AnyAsync(x => x.Doctor_id == doctor.Doctor_id);
                if (hasHours)
                    continue;

                foreach (var day in defaultDays)
                {
                    await _dbContext.DoctorWorkingHours.AddAsync(new DoctorWorkingHour
                    {
                        Doctor_id = doctor.Doctor_id,
                        Day_of_week = day,
                        Start_time = new TimeOnly(9, 0),
                        End_time = new TimeOnly(17, 0),
                        Slot_minutes = 30,
                        Is_active = true
                    });
                    added++;
                }
            }

            if (added > 0)
            {
                await _dbContext.SaveChangesAsync();
                Console.WriteLine($"Doctor working hours seeded ({added} records)");
            }
        }

        private async Task EnsurePlainSeedPasswordsAreHashedAsync()
        {
            var changed = false;
            var users = await _dbContext.Users.ToListAsync();
            foreach (var user in users)
            {
                if (!string.IsNullOrWhiteSpace(user.PasswordHash) && !_passwordHasher.IsHashed(user.PasswordHash))
                {
                    user.PasswordHash = _passwordHasher.HashPassword(user.PasswordHash);
                    changed = true;
                }
            }

            if (changed)
                await _dbContext.SaveChangesAsync();
        }

        private async Task SeedTableAsync<T>(DbSet<T> dbSet, string fileName) where T : class
        {
            if (await dbSet.AnyAsync())
                return;

            var path = Path.Combine(_basePath, fileName);
            if (!File.Exists(path))
            {
                Console.WriteLine($"Seed file not found: {path}");
                return;
            }

            var jsonData = await File.ReadAllTextAsync(path);
            var entities = JsonSerializer.Deserialize<List<T>>(jsonData, _options);

            if (entities == null || !entities.Any())
            {
                Console.WriteLine($"{fileName} is empty or invalid");
                return;
            }

            await dbSet.AddRangeAsync(entities);
            await _dbContext.SaveChangesAsync();
            Console.WriteLine($"{fileName} Seeded ({entities.Count} records)");
        }
    }
}
