## Research Summary

**Question**: Research the bootstrap strategy for a new Android-first meditation timer repository at `c:\Code\meditation-timer`, using `nahueltaibo/fasting-tracker` as the main reference for mobile structure, Android validation, and release infrastructure.
**Confidence**: Medium

## Context

- Local repository inspection shows `c:\Code\meditation-timer` is effectively empty today. The only visible entry is `.git`, and there are no tracked app files, docs, or work-item artifacts yet.
- The requested product scope is intentionally narrow for the first feature: minutes input, start/pause/finish controls, live progress through the meditation period, and a bell sound at the beginning and end.
- The delivery constraints are infrastructure-heavy from day one:
  - React Native with Expo
  - Android first, but future iOS path must remain viable
  - 80%+ code coverage target
  - GitHub workflows for PR validation and main-branch builds
  - Android release path to Google Play internal testing or equivalent CI/CD route
  - Local end-to-end validation on Android emulator and real device

## Reference Repo Findings

### Local Repository State

- Confirmed locally: `c:\Code\meditation-timer` currently contains only `.git`.
- No application scaffold or planning artifacts are present yet.

### `nahueltaibo/fasting-tracker` Top-Level Shape

Confirmed from repository listings:

- `.github/`
- `apps/`
- `docs/`
- `maestro/`
- `scripts/`

The mobile app lives under `apps/mobile`.

### Mobile Stack and Build Tooling in `fasting-tracker`

Confirmed from repository structure and code/docs excerpts:

- It is a React Native Community CLI project, not an Expo project.
- The app is TypeScript-based and keeps both native trees checked in:
  - `apps/mobile/android/`
  - `apps/mobile/ios/`
- The entrypoints and baseline tooling are standard React Native CLI:
  - `apps/mobile/App.tsx`
  - `apps/mobile/index.js`
  - `apps/mobile/babel.config.js`
  - `apps/mobile/metro.config.js`
  - `apps/mobile/jest.config.js`
- The app README explicitly calls it an "Android-first React Native Community CLI shell".
- Windows local development evidence shows:
  - Node.js LTS
  - JDK 17 guidance in README
  - Android Studio + SDK Platform Tools
  - `npx react-native start --port 8088`
  - `npx react-native run-android --port 8088 --no-packager`
- The checked-in Android wrapper is pinned to Gradle `8.13`, and the docs tie that to React Native `0.84.1` plus Android Gradle Plugin `8.12.0` expectations.
- iOS readiness exists structurally via `ios/Podfile` and `Gemfile`, so the repo kept a future iOS path open from the start even though Android was the validation priority.

### Testing Setup in `fasting-tracker`

Confirmed from code and docs:

- Jest is configured at `apps/mobile/jest.config.js` with `preset: 'react-native'`.
- There is extensive component and application-level Jest coverage under:
  - `apps/mobile/__tests__/`
  - `apps/mobile/src/**/__tests__/`
- Android end-to-end validation uses Maestro plus PowerShell orchestration:
  - `maestro/README.md`
  - `maestro/scripts/Invoke-AndroidSmoke.ps1`
  - `maestro/scripts/Install-Maestro.ps1`
  - `maestro/scripts/Connect-AndroidWifiDevice.ps1`
- The Android smoke harness is release-by-default, with optional debug mode. The default command builds a release APK, installs it, launches the app, and runs a Maestro flow.
- The harness supports:
  - emulator-first target resolution
  - explicit `adb` serial via `-DeviceId`
  - optional emulator startup via `-StartRecommendedEmulator`
  - persisted relaunch checks via `-PreserveAppData`
- Repository evidence shows this path has been proven on:
  - emulator `emulator-5554`
  - a real Android device over `adb` Wi-Fi

### CI / Workflow Setup in `fasting-tracker`

Confirmed by `.github/workflows` listing:

- `ci.yml`
- `pr-checks.yml`
- `release-android.yml`
- `release-ios.yml`

