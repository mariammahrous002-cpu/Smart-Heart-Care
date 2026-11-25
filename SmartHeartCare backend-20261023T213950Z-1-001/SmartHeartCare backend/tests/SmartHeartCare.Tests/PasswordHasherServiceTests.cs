using Services;

namespace SmartHeartCare.Tests;

public class PasswordHasherServiceTests
{
    [Fact]
    public void HashPassword_Should_NotReturnPlainPassword_And_ShouldVerify()
    {
        var service = new PasswordHasherService();
        const string password = "Patient@123";

        var hash = service.HashPassword(password);

        Assert.NotEqual(password, hash);
        Assert.True(service.IsHashed(hash));
        Assert.True(service.VerifyPassword(password, hash));
        Assert.False(service.VerifyPassword("Wrong@123", hash));
    }
}
