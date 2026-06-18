# Architecture: Meditation Timer MVP

**Status**: Ready for Implementation
**Stage**: Architecture
**Created**: 2026-06-18
**Solution Architect**: GitHub Copilot
**Work Item Type**: Feature
**Primary Stack**: .NET MAUI 10, NUnit, Appium
**Estimated Complexity**: Medium

## Overview

Implement the meditation timer as a single-page enhancement to the current MAUI sample, with one lightweight view model coordinating pure timer state logic, separate local persistence services for defaults and results, and a thin bell playback abstraction over bundled audio assets. This keeps the current app shape intact while creating the minimum seams needed for deterministic unit tests, stable Appium coverage, and future replacement of local storage with cloud-backed implementations.

## Existing Codebase Findings

- Likely Modification Areas: `src/MauiApp/MainPage.xaml`, `src/MauiApp/MainPage.xaml.cs`, `src/MauiApp/MauiProgram.cs`, new meditation-focused classes under `src/MauiApp`, and existing unit/UI test projects.
- Relevant Existing Patterns: the app is still a single-page sample; non-UI logic already has a precedent in `CounterTextFormatter`; Appium tests already depend on `AutomationId` lookup through the shared `BaseTest` harness.
- Constraints and Hazards: no existing MVVM or service layer is present; no audio package is currently referenced; the existing UI test sample is not a reliable behavior template because its click-counter expectation does not match the current page text.

## Constraints

- Runtime / Hosting: stay within the current single-project MAUI app and existing multi-target build.
- Data / Persistence: defaults must rehydrate on next launch; results must be stored locally without coupling the page to a specific storage backend.
- Integration: bundled predefined bells only for MVP; no network or account dependency.
- Security / Compliance: no sensitive data is introduced beyond local usage history.
- Observability: no additional telemetry is required for MVP.
- Migration / Rollback: persistence and audio must be behind interfaces so the app can evolve to synced storage or alternative playback later without rewriting page logic.

## Proposed Design

- Components / modules:
  - `MeditationTimerViewModel`: page-facing state and commands.
  - `MeditationSessionController`: pure session lifecycle and progress calculations.
  - `IMeditationDefaultsStore` with `PreferencesMeditationDefaultsStore`: persisted default duration and selected bell ids.
  - `IMeditationResultsStore` with `JsonMeditationResultsStore`: append/read local meditation results from app data storage.
  - `IBellPlayer` with a package-backed implementation using bundled raw assets.
  - `IBellCatalog` or static bell catalog: predefined bell ids, labels, and asset file names.
  - `ITickSource` plus `TimeProvider`: periodic refresh seam for UI updates and deterministic tests.
- Responsibilities:
  - The view model owns UI state, loads saved defaults on startup, issues start/pause/resume/finish commands, triggers bell playback, and persists results.
  - The controller owns start time, pause state, elapsed time accumulation, remaining time, progress ratio, and completion detection.
  - The defaults store owns only current defaults, not history.
  - The results store owns durable session records for completed and manually finished sessions.
  - The bell player owns one-shot playback of packaged audio files, isolated from page lifecycle details.
- Boundaries:
  - Keep `MainPage` as the only UI surface for MVP. No navigation or additional pages are required.
  - Keep timing math independent from timers, dispatchers, and wall-clock waits.
  - Keep persistence contracts separate so defaults and results can evolve independently.
  - Keep audio behind an interface so package choice does not leak into view-model logic.
- Key tradeoffs:
  - Use a lightweight built-in MAUI binding approach rather than full framework adoption. This adds a small view model because the feature now has enough state transitions to justify it.
  - Use a linear `ProgressBar` that visually empties over time. This is the lowest-risk fit for the current app and satisfies MVP intent without custom drawing.
  - Persist pause state only in memory for the active app session. This matches the current requirement and avoids lifecycle persistence complexity.
  - Use a file-backed result store rather than `Preferences` for history, because results can grow and should remain replaceable with a future sync repository.

## Architecture Diagram

```mermaid
flowchart TD
    MainPage[MainPage<br>single meditation screen] --> ViewModel[MeditationTimerViewModel]
    ViewModel --> Controller[MeditationSessionController<br>pure timing state]
    ViewModel --> Defaults[IMeditationDefaultsStore<br>Preferences-backed]
    ViewModel --> Results[IMeditationResultsStore<br>JSON file-backed]
    ViewModel --> Bells[IBellPlayer<br>bundled asset playback]
    ViewModel --> Tick[ITickSource + TimeProvider]
    Bells --> Assets[Resources/Raw bell assets]
```

## Data and Control Flow

1. App startup creates the page and resolves the view model from MAUI DI.
2. The view model loads persisted defaults and exposes them as the initial selected duration, start bell, and end bell.
3. When the user starts meditation, the view model builds a `MeditationSessionConfiguration`, plays the start bell if selected, initializes the controller with the current time, and starts the UI tick source.
4. On each tick, the view model asks the controller for a snapshot using the current time. The snapshot contains phase, elapsed time, remaining time, and a normalized progress value.
5. The page binds the snapshot into the remaining-time label, progress indicator, and button visibility or enabled state. The progress bar should bind to remaining ratio so it empties over time.
6. If the user pauses, resumes, or manually finishes, the view model delegates to the controller with the current time and refreshes the bound snapshot.
7. If the controller reports natural completion, or the user manually finishes, the view model writes a `MeditationSessionResult`, stops ticking, and plays the end bell if configured.

