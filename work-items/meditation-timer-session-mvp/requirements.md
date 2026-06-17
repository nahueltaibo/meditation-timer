# Meditation Timer Session MVP

## Goal

Implement the first user-facing meditation timer flow with minutes input, progress display, session controls, and bell behavior that still completes correctly when the app is backgrounded or the device is locked.

## Spec

- Extend the existing shell slices under `src/domain/`, `src/features/timer/`, and `src/platform/bell/` rather than creating parallel structures.
- Provide a numeric input for the user to enter the meditation duration in minutes.
- Provide `Start`, `Pause`, and `Finish` controls.
- Show timer progress using a meditation-specific circular progress component informed by the reference repository's numeric gauge pattern.
- Model timer correctness with timestamp-based session state, not tick-based persistence.
- Persist enough local session state to restore the timer correctly after backgrounding or process restart.
- Ring a bell at the beginning and end of the meditation period.
- Use the existing bundled `startBell` and `endBell` assets and implement notification scheduling behind the current bell platform boundary.
- Implement background or locked-device completion behavior through OS-scheduled local notification behavior with bundled bell audio.
- Keep the MVP local-only. No backend, analytics, user accounts, history, streaks, or meditation catalog are part of this work item.
- Add unit, component, and screen-level tests so the work item maintains the repository's 80%+ coverage gate.
- Preserve and extend the current timer automation ID contract while adding the controls and states needed by the MVP path.
- Extend the Android Maestro harness to validate the main timer path on emulator or real device.

## Risks / Dependencies

- Depends on the shell and E2E harness work items.
- Background notification timing may vary under Android battery management; the MVP must explicitly accept notification-based completion behavior.
- Real locked-device bell audibility requires manual device validation in addition to emulator-based automation.

## Acceptance Criteria

- [ ] A user can enter a number of minutes and start a meditation session.
- [ ] A running session can be paused, resumed, and finished.
- [ ] The app displays progress and restores session state correctly after backgrounding.
- [ ] The bell behavior occurs at start and completion, and completion still works when the app is backgrounded or the device is locked.
- [ ] Automated tests for timer logic and screen behavior keep repository coverage at or above 80%.
- [ ] The local Android Maestro flow covers the primary timer path.

## References

- [architecture.md](../meditation-timer-bootstrap/architecture.md)
- [research.md](../meditation-timer-bootstrap/research.md)
- https://github.com/nahueltaibo/fasting-tracker