What is confirmed with high confidence:

- The repository has separate workflow surfaces for PR checks, CI, Android release, and iOS release.
- The repo is organized with explicit Android and iOS release workflow files rather than a single mixed workflow.

What is not fully confirmed from the available MCP output:

- I could not recover the full YAML bodies for those workflow files in this session, so I cannot state the exact GitHub Actions steps, actions, or secrets with the same confidence as the file presence itself.
- Because of that limitation, I cannot prove from source inspection alone whether `release-android.yml` already submits to Play Internal Testing versus only building/signing artifacts.

### Gauge Chart Implementation and Reuse Potential

Confirmed locations:

- `apps/mobile/src/features/home/components/CircularFastGauge.tsx`
- `apps/mobile/src/features/home/components/HomeTimerHero.tsx`
- `apps/mobile/src/features/home/__tests__/CircularFastGauge.test.tsx`
- `apps/mobile/src/features/home/__tests__/HomeTimerHero.test.tsx`
- `docs/features/home-screen/architecture.md`
- `docs/features/home-screen/implementation.md`

Confirmed implementation characteristics:

- The gauge is a pure presentational component built with `react-native-svg`.
- It renders from numeric props rather than reaching into persistence or app state directly.
- It supports multiple fasting-specific modes:
  - `FixedProgress`
  - `Flex`
  - `GoalReached`
  - `Bonus`
  - `Idle`
- It also supports an optional secondary inner stage ring.
- It has explicit accessibility labeling and focused tests.

Assessment:

- Conceptually reusable: yes.
- Directly reusable as-is: no.

Why:

- The implementation is structurally strong for a meditation timer because it is prop-driven, testable, and independent of persistence.
- The semantics are fasting-specific, especially the flex, goal-reached, bonus-time, and stage-ring behavior.
- For the meditation app, the right move is to reuse the design pattern, not the domain model. A meditation timer would likely want one primary progress ring, a paused state, and possibly a simplified completion state instead of fasting-specific variants.

## Reuse Opportunities

- Reuse the reference repo's separation between shell/bootstrap work and downstream feature work. `fasting-tracker` explicitly proved that Android validation becomes much easier once the app shell and automation anchors exist before larger feature implementation.
- Reuse the Android harness pattern almost directly:
  - release-by-default smoke path
  - optional debug path for troubleshooting
  - explicit `adb` serial targeting
  - emulator-first fallback
  - persisted-state validation path
- Reuse the "stable automation IDs as contract" approach from the start. The reference repo treats automation hooks as part of infrastructure, not test-only afterthoughts.
- Reuse the gauge implementation style, not the fasting-specific modes. A meditation-specific circular progress component should stay pure and numeric in the same way.
- Reuse the offline-first rendering principle visible in the home-screen architecture: derive live timer state in memory and avoid per-tick persistence reads.

## Constraints / Dependencies

### Practical Stack Choice for This Repository

Recommendation: use Expo React Native with development builds and native prebuild support, not Expo Go as the primary development/runtime contract.

Rationale:

- The user already chose Expo, so the question is not Expo versus non-Expo in the abstract; the real question is which Expo operating mode best fits Android-first infrastructure.
- The reference repo proves the value of a real native Android build plus stable automation hooks plus release-like smoke runs. Expo Go does not provide that contract.
- Expo development builds preserve a practical local Android path while keeping future iOS support easier than rolling a more custom native baseline too early.
- EAS Build and EAS Submit are a practical fit for:
  - PR/main CI build automation
  - Android artifact generation
  - Play internal testing submission
  - future iOS cloud builds

Implication:

- The new repo should be treated as "Expo with native build parity" rather than "Expo Go app".
- Local Android validation should target a development build or release-like build installed on emulator/device.

Translation cost versus `fasting-tracker`:

