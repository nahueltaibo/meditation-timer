# Meditation Timer GitHub Actions Build And Play Release

## Goal

Add GitHub Actions automation for PR validation, main-branch Android builds, and protected Android internal-testing release to Google Play.

## Spec

- Add a PR validation workflow that runs the existing install, `npm run lint`, `npm run typecheck`, and `npm run coverage` commands from the Expo shell baseline and enforces the current 80%+ `src/**` coverage gate.
- Add a main-branch workflow that rebuilds the app, repeats validation, and publishes Android build artifacts for traceability.
- Add a protected Android release workflow that builds a signed Android App Bundle and uploads it to the Google Play internal-testing track through the Play Developer API.
- Separate workflow permissions and secrets so PR workflows are secret-free and release workflows use a protected environment.
- Define deterministic Android versioning for CI reruns.
- Add workflow-level documentation for required secrets, environment names, and manual approval points.
- Keep iOS release automation out of scope, while preserving future iOS naming and project structure.

## Risks / Dependencies

- Depends on shell work for the base app and identifiers.
- Depends on Google Play Console access, internal-testing track setup, upload keystore ownership, and a Play service account with appropriate permissions.
- Release automation can stall if signing material or environment approvals are not available when implementation starts.

## Acceptance Criteria

- [ ] PR workflow enforces static checks and the 80%+ coverage gate without access to signing or store secrets.
- [ ] Main workflow produces traceable Android build artifacts on the default branch.
- [ ] Release workflow can build a signed AAB and upload it to Google Play internal testing from a protected environment.
- [ ] Required secrets, approvals, and environment boundaries are documented in the repository.

## References

- [architecture.md](../meditation-timer-bootstrap/architecture.md)
- [research.md](../meditation-timer-bootstrap/research.md)
- https://github.com/nahueltaibo/fasting-tracker