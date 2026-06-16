# Meditation Timer Android Local E2E Harness

## Goal

Provide a reliable local Android end-to-end validation path on emulator and real device so the app can be smoke-tested outside unit and component tests.

## Spec

- Add a Maestro-based Android smoke harness under `maestro/`.
- Support a default booted-emulator path and an explicit-device path using an `adb` serial.
- Add Windows-friendly scripts under `scripts/` to install prerequisites where needed, select the target device, launch the app, and run the smoke flow.
- Treat the harness as release-like or development-build-based validation that does not depend on a long-lived Metro session.
- Validate the initial shell launch and a minimal tappable-path contract first.
- Reserve stable test IDs and flow structure for the later meditation timer MVP path.
- Document the expected local setup for emulator runs and real-device runs.
- Keep locked/background bell audibility as a manual physical-device acceptance step, not an automated assertion.

## Risks / Dependencies

- Depends on the Expo native shell being in place first.
- Real-device runs require device authorization, connectivity, and unlocked-device interaction during automation setup.
- Audible notification behavior on locked devices is not reliably assertable in emulator automation.

## Acceptance Criteria

- [ ] A developer on Windows can run a Maestro smoke flow against a booted Android emulator.
- [ ] A developer can target a specific real Android device by `adb` serial.
- [ ] The smoke harness validates app launch and at least one stable UI interaction path.
- [ ] The local setup and execution steps are documented in the repository.

## References

- [architecture.md](../meditation-timer-bootstrap/architecture.md)
- [research.md](../meditation-timer-bootstrap/research.md)
- https://github.com/nahueltaibo/fasting-tracker