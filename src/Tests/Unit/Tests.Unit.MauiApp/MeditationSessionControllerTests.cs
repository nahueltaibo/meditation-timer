using BasicAppiumSample.Meditation;
using NUnit.Framework;

namespace Tests.Unit.MauiApp;

public class MeditationSessionControllerTests
{
    private static readonly MeditationSessionConfiguration Configuration = new(10, "bright", "soft");

    [Test]
    public void Start_InitializesRunningSnapshot()
    {
        var controller = new MeditationSessionController();
        var start = DateTimeOffset.Parse("2026-06-18T12:00:00Z");

        controller.Start(Configuration, start);
        var snapshot = controller.GetSnapshot(start);

        Assert.That(snapshot.Phase, Is.EqualTo(MeditationSessionPhase.Running));
        Assert.That(snapshot.DisplayRemaining, Is.EqualTo("00:10"));
        Assert.That(snapshot.RemainingRatio, Is.EqualTo(1d));
    }

    [Test]
    public void PauseAndResume_PreserveElapsedTime()
    {
        var controller = new MeditationSessionController();
        var start = DateTimeOffset.Parse("2026-06-18T12:00:00Z");

        controller.Start(Configuration, start);
        controller.Pause(start.AddSeconds(4));
        var pausedSnapshot = controller.GetSnapshot(start.AddSeconds(7));
        controller.Resume(start.AddSeconds(8));
        var resumedSnapshot = controller.GetSnapshot(start.AddSeconds(10));

        Assert.That(pausedSnapshot.Phase, Is.EqualTo(MeditationSessionPhase.Paused));
        Assert.That(pausedSnapshot.Elapsed, Is.EqualTo(TimeSpan.FromSeconds(4)));
        Assert.That(resumedSnapshot.Elapsed, Is.EqualTo(TimeSpan.FromSeconds(6)));
        Assert.That(resumedSnapshot.DisplayRemaining, Is.EqualTo("00:04"));
    }

    [Test]
    public void FinishEarly_CreatesFinishedEarlyResult()
    {
        var controller = new MeditationSessionController();
        var start = DateTimeOffset.Parse("2026-06-18T12:00:00Z");

        controller.Start(Configuration, start);
        var result = controller.FinishEarly(start.AddSeconds(3));
        var snapshot = controller.GetSnapshot(start.AddSeconds(3));

        Assert.That(result.Outcome, Is.EqualTo(MeditationSessionOutcome.FinishedEarly));
        Assert.That(result.ElapsedSeconds, Is.EqualTo(3));
        Assert.That(snapshot.Phase, Is.EqualTo(MeditationSessionPhase.FinishedEarly));
        Assert.That(snapshot.DisplayRemaining, Is.EqualTo("00:07"));
    }

    [Test]
    public void IsComplete_BecomesTrueWhenDurationHasElapsed()
    {
        var controller = new MeditationSessionController();
        var start = DateTimeOffset.Parse("2026-06-18T12:00:00Z");

        controller.Start(Configuration, start);

        Assert.That(controller.IsComplete(start.AddSeconds(9)), Is.False);
        Assert.That(controller.IsComplete(start.AddSeconds(10)), Is.True);
    }

    [Test]
    public void Complete_CreatesCompletedResult()
    {
        var controller = new MeditationSessionController();
        var start = DateTimeOffset.Parse("2026-06-18T12:00:00Z");

        controller.Start(Configuration, start);
        var result = controller.Complete(start.AddSeconds(12));
        var snapshot = controller.GetSnapshot(start.AddSeconds(12));

        Assert.That(result.Outcome, Is.EqualTo(MeditationSessionOutcome.Completed));
        Assert.That(result.ElapsedSeconds, Is.EqualTo(10));
        Assert.That(snapshot.Phase, Is.EqualTo(MeditationSessionPhase.Completed));
        Assert.That(snapshot.DisplayRemaining, Is.EqualTo("00:00"));
    }
}