using BasicAppiumSample.Meditation;
using NUnit.Framework;

namespace Tests.Unit.MauiApp;

public class JsonMeditationResultsStoreTests
{
    private string tempDirectory = null!;

    [SetUp]
    public void SetUp()
    {
        tempDirectory = Path.Combine(Path.GetTempPath(), Guid.NewGuid().ToString("N"));
    }

    [TearDown]
    public void TearDown()
    {
        if (Directory.Exists(tempDirectory))
        {
            Directory.Delete(tempDirectory, recursive: true);
        }
    }

    [Test]
    public async Task AppendAsync_PersistsAndReadsBackResults()
    {
        var store = new JsonMeditationResultsStore(Path.Combine(tempDirectory, "results.json"));
        var first = new MeditationSessionResult(
            Guid.NewGuid(),
            DateTimeOffset.Parse("2026-06-18T12:00:00Z"),
            DateTimeOffset.Parse("2026-06-18T12:05:00Z"),
            300,
            300,
            MeditationSessionOutcome.Completed,
            "bright",
            "soft");
        var second = first with
        {
            SessionId = Guid.NewGuid(),
            EndedAtUtc = DateTimeOffset.Parse("2026-06-18T12:03:00Z"),
            ElapsedSeconds = 180,
            Outcome = MeditationSessionOutcome.FinishedEarly
        };

        await store.AppendAsync(first);
        await store.AppendAsync(second);

        var results = await store.ReadAllAsync();

        Assert.That(results, Has.Count.EqualTo(2));
        Assert.That(results[0].Outcome, Is.EqualTo(MeditationSessionOutcome.Completed));
        Assert.That(results[1].ElapsedSeconds, Is.EqualTo(180));
        Assert.That(results[1].Outcome, Is.EqualTo(MeditationSessionOutcome.FinishedEarly));
    }
}