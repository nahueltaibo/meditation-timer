## Q-001 | Resolved | df.product-owner | 2026-10-06

**Context**: On Android, `modules/sit-alarm` rings every bell on the alarm stream (BellPlayer.kt, USAGE_ALARM). That is why bells ring through silent mode and Do Not Disturb. Android plays alarm-stream audio on the phone speaker even when headphones are connected, so the bells leak into the room. Ambient sound already plays on the media stream through expo-audio, so it already follows the headphones. Moving bells onto headphones means giving up some or all of the "alarm" behaviour.
**Question**: When headphones (wired or Bluetooth) are connected, where should bells play?
**Impact**: Decides the core behaviour and acceptance criteria. Option A or C may require bells to stop using the alarm stream while headphones are connected, which changes how silent mode and DND treat them.
**Answer**: A) Headphones only. With headphones connected, bells play on the headphones (media route). Without headphones, bells stay on the alarm stream and keep ringing through silent mode and DND.

## Q-002 | Resolved | df.product-owner | 2026-10-06

**Context**: The code already previews bells on the alarm stream, the same player a sit uses (SitAlarmModule.kt `preview`). The likely cause of the report: inside the app, the phone's volume keys change media volume, not alarm volume. So the user adjusts media volume while previewing, and the bell at sit time uses an unchanged alarm volume. Ambient sound uses media volume. Pre-flight already warns when alarm volume is 0.
**Question**: Which volume should control bell loudness, and how does the user adjust it?
**Impact**: Defines the preview acceptance criteria and whether Setup gains new UI. Option B or C also changes the existing alarm-volume pre-flight warning.
**Answer**: B) Media volume. Bells always follow media volume, like ambient sound.

## Q-003 | Resolved | df.product-owner | 2026-10-06

**Context**: Headphones can disconnect mid-sit: Bluetooth drops, the battery dies, or the user unplugs them. Bells are scheduled ahead of time from OS alarms, and the end bell can ring with the app frozen or killed. Many media apps pause playback when headphones disconnect, so music doesn't suddenly blast from the speaker. Today the app does nothing special: ambient sound would switch to the speaker.
**Question**: If headphones disconnect during a sit:
**Impact**: Sets fallback acceptance criteria and spec scope. It also decides whether the change touches ambient playback and iOS.
**Answer**: Bells move to the speaker for the remaining sit. Ambient sound keeps playing and moves to the speaker too. The timer keeps running. (Scope not stated explicitly; Android-only assumed per the recommendation unless told otherwise.)

## Q-004 | Resolved | df.product-owner | 2026-10-06

**Context**: Q-001 keeps bells on the alarm stream when no headphones are connected, so they ring through silent mode and DND. Q-002 says bells always follow media volume. Android sets alarm-stream loudness by the system alarm volume. The app can only make a bell quieter than the alarm volume, never louder. So "alarm stream" and "media volume" can't both hold on the speaker as stated. Relevant Android facts: silent/vibrate mode does not mute media. Do Not Disturb allows media by default on Android 9+, but a user can turn that off, and some OEMs differ.
**Question**: Without headphones (phone speaker), which should win?
**Impact**: Decides the speaker audio route, the preview behaviour, and the pre-flight volume warning. requirements.md can't be finalized without it.
**Answer**: A) Bells always play on the media stream, on headphones and on the speaker, and follow media volume. Scheduling stays the same: setAlarmClock and BellReceiver still ring bells with the screen off or the app killed. Pre-flight warns about media volume 0 instead of alarm volume 0. Scope: Android only, confirmed. Out of scope: keeping ambient music playing after the app process is killed.
