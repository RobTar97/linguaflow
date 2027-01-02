"""Capture film.html frame by frame and encode the launch film.

    python scripts/film/render.py stills 30,120,400   # PNG frames in .vite/film/stills
    python scripts/film/render.py film                # public/media and the poster

Needs Playwright with Chromium, Pillow and ffmpeg, plus the output of picnic.py
and sound.py in .vite/film.
"""
import asyncio
import json
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / ".vite/film"
PAGES = 5
POSTER = 100
# The page asks for these folders; everything else comes from public/.
FOLDERS = {"3d": WORK / "3d", "styles": ROOT / "src/styles", "film": ROOT / "scripts/film"}


async def serve(route):
    top, _, rest = route.request.url.split("//film.test/", 1)[1].partition("/")
    file = FOLDERS[top] / rest if top in FOLDERS else ROOT / "public" / top / rest
    await (route.fulfill(path=file) if file.is_file() else route.fulfill(status=404))


async def capture(frames, folder):
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    queue = list(reversed(frames))
    async with async_playwright() as play:
        browser = await play.chromium.launch()

        async def worker():
            page = await browser.new_page(viewport={"width": 1920, "height": 1080})
            page.on("pageerror", lambda error: print("page:", error))
            await page.route("**/*", serve)
            await page.goto("http://film.test/film/film.html")
            await page.evaluate("ready")
            while queue:
                n = queue.pop()
                await page.evaluate("n => draw(n)", n)
                await page.screenshot(path=folder / f"{n:04d}.png")

        await asyncio.gather(*(worker() for _ in range(min(PAGES, len(frames)))))
        await browser.close()


def encode():
    cues = json.loads((WORK / "cues.json").read_text(encoding="utf8"))
    target = ROOT / "public/media/ask-and-talk.mp4"
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-framerate", str(cues["fps"]), "-i", str(WORK / "frames/%04d.png"),
        "-i", str(WORK / "mix.wav"), "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,"
        "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv",
        "-c:v", "libx264", "-preset", "veryslow", "-crf", "23", "-tune", "animation", "-profile:v", "high",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "-shortest", str(target)], check=True)
    poster = Image.open(WORK / f"frames/{POSTER:04d}.png").convert("RGB").resize((1280, 720), Image.LANCZOS)
    poster.save(ROOT / "public/images/launch-poster.webp", quality=82, method=6)
    print(f"{target.relative_to(ROOT)} {target.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    if sys.argv[1] == "stills":
        asyncio.run(capture([int(n) for n in sys.argv[2].split(",")], WORK / "stills"))
    else:
        total = json.loads((WORK / "cues.json").read_text(encoding="utf8"))["frames"]
        asyncio.run(capture(list(range(total)), WORK / "frames"))
        encode()
