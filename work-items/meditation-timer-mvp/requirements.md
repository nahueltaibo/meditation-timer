# Meditation Timer MVP

## Goal

Deliver a minimal meditation timer experience in the existing .NET MAUI app so a user can configure a session, run it with simple progress feedback and bell cues, and persist both preferred defaults and finished-session results for future aggregation.

## Spec

- Replace the template counter experience on the main screen with a meditation timer flow.
- The user can choose a meditation duration and select a predefined start bell and end bell from bundled app options.
- The app saves the selected duration, start bell, and end bell as the user's defaults and restores them the next time the app is opened.
- Starting a meditation begins a timed session and shows an in-progress state on the same screen.
- The in-progress state shows remaining time and a gauge that empties as time passes. For MVP, a linear progress indicator is acceptable.
- While a meditation is in progress, the user can pause, resume, or finish the session early.
- When a session reaches its full duration, it is stored as a completed result.
- When a user finishes a session early, it is stored as a finished-early result.
- Stored results must be local-first and keep enough information for future aggregation, at minimum start time, end time, intended duration, elapsed duration, outcome, start bell, and end bell.
- Default settings persistence must remain separate from meditation result persistence so local storage can evolve later without changing page behavior.
- The implementation must preserve automated testability by keeping timer state transitions and result creation in non-UI logic and by exposing stable `AutomationId` values for UI tests.

## Risks / Dependencies

- Bell playback requires adding and validating a cross-platform audio implementation for bundled raw assets.
- Timer behavior can become flaky in UI tests if progression depends on sleep-based increments instead of time-derived state.
- Meditation history should not be stored in `Preferences`; defaults and results need separate persistence mechanisms.
- Cross-device sync is out of scope for MVP, but local persistence boundaries should not block a future synced implementation.

## Acceptance Criteria

- [ ] The main app screen lets the user choose a duration, a start bell, and an end bell, then start a meditation.
- [ ] The app restores the user's last selected duration and bell choices when the app is reopened.
- [ ] An active meditation shows remaining time and an emptying progress indicator.
- [ ] An active meditation can be paused, resumed, and finished early from the UI.
- [ ] Completing a session stores a local meditation result with the agreed minimal schema.
- [ ] Finishing a session early stores a local meditation result marked with the early-finish outcome.
- [ ] Unit tests cover timer state transitions and result creation without relying on real-time waits.
- [ ] UI automation covers the basic launch, configure, start, pause or resume, and finish or complete flows using stable automation identifiers.

## References

- README.md
- src/MauiApp/MainPage.xaml
- src/MauiApp/MainPage.xaml.cs
- src/MauiApp/MauiProgram.cs
- src/MauiApp/Resources/Raw/AboutAssets.txt
- src/Tests/Unit/Tests.Unit.MauiApp/CounterTextFormatterTests.cs
- src/Tests/UI/Tests.UI.Shared/MainPageTests.cs
- work-items/meditation-timer-mvp/research.md
- work-items/meditation-timer-mvp/architecture.md