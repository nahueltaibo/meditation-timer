namespace BasicAppiumSample.Meditation;

public sealed record MeditationSessionSnapshot(
    MeditationSessionPhase Phase,
    TimeSpan Elapsed,
    TimeSpan Remaining,
    double RemainingRatio,
    string DisplayRemaining)
{
    public static MeditationSessionSnapshot Idle(TimeSpan duration)
    {
        var remaining = duration < TimeSpan.Zero ? TimeSpan.Zero : duration;
        return new MeditationSessionSnapshot(
            MeditationSessionPhase.Idle,
            TimeSpan.Zero,
            remaining,
            remaining == TimeSpan.Zero ? 0d : 1d,
            MeditationDisplayFormatter.FormatRemaining(remaining));
    }
}