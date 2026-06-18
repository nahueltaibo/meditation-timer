using BasicAppiumSample.Meditation;

namespace BasicAppiumSample;

public interface IBellPlayer
{
    Task PlayAsync(string bellId, CancellationToken cancellationToken = default);
}