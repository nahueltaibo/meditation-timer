namespace BasicAppiumSample.Meditation;

public static class MeditationOptionCatalog
{
    public static IReadOnlyList<MeditationDurationOption> DurationOptions { get; } =
    [
        new(10, "10 sec", "DurationOption_10Seconds"),
        new(60, "1 min", "DurationOption_1Minute"),
        new(300, "5 min", "DurationOption_5Minutes"),
        new(600, "10 min", "DurationOption_10Minutes")
    ];

    public static IReadOnlyList<MeditationBellOption> BellOptions { get; } =
    [
        new("bright", "Bright bell", "BellOption_Bright", "bright-bell.wav"),
        new("soft", "Soft bell", "BellOption_Soft", "soft-bell.wav"),
        new("wood", "Wood block", "BellOption_Wood", "wood-block.wav")
    ];

    public static MeditationDefaults DefaultDefaults { get; } = new(300, "bright", "soft");

    public static MeditationDurationOption FindDurationOption(int durationSeconds)
    {
        return DurationOptions.FirstOrDefault(option => option.DurationSeconds == durationSeconds)
            ?? DurationOptions.First(option => option.DurationSeconds == DefaultDefaults.DurationSeconds);
    }

    public static MeditationBellOption FindBellOption(string bellId)
    {
        return FindBellOption(bellId, DefaultDefaults.StartBellId);
    }

    public static MeditationBellOption FindBellOption(string bellId, string fallbackBellId)
    {
        return BellOptions.FirstOrDefault(option => option.Id == bellId)
            ?? BellOptions.First(option => option.Id == fallbackBellId);
    }

    public static MeditationDefaults SanitizeDefaults(MeditationDefaults defaults)
    {
        ArgumentNullException.ThrowIfNull(defaults);

        var duration = FindDurationOption(defaults.DurationSeconds).DurationSeconds;
        var startBellId = FindBellOption(defaults.StartBellId, DefaultDefaults.StartBellId).Id;
        var endBellId = FindBellOption(defaults.EndBellId, DefaultDefaults.EndBellId).Id;
        return new MeditationDefaults(duration, startBellId, endBellId);
    }
}