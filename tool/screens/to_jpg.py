"""Turn the screens tool's PNG goldens into README pictures.

  python3 tool/screens/to_jpg.py                      full size into docs/screens/ (what the README shows)
  python3 tool/screens/to_jpg.py --archive v0.18.0    small copies into docs/screens/archive/v0.18.0/ (the gallery)
  --goldens DIR                                       read the PNGs from DIR (default tool/screens/goldens)

Run from the repo root after `flutter test --update-goldens tool/screens/screens_test.dart`
(tool/screens/render.sh does both). Needs Pillow: pip install pillow.
"""
import argparse
import glob
import os
import sys

from PIL import Image

parser = argparse.ArgumentParser()
parser.add_argument('--goldens', default='tool/screens/goldens')
parser.add_argument('--archive', metavar='TAG')
args = parser.parse_args()

src = sorted(glob.glob(os.path.join(args.goldens, '*.png')))
if not src:
    sys.exit(f'No goldens found in {args.goldens}. Run the screens test first.')

if args.archive:
    out, size, quality = f'docs/screens/archive/{args.archive}', (360, 800), 80
else:
    out, size, quality = 'docs/screens', None, 85
os.makedirs(out, exist_ok=True)
for path in src:
    name = os.path.basename(path)[:-4]
    image = Image.open(path).convert('RGB')
    if size:
        image = image.resize(size, Image.LANCZOS)
    image.save(f'{out}/{name}.jpg', quality=quality, optimize=True)
print(f'Wrote {len(src)} pictures to {out}')
