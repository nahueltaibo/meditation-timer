# Architecture: Meditation Timer Bootstrap

**Status**: Ready for Implementation
**Stage**: Architecture
**Created**: 2026-06-16
**Solution Architect**: GitHub Copilot
**Work Item Type**: Bootstrap / Foundation Planning
**Primary Stack**: React Native, Expo, TypeScript, Android, GitHub Actions, Google Play Developer API, Maestro
**Estimated Complexity**: Medium

## Overview

The recommended v1 path is an Expo-based React Native app that uses a prebuilt native Android project checked into the repository and preserves the future iOS bundle identifier in Expo config until checked-in `ios/` generation can run on a supported macOS or Linux environment. That keeps the development model lighter than a fully custom React Native CLI setup while still supporting the two non-negotiable requirements that push beyond Expo Go: deterministic Android CI/release builds and bell behavior that still works when the app is backgrounded or the phone is locked.

Expo, GitHub Actions, and the Play Developer API are a coherent combination for this scope if the team treats Expo as the application/runtime layer and GitHub Actions plus native Android tooling as the build/release layer. The background/locked bell must be implemented as an OS-scheduled local notification with a bundled bell sound and persisted session end time, not as a foreground JavaScript timer. If later requirements demand exact-alarm-grade precision under all Android battery modes, that should be handled by swapping the Android bell adapter behind a stable interface rather than redesigning the app.

## Existing Codebase Findings

- Likely Modification Areas: the repository already contains the delivered Expo shell baseline in [App.tsx](../../App.tsx), [app.config.ts](../../app.config.ts), [package.json](../../package.json), [jest.config.js](../../jest.config.js), [scripts/run-android-dev.ps1](../../scripts/run-android-dev.ps1), and the seeded `src/` slices under [src/domain/](../../src/domain/), [src/features/timer/](../../src/features/timer/), [src/platform/bell/](../../src/platform/bell/), and [src/ui/components/](../../src/ui/components/). The remaining work starts from this shell instead of an empty repository.
- Relevant Existing Patterns: the current shell already proves the root Expo app shape, checked-in Android native sources, stable timer automation IDs, bell asset wiring, Windows-safe Android launch contract, and `src/**` coverage enforcement; later work should extend those contracts rather than replace them.
- Constraints and Hazards:
  - The reference repo is React Native CLI, not Expo, so shell and Android harness patterns transfer conceptually, not command-for-command.
  - Background/locked bell behavior cannot rely on an in-process countdown loop.
  - Google Play internal-testing automation requires early decisions on package identity, signing ownership, and Play Console access.

## Constraints

- Runtime / Hosting: Android-first Expo app running locally on Windows-based development machines; future iOS support must stay viable but does not need local iOS execution in this phase.
- Data / Persistence: no backend or sync is assumed; the active session must persist enough local state to recover the remaining timer and the scheduled end notification after app backgrounding or process restart.
- Integration:
  - GitHub Actions is the only CI/CD orchestrator.
  - Google Play Developer API is the only automated Android release target.
  - Local Android E2E must work on emulator and real device.
- Security / Compliance:
  - Android upload keystore and Play service-account credentials must be isolated to protected GitHub environments.
  - Bell behavior must not require sensitive device permissions beyond what is justified for local notifications unless product requirements explicitly accept that cost.
- Observability: build logs, test logs, and release logs are required from day one; runtime analytics/crash reporting can remain out of scope for bootstrap.
- Migration / Rollback:
  - Keep `android/` checked in after Expo prebuild so native config changes are reviewable and reproducible, and check in `ios/` once generation is performed on a supported macOS or Linux environment.
  - Internal-testing release must be rollback-friendly by preserving deterministic versioning and retaining prior Play artifacts.

## Proposed Design

