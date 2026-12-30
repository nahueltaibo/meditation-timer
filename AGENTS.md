# AGENTS.md

Meditate is a minimal meditation timer built with Expo (SDK 58), Expo Router, and TypeScript. It implements the "Dusk" design in [.docs/design_handoff_meditate_dusk/](.docs/design_handoff_meditate_dusk/README.md). That handoff is the source of truth for layout, copy, and behaviour.

## Project layout

- `src/app/` holds routes only: `(tabs)/index` (Setup), `(tabs)/journal`, `session`, `complete`.
- `src/screens/` holds the screen components the routes re-export.
- `src/components/` holds one design-system component per file (buttons, sheet, ring, heatmap).
- `src/domain/` is pure logic with no React Native imports: stepper, recents, timer, stats, dates, validation, preflight. Put new rules here and unit-test them.
- `src/store/` has two Zustand stores persisted to AsyncStorage: `useAppStore` (config, recents, sessions, dismissed warnings) and `useRunStore` (the active sit).
- `src/audio/` handles ambient loops and bells. `alarms.ts` schedules bells through `modules/sit-alarm`, or falls back to an end-bell notification.
- `src/session/useSessionEngine.ts` drives a sit: wall-clock ticks, ambient audio, and bell scheduling.
- `modules/sit-alarm/` is a local Expo module (Android only) that rings bells from OS alarms. See below.
- `modules/app-updater/` and `src/updates/` let the GitHub APK build update itself. See "Updates outside Play".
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

Before the clock starts, Begin checks what could silence the bells (`domain/preflight.ts`): exact alarms, battery restrictions, media volume, and notifications where there's no native module. It shows one alert at a time. "Begin anyway" stops that warning from coming back, except for volume.

## Bells on Android

JS never rings bells on Android, because the OS can freeze or kill the app mid-sit. `modules/sit-alarm` does it instead:

```mermaid
flowchart TD
  A[Begin / Resume] --> B[upcomingBells: wall-clock times]
  B --> C[SitAlarm.schedule]
  C --> D[AlarmManager.setAlarmClock<br/>one per bell]
  C --> E[SitService: foreground service<br/>native countdown notification]
  D --> F[BellReceiver]
  F --> G[BellPlayer: media stream]
  F -->|end bell| H[Well done notification<br/>if app not in foreground]
  P[Pause / Finish] --> X[SitAlarm.cancel]
  J[JS timer hits zero] --> Y[SitAlarm.finish<br/>rings end bell if its alarm hasn't]
```

- `setAlarmClock` is exempt from Doze, and OEM battery managers leave it alone. Without exact-alarm access it falls back to an inexact alarm, and pre-flight warns.
- Bells play on the media stream, like ambient sound. They go to wired or Bluetooth headphones when connected, and to the speaker otherwise.
- Each bell picks up the route current when it rings, so connecting or disconnecting headphones mid-sit moves the following bells.
- Media volume sets bell loudness. At media volume 0, pre-flight warns. A Do Not Disturb rule that blocks media silences bells.
- `BellPlayer` requests no audio focus, and expo-audio's `mixWithOthers` mode holds none. A bell never pauses or ducks ambient sound.
- The schedule is persisted in SharedPreferences. Each bell is removed when it rings, so the alarm and `finish()` can't both ring the end bell. `BootReceiver` re-arms bells after a reboot or app update.
- Picking a bell on Setup plays it through `SitAlarm.preview`, the same player and stream. The volume keys there set the bell's sit volume. Picking an ambient sound plays it at sit volume until the Sound sheet closes.
- `BellPlayer` loads bells from `res/raw`, which the expo-notifications plugin fills from `app.json`.
- Nothing survives a Force stop, which cancels every alarm.

iOS, web, Expo Go, and Jest have no native module. There the JS engine rings bells while it runs, and an expo-notifications notification rings the end bell.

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
  V -->|no| R[Upload AAB to Play if PLAY_UPLOAD<br/>tag + GitHub release]
  V -->|yes| S[Stop]
