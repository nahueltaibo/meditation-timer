namespace BasicAppiumSample.Meditation;

public interface IMeditationResultsStore
{
    Task AppendAsync(MeditationSessionResult result, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<MeditationSessionResult>> ReadAllAsync(CancellationToken cancellationToken = default);
}