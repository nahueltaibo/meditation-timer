# Meditation Timer Bootstrap

## Goal

Establish the initial delivery plan for an Android-first meditation timer app with a future iOS path, strong test/build infrastructure from day one, and a deliberately small first user feature.

## Spec

- Use React Native with Expo as the app layer, with Expo prebuild and a checked-in `android/` project. Preserve the future iOS bundle identifier in Expo config, but defer checked-in `ios/` generation until a supported macOS or Linux environment is available.
- Keep the repository as a single-app root-level mobile project for now.
- Treat the app as local-only in this phase. No backend, accounts, or sync are included.
- Enforce 80%+ coverage on `src/**` from the first PR workflow.
- Provide GitHub Actions workflows for PR validation, main-branch Android builds, and Android internal-testing release to Google Play through the Play Developer API.
- Provide local Android E2E capability on emulator and real device using Maestro.
- Define the first product feature as a single meditation timer flow with minutes input, start/pause/finish controls, progress display, and bell behavior at start and end.
- Define background or locked-device bell behavior as OS-scheduled local notification behavior with bundled bell audio.
- Deliver the work in this sequence:
  - `meditation-timer-expo-native-shell`
  - `meditation-timer-android-local-e2e-harness`
  - `meditation-timer-github-actions-build-and-play-release`
  - `meditation-timer-session-mvp`

## Risks / Dependencies

- Final Android application ID and future iOS bundle-ID convention must be chosen early.
- Google Play Console access, internal-testing track setup, upload keystore ownership, and Play service-account provisioning are required before release automation can complete.
- Background bell timing precision may need a stronger native Android alarm path later if product expectations exceed normal local-notification guarantees under battery management.
- The reference repository uses React Native CLI, so reuse is architectural and conceptual rather than copy-paste.

## Acceptance Criteria

- [ ] The planning artifacts define a coherent Expo-based Android-first architecture with a preserved future iOS path.
- [ ] The work is decomposed into delivery-ready work items with explicit sequencing.
- [ ] The plan makes 80%+ coverage, local Android E2E, PR validation, main builds, and Play internal release part of the initial scope.
- [ ] The background or locked-device bell requirement is captured as notification-based behavior, not foreground-only timer logic.

## References

- [research.md](../meditation-timer-bootstrap/research.md)
- [architecture.md](../meditation-timer-bootstrap/architecture.md)
- https://github.com/nahueltaibo/fasting-tracker