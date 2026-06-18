namespace BasicAppiumSample.Meditation;

public static class MeditationDisplayFormatter
{
    public static string FormatDurationLabel(int durationSeconds)
    {
        var duration = TimeSpan.FromSeconds(durationSeconds);
        if (duration.TotalMinutes >= 1 && duration.Seconds == 0)
        {
            var minutes = (int)duration.TotalMinutes;
            return minutes == 1 ? "1 min" : $"{minutes} min";
        }

        return $"{durationSeconds} sec";
    }

    public static string FormatRemaining(TimeSpan remaining)
    {
        if (remaining < TimeSpan.Zero)
        {
            remaining = TimeSpan.Zero;
        }

        var rounded = TimeSpan.FromSeconds(Math.Ceiling(remaining.TotalSeconds));
        return $"{rounded:mm\\:ss}";
    }
}