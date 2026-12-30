# Meditate

A minimal meditation timer for Android, built with Expo and React Native.

<p>
  <img src=".docs/design_handoff_meditate_dusk/screenshots/01-setup.png" width="200" alt="Setup screen">
  <img src=".docs/design_handoff_meditate_dusk/screenshots/05-session-running.png" width="200" alt="A sit in progress">
  <img src=".docs/design_handoff_meditate_dusk/screenshots/08-journal.png" width="200" alt="Journal">
</p>

_Screens from the "Dusk" design handoff the app implements._

## Demo

https://github.com/user-attachments/assets/7d601569-b23f-4d57-b8cf-62603a3689aa

_A narrated walkthrough of a sit, from setup to the journal (1 min 40 s). Recorded on an Android emulator; the sit in the middle is shortened._

## Features

- Set a sit length, a settle-in period, interval bells, and an ambient sound, then begin.
- Bells ring on time with the screen locked or the app closed. On Android they're scheduled as OS alarms, not JS timers.
- Bells follow your headphones and media volume, so they don't leak into the room.
- Before a sit starts, the app warns about anything that could silence the bells: exact-alarm access, battery restrictions, or media volume at zero.
- A journal with a streak heatmap, plus sessions you add by hand.
- Recent setups you can star and start again in one tap.

## Install

- **Google Play:** in testing as **Med Time**, not public yet.
- **APK:** download `meditate-vX.Y.Z.apk` from the [latest release](https://github.com/nahueltaibo/meditation-timer/releases/latest), once a release includes one. This build checks GitHub for new versions and updates itself. It's the same app as the Play one, signed with the same key, so Play can update it later and the journal stays.

## Development

You need Node 24 and, for native builds, JDK 17 and the Android SDK.

```bash
npm ci
npm start           # Metro
npm run android     # debug build on a device or emulator
npm test            # Jest: domain unit tests and screen tests
npm run typecheck
npm run lint
npm run e2e         # Maestro flows in .maestro/ against an installed build
```

Notifications, background audio, and the native bell module need a dev build. They don't work in Expo Go.

[AGENTS.md](AGENTS.md) has the full guide: project layout, how a sit and its bells work, testing on Android, and the CI and release pipeline.

## Releases

Bump `version` in `app.json` and merge to `main`. CI builds a signed bundle, uploads it to Google Play, tags the commit, and publishes the self-updating APK. See [AGENTS.md](AGENTS.md#ci-and-releases) for the secrets it needs.

## License

[MIT](LICENSE)
