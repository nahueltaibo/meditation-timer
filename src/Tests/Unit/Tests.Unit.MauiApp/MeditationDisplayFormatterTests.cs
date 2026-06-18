using BasicAppiumSample.Meditation;
using NUnit.Framework;

namespace Tests.Unit.MauiApp;

public class MeditationDisplayFormatterTests
{
    [TestCase(10, "10 sec")]
    [TestCase(60, "1 min")]
    [TestCase(300, "5 min")]
    public void FormatDurationLabel_ReturnsExpectedLabels(int durationSeconds, string expected)
    {
        Assert.That(MeditationDisplayFormatter.FormatDurationLabel(durationSeconds), Is.EqualTo(expected));
    }

    [Test]
    public void FormatRemaining_RoundsUpPositiveValues()
    {
        var formatted = MeditationDisplayFormatter.FormatRemaining(TimeSpan.FromSeconds(9.2));

        Assert.That(formatted, Is.EqualTo("00:10"));
    }
}