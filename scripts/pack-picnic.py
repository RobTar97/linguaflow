"""Turn the Blender renders in .vite/picnic into the public WebP and AVIF files.

    python scripts/pack-picnic.py            write public/images/picnic
    python scripts/pack-picnic.py --preview  write a composite to .vite/picnic

Needs Pillow. Run scripts/render-picnic.py first.
"""
from pathlib import Path
import sys

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC, OUT = ROOT / ".vite/picnic", ROOT / "public/images/picnic"
LAYERS = ["clouds", "far", "mid", "near", "front"]
CAST = (.46, .11, .86, .68)  # same crop as render-picnic.py
WIDE, SMALL = 2240, 1120


def load(name):
    image = Image.open(SRC / f"{name}.png").convert("RGBA")
    # The closest plants sit in front of the focal plane.
    return image.filter(ImageFilter.GaussianBlur(image.width / 420)) if name == "front" else image


def frames():
    return [Image.open(p).convert("RGBA") for p in sorted((SRC / "cast").glob("*.png"))]


def preview():
    for i, actor in enumerate(frames()):
        base = None
        for name in LAYERS:
            layer = load(name)
            if base is None:
                base = Image.new("RGBA", layer.size, (196, 222, 255, 255))
            base.alpha_composite(layer)
            if name == "near":
                base.alpha_composite(actor, (round(CAST[0] * base.width), round((1 - CAST[3]) * base.height)))
        base.convert("RGB").save(SRC / f"preview-{i:02d}.jpg", quality=90)
    print(f"preview: {i + 1} frames, {base.size}")


def strip(images, width, path):
    """Two columns, read top to bottom, then left to right."""
    height = round(width * images[0].height / images[0].width)
    rows = len(images) // 2
    sheet = Image.new("RGBA", (width * 2, height * rows))
    for i, image in enumerate(images):
        # Keep a clear gutter so a scaled frame never shows its neighbour's edge.
        frame = image.resize((width, height), Image.LANCZOS).crop((4, 4, width - 4, height - 4))
        sheet.paste(frame, (i // rows * width + 4, i % rows * height + 4))
    # Nearly invisible shadow noise costs more than the characters do. Drop it.
    alpha = sheet.getchannel("A").point(lambda v: 0 if v < 10 else v)
    sheet.putalpha(alpha)
    clean = Image.composite(sheet, Image.new("RGBA", sheet.size), alpha.point(lambda v: 255 if v else 0))
    clean.save(path, quality=78, alpha_quality=60, method=6)
    return clean


def phone(image, name):
    """Phones get AVIF, about a third smaller. The WebP stays for older browsers."""
    image.save(OUT / f"{name}-small.avif", quality=45, speed=2)


def pack():
    OUT.mkdir(parents=True, exist_ok=True)
    for name in LAYERS:
        image = load(name)
        for width, tag in ((WIDE, ""), (SMALL, "-small")):
            size = (width, round(width * image.height / image.width))
            sized = image.resize(size, Image.LANCZOS)
            sized.save(OUT / f"{name}{tag}.webp", quality=82, alpha_quality=90, method=6)
            if tag:
                phone(sized, name)
    cast = frames()
    strip(cast, 760, OUT / "cast.webp")
    phone(strip(cast, 480, OUT / "cast-small.webp"), "cast")
    for path in sorted((SRC / "props").glob("*.png")):
        Image.open(path).convert("RGBA").resize((420, 420), Image.LANCZOS).save(
            OUT / f"prop-{path.stem}.webp", quality=84, alpha_quality=90, method=6)
    for path in sorted(OUT.glob("*.*")):
        print(f"{path.stat().st_size / 1024:7.1f} KiB  {Image.open(path).size}  {path.name}")


preview() if "--preview" in sys.argv else pack()
