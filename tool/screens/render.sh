#!/usr/bin/env bash
# Re-render every README screenshot from the current code, and archive this version's set. Run from the repo root.
# The release workflow runs this after each release; run it by hand to preview.
set -euo pipefail
version=$(grep -E '^version:' pubspec.yaml | sed -E 's/version:[[:space:]]*([^+]+).*/\1/')
rm -rf tool/screens/goldens
flutter test --update-goldens tool/screens/screens_test.dart
python3 tool/screens/to_jpg.py
python3 tool/screens/to_jpg.py --archive "v${version}"
node tool/screens/gallery.mjs
