# Releasing

## Cut a release
1. Make sure `main` is green.
2. Bump `version:` in `pubspec.yaml` (`0.2.0+2`: the name, then the build number, which must always go up).
3. Move the `[Unreleased]` notes in `CHANGELOG.md` under the new version with today's date.
4. Update `README.md` in the same pull request: the `> **Status: vX.Y.Z**` line, the page table if a page changed, and the roadmap. CI (`tool/check-readme.mjs`) fails the pull request if the README or the changelog names a different version from `pubspec.yaml` ([ADR 0015](adr/0015-readme-version-check.md)).
5. Add any new screen to `tool/screens/screens_test.dart` and to `tool/screens/pages.txt` (CI fails for an unlisted page). The screenshots themselves are automatic: after the release is published, the **docs-sync** job re-renders every picture from the code, keeps this version's set in `docs/screens/archive/vX.Y.Z/`, rebuilds the gallery at `docs/SCREENSHOTS.md`, syncs the README Status line, and commits it all to `main` ([ADR 0016](adr/0016-release-docs-sync.md)). To preview locally run `tool/screens/render.sh`.
6. Merge that as a `chore: release v0.2.0` pull request.
7. On the merge to `main`, the **Release** workflow sees a version with no tag yet. It tests, builds the signed APK, tags the commit `v0.2.0` and publishes it under Releases.

Merges that do not change the version release nothing. The tag is made by CI, never by hand, so every release is built from a commit that passed CI.

## Signing
Android only installs an update over an existing app if both are signed with the same key. Lose the key and every phone has to uninstall (and lose its data) to get the next version, so the key is kept in two places off GitHub.

The workflow needs two repository secrets (Settings → Secrets and variables → Actions):

| Secret | What |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | The release keystore (`pantry-release.jks`), base64 encoded. |
| `ANDROID_KEYSTORE_PASSWORD` | Its password (store and key share it; the key alias is `pantry`). |

If either is missing, the Release workflow stops at its first step with an error saying so. It never falls back to a debug key.

To build a signed APK locally:

```sh
PANTRY_KEYSTORE_PATH=/path/to/pantry-release.jks PANTRY_KEYSTORE_PASSWORD=… flutter build apk --release --split-per-abi --target-platform android-arm64
```
