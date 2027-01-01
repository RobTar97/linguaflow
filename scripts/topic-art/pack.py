"""Cut the generated picture sheets into one file per topic and category.

    python scripts/topic-art/pack.py path/to/sheets

Each sheet is a 3 x 2 grid on a transparent background, named after its key in
sheets.json. Later sheets replace earlier pictures with the same name. Needs Pillow.
Writes to public/images/topics:

    art-{atlas}-{index}.webp   440 x 440, transparent, used by the app
    art-{atlas}-{index}.jpg    960 x 504, on a flat tint, used by public pages and link previews
    category-{index}.webp      240 x 240, transparent
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
ROOT = HERE.parents[1]
OUT = ROOT / "public/images/topics"
TINT = re.search(r"--brand-soft: (#\w{6})", (ROOT / "src/styles/tokens.css").read_text(encoding="utf8"))[1]


def gap(alpha, near):
    """The emptiest column near a grid line: generated pictures don't sit exactly in their cells."""
    columns = alpha.resize((alpha.width, 1), Image.BOX)
    return min(range(near - 70, near + 71), key=lambda x: (columns.getpixel((x, 0)), abs(x - near)))


def subjects(sheet):
    # Generated transparency is never perfectly clean: drop the faint haze.
    alpha = sheet.getchannel("A").point(lambda a: 0 if a < 24 else min(255, round((a - 24) * 255 / 228)))
    sheet.putalpha(alpha)
    for row in range(2):
        half = sheet.crop((0, row * sheet.height // 2, sheet.width, (row + 1) * sheet.height // 2))
        mask = half.getchannel("A").point(lambda a: 255 if a > 40 else 0)
        edges = [0, gap(mask, sheet.width // 3), gap(mask, sheet.width * 2 // 3), sheet.width]
        for left, right in zip(edges, edges[1:]):
            box = mask.crop((left, 0, right, half.height)).getbbox()
            yield half.crop((left + box[0], box[1], left + box[2], box[3]))


def fit(picture, width, height):
    scale = min(width / picture.width, height / picture.height)
    return picture.resize((round(picture.width * scale), round(picture.height * scale)), Image.LANCZOS)


def place(picture, size, background=(0, 0, 0, 0)):
    canvas = Image.new("RGBA", size, background)
    canvas.alpha_composite(picture, ((size[0] - picture.width) // 2, (size[1] - picture.height) // 2))
    return canvas


def main(folder):
    pictures = {}
    for key, cells in json.loads((HERE / "sheets.json").read_text(encoding="utf8")).items():
        sheet = Image.open(Path(folder) / f"{key}.png").convert("RGBA")
        pictures.update(zip(cells, subjects(sheet)))
    for name, picture in pictures.items():
        kind, index = name.split("-")
        if kind == "c":
            place(fit(picture, 232, 232), (240, 240)).save(OUT / f"category-{index}.webp", quality=76, alpha_quality=80, method=5)
            continue
        place(fit(picture, 430, 430), (440, 440)).save(OUT / f"art-{name}.webp", quality=76, alpha_quality=80, method=5)
        place(fit(picture, 800, 440), (960, 504), TINT).convert("RGB").save(
            OUT / f"art-{name}.jpg", quality=84, optimize=True, progressive=True)
    print(len(pictures), "pictures")


if __name__ == "__main__":
    main(sys.argv[1])