- Components / modules:
  - Root Expo app at repository root, not a monorepo shell, to minimize path and tooling overhead while the repo contains only one application.
  - `src/domain/session`: pure timer/session rules, pause/resume math, completion boundaries, and state restoration logic.
  - `src/features/timer`: view-model orchestration for minutes input, progress, button state, and session lifecycle.
  - `src/platform/bell`: platform adapter boundary for scheduling and canceling start/end bell behavior.
  - `src/ui/components`: presentational components including a meditation-specific circular progress gauge informed by the reference repo's numeric SVG pattern.
  - `maestro/`: Android smoke and MVP user-flow automation.
  - `.github/workflows/`: separate PR validation, main-branch build, and Play internal-release workflows.
  - `scripts/`: local Windows-friendly wrappers for Android smoke execution and release-adjacent validation.
- Responsibilities:
  - Domain logic computes time, progress, and transitions without UI or platform dependencies.
  - Feature orchestration maps domain state to screen state and invokes the bell adapter.
  - The bell adapter owns OS notification scheduling/cancelation and any future Android-specific exact-alarm implementation.
  - CI workflows build confidence and artifacts; they do not contain product logic.
- Boundaries:
  - No timer correctness logic inside screen components.
  - No direct UI calls into Android notification APIs.
  - No release secrets available to PR workflows.
  - No iOS-specific delivery pipeline in the initial work-item sequence.
- Key tradeoffs:
  - Choosing Expo with checked-in native projects preserves faster cross-platform app development while accepting some native-project maintenance.
  - Using OS-scheduled local notifications for v1 keeps the architecture small and cross-platform-friendly, but it depends on product acceptance that a background bell is an audible notification event rather than uninterrupted in-app audio playback.
  - Root-level single-app structure is simpler now than adopting an `apps/mobile` shell before there is a second app or shared package to justify it.

## Architecture Diagram

```mermaid
flowchart TD
    User[User Timer Screen] --> Feature[Timer Feature Orchestrator]
    Feature --> Domain[Session Domain Logic]
    Feature --> Bell[Bell Scheduler Adapter]
    Bell --> AndroidNotif[Android Local Notification<br>Channel + Scheduled Bell]
    Bell --> IOSBell[iOS Bell Adapter Later]
    Feature --> UI[Progress Gauge + Controls]
    GH[GitHub Actions] --> PR[PR Validation Workflow]
    GH --> Main[Main Build Workflow]
    GH --> Release[Android Internal Release Workflow]
    Release --> Play[Google Play Internal Testing]
    Maestro[Local Maestro Harness] --> User
```

## Data and Control Flow

The timer flow should be timestamp-based rather than tick-persistence-based. When a session starts, the app records `startedAt`, `targetEndAt`, selected minutes, and the current status. Foreground progress is derived from wall-clock time. On pause, the app calculates remaining duration once and cancels the pending end bell. On resume, it schedules a fresh end bell and recalculates `targetEndAt`. On finish/cancel, it clears local session state and removes any scheduled bell.

For background and locked-device behavior, the app must schedule the end bell through the OS as soon as the session starts or resumes. The UI timer may stop rendering when the app is backgrounded; correctness comes from persisted timestamps plus the scheduled bell, then state restoration on resume.

```mermaid
flowchart TD
    Start[Start Session] --> Save[Persist Session Timestamps]
    Save --> Schedule[Schedule End Bell]
    Schedule --> Foreground[Render Progress From Current Time]
    Foreground --> Pause{Pause?}
    Pause -->|Yes| Cancel[Cancel Scheduled Bell]
    Cancel --> PersistPause[Persist Remaining Duration]
    PersistPause --> Resume[Resume Session]
    Resume --> Reschedule[Recompute End Time + Reschedule Bell]
    Pause -->|No| Complete[End Time Reached]
    Reschedule --> Complete
    Complete --> Notify[OS Plays Bell Notification]
    Notify --> Restore[App Resume Restores Completed State]
```

## Workspace / Project Structure

Recommended initial repository shape:

- `.github/workflows/`
- `android/`
- `ios/` after generation on a supported macOS or Linux environment
- `assets/`
  - include bundled bell sound assets
- `maestro/`
- `scripts/`
- `src/`
  - `domain/`
  - `features/timer/`
  - `platform/bell/`
  - `ui/components/`
