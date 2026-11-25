using Domain.Entities;

namespace SmartHeartCare.Tests;

public class DoctorWorkingHourRulesTests
{
    [Fact]
    public void WorkingHour_Should_Represent_Valid_TimeRange()
    {
        var hour = new DoctorWorkingHour
        {
            Doctor_id = 1,
            Day_of_week = DayOfWeek.Monday,
            Start_time = new TimeOnly(9, 0),
            End_time = new TimeOnly(17, 0),
            Slot_minutes = 30,
            Is_active = true
        };

        Assert.True(hour.End_time > hour.Start_time);
        Assert.InRange(hour.Slot_minutes, 15, 120);
        Assert.True(hour.Is_active);
    }
}
