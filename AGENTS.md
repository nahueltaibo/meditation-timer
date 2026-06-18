# AGENTS.md

## Overview

This repository contains the .NET MAUI `BasicAppiumNunitSample` copied from the .NET MAUI samples collection.

The app itself is a minimal MAUI application with a counter button on the main page. The Android UI tests use Appium and NUnit to verify that the app launches and that tapping the counter button updates its text.

## Project Layout

- `src/MauiApp`: the .NET MAUI application
- `src/Tests/Unit/Tests.Unit.MauiApp`: NUnit unit tests for MAUI app logic
- `src/Tests/UI/Tests.UI.Shared`: cross-platform Appium test code shared by platform-specific test projects
- `src/Tests/UI/Tests.UI.Android`: Android-specific Appium/NUnit test project
- `src/Tests/UI/Tests.UI.Windows`: Windows-specific Appium/NUnit test project
- `src/Tests/UI/Tests.UI.iOS`: iOS-specific Appium/NUnit test project
- `src/Tests/UI/Tests.UI.macOS`: macOS-specific Appium/NUnit test project
- `scripts/run-android.ps1`: one-command Android emulator, deploy, and test script

## What Was Validated Here

These commands were verified on this machine:

- Android app build succeeded
- Android app deployed and launched on an emulator
- Android Appium tests passed
- Windows app build succeeded

## Prerequisites

### Required for Android app and tests

- .NET SDK with MAUI Android workload
- Android SDK
- Android emulator tooling
- Node.js and npm
- Appium 2.x+
- Appium `uiautomator2` driver
- An Android emulator or connected Android device

### Helpful checks

```powershell
dotnet --info
node --version
npm --version
appium --version
appium driver list --installed
adb devices
```

## Run the App on Android

One command for the full Android flow:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\run-android.ps1
```

Optional: skip the Appium tests and only boot plus deploy:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\run-android.ps1 -SkipTests
```

Start the emulator:

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -avd Medium_Phone
```

Wait until the device is fully ready:

```powershell
adb wait-for-device
adb devices
```

Run the app:

```powershell
dotnet build .\src\MauiApp\BasicAppiumNunitSample.csproj -t:Run -f net10.0-android
```

The app package used by the sample is:

```text
com.companyname.basicappiumsample
```

## Run the Android UI Tests

Make sure the emulator is running and the app has been deployed, then run:

```powershell
dotnet test .\src\Tests\UI\Tests.UI.Android\Tests.UI.Android.csproj --logger "console;verbosity=minimal"
```

Validated result in this workspace:

```text
Passed!  - Failed: 0, Passed: 3, Skipped: 0, Total: 3
```

## Run the Unit Tests

Run the NUnit unit tests for MAUI app logic with:

```powershell
dotnet test .\src\Tests\Unit\Tests.Unit.MauiApp\Tests.Unit.MauiApp.csproj --logger "console;verbosity=minimal"
```

## Notes About the Android Test Setup

- `src/Tests/UI/Tests.UI.Android/AppiumSetup.cs` is configured for the package `com.companyname.basicappiumsample`.
- The Android activity expected by the tests is `com.companyname.basicappiumsample.MainActivity`.
- The test setup uses Appium's `UIAutomator2` driver.
- The sample is currently configured for debug-style Android test execution with `NoReset=true`.
- If Appium port `4723` is already in use, test runs may still pass if an Appium server is already available on that port. Avoid running multiple competing Appium servers.

## Run the App on Windows

Build:

```powershell
dotnet build .\src\MauiApp\BasicAppiumNunitSample.csproj -f net10.0-windows10.0.19041.0
```

Run:

```powershell
dotnet run --project .\src\MauiApp\BasicAppiumNunitSample.csproj -f net10.0-windows10.0.19041.0
```

## Windows UI Test Notes

Windows UI tests need extra machine setup that was not completed automatically here:

- Install `WinAppDriver` 1.2.1
- Keep the Appium `windows` driver installed
- Make sure the Windows app identifier in `src/Tests/UI/Tests.UI.Windows/AppiumSetup.cs` matches the deployed app

## Standalone Copy Note

This sample was copied out of the larger `dotnet/maui-samples` repository. To make it build standalone, the MAUI app project uses explicit package versions instead of upstream shared MSBuild version properties.
