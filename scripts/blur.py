"""Tiny previews of the site's photos, shown blurred until each one has loaded.
Run it again after adding or changing a photo: python3 scripts/blur.py
Writes src/data/blur.json (file name -> data URI). Needs Pillow."""
import base64, io, json, pathlib
from PIL import Image, ImageFilter

root = pathlib.Path(__file__).resolve().parent.parent
out = {}
for f in sorted((root / 'src/assets/media').glob('*.jpeg')):
    im = Image.open(f).convert('RGB')
    im.thumbnail((20, 20), Image.LANCZOS)
    b = io.BytesIO()
    im.filter(ImageFilter.GaussianBlur(0.6)).save(b, 'webp', quality=40, method=6)
    out[f.stem] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
(root / 'src/data/blur.json').write_text(json.dumps(out, indent=1) + '\n')
print(len(out), 'previews,', sum(map(len, out.values())), 'bytes')
