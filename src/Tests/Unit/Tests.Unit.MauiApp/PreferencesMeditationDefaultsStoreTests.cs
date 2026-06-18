using BasicAppiumSample.Meditation;
using NUnit.Framework;

namespace Tests.Unit.MauiApp;

public class PreferencesMeditationDefaultsStoreTests
{
    [Test]
    public void SaveAndLoad_RoundTripsDefaults()
    {
        var settings = new InMemorySettingsStore();
        var store = new PreferencesMeditationDefaultsStore(settings);
        var defaults = new MeditationDefaults(60, "soft", "wood");

        store.Save(defaults);
        var loaded = store.Load();

        Assert.That(loaded, Is.EqualTo(defaults));
    }

    [Test]
    public void Load_SanitizesUnknownValues()
    {
        var settings = new InMemorySettingsStore
        {
            ["meditation.defaults.durationSeconds"] = 13,
            ["meditation.defaults.startBellId"] = "unknown",
            ["meditation.defaults.endBellId"] = "also-unknown"
        };

        var store = new PreferencesMeditationDefaultsStore(settings);
        var loaded = store.Load();

        Assert.That(loaded, Is.EqualTo(MeditationOptionCatalog.DefaultDefaults));
    }

    private sealed class InMemorySettingsStore : ISettingsStore
    {
        private readonly Dictionary<string, object> values = new(StringComparer.Ordinal);

        public object this[string key]
        {
            set => values[key] = value;
        }

        public int GetInt(string key, int defaultValue)
        {
            return values.TryGetValue(key, out var value) ? Convert.ToInt32(value) : defaultValue;
        }

        public string GetString(string key, string defaultValue)
        {
            return values.TryGetValue(key, out var value) ? Convert.ToString(value)! : defaultValue;
        }

        public void SetInt(string key, int value)
        {
            values[key] = value;
        }

        public void SetString(string key, string value)
        {
            values[key] = value;
        }
    }
}