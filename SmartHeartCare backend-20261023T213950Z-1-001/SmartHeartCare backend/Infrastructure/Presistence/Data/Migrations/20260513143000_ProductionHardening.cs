using System;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Presistence.Data;

#nullable disable

namespace Presistence.Data.Migrations
{
    [DbContext(typeof(AppDbContext))]
    [Migration("20260513143000_ProductionHardening")]
    public partial class ProductionHardening : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            AddAuditColumns(migrationBuilder, "Users", hasCreatedAt: true);
            AddAuditColumns(migrationBuilder, "ChatMessages", hasCreatedAt: false);
            AddAuditColumns(migrationBuilder, "Doctors", hasCreatedAt: false);
            AddAuditColumns(migrationBuilder, "Notifications", hasCreatedAt: true);
            AddAuditColumns(migrationBuilder, "Patients", hasCreatedAt: false);
            AddAuditColumns(migrationBuilder, "Appointments", hasCreatedAt: false);
            AddAuditColumns(migrationBuilder, "EmergencyAlerts", hasCreatedAt: false);
            AddAuditColumns(migrationBuilder, "HealthPlans", hasCreatedAt: true);
            AddAuditColumns(migrationBuilder, "MedicalTests", hasCreatedAt: true);
            AddAuditColumns(migrationBuilder, "Medications", hasCreatedAt: false);
            AddAuditColumns(migrationBuilder, "VitalsLogs", hasCreatedAt: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "Reminder_sent_at",
                table: "Appointments",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<TimeSpan>(
                name: "Reminder_time",
                table: "Medications",
                type: "time",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "Last_reminder_sent_at",
                table: "Medications",
                type: "datetime2",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "DoctorWorkingHours",
                columns: table => new
                {
                    DoctorWorkingHour_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Doctor_id = table.Column<int>(type: "int", nullable: false),
                    Day_of_week = table.Column<int>(type: "int", nullable: false),
                    Start_time = table.Column<TimeSpan>(type: "time", nullable: false),
                    End_time = table.Column<TimeSpan>(type: "time", nullable: false),
                    Slot_minutes = table.Column<int>(type: "int", nullable: false, defaultValue: 30),
                    Is_active = table.Column<bool>(type: "bit", nullable: false, defaultValue: true),
                    Created_at = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()"),
                    Updated_at = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Deleted_at = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Is_deleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DoctorWorkingHours", x => x.DoctorWorkingHour_id);
                    table.ForeignKey(
                        name: "FK_DoctorWorkingHours_Doctors_Doctor_id",
                        column: x => x.Doctor_id,
                        principalTable: "Doctors",
                        principalColumn: "Doctor_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "RefreshTokens",
                columns: table => new
                {
                    RefreshToken_id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    User_id = table.Column<int>(type: "int", nullable: false),
                    Token_hash = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: false),
                    Jwt_id = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: true),
                    Expires_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Revoked_at = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Replaced_by_token_hash = table.Column<string>(type: "nvarchar(128)", maxLength: 128, nullable: true),
                    Created_by_ip = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: true),
                    Revoked_by_ip = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: true),
                    Created_at = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()"),
                    Updated_at = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Deleted_at = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Is_deleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RefreshTokens", x => x.RefreshToken_id);
                    table.ForeignKey(
                        name: "FK_RefreshTokens_Users_User_id",
                        column: x => x.User_id,
                        principalTable: "Users",
                        principalColumn: "User_id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DoctorWorkingHours_Doctor_id_Day_of_week_Is_active",
                table: "DoctorWorkingHours",
                columns: new[] { "Doctor_id", "Day_of_week", "Is_active" });

            migrationBuilder.CreateIndex(
                name: "IX_RefreshTokens_Token_hash",
                table: "RefreshTokens",
                column: "Token_hash",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RefreshTokens_User_id_Expires_at",
                table: "RefreshTokens",
                columns: new[] { "User_id", "Expires_at" });

            migrationBuilder.Sql(@"
                INSERT INTO DoctorWorkingHours (Doctor_id, Day_of_week, Start_time, End_time, Slot_minutes, Is_active, Created_at, Is_deleted)
                SELECT Doctor_id, v.DayOfWeek, CAST('09:00:00' AS time), CAST('17:00:00' AS time), 30, CAST(1 AS bit), GETUTCDATE(), CAST(0 AS bit)
                FROM Doctors
                CROSS JOIN (VALUES (0),(1),(2),(3),(4)) v(DayOfWeek)
                WHERE Is_deleted = 0;");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "DoctorWorkingHours");
            migrationBuilder.DropTable(name: "RefreshTokens");

            migrationBuilder.DropColumn(name: "Reminder_sent_at", table: "Appointments");
            migrationBuilder.DropColumn(name: "Reminder_time", table: "Medications");
            migrationBuilder.DropColumn(name: "Last_reminder_sent_at", table: "Medications");

            DropAuditColumns(migrationBuilder, "Users", hasCreatedAt: true);
            DropAuditColumns(migrationBuilder, "ChatMessages", hasCreatedAt: false);
            DropAuditColumns(migrationBuilder, "Doctors", hasCreatedAt: false);
            DropAuditColumns(migrationBuilder, "Notifications", hasCreatedAt: true);
            DropAuditColumns(migrationBuilder, "Patients", hasCreatedAt: false);
            DropAuditColumns(migrationBuilder, "Appointments", hasCreatedAt: false);
            DropAuditColumns(migrationBuilder, "EmergencyAlerts", hasCreatedAt: false);
            DropAuditColumns(migrationBuilder, "HealthPlans", hasCreatedAt: true);
            DropAuditColumns(migrationBuilder, "MedicalTests", hasCreatedAt: true);
            DropAuditColumns(migrationBuilder, "Medications", hasCreatedAt: false);
            DropAuditColumns(migrationBuilder, "VitalsLogs", hasCreatedAt: true);
        }

        private static void AddAuditColumns(MigrationBuilder migrationBuilder, string table, bool hasCreatedAt)
        {
            if (!hasCreatedAt)
            {
                migrationBuilder.AddColumn<DateTime>(
                    name: "Created_at",
                    table: table,
                    type: "datetime2",
                    nullable: false,
                    defaultValueSql: "GETUTCDATE()");
            }

            migrationBuilder.AddColumn<DateTime>(
                name: "Updated_at",
                table: table,
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "Deleted_at",
                table: table,
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "Is_deleted",
                table: table,
                type: "bit",
                nullable: false,
                defaultValue: false);
        }

        private static void DropAuditColumns(MigrationBuilder migrationBuilder, string table, bool hasCreatedAt)
        {
            migrationBuilder.DropColumn(name: "Is_deleted", table: table);
            migrationBuilder.DropColumn(name: "Deleted_at", table: table);
            migrationBuilder.DropColumn(name: "Updated_at", table: table);

            if (!hasCreatedAt)
                migrationBuilder.DropColumn(name: "Created_at", table: table);
        }
    }
}
