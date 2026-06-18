namespace BasicAppiumSample.Meditation;

public sealed class PreferencesMeditationDefaultsStore : IMeditationDefaultsStore
{
    private const string DurationKey = "meditation.defaults.durationSeconds";
    private const string StartBellKey = "meditation.defaults.startBellId";
    private const string EndBellKey = "meditation.defaults.endBellId";

    private readonly ISettingsStore settingsStore;

    public PreferencesMeditationDefaultsStore(ISettingsStore settingsStore)
    {
        ArgumentNullException.ThrowIfNull(settingsStore);
        this.settingsStore = settingsStore;
    }

    public MeditationDefaults Load()
    {
        var defaults = MeditationOptionCatalog.DefaultDefaults;
        var loaded = new MeditationDefaults(
            settingsStore.GetInt(DurationKey, defaults.DurationSeconds),
            settingsStore.GetString(StartBellKey, defaults.StartBellId),
            settingsStore.GetString(EndBellKey, defaults.EndBellId));

        return MeditationOptionCatalog.SanitizeDefaults(loaded);
    }

    public void Save(MeditationDefaults defaults)
    {
        ArgumentNullException.ThrowIfNull(defaults);
        var sanitized = MeditationOptionCatalog.SanitizeDefaults(defaults);
        settingsStore.SetInt(DurationKey, sanitized.DurationSeconds);
        settingsStore.SetString(StartBellKey, sanitized.StartBellId);
        settingsStore.SetString(EndBellKey, sanitized.EndBellId);
    }
}