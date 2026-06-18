using System.ComponentModel;
using System.Runtime.CompilerServices;
using BasicAppiumSample.Meditation;
using Microsoft.Maui.Controls;

namespace BasicAppiumSample;

public sealed class MeditationTimerViewModel : INotifyPropertyChanged
{
    private static readonly TimeSpan TickInterval = TimeSpan.FromMilliseconds(250);

    private readonly IMeditationDefaultsStore defaultsStore;
    private readonly IMeditationResultsStore resultsStore;
    private readonly IBellPlayer bellPlayer;
    private readonly ITickSource tickSource;
    private readonly TimeProvider timeProvider;
    private readonly MeditationSessionController sessionController = new();

    private MeditationDefaults currentDefaults;
    private MeditationSessionSnapshot currentSnapshot;
    private string statusText = "Ready";
    private string latestResultText = "No sessions recorded yet.";
    private bool isBusy;

    public MeditationTimerViewModel(
        IMeditationDefaultsStore defaultsStore,
        IMeditationResultsStore resultsStore,
        IBellPlayer bellPlayer,
        ITickSource tickSource,
        TimeProvider timeProvider)
    {
        ArgumentNullException.ThrowIfNull(defaultsStore);
        ArgumentNullException.ThrowIfNull(resultsStore);
        ArgumentNullException.ThrowIfNull(bellPlayer);
        ArgumentNullException.ThrowIfNull(tickSource);
        ArgumentNullException.ThrowIfNull(timeProvider);

        this.defaultsStore = defaultsStore;
        this.resultsStore = resultsStore;
        this.bellPlayer = bellPlayer;
        this.tickSource = tickSource;
        this.timeProvider = timeProvider;

        DurationOptions = MeditationOptionCatalog.DurationOptions;
        StartBellOptions = MeditationOptionCatalog.BellOptions;
        EndBellOptions = MeditationOptionCatalog.BellOptions;

        SelectDurationCommand = new Command<int>(SelectDuration);
        SelectStartBellCommand = new Command<string>(SelectStartBell);
        SelectEndBellCommand = new Command<string>(SelectEndBell);
        StartSessionCommand = new Command(async () => await StartSessionAsync(), CanStartSession);
        PauseResumeCommand = new Command(PauseOrResume, CanPauseOrResume);
        FinishSessionCommand = new Command(async () => await FinishSessionAsync(), CanFinishSession);

        currentDefaults = defaultsStore.Load();
        currentSnapshot = MeditationSessionSnapshot.Idle(TimeSpan.FromSeconds(currentDefaults.DurationSeconds));
        tickSource.Tick += OnTick;
        RefreshViewState();
    }

    public event PropertyChangedEventHandler? PropertyChanged;

    public IReadOnlyList<MeditationDurationOption> DurationOptions { get; }

    public IReadOnlyList<MeditationBellOption> StartBellOptions { get; }

    public IReadOnlyList<MeditationBellOption> EndBellOptions { get; }

    public Command<int> SelectDurationCommand { get; }

    public Command<string> SelectStartBellCommand { get; }

    public Command<string> SelectEndBellCommand { get; }

    public Command StartSessionCommand { get; }

    public Command PauseResumeCommand { get; }

    public Command FinishSessionCommand { get; }

    public string SelectedDurationText => $"Duration: {MeditationOptionCatalog.FindDurationOption(currentDefaults.DurationSeconds).Label}";

    public string SelectedStartBellText => $"Start bell: {MeditationOptionCatalog.FindBellOption(currentDefaults.StartBellId).Label}";

    public string SelectedEndBellText => $"End bell: {MeditationOptionCatalog.FindBellOption(currentDefaults.EndBellId).Label}";

    public string RemainingTimeText => $"Remaining: {currentSnapshot.DisplayRemaining}";

    public double RemainingRatio => currentSnapshot.RemainingRatio;

    public string StatusText => statusText;

    public string LatestResultText => latestResultText;

    public bool IsSessionActive => currentSnapshot.Phase is MeditationSessionPhase.Running or MeditationSessionPhase.Paused;

    public bool IsSetupEnabled => !IsSessionActive && !isBusy;

    public bool IsPauseResumeVisible => IsSessionActive;

    public bool IsFinishVisible => IsSessionActive;

    public bool IsBusy => isBusy;

    public string PauseResumeText => currentSnapshot.Phase == MeditationSessionPhase.Paused ? "Resume" : "Pause";

    private async void OnTick(object? sender, EventArgs e)
    {
        var now = timeProvider.GetUtcNow();
        if (sessionController.IsComplete(now))
        {
            var result = sessionController.Complete(now);
            tickSource.Stop();
            currentSnapshot = sessionController.GetSnapshot(now);
            RefreshViewState();
            await PersistAndFinalizeAsync(result);
            return;
        }

        currentSnapshot = sessionController.GetSnapshot(now);
        RefreshViewState();
    }

