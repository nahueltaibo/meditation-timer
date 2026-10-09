# Architecture: Bells on Headphones

## Overview

`BellPlayer` switches its `AudioAttributes` from `USAGE_ALARM` to `USAGE_MEDIA` and still requests no audio focus, so Android routes every bell (sit and preview) to the active media output at media volume. Scheduling, receivers, and the foreground service stay as they are. The pre-flight check reads `STREAM_MUSIC` instead of `STREAM_ALARM`, and the `alarmVolume` warning is renamed `mediaVolume` end to end.

## Constraints

- Runtime / Hosting: Android only. iOS, web, Expo Go, and Jest have no `SitAlarm` module and keep the JS bell path.
- Integration: expo-audio 57.0.5 stays unchanged. With `interruptionMode: 'mixWithOthers'` it never requests audio focus, and its ExoPlayer is built with `handleAudioFocus = false` and no becoming-noisy handling (`node_modules/expo-audio/android/.../AudioModule.kt`, `AudioPlayer.kt`).
- Migration / Rollback: native change needs `npx expo prebuild --platform android --clean` and a rebuild. Rollback is a revert. No persisted data changes shape, except that a stale `'alarmVolume'` in persisted `dismissedWarnings` becomes inert.

## Proposed Design

- `BellPlayer.kt`: set `USAGE_MEDIA` (keep `CONTENT_TYPE_SONIFICATION`). Keep the wake lock. Do not add an audio focus request.
- No focus request, by design: a `GAIN_TRANSIENT_MAY_DUCK` request would duck or pause other apps' music, and gains nothing here. Ambient holds no focus, so focus can't affect it either way.
- Routing: no code. Android sends `STREAM_MUSIC` to wired or Bluetooth headphones when connected, and to the speaker otherwise. Each bell is a fresh `MediaPlayer`, so it picks up the route current at ring time. That covers disconnect and reconnect mid-sit.
- Disconnect: expo-audio ignores `ACTION_AUDIO_BECOMING_NOISY`, so ambient keeps playing and Android moves it to the speaker. The JS timer reads the wall clock and is unaffected. No new receiver.
- `SitAlarmModule.kt`: `getStatus` returns `mediaVolume` from `STREAM_MUSIC`. `openSettings("mediaVolume")` opens `Settings.ACTION_SOUND_SETTINGS`. `preview` comment says media stream.
- `Notifications.kt`: update the channel comment that says bells ring on the alarm stream. Channels stay silent.
- `modules/sit-alarm/index.ts`: rename `alarmVolume` to `mediaVolume` in `SitStatus` and `SitSettings`. Update the `preview` doc comment.
- `src/domain/preflight.ts`: rename the field and `Warning` member to `mediaVolume`. Keep the rule: shows at 0 with a bell, never filtered by `dismissed`. New copy, for example title "Media volume is off", body "Bells play at media volume. Turn it up to hear them."
- `src/domain/__tests__/preflight.test.ts`: rename fixtures and expectations.
- `src/audio/alarms.ts`, `src/screens/SetupScreen.tsx`: no change beyond types flowing through.
- `AGENTS.md` "Bells on Android": bells play on the media stream, follow headphones and media volume, and media volume 0 triggers pre-flight. Remove the silent-mode and alarm-stream claims.
- Key tradeoff: the user accepted losing alarm-stream behaviour (see requirements.md Risks). Media volume 0 or a DND rule that blocks media silences bells.

## Architecture Diagram

```mermaid
flowchart TD
  S[Setup preview] --> SM[SitAlarmModule.preview]
  A[AlarmManager.setAlarmClock] --> R[BellReceiver.ring]
  J[JS finish] --> F[SitAlarmModule.finish] --> R
  SM --> P[BellPlayer<br/>USAGE_MEDIA, no focus]
  R --> P
  X[expo-audio ambient<br/>mixWithOthers, no focus] --> M
  P --> M[STREAM_MUSIC at media volume]
  M -->|headphones connected| H[Headphones]
  M -->|none| SP[Phone speaker]
```

