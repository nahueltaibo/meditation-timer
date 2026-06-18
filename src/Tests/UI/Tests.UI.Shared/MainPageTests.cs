using NUnit.Framework;
namespace Tests.UI;

public class MainPageTests : BaseTest
{
	[SetUp]
	public void SetUp()
	{
		EnsureNoActiveSession();
	}

	[Test]
	public void AppLaunches()
	{
		WaitForElement("StartSessionButton");
		App.GetScreenshot().SaveAsFile($"{nameof(AppLaunches)}.png");
		Assert.That(FindUIElement("MeditationStatusLabel").Text, Is.EqualTo("Ready"));
	}

	[Test]
	public void CanConfigurePauseResumeAndFinish()
	{
		FindUIElement("DurationOption_10Seconds").Click();
		FindUIElement("StartBellOption_wood").Click();
		FindUIElement("EndBellOption_soft").Click();
		FindUIElement("StartSessionButton").Click();

		Assert.That(WaitForCondition(() =>
			FindUIElement("MeditationStatusLabel").Text == "Running"
			|| (FindUIElement("PauseResumeButton").Displayed && FindUIElement("FinishSessionButton").Displayed)), Is.True);
		FindUIElement("PauseResumeButton").Click();
		Assert.That(WaitForCondition(() => FindUIElement("MeditationStatusLabel").Text == "Paused"), Is.True);
		FindUIElement("PauseResumeButton").Click();
		Assert.That(WaitForCondition(() => FindUIElement("MeditationStatusLabel").Text == "Running"), Is.True);
		FindUIElement("FinishSessionButton").Click();

		Assert.That(WaitForCondition(() => FindUIElement("LatestResultLabel").Text.Contains("Finished early")), Is.True);
		App.GetScreenshot().SaveAsFile($"{nameof(CanConfigurePauseResumeAndFinish)}.png");
	}

	[Test]
	public void SelectedDefaultsPersistAcrossRestart()
	{
		FindUIElement("DurationOption_1Minute").Click();
		FindUIElement("StartBellOption_soft").Click();
		FindUIElement("EndBellOption_wood").Click();

		RestartApp();
		WaitForElement("StartSessionButton");

		Assert.That(FindUIElement("SelectedDurationLabel").Text, Does.Contain("1 min"));
		Assert.That(FindUIElement("SelectedStartBellLabel").Text, Does.Contain("Soft bell"));
		Assert.That(FindUIElement("SelectedEndBellLabel").Text, Does.Contain("Wood block"));
	}

	[Test]
	public void ShortSessionCompletes()
	{
		FindUIElement("DurationOption_10Seconds").Click();
		FindUIElement("StartSessionButton").Click();

		Assert.That(WaitForCondition(() => FindUIElement("LatestResultLabel").Text.Contains("Completed"), TimeSpan.FromSeconds(20)), Is.True);
		Assert.That(FindUIElement("MeditationStatusLabel").Text, Is.EqualTo("Completed"));
	}
}