- `work-items/`

This is intentionally a single-app repository. It leaves room for future growth without paying monorepo complexity now.

## Design Dependencies

- Needs Design: No
- Design Inputs Needed: None for bootstrap architecture; the first timer UI can borrow the circular gauge direction from the reference repo without requiring a separate design stage.
- Implementation Can Start Before Design: Yes

## Implementation Tasks

- [x] Task 1: Create `meditation-timer-expo-native-shell` to scaffold the Expo app, run Expo prebuild, check in `android/`, reserve the future iOS bundle identifier in Expo config, seed test infrastructure, and establish stable automation IDs.
- [ ] Task 2: Create `meditation-timer-android-local-e2e-harness` to add Maestro flows and Windows-friendly scripts for emulator-first and explicit-device Android smoke validation.
- [ ] Task 3: Create `meditation-timer-github-actions-build-and-play-release` to add PR checks, main-branch Android build automation, signing boundaries, and Play internal-testing release submission through the Play Developer API.
- [ ] Task 4: Create `meditation-timer-session-mvp` to implement minutes input, start/pause/finish controls, progress display, persisted session timing, and start/end bell behavior through the bell adapter.

## Work Item Decomposition And Sequencing

Recommended stable sequence:

1. `meditation-timer-expo-native-shell`
2. `meditation-timer-android-local-e2e-harness`
3. `meditation-timer-github-actions-build-and-play-release`
4. `meditation-timer-session-mvp`

Sequencing rationale:

- Item 1 establishes the application identity, Expo/native shape, and testing baseline.
- Item 2 proves local Android validation before feature work depends on it.
- Item 3 adds CI and release governance once the app shell and local Android contract exist.
- Item 4 becomes a focused product slice instead of a mixed infrastructure-plus-feature effort.

Items 2 and 3 can overlap once Item 1 lands, but Item 4 should wait for at least Item 1 and the core parts of Item 2.

## Test Strategy And Coverage Gate Strategy

- Static validation:
  - TypeScript compile check
  - lint/format validation
  - Expo config validation and native-project sync check
- Unit:
  - session duration math
  - pause/resume transitions
  - completion boundary behavior
  - bell scheduling decision logic
  - timer view-model formatting and button-state mapping
- Integration / Component:
  - timer screen behavior with mocked bell adapter
  - circular progress rendering from numeric props
  - session restore from persisted timestamps
- E2E / Manual:
  - Maestro smoke on Android emulator for app launch and core timer path
  - Maestro run on real device for the same path when available
  - manual physical-device validation for locked/background bell audibility and notification behavior

Coverage gate strategy:

- Enforce 80% minimum on `src/**` from the first PR workflow.
- Exclude `android/`, `ios/`, generated files, workflow scripts, and Maestro assets from code-coverage thresholds.
- Count E2E as behavioral verification, not coverage generation.
- Do not waive the threshold for infrastructure work; keep the app shell thin and tested rather than carving out broad exclusions.

## CI Workflow Boundaries

- PR validation workflow:
  - dependency install
  - static checks
  - unit/component tests with coverage gate
  - optional Android debug build sanity check if runtime cost is acceptable
- Main build workflow:
  - repeat static and test validation
  - build Android artifact suitable for internal validation
  - publish build artifacts for traceability
- Android internal-release workflow:
  - protected-environment trigger on main or manual dispatch
  - signed Android App Bundle build
  - Play Developer API upload to internal testing
  - release notes/changelog input kept outside workflow logic

This separation keeps PR workflows fast and secret-free, while release logic stays isolated and auditable.

## Local Android E2E Strategy

- Use Maestro as the only initial E2E framework.
- Support two local targets:
  - booted emulator by default
  - explicit `adb` device serial for real-device runs
- Provide a smoke flow first, not a large suite.
- Validate the MVP timer path end-to-end after Item 4.
- Treat locked-device bell confirmation as manual device validation because neither CI nor emulator automation is a trustworthy proxy for audible notification behavior under lock state.

## Release / Signing / Secrets Boundaries

