namespace BasicAppiumSample.Meditation;

public interface IMeditationDefaultsStore
{
    MeditationDefaults Load();

    void Save(MeditationDefaults defaults);
}