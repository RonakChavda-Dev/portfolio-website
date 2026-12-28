"""Convert the bundled fonts in assets/fonts to WOFF2 for self-hosting and
copy their OFL notices next to them. Also builds app/favicon.ico from the
supplied raster logo. Run with `npm run assets` (needs fonttools, brotli, Pillow)."""
from pathlib import Path
import shutil
from fontTools.ttLib import TTFont
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "fonts"
OUT = ROOT / "public" / "fonts"
OUT.mkdir(parents=True, exist_ok=True)

for ttf in ["WorkSans-Regular.ttf", "WorkSans-SemiBold.ttf", "Domine-Medium.ttf"]:
    font = TTFont(SRC / ttf)
    font.flavor = "woff2"
    font.save(OUT / ttf.replace(".ttf", ".woff2"))
for notice in ["OFL-WorkSans.txt", "OFL-Domine.txt"]:
    shutil.copyfile(SRC / notice, OUT / notice)

logo = Image.open(ROOT / "assets" / "Logo.png").convert("RGBA")
logo.save(ROOT / "app" / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("fonts and favicon written")