    private void SelectDuration(int durationSeconds)
    {
        if (!IsSetupEnabled)
        {
            return;
        }

        currentDefaults = MeditationOptionCatalog.SanitizeDefaults(currentDefaults with { DurationSeconds = durationSeconds });
        defaultsStore.Save(currentDefaults);
        currentSnapshot = MeditationSessionSnapshot.Idle(TimeSpan.FromSeconds(currentDefaults.DurationSeconds));
        RefreshViewState();
    }

    private void SelectStartBell(string bellId)
    {
        if (!IsSetupEnabled)
        {
            return;
        }

        currentDefaults = MeditationOptionCatalog.SanitizeDefaults(currentDefaults with { StartBellId = bellId });
        defaultsStore.Save(currentDefaults);
        RefreshViewState();
    }

    private void SelectEndBell(string bellId)
    {
        if (!IsSetupEnabled)
        {
            return;
        }

        currentDefaults = MeditationOptionCatalog.SanitizeDefaults(currentDefaults with { EndBellId = bellId });
        defaultsStore.Save(currentDefaults);
        RefreshViewState();
    }

    private bool CanStartSession()
    {
        return !IsSessionActive && !isBusy;
    }

    private async Task StartSessionAsync()
    {
        if (!CanStartSession())
        {
            return;
        }

        SetBusy(true);
        try
        {
            defaultsStore.Save(currentDefaults);
            var configuration = new MeditationSessionConfiguration(
                currentDefaults.DurationSeconds,
                currentDefaults.StartBellId,
                currentDefaults.EndBellId);

            var now = timeProvider.GetUtcNow();
            sessionController.Start(configuration, now);
            currentSnapshot = sessionController.GetSnapshot(now);
            statusText = "Running";
            latestResultText = "Session in progress.";
            RefreshViewState();
            tickSource.Start(TickInterval);
            await bellPlayer.PlayAsync(configuration.StartBellId);
        }
        finally
        {
            SetBusy(false);
        }
    }

    private bool CanPauseOrResume()
    {
        return IsSessionActive && !isBusy;
    }

    private void PauseOrResume()
    {
        if (!CanPauseOrResume())
        {
            return;
        }

        var now = timeProvider.GetUtcNow();
        if (currentSnapshot.Phase == MeditationSessionPhase.Paused)
        {
            sessionController.Resume(now);
        }
        else
        {
            sessionController.Pause(now);
        }

        currentSnapshot = sessionController.GetSnapshot(now);
        RefreshViewState();
    }

    private bool CanFinishSession()
    {
        return IsSessionActive && !isBusy;
    }

    private async Task FinishSessionAsync()
    {
        if (!CanFinishSession())
        {
            return;
        }

        SetBusy(true);
        try
        {
            var now = timeProvider.GetUtcNow();
            var result = sessionController.FinishEarly(now);
            tickSource.Stop();
            currentSnapshot = sessionController.GetSnapshot(now);
            RefreshViewState();
            await PersistAndFinalizeAsync(result);
        }
        finally
        {
            SetBusy(false);
        }
    }

    private async Task PersistAndFinalizeAsync(MeditationSessionResult result)
    {
        await resultsStore.AppendAsync(result);
        await bellPlayer.PlayAsync(result.EndBellId);

        statusText = result.Outcome == MeditationSessionOutcome.Completed ? "Completed" : "Finished early";
        latestResultText = $"Last session: {statusText} after {MeditationDisplayFormatter.FormatDurationLabel(result.ElapsedSeconds)}.";
        RefreshViewState();
    }

    private void RefreshViewState()
    {
        if (currentSnapshot.Phase == MeditationSessionPhase.Idle)
        {
            statusText = "Ready";
        }
        else if (currentSnapshot.Phase == MeditationSessionPhase.Running)
        {
            statusText = "Running";
        }
        else if (currentSnapshot.Phase == MeditationSessionPhase.Paused)
        {
            statusText = "Paused";
        }

        OnPropertyChanged(nameof(SelectedDurationText));
        OnPropertyChanged(nameof(SelectedStartBellText));
        OnPropertyChanged(nameof(SelectedEndBellText));
        OnPropertyChanged(nameof(RemainingTimeText));
        OnPropertyChanged(nameof(RemainingRatio));
        OnPropertyChanged(nameof(StatusText));
        OnPropertyChanged(nameof(LatestResultText));
        OnPropertyChanged(nameof(IsSessionActive));
        OnPropertyChanged(nameof(IsSetupEnabled));
        OnPropertyChanged(nameof(IsPauseResumeVisible));
        OnPropertyChanged(nameof(IsFinishVisible));
        OnPropertyChanged(nameof(IsBusy));
        OnPropertyChanged(nameof(PauseResumeText));
        StartSessionCommand.ChangeCanExecute();
        PauseResumeCommand.ChangeCanExecute();
        FinishSessionCommand.ChangeCanExecute();
    }

    private void SetBusy(bool value)
    {
        if (isBusy == value)
        {
            return;
        }

        isBusy = value;
        RefreshViewState();
    }

    private void OnPropertyChanged([CallerMemberName] string? propertyName = null)
    {
        PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(propertyName));
    }
}