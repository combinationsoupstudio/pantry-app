# ADR 0015: CI checks that the README and changelog name the released version

- Status: Accepted
- Date: 2026-12-07

## Context
Releases are cut by bumping `version:` in `pubspec.yaml` (see `docs/RELEASING.md`). Nothing in that process touched the README, so its Status line stayed at v0.9 and its roadmap stopped at v0.15 while the app went to v0.18.0 (issue #47). The checklist lived only in people's heads.

## Options
1. **A line in the checklist only.** Cheap, but it is what already failed: three releases in a row skipped it.
2. **Generate the README status from `pubspec.yaml`.** Always right, but the status sentence and roadmap are written prose; generating part of them makes the file harder to read and to review.
3. **A small CI check** that fails the pull request when the README Status version or the newest dated changelog version differs from `pubspec.yaml`, plus the checklist line.

## Decision
Option 3. `tool/check-readme.mjs` (plain Node, already on the CI runner for the sync server tests) runs first in the CI `check` job. It compares three numbers: `pubspec.yaml`, the `> **Status: vX.Y.Z**` line in `README.md`, and the newest `## [X.Y.Z]` heading in `CHANGELOG.md`. A version bump that leaves any of them behind cannot merge. The checklist in `CLAUDE.md`, `CONTRIBUTING.md`, `docs/RELEASING.md` and the pull request template names the step.

## Consequences
- A release pull request must update the README and move the changelog notes, or CI fails with a message saying which.
- The check cannot tell whether the roadmap or page table are right, only that the Status version is current; reviewers still read those.
- Ordinary pull requests are unaffected: they change no version, so all three already agree.
