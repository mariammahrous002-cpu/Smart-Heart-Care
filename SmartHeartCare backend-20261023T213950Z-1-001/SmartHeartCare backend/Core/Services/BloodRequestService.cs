using ServicesAbstraction.Contracts;
using Shared.Dtos;
using System.Text.Json;

namespace Services
{
    public class BloodRequestService : IBloodRequestService
    {
        private readonly string _filePath;
        private static readonly SemaphoreSlim FileLock = new(1, 1);

        public BloodRequestService()
        {
            var root = AppContext.BaseDirectory;
            var dataDir = Path.Combine(root, ".app-data");
            Directory.CreateDirectory(dataDir);
            _filePath = Path.Combine(dataDir, "blood-requests.json");
        }

        public async Task<IEnumerable<BloodRequestDto>> GetAllAsync()
        {
            var requests = await ReadAllAsync();
            return requests.OrderByDescending(x => x.CreatedAt);
        }

        public async Task<BloodRequestDto> CreateAsync(CreateBloodRequestDto dto, int currentUserId, string currentUserName)
        {
            await FileLock.WaitAsync();
            try
            {
                var requests = await ReadAllUnlockedAsync();
                var nextId = requests.Count == 0 ? 1 : requests.Max(x => x.Id) + 1;
                var request = new BloodRequestDto
                {
                    Id = nextId,
                    CreatedByUserId = currentUserId,
                    CreatedByName = string.IsNullOrWhiteSpace(currentUserName) ? "Registered user" : currentUserName,
                    Type = NormalizeType(dto.Type),
                    BloodGroup = dto.BloodGroup.Trim().ToUpperInvariant(),
                    Name = dto.Name.Trim(),
                    Email = dto.Email.Trim().ToLowerInvariant(),
                    Phone = dto.Phone.Trim(),
                    Location = dto.Location.Trim(),
                    Units = dto.Units,
                    Urgency = dto.Urgency?.Trim(),
                    Message = dto.Message?.Trim(),
                    CreatedAt = DateTime.UtcNow
                };

                requests.Add(request);
                await WriteAllUnlockedAsync(requests);
                return request;
            }
            finally
            {
                FileLock.Release();
            }
        }

        public async Task<bool> DeleteAsync(int id)
        {
            await FileLock.WaitAsync();
            try
            {
                var requests = await ReadAllUnlockedAsync();
                var request = requests.FirstOrDefault(x => x.Id == id);
                if (request == null)
                    return false;

                requests.Remove(request);
                await WriteAllUnlockedAsync(requests);
                return true;
            }
            finally
            {
                FileLock.Release();
            }
        }

        private async Task<List<BloodRequestDto>> ReadAllAsync()
        {
            await FileLock.WaitAsync();
            try
            {
                return await ReadAllUnlockedAsync();
            }
            finally
            {
                FileLock.Release();
            }
        }

        private async Task<List<BloodRequestDto>> ReadAllUnlockedAsync()
        {
            if (!File.Exists(_filePath))
                return [];

            var json = await File.ReadAllTextAsync(_filePath);
            return string.IsNullOrWhiteSpace(json)
                ? []
                : JsonSerializer.Deserialize<List<BloodRequestDto>>(json, JsonOptions()) ?? [];
        }

        private async Task WriteAllUnlockedAsync(List<BloodRequestDto> requests)
        {
            var json = JsonSerializer.Serialize(requests, JsonOptions());
            await File.WriteAllTextAsync(_filePath, json);
        }

        private static JsonSerializerOptions JsonOptions()
            => new() { WriteIndented = true, PropertyNameCaseInsensitive = true };

        private static string NormalizeType(string? type)
            => type?.Trim().Equals("Donate", StringComparison.OrdinalIgnoreCase) == true ? "Donate" : "Need";
    }
}