```

- **To release, bump `version` in `app.json` and merge to `main`.** `versionCode` comes from the version (1.2.3 → 1002003; see `app.config.ts`), so never set it by hand.
- PR builds compile native code for `arm64-v8a` only; release bundles add `armeabi-v7a` and `x86_64`. Gradle's cache is saved only from `main` runs, so a PR is slow until `main` has built once.
- Release signing comes from `plugins/withReleaseSigning.js`. Without `ANDROID_KEYSTORE_PATH`, release builds fall back to the debug key, so PR and local builds still package.
- The `release` job runs in the `production` environment. Add required reviewers there to gate releases.
- Play Console needs two declarations: `USE_EXACT_ALARM` (core timer use) and the `specialUse` foreground service in `modules/sit-alarm`. Without them, review rejects the release.

Repository settings the pipeline needs:

| Name | Kind | Value |
|---|---|---|
| `ANDROID_KEYSTORE_BASE64` | secret | Upload keystore, base64-encoded |
| `ANDROID_KEYSTORE_PASSWORD` | secret | Keystore password |
| `ANDROID_KEY_ALIAS` | secret | Key alias |
| `ANDROID_KEY_PASSWORD` | secret | Key password |
| `PLAY_SERVICE_ACCOUNT_JSON` | secret | Service account JSON with release permission in Play Console |
| `PLAY_UPLOAD` | variable | `true` uploads new versions to Play. Leave it unset until the Play app has its first bundle |
| `PLAY_TRACK` | variable | `internal` (default), `alpha`, `beta`, or `production` |
| `APP_SIGNING_KEYSTORE_BASE64` | secret | App signing keystore, base64-encoded. Signs the GitHub APK |
| `APP_SIGNING_KEYSTORE_PASSWORD` | secret | Its keystore password |
| `APP_SIGNING_KEY_ALIAS` | secret | Its key alias |
| `APP_SIGNING_KEY_PASSWORD` | secret | Its key password |
| `PLAY_APP_SIGNING_SHA256` | variable | SHA-256 of the app signing key certificate, which Play must show too. No APK is built until it's set |

Play setup:

- The Android package is `ca.taibo.meditate` and can never change once released. It replaces `com.tstuff.med_time` (Play listing **Med Time**), which never left testing. Android treats them as two apps, so a journal doesn't carry over. The iOS bundle ID is still `com.nahueltaibo.meditate`.
- Play App Signing holds the app signing key and signs what Play delivers. CI signs the bundle with the upload key, created with `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`. Keep it outside the repo.
- If the upload key is lost, make a new one, export its certificate (`keytool -export -rfc -keystore upload.jks -alias upload -file upload_certificate.pem`), and use **Request upload key reset** in Play Console.
- The service account needs release access to the app.

## Updates outside Play

Besides the Play bundle, each new version gets an APK that updates itself from this repo's GitHub releases. The repo is public, so the app reads `releases/latest` without auth.

```mermaid
flowchart TD
  V[New version on main] --> A[build-apk: build.yml apk=true<br/>SELF_UPDATE=1, app signing key]
  A --> P[publish-apk: attach meditate-vX.Y.Z.apk<br/>to the release]
  L[App launch +15 s, then every 6 h] --> C{releases/latest tag<br/>newer than versionCode?}
  C -->|yes| B[Banner above the tab bar: Update]
  B --> I{Install unknown apps allowed?}
  I -->|no| S[Open Settings; continue on return]
  I -->|yes| D[Download to cache/updates] --> K[PackageInstaller session]
```

- Only builds with `SELF_UPDATE=1` check for updates. That env var adds `REQUEST_INSTALL_PACKAGES` (`plugins/withSelfUpdate.js`) and `extra.updateFeed` (`app.config.ts`). The Play bundle has neither, since Play forbids self-updates and restricts that permission.
- The tag's version (v1.2.3 → 1002003) is compared with the installed `versionCode`. Releases without an `.apk` asset are ignored.
- A downloaded APK is kept until the next release, so retrying a failed install skips the download.
- The APK and the Play build share a package name, `versionCode`, and app signing key, so Play can update a GitHub install and keep the journal. After that the app is the Play build and has no updater.
- QA: build with `SELF_UPDATE=1 UPDATE_FEED_URL=https://…` pointing at any JSON shaped like GitHub's `releases/latest`, install a lower version, and tap Update.
- On the device: the first APK install is manual, and "Install unknown apps" is allowed once for Meditate. Android 11 and older confirm every update; 12+ installs silently after the first self-update. Play Protect may ask to scan.

### One signing key for Play and GitHub

Android only installs an update signed with the installed app's key. Play must therefore hold a copy of our own app signing key instead of one Google generated. Google's universal APK would also match, but it's made from the Play bundle, so it has no updater.

Setup, once:

1. Create the key and back it up outside the repo. If it's lost, GitHub installs can never be updated again. `keytool -genkeypair -v -keystore app-signing.jks -alias app -keyalg RSA -keysize 4096 -validity 10000`
2. Set the `APP_SIGNING_*` secrets, and set `PLAY_APP_SIGNING_SHA256` to the SHA-256 from `keytool -list -v -keystore app-signing.jks`. From here on, each new version gets an APK. `scripts/check-apk-cert.sh` fails the APK build if its certificate isn't that one.
3. Create the Play app and upload its first bundle by hand to internal testing. Use the signed `android-release-*` artifact of a CI run on `main`.
4. On the app's Play app signing page, choose **Change key**, then the Java keystore option, and upload an encrypted copy of the key. This works only before the first open testing or production release ([Google's rules](https://support.google.com/googleplay/android-developer/answer/9842756)). Anyone who installed from Play before the change must reinstall.
5. Check that the page now shows the same SHA-256 as `PLAY_APP_SIGNING_SHA256`. Then set `PLAY_UPLOAD` to `true`, so CI uploads later versions.

- Play may add a second, hybrid key on Android 17+. A phone that has the Play build then can't go back to the GitHub APK. Going from GitHub to Play should still work, because Android accepts a hybrid key whose lineage includes the old one. Test it on Android 17 before going public.
- Before going public, test GitHub to GitHub and GitHub to Play with a journal in place.

## Gotchas

- **npm 12 rejects `npx expo install`'s `--allow-scripts` flag.** Look up the SDK version in `node_modules/expo/bundledNativeModules.json`, then `npm install pkg@version`.
- **RNTL 14 is async.** Await `render`, `fireEvent`, and `act`.
- **TypeScript 6 doesn't auto-load `@types/*`.** Add new ambient types to `types` in `tsconfig.json`.
- **expo-router vendors React Navigation.** Import navigation types from `expo-router` or `expo-router/tabs`, not `@react-navigation/*`.
- **Audio sources live in `.docs/media`.** Edit them there and rerun `scripts/convert-audio.ps1`. Keep the bell filenames, since notification sounds reference them.
- Notifications, background audio, and `modules/sit-alarm` need a dev build. They don't work in Expo Go.
- **Native module changes need a rebuild.** After editing `modules/sit-alarm`, run `npx expo prebuild --platform android --clean` and rebuild.
- **JS timers stop on a locked Android screen.** That's why `modules/sit-alarm` owns every bell. The engine also ticks from the ambient player's native status events, so a sit with sound logs on time while locked.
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
