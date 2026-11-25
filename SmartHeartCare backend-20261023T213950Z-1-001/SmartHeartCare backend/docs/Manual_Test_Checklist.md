# Manual Test Checklist — Phase 4

## Build and database

- [ ] `dotnet restore`
- [ ] `dotnet build`
- [ ] `dotnet test`
- [ ] `dotnet ef database update --project Infrastructure/Presistence/Presistence.csproj --startup-project "Smart Heart Care/Smart Heart Care.csproj"`
- [ ] Confirm new tables: `RefreshTokens`, `DoctorWorkingHours`.
- [ ] Confirm audit columns exist on main tables.

## Auth

- [ ] Login with admin/test doctor/test patient.
- [ ] Confirm login response includes `token`, `refreshToken`, `tokenExpiresAt`, `refreshTokenExpiresAt`.
- [ ] Call `/api/Auth/refresh-token` with refresh token.
- [ ] Confirm old refresh token cannot be reused after rotation.
- [ ] Call `/api/Auth/revoke-refresh-token`.
- [ ] Change password and confirm old refresh tokens stop working.

## Doctor working hours

- [ ] Admin creates doctor.
- [ ] Confirm default working hours are created.
- [ ] Doctor updates own working hours.
- [ ] Patient checks available slots.
- [ ] Patient cannot book outside working hours.
- [ ] Patient cannot double-book the same slot.

## Reminders

- [ ] Configure SMTP or leave it empty and confirm logs show skipped email warnings.
- [ ] Create medication with `ReminderTime` close to current UTC time.
- [ ] Confirm notification is created and `Last_reminder_sent_at` is updated.
- [ ] Create upcoming appointment within 24 hours.
- [ ] Confirm appointment reminder notification is created once.

## SignalR

- [ ] Connect to `/hubs/chat` using JWT.
- [ ] Connect to `/hubs/notifications` using JWT.
- [ ] Send chat message and confirm `MessageReceived` event.
- [ ] Create notification and confirm `NotificationReceived` event.

## Rate limiting

- [ ] Hit login repeatedly with wrong password.
- [ ] Confirm HTTP 429 after auth limit is exceeded.
