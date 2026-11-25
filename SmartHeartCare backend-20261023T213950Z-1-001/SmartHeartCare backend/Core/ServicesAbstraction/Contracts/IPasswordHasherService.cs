namespace ServicesAbstraction.Contracts
{
    public interface IPasswordHasherService
    {
        string HashPassword(string password);
        bool VerifyPassword(string password, string storedPasswordHash);
        bool IsHashed(string storedPasswordHash);
    }
}
