namespace BasicAppiumSample.Meditation;

public interface ISettingsStore
{
    int GetInt(string key, int defaultValue);

    string GetString(string key, string defaultValue);

    void SetInt(string key, int value);

    void SetString(string key, string value);
}