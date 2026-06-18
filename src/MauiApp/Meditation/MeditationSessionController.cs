namespace BasicAppiumSample.Meditation;

public sealed class MeditationSessionController
{
    private MeditationSessionConfiguration? configuration;
    private Guid sessionId;
    private DateTimeOffset startedAtUtc;
    private TimeSpan accumulatedElapsed = TimeSpan.Zero;
    private DateTimeOffset? lastResumedAtUtc;

    public MeditationSessionPhase Phase { get; private set; } = MeditationSessionPhase.Idle;

    public MeditationSessionConfiguration? CurrentConfiguration => configuration;

    public void Start(MeditationSessionConfiguration sessionConfiguration, DateTimeOffset startedAt)
    {
        ArgumentNullException.ThrowIfNull(sessionConfiguration);
        if (sessionConfiguration.DurationSeconds <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(sessionConfiguration.DurationSeconds));
        }

        configuration = sessionConfiguration;
        sessionId = Guid.NewGuid();
        startedAtUtc = startedAt;
        accumulatedElapsed = TimeSpan.Zero;
        lastResumedAtUtc = startedAt;
        Phase = MeditationSessionPhase.Running;
    }

    public void Pause(DateTimeOffset pausedAt)
    {
        EnsurePhase(MeditationSessionPhase.Running);
        accumulatedElapsed = GetElapsedInternal(pausedAt);
        lastResumedAtUtc = null;
        Phase = MeditationSessionPhase.Paused;
    }

    public void Resume(DateTimeOffset resumedAt)
    {
        EnsurePhase(MeditationSessionPhase.Paused);
        lastResumedAtUtc = resumedAt;
        Phase = MeditationSessionPhase.Running;
    }

    public bool IsComplete(DateTimeOffset now)
    {
        return Phase == MeditationSessionPhase.Running && GetElapsedInternal(now) >= GetIntendedDuration();
    }

    public MeditationSessionResult Complete(DateTimeOffset completedAt)
    {
        EnsurePhase(MeditationSessionPhase.Running);
        accumulatedElapsed = GetIntendedDuration();
        lastResumedAtUtc = null;
        Phase = MeditationSessionPhase.Completed;
        return CreateResult(completedAt, MeditationSessionOutcome.Completed, accumulatedElapsed);
    }

    public MeditationSessionResult FinishEarly(DateTimeOffset finishedAt)
    {
        if (Phase is not (MeditationSessionPhase.Running or MeditationSessionPhase.Paused))
        {
            throw new InvalidOperationException($"Cannot finish a session while in phase {Phase}.");
        }

        accumulatedElapsed = GetElapsedInternal(finishedAt);
        lastResumedAtUtc = null;
        Phase = MeditationSessionPhase.FinishedEarly;
        return CreateResult(finishedAt, MeditationSessionOutcome.FinishedEarly, accumulatedElapsed);
    }

    public MeditationSessionSnapshot GetSnapshot(DateTimeOffset now)
    {
        if (configuration is null)
        {
            return MeditationSessionSnapshot.Idle(TimeSpan.Zero);
        }

        var intendedDuration = GetIntendedDuration();
        var elapsed = GetElapsedForSnapshot(now, intendedDuration);
        var remaining = intendedDuration - elapsed;
        if (remaining < TimeSpan.Zero)
        {
            remaining = TimeSpan.Zero;
        }

        var snapshotPhase = Phase;
        if (snapshotPhase == MeditationSessionPhase.Running && elapsed >= intendedDuration)
        {
            snapshotPhase = MeditationSessionPhase.Completed;
            elapsed = intendedDuration;
            remaining = TimeSpan.Zero;
        }

        var ratio = intendedDuration == TimeSpan.Zero ? 0d : remaining.TotalSeconds / intendedDuration.TotalSeconds;

        return new MeditationSessionSnapshot(
            snapshotPhase,
            elapsed,
            remaining,
            Math.Clamp(ratio, 0d, 1d),
            MeditationDisplayFormatter.FormatRemaining(remaining));
    }

    private MeditationSessionResult CreateResult(DateTimeOffset endedAt, MeditationSessionOutcome outcome, TimeSpan elapsed)
    {
        if (configuration is null)
        {
            throw new InvalidOperationException("No session is active.");
        }

        var intendedSeconds = configuration.DurationSeconds;
        var elapsedSeconds = (int)Math.Clamp(Math.Round(elapsed.TotalSeconds, MidpointRounding.AwayFromZero), 0, intendedSeconds);

        return new MeditationSessionResult(
            sessionId,
            startedAtUtc,
            endedAt,
            intendedSeconds,
            elapsedSeconds,
            outcome,
            configuration.StartBellId,
            configuration.EndBellId);
    }

    private TimeSpan GetElapsedForSnapshot(DateTimeOffset now, TimeSpan intendedDuration)
    {
        var elapsed = GetElapsedInternal(now);
        if (Phase == MeditationSessionPhase.Completed)
        {
            return intendedDuration;
        }

        return elapsed > intendedDuration && Phase != MeditationSessionPhase.FinishedEarly
            ? intendedDuration
            : elapsed;
    }

    private TimeSpan GetElapsedInternal(DateTimeOffset now)
    {
        return Phase switch
        {
            MeditationSessionPhase.Running when lastResumedAtUtc.HasValue => accumulatedElapsed + (now - lastResumedAtUtc.Value),
            MeditationSessionPhase.Running => accumulatedElapsed,
            _ => accumulatedElapsed
        };
    }

    private TimeSpan GetIntendedDuration()
    {
        if (configuration is null)
        {
            throw new InvalidOperationException("No session is active.");
        }

        return TimeSpan.FromSeconds(configuration.DurationSeconds);
    }

    private void EnsurePhase(MeditationSessionPhase expectedPhase)
    {
        if (Phase != expectedPhase)
        {
            throw new InvalidOperationException($"Expected phase {expectedPhase} but found {Phase}.");
        }
    }
}