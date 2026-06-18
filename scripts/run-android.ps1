param(
    [string]$AvdName = "Medium_Phone",
    [switch]$SkipTests
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$repoRoot = Split-Path -Parent $PSScriptRoot
$srcRoot = Join-Path $repoRoot "src"
$appProject = Join-Path $srcRoot "MauiApp\BasicAppiumNunitSample.csproj"
$testProject = Join-Path $srcRoot "Tests\UI\Tests.UI.Android\Tests.UI.Android.csproj"
$adbPath = Join-Path $env:LOCALAPPDATA "Android\Sdk\platform-tools\adb.exe"
$emulatorPath = Join-Path $env:LOCALAPPDATA "Android\Sdk\emulator\emulator.exe"
$appPackage = "com.companyname.basicappiumsample"

if (-not (Test-Path $appProject)) {
    throw "MAUI app project not found at $appProject"
}

if (-not (Test-Path $testProject)) {
    throw "Android test project not found at $testProject"
}

if (-not (Test-Path $adbPath)) {
    throw "adb.exe not found at $adbPath"
}

if (-not (Test-Path $emulatorPath)) {
    throw "emulator.exe not found at $emulatorPath"
}

function Get-EmulatorDevices {
    & $adbPath devices | Select-String '^emulator-\d+\s+device$'
}

function Wait-ForAndroidReady {
    param(
        [Parameter(Mandatory = $true)]
        [string]$DeviceSerial
    )

    & $adbPath -s $DeviceSerial wait-for-device | Out-Null

    $deadline = (Get-Date).AddMinutes(3)

    while ((Get-Date) -lt $deadline) {
        $bootCompleted = (& $adbPath -s $DeviceSerial shell getprop sys.boot_completed 2>$null).Trim()
        $hasReadyEmulator = @((Get-EmulatorDevices) | Where-Object { $_.Line -match "^$([regex]::Escape($DeviceSerial))\s+device$" }).Count -gt 0

        if ($bootCompleted -eq "1" -and $hasReadyEmulator) {
            return
        }

        Start-Sleep -Seconds 2
    }

    throw "Android emulator did not become ready within 3 minutes."
}

$runningEmulators = @(Get-EmulatorDevices)

[string]$deviceSerial = ""

if ($runningEmulators.Count -eq 0) {
    Write-Host "Starting Android emulator '$AvdName'..."
    Start-Process -FilePath $emulatorPath -ArgumentList @("-avd", $AvdName) | Out-Null

    $deadline = (Get-Date).AddMinutes(1)
    while ((Get-Date) -lt $deadline) {
        $runningEmulators = @(Get-EmulatorDevices)
        if ($runningEmulators.Count -gt 0) {
            break
        }

        Start-Sleep -Seconds 2
    }

    if ($runningEmulators.Count -eq 0) {
        throw "No running Android emulator was detected after starting '$AvdName'."
    }
}
else {
    Write-Host "Using running emulator: $($runningEmulators[0].Line)"
}

$deviceSerial = ($runningEmulators[0].Line -split '\s+')[0]
$env:ANDROID_SERIAL = $deviceSerial

Write-Host "Using Android serial: $deviceSerial"

Write-Host "Waiting for Android emulator to be ready..."
Wait-ForAndroidReady -DeviceSerial $deviceSerial

Write-Host "Deploying MAUI app to Android..."
& dotnet build $appProject -t:Run -f net10.0-android

Write-Host "Resetting Android app process before tests..."
& $adbPath -s $deviceSerial shell am force-stop $appPackage | Out-Null

if (-not $SkipTests) {
    Write-Host "Running Android UI tests..."
    & dotnet test $testProject --logger "console;verbosity=minimal"
}
else {
    Write-Host "Skipping Android UI tests."
}