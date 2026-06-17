# Meditation Timer Expo Native Shell

## Goal

Create the initial Expo-based mobile application shell with checked-in native projects, baseline quality gates, and a stable app/testing contract for later work.

## Spec

- Initialize a TypeScript Expo application at the repository root.
- Run Expo prebuild and commit the `android/` directory. Preserve the future iOS bundle-ID convention in configuration, but treat checked-in `ios/` generation as deferred until a supported macOS or Linux environment is available.
- Define the app naming and identifier configuration, including a final Android application ID and a reserved future iOS bundle-ID convention.
- Add the baseline app structure under `src/` with thin shell code only:
  - `src/domain/`
  - `src/features/timer/`
  - `src/platform/bell/`
  - `src/ui/components/`
- Add baseline developer quality tooling for linting, type checking, formatting, Jest, and coverage reporting.
- Enforce 80%+ coverage on `src/**` from the first test workflow, with generated/native files excluded.
- Establish stable automation IDs on the initial shell screen so E2E work does not depend on later refactors.
- Add the asset structure for bundled bell sound files and wire the project so bell assets can be consumed later.
- Keep the shell local-only and single-screen. Do not implement the meditation timer feature in this work item.

## Risks / Dependencies

- Final Android application ID must be available before Play setup work.
- Expo package choices must remain compatible with checked-in native projects and future notification behavior.
- Native-project drift must be controlled by treating prebuilt Android files as reviewed source and checking in iOS native files once a supported environment is available.

## Acceptance Criteria

- [ ] The app boots successfully on Android from a local development build.
- [ ] `android/` is checked into the repository and reproducible from the chosen Expo configuration.
- [ ] The Expo configuration reserves the future iOS bundle-ID convention, with `ios/` generation explicitly deferred until a supported environment is available.
- [ ] Lint, typecheck, and Jest coverage run locally and enforce 80%+ coverage on `src/**`.
- [ ] The initial shell screen exposes stable automation IDs for later Maestro flows.
- [ ] The repository has the agreed `src/`, `assets/`, `scripts/`, `maestro/`, and `.github/workflows/` structure in place.

## References

- [architecture.md](../meditation-timer-bootstrap/architecture.md)
- [research.md](../meditation-timer-bootstrap/research.md)
