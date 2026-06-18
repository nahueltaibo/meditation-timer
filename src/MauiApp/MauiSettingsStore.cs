using BasicAppiumSample.Meditation;

namespace BasicAppiumSample;

public sealed class MauiSettingsStore : ISettingsStore
{
    private readonly IPreferences preferences;

    public MauiSettingsStore(IPreferences preferences)
    {
        ArgumentNullException.ThrowIfNull(preferences);
        this.preferences = preferences;
    }

    public int GetInt(string key, int defaultValue)
    {
        return preferences.Get(key, defaultValue);
    }

    public string GetString(string key, string defaultValue)
    {
        return preferences.Get(key, defaultValue);
    }

    public void SetInt(string key, int value)
    {
        preferences.Set(key, value);
    }

    public void SetString(string key, string value)
    {
        preferences.Set(key, value);
    }
}