- `fasting-tracker` is React Native CLI, so its Gradle-first scripts will not copy over unchanged.
- The harness design is still useful, but the concrete commands must be adapted for Expo development builds or Expo-prebuilt native projects.

If the team expects deep native Android customization immediately:

- Plain React Native CLI would reduce translation from the reference repo.
- Based on the requested MVP, that heavier choice does not appear necessary yet.

### Android Signing and Google Play Publishing

External dependencies and constraints:

- A permanent Android package/application ID should be chosen early. Once a Play Console app is created and published, changing that identity is expensive and disruptive.
- Google Play Console access is required.
- A Play app must be created with at least an internal testing track.
- The Android release path should target AAB output for Play, not only APK output.
- Signing must be defined early:
  - upload keystore ownership strategy
  - secret storage strategy
  - recovery/rotation policy
- If automated submission is required, a Google service account with Play Console permissions is required.
- CI secrets will likely include some combination of:
  - EAS token
  - keystore material or managed-credentials access
  - Play service account JSON
- Version-code/version-name management must be deterministic in CI.

Practical recommendation:

- Prefer EAS Build + EAS Submit for the first automated Play internal testing path if the repo stays on Expo.
- If the team avoids EAS for policy reasons, GitHub Actions plus direct Gradle/signing/Play Publisher automation is still possible, but it is more work than the Expo-native path.

### Future iOS Path

Constraints that matter now even if iOS ships later:

- Keep naming and app identity conventions consistent so Android package naming and future iOS bundle identifiers align cleanly.
- Avoid Android-only libraries unless they also work on iOS or can be isolated.
- Apple Developer Program membership and App Store Connect setup will be required later.
- On a Windows-first environment, local iOS simulator validation is not available. Cloud iOS builds can exist without local macOS, but local simulator/device debugging still requires macOS later.
- If Expo is used with development builds and EAS, the future iOS path is materially easier than backfilling an iOS release pipeline later.

### Achieving 80%+ Coverage Early

This goal is realistic if the timer logic is kept out of heavy UI code.

Repository-specific lessons from `fasting-tracker`:

- The repo gets most of its confidence from pure application/domain logic plus focused component tests, not from relying on E2E for behavioral coverage.
- The gauge became maintainable because it renders from numeric props only.
- Live timer behavior stayed testable because state derivation and view-state mapping were separated from presentation.

Implications for the meditation app:

- Put countdown/progress/pause/resume/completion logic into pure TypeScript modules or use cases.
- Keep the bell trigger orchestration small and mockable.
- Keep the view model for the timer screen distinct from the screen component.
- Add a coverage gate to PR workflows immediately rather than treating 80% as a later clean-up target.

Recommended scope for early coverage gates:

- timer state machine
- pause/resume behavior
- completion boundary handling
- bell trigger orchestration
- view-state formatting
- screen-level component behavior for the narrow MVP controls

### Running Local E2E on Emulator / Real Device

What the reference repo proves:

- Windows-friendly local Android E2E is practical with Maestro and `adb`.
- Release-like Android smoke is more deterministic than debug-plus-Metro as the default path.
- Physical-device automation is useful, but lock-screen state is a recurring environmental blocker.

Constraints for the new repo:

- Stable `testID` hooks must exist from the shell stage onward.
- The harness should support:
  - booted emulator default
  - explicit `adb` serial
  - preserved-state reruns when persistence is introduced
- Real-device runs require the device to be connected, authorized, and unlocked.
- If the app depends on Expo development builds, the harness must target that installation flow explicitly rather than assuming raw React Native CLI defaults.

Recommended local E2E stack:

- Maestro again, because `fasting-tracker` already proves it works well on Windows with Android emulator and real devices.
- Build a small Android smoke path first, then extend it only after the timer MVP exists.

## Recommended Decomposition

Minimum recommended split: 3 work items.

### 1. `meditation-timer-expo-shell-and-android-harness`

Scope:

