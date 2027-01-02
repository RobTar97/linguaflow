"""Turn the renders in .vite/sections into the sprites the public pages use.

    python scripts/pack-sections.py

Needs Pillow. Run scripts/render-sections.py first. Every sheet has two columns,
read top to bottom, then left to right. The printed size is one frame, which is
the width and height the page needs.
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC, OUT = ROOT / ".vite/sections", ROOT / "public/images/sections"
# name: (desktop frame width, phone frame width)
SHEETS = {"stuck": (420, 260), "class-mint": (240, 150), "class-coral": (240, 150), "class-mango": (240, 150)}
SHEETS |= {f"turn-{name}": (380, 230) for name in ("everyday", "play", "travel", "civic", "work", "feelings", "food", "culture")}
# One frame as its own picture: (sheet, frame, width)
STILLS = {"mint-puzzled": ("stuck", 1, 360), "mint-cheer": ("stuck", 19, 360)}


def frames(name):
    """All frames with the same crop: everything the character reaches, plus a margin."""
    images = [Image.open(path).convert("RGBA") for path in sorted((SRC / name).glob("*.png"))]
    boxes = [image.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox() for image in images]
    left, top = (min(box[i] for box in boxes) - 6 for i in (0, 1))
    right, bottom = (max(box[i] for box in boxes) + 6 for i in (2, 3))
    return [image.crop((left, top, right, bottom)) for image in images]


def save(image, path, quality):
    # Nearly invisible noise around the edges costs more than the character does.
    alpha = image.getchannel("A").point(lambda v: 0 if v < 10 else v)
    image.putalpha(alpha)
    clean = Image.composite(image, Image.new("RGBA", image.size), alpha.point(lambda v: 255 if v else 0))
    clean.save(path, quality=quality, alpha_quality=70, method=6)


def sheet(images, width, path):
    height, rows = round(width * images[0].height / images[0].width), len(images) // 2
    result = Image.new("RGBA", (width * 2, height * rows))
    for i, image in enumerate(images):
        result.paste(image.resize((width, height), Image.LANCZOS), (i // rows * width, i % rows * height))
    save(result, path, 76)
    return f"{width}x{height}"


OUT.mkdir(parents=True, exist_ok=True)
total = 0
for name, widths in SHEETS.items():
    images = frames(name)
    for width, tag in zip(widths, ("", "-small")):
        path = OUT / f"{name}{tag}.webp"
        size = sheet(images, width, path)
        print(f"{path.stat().st_size / 1024:6.1f} KiB  {len(images)} frames of {size}  {path.name}")
for name, (source, index, width) in STILLS.items():
    image = Image.open(sorted((SRC / source).glob("*.png"))[index]).convert("RGBA")
    image = image.crop(image.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox())
    size = (width, round(width * image.height / image.width))
    save(image.resize(size, Image.LANCZOS), OUT / f"{name}.webp", 84)
    print(f"{(OUT / f'{name}.webp').stat().st_size / 1024:6.1f} KiB  {size}  {name}.webp")
print(f"{sum(path.stat().st_size for path in OUT.glob('*.webp')) / 1024:.0f} KiB in total")
