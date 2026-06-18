using BasicAppiumSample;
using NUnit.Framework;

namespace Tests.Unit.MauiApp;

public class CounterTextFormatterTests
{
    [Test]
    public void Format_UsesSingularForOne()
    {
        var text = CounterTextFormatter.Format(1);

        Assert.That(text, Is.EqualTo("Clicked 1 time"));
    }

    [Test]
    public void Format_UsesPluralForOtherCounts()
    {
        var text = CounterTextFormatter.Format(2);

        Assert.That(text, Is.EqualTo("Clicked 2 times"));
    }
}