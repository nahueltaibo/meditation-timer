using System.Text.Json;
using System.Text.Json.Serialization;

namespace BasicAppiumSample.Meditation;

public sealed class JsonMeditationResultsStore : IMeditationResultsStore
{
    private static readonly JsonSerializerOptions SerializerOptions = new()
    {
        Converters = { new JsonStringEnumConverter() },
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = true
    };

    private readonly string filePath;

    public JsonMeditationResultsStore(string filePath)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(filePath);
        this.filePath = filePath;
    }

    public async Task AppendAsync(MeditationSessionResult result, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(result);

        var existing = (await ReadAllInternalAsync(cancellationToken).ConfigureAwait(false)).ToList();
        existing.Add(result);

        var directory = Path.GetDirectoryName(filePath);
        if (!string.IsNullOrWhiteSpace(directory))
        {
            Directory.CreateDirectory(directory);
        }

        await using var stream = File.Create(filePath);
        await JsonSerializer.SerializeAsync(stream, existing, SerializerOptions, cancellationToken).ConfigureAwait(false);
    }

    public async Task<IReadOnlyList<MeditationSessionResult>> ReadAllAsync(CancellationToken cancellationToken = default)
    {
        return await ReadAllInternalAsync(cancellationToken).ConfigureAwait(false);
    }

    private async Task<IReadOnlyList<MeditationSessionResult>> ReadAllInternalAsync(CancellationToken cancellationToken)
    {
        if (!File.Exists(filePath))
        {
            return new List<MeditationSessionResult>();
        }

        await using var stream = File.OpenRead(filePath);
        var results = await JsonSerializer.DeserializeAsync<List<MeditationSessionResult>>(stream, SerializerOptions, cancellationToken).ConfigureAwait(false);
        return results ?? new List<MeditationSessionResult>();
    }
}