## Data and Control Flow

1. Begin calls `deviceStatus()`. `getStatus` returns `mediaVolume`. `warningsFor` emits `mediaVolume` at 0 when the sit has a bell.
2. The schedule path is unchanged: `SitAlarm.schedule` arms alarms and starts `SitService`.
3. An alarm fires `BellReceiver`, which calls `BellPlayer.play`. The bell mixes with ambient on the current media route.
4. The OS swaps the route on connect or disconnect. Ambient follows within its stream. The next bell starts on the new route.

## Implementation Plan

```mermaid
graph TD
  T1[BellPlayer to USAGE_MEDIA]
  T2[Native status and settings: mediaVolume]
  T3[JS module types: mediaVolume]
  T4[Preflight rename, copy, tests]
  T5[AGENTS.md and native comments]
  T6[Lint, typecheck, test]
  T7[Device verification]
  T2 --> T3
  T3 --> T4
  T1 --> T5
  T4 --> T6
  T5 --> T6
  T6 --> T7
```

- T1: Change `BellPlayer` usage to `USAGE_MEDIA`. Update its header comment.
- T2: `getStatus` reads `STREAM_MUSIC` as `mediaVolume`. `openSettings` matches `"mediaVolume"`. (parallel with T1)
- T3: Rename in `modules/sit-alarm/index.ts` `SitStatus`, `SitSettings`, and the `preview` doc. (depends on T2)
- T4: Rename `Warning` and `DeviceStatus.native` field in `preflight.ts`, new copy, update `preflight.test.ts`. (depends on T3)
- T5: Update `AGENTS.md` "Bells on Android", the `Notifications.kt` channel comment, and the `SitAlarmModule.preview` comment. (depends on T1)
- T6: `npm run lint`, `npm run typecheck`, `npm test`. (depends on T4, T5)
- T7: Prebuild, release build, and the device checks below. (depends on T6)

## Verification Strategy

- Unit: `preflight.test.ts` covers `mediaVolume` at 0 with and without bells, and that dismissal never hides it.
- Static: `rg alarmVolume` returns nothing outside `.specs/`.
- Baseline: lint, typecheck, Jest.
- Manual, on a release build (emulator for wired and speaker; real device for Bluetooth), per requirements.md acceptance criteria:
  - Bells in headphones, foreground, locked, and after the app process is killed mid-sit.
  - Volume keys during Setup preview change sit bell loudness. Alarm volume changes do not.
  - Disconnect and reconnect mid-sit. Ambient continues, timer continues, next bell follows the route.
  - Bell over ambient: ambient level unchanged during and after the bell.
  - Silent mode, vibrate mode, and default DND.
- Regression: `npm run e2e` Maestro flows still pass.

## Risks and Mitigations

- Bluetooth headphones idle between bells and clip the first fraction of a second when the link wakes: check on a real device. If the bell attack is lost, prepend a short silence to the bell files in `.docs/media` and rerun `scripts/convert-audio.ps1`.
- An OEM pauses or reroutes media without focus on disconnect: covered by the manual disconnect check. Ambient has no focus or noisy handling to adjust, so a failure there needs a follow-up spec.
- `USE_EXACT_ALARM` review position: the alarms still drive a timer. The declaration text describes the timer, not the audio stream. No code mitigation; confirm at the next Play review.

## Assumptions

- The app holds no audio focus today (`BellPlayer` and expo-audio in `mixWithOthers`), so other apps' audio behaves as before.

## Architecture Validation

- Validation Result: Pass
- Observed Deviations: None. `BellPlayer` uses `USAGE_MEDIA` with no focus request, `getStatus` reads `STREAM_MUSIC`, `mediaVolume` is renamed end to end, and `rg alarmVolume` is empty outside `.specs/`.
- Required Rework: None. Real-device checks remain open: Bluetooth and wired routing, connect and disconnect mid-sit, locked or killed with headphones, preview volume with headphones, and Bluetooth bell-attack clipping.
