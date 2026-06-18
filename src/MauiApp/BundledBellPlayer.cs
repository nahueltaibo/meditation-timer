using BasicAppiumSample.Meditation;

namespace BasicAppiumSample;

public sealed class BundledBellPlayer : IBellPlayer
{
    public async Task PlayAsync(string bellId, CancellationToken cancellationToken = default)
    {
        var bell = MeditationOptionCatalog.FindBellOption(bellId);

        // MVP-safe bell path: verify the bundled asset can be resolved without coupling the app to platform audio APIs yet.
        await using var stream = await FileSystem.OpenAppPackageFileAsync(bell.AssetFileName).WaitAsync(cancellationToken);
    }
}