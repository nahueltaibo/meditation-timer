# Bells on Headphones

## Goal

On Android, bells play wherever the ambient sound plays, at the same volume. With headphones connected, the user hears bells and ambient sound in the headphones, not from the phone speaker. A bell preview on Setup plays at the volume the bell rings at during a sit. The user sets that volume with the phone's media volume.

Source: [GitHub issue #8](https://github.com/nahueltaibo/meditation-timer/issues/8).

## Spec

### Current behaviour

- `modules/sit-alarm` rings every bell on the Android alarm stream (`BellPlayer`, `USAGE_ALARM`).
- Android sends alarm-stream audio to the phone speaker even with wired or Bluetooth headphones connected.
- Ambient sound already plays on the media stream through expo-audio, so it already goes to the headphones.
- Bell preview on Setup uses the same player and alarm stream as a sit. Inside the app, the volume keys change media volume, so a user who adjusts the preview doesn't change the bell's sit volume.

Reproduction:

1. Connect Bluetooth headphones to an Android phone.
2. On Setup, pick a start bell and ambient sound, then tap Begin.
3. The ambient sound plays in the headphones. The start bell rings from the phone speaker.
4. On Setup, preview a bell and lower the volume with the volume keys. At sit time, the bell rings at the unchanged alarm volume.

### Required behaviour

- **Media stream for every bell.** Start, interval, end bells, and the Setup preview play on the media stream, with or without headphones.
- **Follow the active route.** With wired or Bluetooth headphones connected, bells play only in the headphones. Without headphones, they play from the phone speaker.
- **Media volume controls bells.** Bell loudness follows the system media volume, the same volume as ambient sound. The preview plays at the volume the bell rings at during a sit.
- **Disconnect mid-sit.** If headphones disconnect during a sit:
  - The remaining bells, including the end bell, ring from the phone speaker.
  - Ambient sound keeps playing and moves to the speaker.
  - The timer keeps running.
- **Reconnect mid-sit.** If headphones connect during a sit, the following bells play in the headphones.
- **Scheduling is unchanged.** `setAlarmClock`, `BellReceiver`, `SitService`, `BootReceiver` and the persisted schedule still ring bells with the screen off, the app frozen, or the app process killed.
- **Bells don't interrupt ambient sound.** A bell must not pause, stop, or permanently lower the ambient sound.
- **Pre-flight volume warning.** The `alarmVolume` warning becomes a media-volume warning. It shows when media volume is 0 and the sit has at least one bell. Like the current warning, "Begin anyway" doesn't silence it for later sits. The copy says bells play at media volume. "Open settings" still opens the system sound settings.
- **Docs.** Update the "Bells on Android" section of `AGENTS.md`. Bells now play on the media stream, follow headphones, and follow media volume.

### Non-goals

- iOS, web, Expo Go and Jest. Only Android changes.
- Keeping ambient sound playing after the app process is killed.
- An in-app bell volume control or a setting to choose the bell output.
- Changing the system alarm volume or any other system setting.

## Risks / Dependencies

- **Trade-off the user accepted:** bells no longer use the alarm stream.
  - Silent and vibrate modes don't mute media, so bells still ring.
  - Do Not Disturb lets media through by default on Android 9 and later. A user who blocks media in Do Not Disturb won't hear bells, and some manufacturers may differ.
  - Media volume 0 silences bells. The pre-flight warning covers this.
- Play Console's `USE_EXACT_ALARM` declaration rests on core timer use. The bells still ring from OS alarms, so the declaration should still hold. Confirm the review position doesn't depend on the alarm audio stream.
- Every acceptance criterion needs a release or dev build on a device or emulator with headphones. Expo Go can't test any of it. Bluetooth routing needs a real device.

## Acceptance Criteria

- [ ] With Bluetooth headphones connected, the start, interval and end bells play in the headphones and not from the phone speaker.
- [ ] With wired headphones connected, bells play in the headphones and not from the phone speaker.
- [ ] Without headphones, bells play from the phone speaker.
- [ ] With the phone in silent or vibrate mode and no headphones, bells ring from the speaker.
- [ ] With Do Not Disturb on at the default settings, bells ring.
- [ ] Bell loudness follows media volume. Changing alarm volume doesn't change it.
- [ ] Pressing the volume keys while a bell previews on Setup changes the volume of that bell during a sit, with and without headphones.
- [ ] With the screen locked and the app in the background, bells play in the headphones when connected.
- [ ] With the app process killed mid-sit, bells play in the headphones when connected, and from the speaker otherwise.
- [ ] Disconnecting headphones mid-sit moves the remaining bells and the ambient sound to the speaker. The timer keeps running.
- [ ] Connecting headphones mid-sit moves the following bells to the headphones.
- [ ] A bell ringing during a sit doesn't pause, stop or permanently lower the ambient sound.
- [ ] Begin with media volume 0 and at least one bell shows the media-volume warning. With all bells off, no warning shows.
- [ ] The alarm-volume warning no longer appears.
- [ ] The "Bells on Android" section of `AGENTS.md` describes the media stream behaviour.
- [ ] iOS bell behaviour is unchanged.
- [ ] `npm run lint`, `npm run typecheck` and `npm test` pass.
