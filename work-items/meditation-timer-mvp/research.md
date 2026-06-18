## Research Summary

**Question**: What implementation-ready planning context does this repository already provide for a minimal meditation timer feature in the existing .NET MAUI sample app?
**Confidence**: High

## Findings

- Confirmed repo baseline: the app is still the stock single-page MAUI sample wired through `App -> AppShell -> MainPage`, with all current app behavior living in `MainPage.xaml` and `MainPage.xaml.cs`. There is no existing view model, service layer, persistence abstraction, or media abstraction in the app project.
- Confirmed leverage for unit-testable logic: the sample already extracts a tiny pure function into `CounterTextFormatter.cs`, and `CounterTextFormatterTests.cs` covers it with plain NUnit tests. This is a strong local precedent for putting meditation session state transitions, formatting, and persistence mapping into non-UI classes that can be tested without Appium.
- Confirmed leverage for UI automation: the shared Appium test harness is already cross-platform and built around `AutomationId` lookup through `BaseTest.FindUIElement`. That makes it straightforward to plan UI tests for the meditation flow as long as the new controls expose stable `AutomationId` values.
- Confirmed project/platform scope: `BasicAppiumNunitSample.csproj` targets Android, iOS, Mac Catalyst, and Windows, with Android API 21+ and Windows support conditionally enabled on Windows. Even if the first delivery is mobile-focused, any app-level dependency choice should avoid blocking the existing multi-target project.
- Confirmed asset path for bundled bells: the app project already includes `Resources/Raw/**` as `MauiAsset`, and the checked-in asset note documents loading packaged files through `FileSystem.OpenAppPackageFileAsync`. This fits the requirement for a small predefined set of bundled bell sounds.
- Confirmed built-in progress primitive: the repo already styles MAUI `ProgressBar`, and MAUI documentation confirms `ProgressBar` is a built-in bindable control with `Progress` in the `0..1` range plus `ProgressTo(...)` animation. For MVP planning, the safest interpretation of “a gauge is shown that empties as time passes” is a linear progress indicator unless product explicitly requires a radial gauge.
- Confirmed local-first defaults storage path: MAUI `Preferences` is the built-in local key/value store for small values such as strings, booleans, and numeric types. This is a good fit for persisting the user’s default duration and selected bell ids, but not for an unbounded meditation history.
- Confirmed audio playback is not available from base MAUI alone in this repo: the app currently references only `Microsoft.Maui.Controls` and `Microsoft.Extensions.Logging.Debug`. The MAUI Community Toolkit `MediaElement` docs require adding the `CommunityToolkit.Maui.MediaElement` package and builder initialization before using it. That means bundled bell playback is a planned dependency decision, not something already present.
- Supported interpretation for storage split: the clarified rule stores both completed sessions and manually finished sessions. Because `Preferences` is intended for small key/value data, MVP planning should separate settings/defaults storage from session-result storage. A lightweight local repository for results is the stable local-first path, while keeping settings in `Preferences`.
- Evidence-backed test planning note: the existing shared UI tests are useful as a harness, but the checked-in `MainPageTests.ClickCounterTest` currently parses an initial `Clicked N times` text while `MainPage.xaml` still sets the button text to `Click me`. That mismatch means the existing UI test pattern is reusable, but the current sample tests should not be treated as a perfect behavior template for the new feature.

### Recommended Decomposition

- Work item 1: meditation domain and storage foundations. Define the session configuration model, bell option identifiers, timer state model, result model, default-settings persistence approach, and local result-storage abstraction. This is the smallest stable seam for unit tests and avoids locking UI behavior to code-behind state.
- Work item 2: timer setup and in-session UI. Replace the sample counter page with duration and bell selection, start action, in-progress countdown/progress UI, and pause/finish actions using stable `AutomationId` values.
- Work item 3: bell playback and end-of-session persistence wiring. Add bundled audio assets, play start/end bells, and persist results for completed and manually finished sessions.

This is better planned as multiple small work items rather than one large one. The feature is still MVP-sized, but it crosses four concerns with different failure modes: state/timing, persistence, audio, and automated UI coverage.

## Dependencies And Risks

- Dependency: choose an audio approach for bundled bell playback. Repo evidence shows no current media package, and official docs show `MediaElement` requires new package and app bootstrap changes. If the team wants the smallest dependency surface, this choice should be made before implementation starts.
- Risk: storing meditation history in `Preferences` would create an awkward fit because MAUI documents it as a small key/value store. Planning should reserve `Preferences` for defaults only and keep session results in a separate local persistence mechanism.
- Risk: real-time UI tests for pause/resume and countdown completion can become slow and flaky if the timer logic is tied directly to wall-clock sleeps. The current repo already demonstrates the value of extracting pure logic for unit tests, so timer progression should be planned around testable state transitions with minimal Appium reliance.
- Future implication: MAUI `Preferences` is device-local, and the current repo contains no sync or account infrastructure. If cross-device defaults/history are needed later, the MVP storage boundary should be defined so local settings and results can be replaced or mirrored without rewriting page logic.

## Open Questions

- Does “gauge” need to be radial/circular, or is a standard linear progress indicator acceptable for MVP? The repository and built-in MAUI controls support linear progress immediately; a radial gauge would likely force either custom drawing or another dependency.
- What exact result data must be stored for a finished session beyond duration and completion mode? The clarified rule establishes when to store, but not the final schema.
- Should pause state survive app backgrounding/termination, or is pause only required while the app remains active? This materially affects timer and persistence design, and the requirement text does not currently say.

## Sources

- README.md
- src/MauiApp/BasicAppiumNunitSample.csproj
- src/MauiApp/App.xaml.cs
- src/MauiApp/AppShell.xaml
- src/MauiApp/MainPage.xaml
- src/MauiApp/MainPage.xaml.cs
- src/MauiApp/MauiProgram.cs
- src/MauiApp/CounterTextFormatter.cs
- src/MauiApp/Resources/Raw/AboutAssets.txt
- src/MauiApp/Resources/Styles/Styles.xaml
- src/Tests/Unit/Tests.Unit.MauiApp/CounterTextFormatterTests.cs
- src/Tests/UI/Tests.UI.Shared/BaseTest.cs
- src/Tests/UI/Tests.UI.Shared/MainPageTests.cs
- src/Tests/UI/Tests.UI.Shared/AppiumServerHelper.cs
- src/Tests/UI/Tests.UI.Shared/Tests.UI.Shared.csproj
- https://learn.microsoft.com/en-us/dotnet/maui/platform-integration/storage/preferences?view=net-maui-10.0
- https://learn.microsoft.com/en-us/dotnet/maui/user-interface/controls/progressbar?view=net-maui-10.0
- https://learn.microsoft.com/en-us/dotnet/communitytoolkit/maui/views/mediaelement
