namespace BasicAppiumSample;

public interface ITickSource
{
    event EventHandler? Tick;

    void Start(TimeSpan interval);

    void Stop();
}