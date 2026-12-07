#!/usr/bin/env bash
# Render the screenshots of every past release from its own tag into docs/screens/archive/<tag>/.
# Usage (repo root, Flutter and Pillow installed): tool/screens/backfill.sh [tag ...]   (default: every tag)
# Tags with no screens tool, or whose render fails, are listed in docs/screens/archive/NOT-RENDERED.txt.
set -uo pipefail
repo=$(git remote get-url origin)
root=$(pwd)
work=$(mktemp -d)
tags=("$@")
if [ ${#tags[@]} -eq 0 ]; then
  mapfile -t tags < <(git ls-remote --tags origin | awk '{print $2}' | sed 's#refs/tags/##' | grep -v '\^{}' | sort -V)
fi
mkdir -p docs/screens/archive
for tag in "${tags[@]}"; do
  [ -d "docs/screens/archive/$tag" ] && { echo "$tag: already archived"; continue; }
  dir="$work/$tag"
  git clone -q --depth 1 -b "$tag" "$repo" "$dir" || { echo "$tag clone failed" >> docs/screens/archive/NOT-RENDERED.txt; continue; }
  if [ ! -f "$dir/tool/screens/screens_test.dart" ]; then
    echo "$tag: no screens tool at this version" >> docs/screens/archive/NOT-RENDERED.txt
    continue
  fi
  ( cd "$dir" && flutter pub get >/dev/null 2>&1 && timeout 600 flutter test --update-goldens tool/screens/screens_test.dart >"$dir/render.log" 2>&1 )
  if ls "$dir"/tool/screens/goldens/*.png >/dev/null 2>&1; then
    python3 tool/screens/to_jpg.py --goldens "$dir/tool/screens/goldens" --archive "$tag"
  else
    echo "$tag: render failed ($(grep -m1 -E 'Error|error|Exception' "$dir/render.log" | cut -c1-120))" >> docs/screens/archive/NOT-RENDERED.txt
  fi
  rm -rf "$dir"
done
rm -rf "$work"
