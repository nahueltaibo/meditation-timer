# Architecture: Meditation Timer Expo Native Shell

**Status**: Validated
**Stage**: Architecture Validation
**Created**: 2026-06-16
**Solution Architect**: GitHub Copilot
**Work Item Type**: Expo Shell / Native Android Baseline
**Primary Stack**: Expo, React Native, TypeScript, Android, Jest, PowerShell
**Estimated Complexity**: Small

## Overview

The delivered implementation materially matches the intended architecture for this work item after the explicit scope adjustment to Android-complete delivery. The repository now contains a thin Expo application shell at the root, checked-in Android native sources, reserved future iOS identifier configuration, baseline `src/` module boundaries, bundled bell asset wiring, stable automation IDs, and local quality gates with coverage enforcement.

The original bootstrap architecture expected both `android/` and `ios/` to be checked in from the start. That expectation was intentionally narrowed for this work item because the operating environment does not support iOS native generation. The implemented result matches the revised requirements and does not require rework before Git finalization.

## Existing Codebase Findings

- Likely Modification Areas: [App.tsx](c:/Code/meditation-timer/code/App.tsx), [app.config.ts](c:/Code/meditation-timer/code/app.config.ts), [package.json](c:/Code/meditation-timer/code/package.json), [jest.config.js](c:/Code/meditation-timer/code/jest.config.js), [src/domain/session.ts](c:/Code/meditation-timer/code/src/domain/session.ts), [src/features/timer/TimerShellScreen.tsx](c:/Code/meditation-timer/code/src/features/timer/TimerShellScreen.tsx), [src/features/timer/automationIds.ts](c:/Code/meditation-timer/code/src/features/timer/automationIds.ts), [src/platform/bell/bellAssets.ts](c:/Code/meditation-timer/code/src/platform/bell/bellAssets.ts), [scripts/run-android-dev.ps1](c:/Code/meditation-timer/code/scripts/run-android-dev.ps1), [android/app/build.gradle](c:/Code/meditation-timer/code/android/app/build.gradle)
- Relevant Existing Patterns: root-level single-app Expo shell; thin screen composition through feature/domain/platform slices; test-ID based automation contract; local Windows helper scripts for Android execution; Jest coverage thresholds scoped to `src/**`
- Constraints and Hazards:
  - Checked-in `ios/` native sources remain deferred until macOS or Linux is available.
  - `npm run android` needed a deterministic wrapper because Expo's interactive port fallback was not stable enough for the required launch contract on Windows.
  - Native Android build outputs are present under `android/app/build/`, but the architectural contract is controlled by checked-in source and QA evidence, not generated artifacts.

## Constraints

- Runtime / Hosting: Windows-local Expo workflow with checked-in Android native project
- Data / Persistence: No backend or persisted timer behavior in this shell work item
- Integration: Android launch path must be reproducible through the repository contract exposed by `npm run android`
- Security / Compliance: No release secrets or store integration are part of this work item
- Observability: Validation evidence comes from local QA runs plus shell tests and coverage
- Migration / Rollback: Android native sources are checked in; future iOS native generation remains a separate follow-up on a supported environment

## Proposed Design

- Components / modules:
  - Root Expo app shell rendering a single timer shell screen
  - `src/domain/session` for shell-safe domain state
  - `src/features/timer` for the single-screen shell and automation contract
  - `src/platform/bell` for future bell asset and scheduling boundary
  - `src/ui/components` for reusable container UI
  - `scripts/` for deterministic local Android execution
- Responsibilities:
  - App root composes the shell only; no timer feature logic is implemented here.
  - Feature layer owns the visible screen contract and automation IDs.
  - Domain layer provides a minimal shell session shape.
  - Platform bell layer exposes bundled bell assets for later playback/scheduling work.
  - Script layer stabilizes the Android launch path on Windows.
- Boundaries:
  - No meditation timer behavior or background notification logic was added prematurely.
  - No platform-specific bell scheduling leaked into the shell work item.
  - No iOS native project was introduced outside the approved deferred scope.
- Key tradeoffs:
  - The shell keeps implementation intentionally thin to preserve the later feature boundary.
  - The Windows PowerShell wrapper adds a small platform-specific helper, but it directly protects the required local Android boot contract.

## Data and Control Flow

App startup enters through [App.tsx](c:/Code/meditation-timer/code/App.tsx), renders [src/features/timer/TimerShellScreen.tsx](c:/Code/meditation-timer/code/src/features/timer/TimerShellScreen.tsx), and consumes the placeholder domain snapshot plus bell asset map. Android local execution flows through [scripts/run-android-dev.ps1](c:/Code/meditation-timer/code/scripts/run-android-dev.ps1), which selects a free Metro port before delegating to `expo run:android`.

## Design Dependencies

- Needs Design: No
- Design Inputs Needed: None
- Implementation Can Start Before Design: Yes

## Implementation Tasks

- [x] Task 1: Create the root Expo TypeScript shell with checked-in Android native sources and reserved iOS identifier convention.
- [x] Task 2: Establish baseline `src/`, `assets/`, `scripts/`, `maestro/`, and `.github/workflows/` structure.
- [x] Task 3: Add lint, typecheck, Jest, and `src/**` coverage enforcement.
- [x] Task 4: Expose stable timer shell automation IDs and bundled bell asset wiring.
- [x] Task 5: Stabilize the local Windows Android launch path behind the canonical `npm run android` contract.

## Verification Strategy

- Static validation: `npm run lint`, `npm run typecheck`
- Unit: shell domain snapshot, bell asset wiring, and timer shell automation contract through Jest
- Integration / Contract: `npm run coverage -- --runInBand` with 80% thresholds on `src/**`
- E2E / Manual: QA revalidated `npm run android` through the new default Windows helper path and confirmed install plus foreground launch on Android emulator
- Performance / Security / Migration: N/A for this shell work item beyond the accepted iOS native-generation deferral

## Risks and Mitigations

- Windows Expo launch can stall when the default Metro port is occupied: mitigated by making [scripts/run-android-dev.ps1](c:/Code/meditation-timer/code/scripts/run-android-dev.ps1) the primary `npm run android` entrypoint.
- Bootstrap architecture originally assumed checked-in `ios/`: mitigated by explicit work-item scope adjustment and retained bundle-ID reservation in [app.config.ts](c:/Code/meditation-timer/code/app.config.ts).
- Future timer work could accidentally grow inside the shell screen: mitigated by keeping the current domain/feature/platform boundaries thin and explicit.

## Pending Questions

- None

## Assumptions

- QA's recorded acceptance result in [work-log.md](c:/Code/meditation-timer/code/work-items/meditation-timer-expo-native-shell/work-log.md) is the authoritative verification outcome for the Android launch contract.
- Deferred checked-in `ios/` generation remains outside this work item's accepted completion scope.

## Architecture Validation

- Validation Result: Pass
- Observed Deviations: The original bootstrap plan expected checked-in `ios/` native sources, but this was explicitly re-scoped for this work item to Android-complete delivery with iOS native generation deferred to a supported environment.
- Required Rework: None