```mermaid
flowchart TD
    A[Load page] --> B[Read defaults from Preferences]
    B --> C[Render setup state]
    C --> D[Start meditation]
    D --> E[Controller started with now]
    E --> F[Tick source fires]
    F --> G[Controller snapshot from current time]
    G --> H[Update remaining text and emptying progress]
    H --> I{Completed or finished?}
    I -- No --> F
    I -- Yes --> J[Write result to results store]
    J --> K[Play end bell and return to setup state]
```

## Core Models

- `MeditationDefaults`
  - `DurationSeconds`
  - `StartBellId`
  - `EndBellId`
- `MeditationSessionConfiguration`
  - `DurationSeconds`
  - `StartBellId`
  - `EndBellId`
- `MeditationSessionSnapshot`
  - `Phase` (`Idle`, `Running`, `Paused`, `Completed`, `FinishedEarly`)
  - `ElapsedSeconds`
  - `RemainingSeconds`
  - `RemainingRatio`
  - `DisplayRemaining`
- `MeditationSessionResult`
  - `SessionId`
  - `StartedAtUtc`
  - `EndedAtUtc`
  - `IntendedDurationSeconds`
  - `ElapsedSeconds`
  - `Outcome` (`Completed`, `FinishedEarly`)
  - `StartBellId`
  - `EndBellId`

This result schema is intentionally minimal but sufficient for future aggregation such as total sessions, completion rate, or minutes meditated.

## Dependency Choice For Bell Playback

Recommend a non-visual cross-platform audio dependency behind `IBellPlayer`, with a strong preference for a lightweight playback package rather than `MediaElement`.

- Why this choice fits the repo:
  - Bells are one-shot side effects, not long-lived media UI.
  - A view-centric control would introduce avoidable page lifecycle coupling for a simple start/end chime requirement.
  - The abstraction keeps the package replaceable if any target platform proves problematic.
- Preferred shape:
  - `IBellPlayer.PlayAsync(string bellId, CancellationToken)` resolves the bell asset from the catalog and plays it from `Resources/Raw`.
  - The first implementation can use a lightweight package such as `Plugin.Maui.Audio` or an equivalent stream-based player.
  - If a specific package fails on one target, only the implementation changes; the page, view model, and controller remain stable.

## Design Dependencies

- Needs Design: No
- Design Inputs Needed: None
- Implementation Can Start Before Design: Yes

## Implementation Tasks

- [ ] Task 1: Replace the sample counter page structure with a single meditation screen layout that exposes duration selection, start bell selection, end bell selection, start action, remaining time, emptying progress indicator, and pause or finish controls with stable `AutomationId` values.
- [ ] Task 2: Introduce `MeditationTimerViewModel`, `MeditationSessionController`, and the supporting domain models so timing and state transitions are testable without Appium or real waits.
- [ ] Task 3: Register the new view model and service interfaces in `MauiProgram`, including `TimeProvider` and a production tick source.
- [ ] Task 4: Implement `IMeditationDefaultsStore` with MAUI `Preferences`, including startup rehydration and save-on-selection-change or save-on-start behavior.
- [ ] Task 5: Implement `IMeditationResultsStore` as local file-backed persistence in app data storage, storing completed and manually finished sessions only.
- [ ] Task 6: Add bundled bell assets and implement `IBellPlayer` using a lightweight cross-platform audio dependency behind the interface.
- [ ] Task 7: Replace the sample formatter tests with unit tests that cover timer progression, pause/resume accumulation, finish semantics, result mapping, and defaults serialization.
- [ ] Task 8: Replace the sample Appium tests with meditation-focused scenarios that verify launch, defaults rehydration, start/pause/finish flows, and end-state transitions using bounded polling instead of fixed sleeps.

## Verification Strategy

- Static validation: `dotnet build .\src\BasicAppiumNunitSample.sln`
- Unit: add controller and store tests for start, pause, resume, finish, completion, remaining-ratio math, and result creation using fake time.
- Integration / Contract: verify preferences keys round-trip correctly and results file read-write preserves schema; verify bell catalog resolves valid packaged asset names.
- E2E / Manual: Appium tests should cover start flow, pause and resume state transitions, manual finish persistence, and a short-duration completion path. Prefer helper-based polling on stable UI text or control state over `Task.Delay` sleeps.
- Performance / Security / Migration: ensure tick frequency is modest, such as 250 ms to 500 ms, and confirm the results repository interface is narrow enough to support a future synced implementation without UI changes.

## Risks and Mitigations

- Audio package behavior differs by platform: isolate playback behind `IBellPlayer`, keep the first implementation one-shot only, and validate at least Android plus one desktop target before broadening confidence.
- Timer UI becomes flaky if logic depends on sleep-driven mutation: keep controller state time-derived from `now`, not incremented by tick count, and reserve Appium for coarse state verification.
- Results storage grows awkwardly if mixed with defaults: keep a dedicated results repository and a separate defaults store from the start.
- A full MVVM rewrite would overreach for this repo: keep the feature on one page with one small view model and focused services only.

## Pending Questions

- None

## Assumptions

- A linear progress indicator satisfies the MVP “gauge” requirement.
- Pause state only needs to survive while the app remains active.
- The MVP does not require a visible history screen; storing results is sufficient.
- The minimal result schema above is enough for later aggregation and sync evolution.

## Architecture Validation

- Validation Result: Pass
- Observed Deviations: None
- Required Rework: None
