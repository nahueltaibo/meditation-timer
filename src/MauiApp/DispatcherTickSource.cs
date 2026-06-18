namespace BasicAppiumSample;

public sealed class DispatcherTickSource : ITickSource
{
    private readonly IDispatcherTimer timer;

    public DispatcherTickSource(IDispatcher dispatcher)
    {
        ArgumentNullException.ThrowIfNull(dispatcher);
        timer = dispatcher.CreateTimer();
        timer.Tick += OnTimerTick;
    }

    public event EventHandler? Tick;

    public void Start(TimeSpan interval)
    {
        timer.Interval = interval;
        if (!timer.IsRunning)
        {
            timer.Start();
        }
    }

    public void Stop()
    {
        if (timer.IsRunning)
        {
            timer.Stop();
        }
    }

    private void OnTimerTick(object? sender, EventArgs e)
    {
        Tick?.Invoke(this, EventArgs.Empty);
    }
}