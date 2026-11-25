using Domain.Contracts;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Presentation.Hubs;
using Presistence.Data;
using Presistence.Repositories;
using Serilog;
using Services;
using ServicesAbstraction.Contracts;
using Shared.Dtos;
using Shared.Mapping;
using Smart_Heart_Care.BackgroundServices;
using Smart_Heart_Care.Middleware;
using Smart_Heart_Care.Services;
using System.Threading.RateLimiting;
using System.Text;
using System.Text.Json.Serialization;
using System.IO;

namespace Smart_Heart_Care
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            Log.Logger = new LoggerConfiguration()
                .WriteTo.Console()
                .CreateBootstrapLogger();

            try
            {
                var builder = WebApplication.CreateBuilder(args);

                builder.Host.UseSerilog((context, services, configuration) => configuration
                    .ReadFrom.Configuration(context.Configuration)
                    .ReadFrom.Services(services)
                    .Enrich.FromLogContext()
                    .WriteTo.Console()
                    .WriteTo.File("logs/smart-heart-care-.log", rollingInterval: RollingInterval.Day, retainedFileCountLimit: 14));

                builder.Services.AddControllers()
                    .AddJsonOptions(options =>
                    {
                        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
                    });

                builder.Services.Configure<ApiBehaviorOptions>(options =>
                {
                    options.InvalidModelStateResponseFactory = context =>
                    {
                        var errors = context.ModelState
                            .Where(x => x.Value?.Errors.Count > 0)
                            .SelectMany(x => x.Value!.Errors.Select(error =>
                                string.IsNullOrWhiteSpace(error.ErrorMessage)
                                    ? $"Invalid value for {x.Key}."
                                    : error.ErrorMessage))
                            .ToArray();

                        return new BadRequestObjectResult(ApiResponse.Fail("Validation failed.", errors));
                    };
                });

                builder.Services.AddEndpointsApiExplorer();
                builder.Services.AddSwaggerGen(options =>
                {
                    options.SwaggerDoc("v1", new OpenApiInfo
                    {
                        Title = "Smart Heart Care API",
                        Version = "v1",
                        Description = "Secure backend API for patients, doctors, appointments, vitals, medications, medical tests, health plans, chat, notifications, emergency alerts, refresh tokens, reminders, SignalR, and rate limiting."
                    });

                    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
                    {
                        Name = "Authorization",
                        Type = SecuritySchemeType.Http,
                        Scheme = "bearer",
                        BearerFormat = "JWT",
                        In = ParameterLocation.Header,
                        Description = "Enter JWT token only. Swagger will send it as: Bearer {token}"
                    });

                    options.AddSecurityRequirement(new OpenApiSecurityRequirement
                    {
                        {
                            new OpenApiSecurityScheme
                            {
                                Reference = new OpenApiReference
                                {
                                    Type = ReferenceType.SecurityScheme,
                                    Id = "Bearer"
                                }
                            },
                            Array.Empty<string>()
                        }
                    });
                });

                builder.Services.AddCors(options =>
                {
                    options.AddPolicy("Frontend", policy =>
                    {
                        var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins")
                            .GetChildren()
                            .Select(x => x.Value)
                            .Where(x => !string.IsNullOrWhiteSpace(x))
                            .Cast<string>()
                            .ToArray();

                        if (allowedOrigins.Length == 0)
                            allowedOrigins = ["http://localhost:3000", "https://localhost:3000", "http://localhost:5173", "https://localhost:5173"];

                        policy.WithOrigins(allowedOrigins)
                            .AllowAnyHeader()
                            .AllowAnyMethod()
                            .AllowCredentials();
                    });
                });

                builder.Services.AddRateLimiter(options =>
                {
                    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

                    options.AddFixedWindowLimiter("auth", limiterOptions =>
                    {
                        limiterOptions.PermitLimit = 8;
                        limiterOptions.Window = TimeSpan.FromMinutes(1);
                        limiterOptions.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
                        limiterOptions.QueueLimit = 0;
                    });

                    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
                    {
                        var userId = httpContext.User?.Identity?.IsAuthenticated == true
                            ? httpContext.User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
                            : null;

                        var key = userId ?? httpContext.Connection.RemoteIpAddress?.ToString() ?? "anonymous";

                        return RateLimitPartition.GetFixedWindowLimiter(key, _ => new FixedWindowRateLimiterOptions
                        {
                            PermitLimit = 120,
                            Window = TimeSpan.FromMinutes(1),
                            QueueLimit = 0,
                            QueueProcessingOrder = QueueProcessingOrder.OldestFirst
                        });
                    });
                });

                var dataProtectionKeysPath = Path.Combine(builder.Environment.ContentRootPath, ".app-data", "data-protection-keys");
                Directory.CreateDirectory(dataProtectionKeysPath);

                builder.Services.AddDataProtection()
                    .PersistKeysToFileSystem(new DirectoryInfo(dataProtectionKeysPath))
                    .SetApplicationName("SmartHeartCare");

                builder.Services.AddDbContext<AppDbContext>(options =>
                    options.UseSqlServer(
                        builder.Configuration.GetConnectionString("DefaultConnection"),
                        sqlOptions => sqlOptions.EnableRetryOnFailure()));

                builder.Services.AddScoped<IDataSeeding, DataSeeding>();
                builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();

                builder.Services.AddAutoMapper(cfg => cfg.AddProfile<MappingProfile>(), typeof(MappingProfile).Assembly);

                builder.Services.AddScoped<IPasswordHasherService, PasswordHasherService>();
                builder.Services.AddScoped<IAuthService, AuthService>();
                builder.Services.AddScoped<IAppointmentService, AppointmentService>();
                builder.Services.AddScoped<IDoctorService, DoctorService>();
                builder.Services.AddScoped<IChatService, ChatService>();
                builder.Services.AddScoped<INotificationService, NotificationService>();
                builder.Services.AddScoped<IUserService, UserService>();
                builder.Services.AddScoped<IPatientService, PatientService>();
                builder.Services.AddScoped<IVitalsService, VitalsService>();
                builder.Services.AddScoped<IMedicationService, MedicationService>();
                builder.Services.AddScoped<IHealthPlanService, HealthPlanService>();
                builder.Services.AddScoped<IMedicalTestService, MedicalTestService>();
                builder.Services.AddScoped<IEmergencyAlertService, EmergencyAlertService>();
                builder.Services.AddScoped<IBloodRequestService, BloodRequestService>();
                builder.Services.AddScoped<IDashboardService, DashboardService>();
                builder.Services.AddScoped<ITokenService, TokenService>();
                builder.Services.Configure<SmtpEmailOptions>(builder.Configuration.GetSection("Email"));
                builder.Services.AddScoped<IEmailSender, SmtpEmailSender>();
                builder.Services.AddScoped<ISmsSender, LoggingSmsSender>();
                builder.Services.AddHostedService<ReminderBackgroundService>();
                builder.Services.AddSignalR();

                var jwtKey = builder.Configuration["JWT:Key"];
                if (string.IsNullOrWhiteSpace(jwtKey) || jwtKey.Length < 32)
                    throw new InvalidOperationException("JWT:Key must be configured and at least 32 characters long.");

                builder.Services.AddAuthentication(options =>
                {
                    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
                })
                .AddJwtBearer(options =>
                {
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidateAudience = true,
                        ValidateLifetime = true,
                        ValidateIssuerSigningKey = true,
                        ClockSkew = TimeSpan.FromMinutes(2),
                        ValidIssuer = builder.Configuration["JWT:Issuer"],
                        ValidAudience = builder.Configuration["JWT:Audience"],
                        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
                    };

                    options.Events = new JwtBearerEvents
                    {
                        OnMessageReceived = context =>
                        {
                            var accessToken = context.Request.Query["access_token"];
                            var path = context.HttpContext.Request.Path;
                            if (!string.IsNullOrEmpty(accessToken) &&
                                (path.StartsWithSegments("/hubs/chat") || path.StartsWithSegments("/hubs/notifications")))
                            {
                                context.Token = accessToken;
                            }

                            return Task.CompletedTask;
                        }
                    };
                });

                builder.Services.AddAuthorization();
                builder.Services.AddHealthChecks();

                var app = builder.Build();

                using (var scope = app.Services.CreateScope())
                {
                    var seeder = scope.ServiceProvider.GetRequiredService<IDataSeeding>();
                    await seeder.SeedDataAsync();
                }

                app.UseMiddleware<GlobalExceptionMiddleware>();

                if (app.Environment.IsDevelopment())
                {
                    app.UseSwagger();
                    app.UseSwaggerUI();
                }

                app.UseSerilogRequestLogging();
                app.UseHttpsRedirection();
                app.UseStaticFiles();
                app.UseCors("Frontend");
                app.UseAuthentication();
                app.UseRateLimiter();
                app.UseAuthorization();

                app.MapGet("/", () => Results.Ok(new
                {
                    name = "Smart Heart Care API",
                    status = "Running",
                    health = "/health",
                    swagger = "/swagger"
                }));
                app.MapHealthChecks("/health");
                app.MapControllers();
                app.MapHub<ChatHub>("/hubs/chat");
                app.MapHub<NotificationHub>("/hubs/notifications");

                app.Run();
            }
            catch (Exception ex) when (ex.GetType().Name == "HostAbortedException")
            {
                // EF Core design-time commands intentionally abort the host after reading the app services.
                // Do not log this as a fatal runtime crash during `dotnet ef database update`.
                Log.Debug("Host build was aborted by an EF Core design-time command.");
            }
            catch (Exception ex)
            {
                Log.Fatal(ex, "Smart Heart Care API terminated unexpectedly.");
                throw;
            }
            finally
            {
                await Log.CloseAndFlushAsync();
            }
        }
    }
}
