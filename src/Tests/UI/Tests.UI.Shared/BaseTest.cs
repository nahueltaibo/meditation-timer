using OpenQA.Selenium.Appium;
using OpenQA.Selenium.Appium.Windows;

namespace Tests.UI;

public abstract class BaseTest
{
	private const string AppPackage = "com.companyname.basicappiumsample";

	protected AppiumDriver App => AppiumSetup.App;

	// This could also be an extension method to AppiumDriver if you prefer
	protected AppiumElement FindUIElement(string id)
	{
		if (App is WindowsDriver)
		{
			return App.FindElement(MobileBy.AccessibilityId(id));
		}

		return App.FindElement(MobileBy.Id(id));
	}

	protected AppiumElement WaitForElement(string id, TimeSpan? timeout = null)
	{
		var deadline = DateTime.UtcNow + (timeout ?? TimeSpan.FromSeconds(10));
		while (DateTime.UtcNow < deadline)
		{
			try
			{
				return FindUIElement(id);
			}
			catch
			{
			}
		}

		throw new TimeoutException($"Timed out waiting for element '{id}'.");
	}

	protected bool WaitForCondition(Func<bool> condition, TimeSpan? timeout = null)
	{
		var deadline = DateTime.UtcNow + (timeout ?? TimeSpan.FromSeconds(10));
		while (DateTime.UtcNow < deadline)
		{
			try
			{
				if (condition())
				{
					return true;
				}
			}
			catch
			{
			}
		}

		return false;
	}

	protected void EnsureNoActiveSession()
	{
		if (TryFindUIElement("FinishSessionButton", out var finishButton) && finishButton is not null && finishButton.Displayed)
		{
			finishButton.Click();
			WaitForCondition(() => FindUIElement("MeditationStatusLabel").Text is "Finished early" or "Completed");
		}
	}

	protected bool TryFindUIElement(string id, out AppiumElement? element)
	{
		try
		{
			element = FindUIElement(id);
			return true;
		}
		catch
		{
			element = null;
			return false;
		}
	}

	protected void RestartApp()
	{
		App.TerminateApp(AppPackage, TimeSpan.FromSeconds(5));
		App.ActivateApp(AppPackage);
	}
}