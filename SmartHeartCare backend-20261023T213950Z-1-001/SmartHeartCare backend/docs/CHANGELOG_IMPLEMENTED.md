# Phase 4 Changelog

## Added

- Refresh token entity, storage, hashing, rotation, and revoke flow.
- `/api/Auth/refresh-token` and `/api/Auth/revoke-refresh-token`.
- Doctor working-hours entity, migration, service logic, and controller endpoints.
- Appointment slot calculation based on working-hours table.
- Soft delete and audit fields for core entities.
- Serilog request logging and rolling file logs.
- Global and auth-specific rate limiting.
- SMTP email sender, SMS sender abstraction, and background reminder worker.
- Medication reminder time and appointment reminder tracking.
- SignalR chat and notification hubs.
- Realtime message push from Chat API.
- Realtime notification push from Notifications API and reminder worker.
- xUnit test project scaffold.

## Changed

- Login response now returns access token and refresh token metadata.
- Change password revokes active refresh tokens.
- Doctor creation seeds default Sunday–Thursday 09:00–17:00 working hours.
- Delete operations now use soft delete where supported.

## Still requires local verification

The code was edited in an environment without the .NET SDK, so run:

```powershell
dotnet restore
dotnet build
dotnet test
dotnet ef database update --project Infrastructure/Presistence/Presistence.csproj --startup-project "Smart Heart Care/Smart Heart Care.csproj"
```

## Phase 4.1 Build Hotfix

- Added `tests/SmartHeartCare.Tests/GlobalUsings.cs` with `global using Xunit;` so `[Fact]` and `Assert` resolve correctly during `dotnet build` and `dotnet test`.
- Updated `Program.cs` to ignore EF Core design-time `HostAbortedException` logging during `dotnet ef database update`, while still logging real runtime failures as fatal.
