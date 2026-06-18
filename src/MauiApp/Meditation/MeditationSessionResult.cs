namespace BasicAppiumSample.Meditation;

public sealed record MeditationSessionResult(
    Guid SessionId,
    DateTimeOffset StartedAtUtc,
    DateTimeOffset EndedAtUtc,
    int IntendedDurationSeconds,
    int ElapsedSeconds,
    MeditationSessionOutcome Outcome,
    string StartBellId,
    string EndBellId);