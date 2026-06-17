# Scripts

## Android local launch

Use `npm run android` from the repository root to drive the checked-in Expo Android shell on Windows without Expo's interactive port fallback prompt.

Validated command path on 2026-06-16:

```powershell
npm run android
```

That script delegates to `./scripts/run-android-dev.ps1`, which probes ports `8081` through `8090`, picks the first free port, and runs:

```powershell
npx expo run:android --port <selected-port>
```

If you need to bypass the helper and use Expo directly, run `npm run android:direct`.

This is the preferred local handoff for Android boot validation when another Metro or Expo process is already holding the default port.
