using System.Diagnostics;
using NUnit.Framework;

using OpenQA.Selenium.Appium;
using OpenQA.Selenium.Appium.Android;
using OpenQA.Selenium.Appium.Enums;

namespace Tests.UI;

[SetUpFixture]
public class AppiumSetup
{
	private const string AppPackage = "com.companyname.basicappiumsample";
	private static AppiumDriver? driver;
	private static readonly string AppPath = Path.GetFullPath(Path.Join(
		TestContext.CurrentContext.TestDirectory,
		"../../../../../../MauiApp/bin/Debug/net10.0-android/com.companyname.basicappiumsample-Signed.apk"));

	public static AppiumDriver App => driver ?? throw new NullReferenceException("AppiumDriver is null");

	[OneTimeSetUp]
	public void RunBeforeAnyTests()
	{
		// If you started an Appium server manually, make sure to comment out the next line
		// This line starts a local Appium server for you as part of the test run
		AppiumServerHelper.StartAppiumLocalServer();
		var androidSerial = ResolveAndroidSerial();

		var androidOptions = new AppiumOptions
		{
			// Specify UIAutomator2 as the driver, typically don't need to change this
			AutomationName = "UIAutomator2",
			// Always Android for Android
			PlatformName = "Android",
			// Use a packaged debug APK with embedded assemblies so Appium installs a self-contained app.
			App = AppPath
		};

		if (!File.Exists(AppPath))
		{
			throw new FileNotFoundException($"Android APK not found at '{AppPath}'. Build the MAUI app first.", AppPath);
		}

		androidOptions.AddAdditionalAppiumOption(AndroidMobileCapabilityType.AppPackage, AppPackage);
		androidOptions.AddAdditionalAppiumOption("noReset", false);
		androidOptions.AddAdditionalAppiumOption("fullReset", false);
		androidOptions.AddAdditionalAppiumOption("udid", androidSerial);
		androidOptions.AddAdditionalAppiumOption("autoGrantPermissions", true);
		androidOptions.AddAdditionalAppiumOption("androidInstallTimeout", 180000);
		androidOptions.AddAdditionalAppiumOption("uiautomator2ServerInstallTimeout", 180000);
		androidOptions.AddAdditionalAppiumOption("appWaitDuration", 180000);
		androidOptions.AddAdditionalAppiumOption("settings[waitForIdleTimeout]", 100);
		PrepareDevice(androidSerial);

        // Specifying the avd option will boot the emulator for you
        // make sure there is an emulator with the name below
        // If not specified, make sure you have an emulator booted
        //androidOptions.AddAdditionalAppiumOption("avd", "pixel_5_-_api_33");

        // Note there are many more options that you can use to influence the app under test according to your needs

		driver = new AndroidDriver(
			new Uri($"http://{AppiumServerHelper.DefaultHostAddress}:{AppiumServerHelper.DefaultHostPort}"),
			androidOptions,
			TimeSpan.FromMinutes(5));
	}

	[OneTimeTearDown]
	public void RunAfterAnyTests()
	{
		driver?.Quit();

		// If an Appium server was started locally above, make sure we clean it up here
		AppiumServerHelper.DisposeAppiumLocalServer();
	}

	private static void PrepareDevice(string androidSerial)
	{
		RunAdb(androidSerial, $"uninstall {AppPackage}");
		RunAdb(androidSerial, "shell input keyevent KEYCODE_WAKEUP");
		RunAdb(androidSerial, "shell wm dismiss-keyguard");
	}

	private static string ResolveAndroidSerial()
	{
		var devices = GetConnectedDevices();
		var configuredSerial = Environment.GetEnvironmentVariable("ANDROID_SERIAL");
		if (!string.IsNullOrWhiteSpace(configuredSerial)
			&& devices.Contains(configuredSerial, StringComparer.OrdinalIgnoreCase))
		{
			return configuredSerial;
		}

		if (devices.Count == 0)
		{
			throw new InvalidOperationException("No connected Android devices were found for Appium.");
		}

		return devices.FirstOrDefault(serial => serial.StartsWith("emulator-", StringComparison.OrdinalIgnoreCase))
			?? devices[0];
	}

	private static List<string> GetConnectedDevices()
	{

		var startInfo = new ProcessStartInfo
		{
			FileName = "adb",
			Arguments = "devices",
			CreateNoWindow = true,
			UseShellExecute = false,
			RedirectStandardOutput = true,
			RedirectStandardError = true
		};

		using var process = Process.Start(startInfo) ?? throw new InvalidOperationException("Failed to start adb.");
		var output = process.StandardOutput.ReadToEnd();
		process.WaitForExit();

		return output
			.Split(Environment.NewLine, StringSplitOptions.RemoveEmptyEntries)
			.Skip(1)
			.Select(line => line.Split('\t', StringSplitOptions.RemoveEmptyEntries))
			.Where(parts => parts.Length >= 2 && parts[1] == "device")
			.Select(parts => parts[0])
			.ToList();
	}

	private static void RunAdb(string androidSerial, string arguments)
	{
		var startInfo = new ProcessStartInfo
		{
			FileName = "adb",
			Arguments = $"-s {androidSerial} {arguments}",
			CreateNoWindow = true,
			UseShellExecute = false,
			RedirectStandardOutput = true,
			RedirectStandardError = true
		};

		using var process = Process.Start(startInfo) ?? throw new InvalidOperationException("Failed to start adb.");
		process.WaitForExit();
	}
}