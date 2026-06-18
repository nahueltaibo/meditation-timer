using BasicAppiumSample.Meditation;
using NUnit.Framework;

namespace Tests.Unit.MauiApp;

public class CounterTextFormatterTests
{
    [Test]
    public void IdleSnapshot_UsesFullRemainingRatio()
    {
        var snapshot = MeditationSessionSnapshot.Idle(TimeSpan.FromSeconds(60));

        Assert.That(snapshot.RemainingRatio, Is.EqualTo(1d));
    }

    [Test]
    public void IdleSnapshot_FormatsRemainingTime()
    {
        var snapshot = MeditationSessionSnapshot.Idle(TimeSpan.FromSeconds(10));

        Assert.That(snapshot.DisplayRemaining, Is.EqualTo("00:10"));
    }
}