- Create the Expo-based app shell with development-build-compatible Android support.
- Lock Android package identity and future iOS naming conventions.
- Add the initial automation ID contract.
- Add local Android emulator/device smoke execution with Maestro.
- Document Windows local setup and run commands.

Why first:

- This is the closest equivalent to `fasting-tracker` issues #22 and #21.
- It establishes the app target and validation contract before feature work grows.

### 2. `meditation-timer-ci-cd-and-store-release-foundation`

Scope:

- Add PR validation workflows.
- Add main-branch build workflows.
- Enforce the coverage gate in CI.
- Define Android signing and Play internal testing release path.
- Store required secrets/process docs for release automation.

Why separate:

- This is infrastructure-heavy but independent enough from the timer feature to deserve its own acceptance criteria.
- It keeps release and secret-management risk from getting buried inside application work.

### 3. `meditation-timer-core-session-mvp`

Scope:

- Numeric minutes input
- Start, pause, finish controls
- Live progress ring / countdown view
- Bell at start and end
- Focused tests and E2E extension for the timer path

Why third:

- The first feature can then build on a proven local Android path and a working CI/CD baseline instead of inventing those foundations mid-feature.

## Open Questions / Assumptions

- Assumption: the Expo choice means Expo development builds plus EAS-compatible native workflows, not Expo Go as the long-term runtime contract.
- Open question: must the end bell still fire when the app is backgrounded or the phone is locked? If yes, the implementation and validation plan become more notification/alarm-driven and more platform-specific.
- Open question: should the Android release path use EAS Submit as the preferred route, or does the team want a self-managed GitHub Actions plus Gradle plus Play API flow?
- Assumption: the 80% target is intended as an enforced CI gate, not only a planning aspiration.
- Assumption: no backend, account system, or cloud sync is required for the bootstrap slice.
- Open question: should the first timer feature persist active session state across process death immediately, or can that wait until after shell/harness/CI foundation is complete?

## Dependencies And Risks

- High-confidence dependency: Play Console access and signing decisions are required before true Android internal-testing automation can be closed.
- High-confidence dependency: future iOS local validation will require macOS later, even if cloud iOS builds are introduced earlier.
- Medium-confidence risk: translating the proven `fasting-tracker` Gradle/Maestro shell directly into Expo will require command-level adaptation because the reference repo is not Expo-based.
- Medium-confidence risk: if bell behavior must work while the app is backgrounded, the MVP is no longer just a foreground timer UI problem.
- Medium-confidence risk: the exact existing GitHub Actions step details in `fasting-tracker` release workflows could not be fully inspected in this session, although the workflow files themselves are clearly present.

## Sources

- Local repository listing for `c:\Code\meditation-timer`
- GitHub repository listings for `nahueltaibo/fasting-tracker`
- `apps/mobile/README.md`
- `apps/mobile/jest.config.js`
- `apps/mobile/Gemfile`
- `apps/mobile/ios/Podfile`
- `apps/mobile/src/features/home/components/CircularFastGauge.tsx`
- `apps/mobile/src/features/home/components/HomeTimerHero.tsx`
- `apps/mobile/src/features/home/__tests__/CircularFastGauge.test.tsx`
- `maestro/README.md`
- `maestro/scripts/Invoke-AndroidSmoke.ps1`
- `docs/features/react-native-app-shell/spec.md`
- `docs/features/react-native-app-shell/architecture.md`
- `docs/features/react-native-app-shell/implementation.md`
- `docs/features/react-native-app-shell/test-report.md`
- `docs/features/android-test-harness/architecture.md`
- `docs/features/android-test-harness/implementation.md`
- `docs/features/android-test-harness/test-report.md`
- `docs/features/home-screen/architecture.md`
- `docs/features/home-screen/implementation.md`
- `docs/features/home-screen/test-report.md`
- `docs/prioritization-roadmap.md`
- `docs/github-issue-dependency-diagram.md`