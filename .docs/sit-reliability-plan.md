# Sit Reliability: What's Left

The goal is a bell that rings on time whatever the battery settings, OEM, or phone mode. Android now does this with OS alarms; [AGENTS.md](../AGENTS.md#bells-on-android) describes how. This page tracks what's still open.

## Verify on devices

The emulator can fake Doze and background limits:

```bash
adb shell dumpsys deviceidle force-idle                                 # Doze
adb shell am set-standby-bucket com.tstuff.med_time restricted          # strictest bucket
adb shell cmd appops set com.tstuff.med_time RUN_ANY_IN_BACKGROUND ignore
adb shell am kill com.tstuff.med_time                                   # process death mid-sit
```

It can't reproduce OEM battery killers. Run a locked 5-minute sit with interval bells on a real Samsung and a Xiaomi, with silent mode and Do Not Disturb on.

## Open questions

- **Bell loudness.** Bells follow media volume, which people set for music or video. If a bell is jarring at that level, add a per-bell volume scale in `BellPlayer`.
- **Two notifications during sound sits.** expo-audio's media controls and our countdown both show. Check whether `SitService` keeps ambient playing while locked, and drop `setActiveForLockScreen` if it does.
- **Lock-screen "next alarm".** `setAlarmClock` shows each bell as the next alarm in the status bar and on the lock screen. That's the cost of the strongest alarm type.

## iOS

iOS doesn't let apps run in the background. Use AlarmKit on iOS 26+: it schedules countdown alarms that get through silent mode and Focus. It would slot in as an iOS side of `modules/sit-alarm` with the same JS API. Below 26, a local notification is the only option, and the mute switch silences it.
