# AGENTS.md

Meditate is a minimal meditation timer built with Expo (SDK 57), Expo Router, and TypeScript. It implements the "Dusk" design in [.docs/design_handoff_meditate_dusk/](.docs/design_handoff_meditate_dusk/README.md). That handoff is the source of truth for layout, copy, and behaviour.

## Project layout

- `src/app/` holds routes only: `(tabs)/index` (Setup), `(tabs)/journal`, `session`, `complete`.
- `src/screens/` holds the screen components the routes re-export.
- `src/components/` holds one design-system component per file (buttons, sheet, ring, heatmap).
- `src/domain/` is pure logic with no React Native imports: stepper, recents, timer, stats, dates, validation. Put new rules here and unit-test them.
- `src/store/` has two Zustand stores persisted to AsyncStorage: `useAppStore` (config, recents, sessions) and `useRunStore` (the active sit).
- `src/audio/` handles ambient loops, bells, and the end-bell notification.
- `src/session/useSessionEngine.ts` drives a sit: wall-clock ticks, bells, audio, and notification sync.
- `src/theme/theme.ts` is a verbatim copy of the handoff tokens. Don't hand-roll colors or font sizes.

## How a sit works

```mermaid
flowchart TD
  A[Setup: Begin] --> B[useRunStore.start<br/>startedAt = now]
  B --> C[Session screen<br/>200ms tick reads wall clock]
  C -->|elapsed ≥ total| D[End bell + finish]
  C -->|Finish| D
  D --> E[Session logged<br/>Complete screen]
  E --> F[Journal]
```

Timing always derives from `startedAt` and paused time, never from tick counts. That keeps it correct after backgrounding or an app kill. On launch, an unfinished run sends the user back to `/session`.

## Commands

```bash
npm test            # Jest: domain unit tests + RNTL screen tests
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
npm run android     # debug build on the emulator; needs Metro (npm start)
npm run web         # quick visual check in a browser
npm run e2e         # Maestro flows in .maestro/ against the installed app
powershell -File scripts/convert-audio.ps1   # rebuild audio assets from .docs/media (needs ffmpeg)
```

Run lint, typecheck, and tests before calling a task done.

## Testing on Android

The machine has JDK 17, the Android SDK (API 36), Maestro, and an emulator called `Medium_Phone`. For E2E runs, use a release build: it bundles the JS, so Maestro doesn't depend on Metro.

```bash
emulator -avd Medium_Phone -no-snapshot          # boot
npx expo prebuild --platform android --no-install  # after app.json or native dependency changes
cd android && ./gradlew app:assembleRelease -PreactNativeArchitectures=x86_64 "-Dorg.gradle.jvmargs=-Xmx4g"
adb install -r app/build/outputs/apk/release/app-release.apk
cd .. && npm run e2e
```

- Turn off Gboard's stylus handwriting once per emulator: `adb shell settings put secure stylus_handwriting_enabled 0`. Its onboarding popup covers the app mid-flow.
- Maestro can't connect while an **unauthorized** USB device is attached. Unplug it or accept the debugging prompt.
- If Maestro reports "device offline" repeatedly, cold-boot the emulator.
- The default 2 GB Gradle heap crashes the release build; pass `-Xmx4g` as above.

## CI and releases

```mermaid
flowchart TD
  PR[Pull request] --> B1[build.yml unsigned<br/>lint · typecheck · test · AAB]
  M[Push to main] --> B2[build.yml signed]
  M --> V{Tag v&lt;version&gt;<br/>exists?}
  B2 --> R
  V -->|no| R[Upload AAB to Play<br/>tag + GitHub release]
  V -->|yes| S[Stop]
```

- **To release, bump `version` in `app.json` and merge to `main`.** `versionCode` comes from the version (1.2.3 → 1002003; see `app.config.ts`), so never set it by hand.
- PR builds compile native code for `arm64-v8a` only; release bundles add `armeabi-v7a` and `x86_64`. Gradle's cache is saved only from `main` runs, so a PR is slow until `main` has built once.
- Release signing comes from `plugins/withReleaseSigning.js`. Without `ANDROID_KEYSTORE_PATH`, release builds fall back to the debug key, so PR and local builds still package.
- The `release` job runs in the `production` environment. Add required reviewers there to gate releases.

Repository settings the pipeline needs:

| Name | Kind | Value |
|---|---|---|
| `ANDROID_KEYSTORE_BASE64` | secret | Upload keystore, base64-encoded |
| `ANDROID_KEYSTORE_PASSWORD` | secret | Keystore password |
| `ANDROID_KEY_ALIAS` | secret | Key alias |
| `ANDROID_KEY_PASSWORD` | secret | Key password |
| `PLAY_SERVICE_ACCOUNT_JSON` | secret | Service account JSON with release permission in Play Console |
| `PLAY_TRACK` | variable | `internal` (default), `alpha`, `beta`, or `production` |

Play setup:

- The Play listing is **Med Time** (`com.tstuff.med_time`), reused from an earlier build of the app. The package name can never change. The iOS bundle ID stays `com.nahueltaibo.meditate`, since iOS IDs can't contain underscores.
- Play App Signing holds the app signing key. CI signs with the upload key, created with `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`. Keep it outside the repo.
- If the upload key is lost, make a new one, export its certificate (`keytool -export -rfc -keystore upload.jks -alias upload -file upload_certificate.pem`), and use **Request upload key reset** in Play Console.
- The service account needs release access to the app.

## Gotchas

- **npm 12 rejects `npx expo install`'s `--allow-scripts` flag.** Look up the SDK version in `node_modules/expo/bundledNativeModules.json`, then `npm install pkg@version`.
- **RNTL 14 is async.** Await `render`, `fireEvent`, and `act`.
- **TypeScript 6 doesn't auto-load `@types/*`.** Add new ambient types to `types` in `tsconfig.json`.
- **expo-router vendors React Navigation.** Import navigation types from `expo-router` or `expo-router/tabs`, not `@react-navigation/*`.
- **Audio sources live in `.docs/media`.** Edit them there and rerun `scripts/convert-audio.ps1`. Keep the bell filenames, since notification sounds reference them.
- Notifications and background audio need a dev build. They don't work in Expo Go.
- **JS timers stop on a locked Android screen.** The session engine also ticks from the ambient player's native status events, so a sit with sound ends on time while locked. The end bell is an exact-alarm notification (`USE_EXACT_ALARM`), so silent sits still ring.
- **Native SVG ignores alpha in `rgba()` stop colors.** Use `stopOpacity`.

## Expo has changed: don't trust your training data

Expo ships breaking changes every SDK release. Before writing code that touches an Expo, EAS, or React Native API:

- Check the `expo` major version in `package.json`.
- Read the matching docs at `https://docs.expo.dev/versions/v<major>.0.0/`.
- For anything else, start from the [Expo docs index](https://docs.expo.dev/llms.txt).

## Rules

- `ios/` and `android/` are generated (Continuous Native Generation). Never edit them by hand. Configure native behaviour in `app.json` and config plugins.
- After adding a library with native code, rebuild the dev build: `npx expo run:android` or `eas build --profile development`.
- Prefer Expo modules over third-party libraries.
