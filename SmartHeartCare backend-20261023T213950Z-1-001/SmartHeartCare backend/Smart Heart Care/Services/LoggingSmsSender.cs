using ServicesAbstraction.Contracts;

namespace Smart_Heart_Care.Services
{
    public class LoggingSmsSender : ISmsSender
    {
        private readonly ILogger<LoggingSmsSender> _logger;

        public LoggingSmsSender(ILogger<LoggingSmsSender> logger)
        {
            _logger = logger;
        }

        public Task SendAsync(string phoneNumber, string message, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(phoneNumber))
                return Task.CompletedTask;

            _logger.LogInformation("SMS provider is not configured. SMS to {PhoneNumber} skipped. Message: {Message}", phoneNumber, message);
            return Task.CompletedTask;
        }
    }
}