- Required early decisions:
  - final Android application ID
  - reserved iOS bundle identifier naming convention
  - upload keystore ownership and recovery policy
  - Play Console app creation and internal-testing track readiness
- GitHub environments:
  - `ci`: no signing or store credentials
  - `play-internal`: holds signing material and Play API credentials; protected approvals are recommended
- Secrets/material:
  - Android upload keystore file and passwords
  - Play service-account JSON with minimum required Play Console permissions
  - any app-signing metadata needed for deterministic versioning
- Non-goals for bootstrap:
  - iOS release automation
  - production Play rollout automation
  - runtime secret fetching from the app

## Future iOS Path Without Overbuilding Now

- Keep Expo-compatible, cross-platform libraries by default.
- Preserve the iOS bundle identifier in Expo config now, then generate and check in `ios/` once a supported macOS or Linux environment is available.
- Keep bell behavior behind a platform adapter so Android-specific scheduling choices do not leak into session logic.
- Reserve bundle-id naming and app config structure now, but do not add iOS workflows, signing, or release requirements in the initial work-item sequence.
- Accept that local iOS validation remains out of scope on Windows until a macOS-capable environment is introduced.

## Risks and Mitigations

- Background bell semantics may be underspecified: requirements must explicitly say that a locked/background bell is satisfied by an audible local notification with bundled bell sound, not by guaranteed continuous app audio playback.
- Android timing precision under Doze may be tighter than Expo notifications can guarantee: keep the bell adapter isolated so an Android exact-alarm implementation can replace the default scheduler if product acceptance requires it.
- CI/release setup can stall on missing Play Console prerequisites: make package ID, internal-test app creation, keystore ownership, and service-account provisioning explicit entry criteria for the release work item.
- Native-project drift can undermine Expo reproducibility: treat checked-in `android/` as reviewed source now, preserve the iOS config contract, and check in `ios/` once native generation is available on a supported environment.
- Coverage goals can create false pressure if too much logic sits in UI components: keep timer behavior in pure domain/feature layers and keep screen components thin.

## Prerequisites That Must Be Explicit In Requirements

- The app is local-only in this phase; no accounts, sync, or backend persistence are part of the initial work items.
- The first feature's background/locked bell requirement is satisfied by OS notification scheduling with bell audio, with foreground progress restored from persisted timestamps.
- If product expects exact-to-the-second bell delivery under all Android battery conditions, that is a stronger requirement than the minimal Expo-first path and must be called out explicitly.
- Android release automation depends on Play Console access, a created internal-testing track, and approved ownership of signing credentials.
- Local Android E2E includes automated emulator coverage and real-device capability, but audible bell verification on a locked phone remains a manual acceptance step.

## Verification Strategy

- Static validation: TypeScript, lint, Expo config/native-sync validation, workflow linting where available.
- Unit: session domain rules, pause/resume math, completion logic, bell scheduling decisions.
- Integration / Contract: timer screen with mocked platform adapter, persisted-session restore, release workflow dry-run where possible without store submission.
- E2E / Manual: Maestro Android smoke on emulator, optional real-device run, manual locked/background bell validation on physical Android.
- Performance / Security / Migration:
  - verify no per-second persistence writes
  - verify release credentials are unavailable to PR workflows
  - verify versioning and signed AAB generation are deterministic across reruns

## Pending Questions

- None

## Assumptions

- The chosen stack remains React Native with Expo.
- Android is the only release target in the initial sequence.
- GitHub Actions plus the Play Developer API is the required release automation path.
- The infrastructure work and the first product feature will remain separate work items.

## Architecture Validation

- Validation Result: Partial Pass
- Observed Deviations: The original bootstrap plan assumed checked-in `ios/` from the first prebuild, but the implemented Expo shell accepted Android-complete delivery with the iOS bundle identifier reserved in Expo config and checked-in `ios/` generation deferred to a supported macOS or Linux environment.
- Required Rework: Update downstream work items to build on the delivered Expo shell baseline and accepted iOS deferral, then continue with the remaining sequence.
