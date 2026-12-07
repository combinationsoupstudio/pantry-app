# ADR 0016: A release refreshes its own screenshots, archive and README status

- Status: Accepted
- Date: 2026-12-07

## Context
ADR 0015 made CI fail when the README status drifts from `pubspec.yaml`, but the screenshots stayed a manual step: three releases (v0.16 to v0.18) shipped with pictures from v0.15 (#49). Chris's requirement (7 Dec 2026): every release must leave GitHub looking exactly like the app, nothing left behind by a gap in the pipeline, and every version's pictures kept so anyone can see how the app grew.

## Options
1. **Manual step in the checklist.** What failed.
2. **CI compares fresh renders with the committed pictures and fails on a difference.** Rejected: the Home header shows the date, JPEG output and fonts vary, and it would fail on days nothing changed.
3. **The Release workflow renders and commits the pictures itself** after publishing, plus cheap CI guards for the parts a human must still write.

## Decision
Option 3. After a new release is published, the `docs-sync` job in `release.yml`:
- runs `tool/screens/render.sh` (screens tool, then `to_jpg.py`) to refresh `docs/screens/*.jpg`;
- saves the same set, small, in `docs/screens/archive/vX.Y.Z/`, and rebuilds the gallery `docs/SCREENSHOTS.md` with `tool/screens/gallery.mjs`;
- sets the README `Status` line to the `pubspec.yaml` version (`tool/sync-readme-status.mjs`);
- commits the result to `main` as `github-actions[bot]` (rebase and retry; if `main` refuses the push it opens a pull request instead, so it is never silently skipped). A release that changes nothing visual commits nothing.
It can be dispatched by hand with `docs_sync_only` and a scratch `docs_branch` to test without touching `main`.

CI (`tool/check-readme.mjs`) adds two pull request guards: the README roadmap must have a row naming the version in `pubspec.yaml`, and every file in `lib/ui/pages/` must be listed in `tool/screens/pages.txt` as `shown` or `not-shown` with a reason, so a new screen cannot ship unnoticed. `tool/screens/backfill.sh` renders past releases from their own tags into the archive; versions that could not be rendered are listed on the gallery page.

## Consequences
- The repository grows by about 0.2 to 0.5 MB per release (small JPEGs); the current set stays full size.
- The pictures are rendered from `main` after the release, not from the tagged commit, so they can include later merged changes; for a release PR that is the same code.
- A new screen still needs a test case written by a person; CI forces the decision, not the code.
- The bot push needs `contents: write` (already set) and no branch protection that blocks it; otherwise the pull request fallback applies.
