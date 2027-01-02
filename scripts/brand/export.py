"""Draw the app icons, the link preview and the README graphics from the logo.

    python scripts/brand/export.py icons     # public/icon-*.png and apple-touch-icon.png
    python scripts/brand/export.py readme    # README logo and buttons, and the color sheet
    npm run preview:cloudflare               # in another terminal
    python scripts/brand/export.py preview   # public/og-image-v4.jpg and the GitHub banner

public/favicon.svg is the logo and logo-on-dark.svg is the version for dark and
cobalt backgrounds. app-icon.svg keeps the same paths inside the area every phone
shows. Edit the three together.

Needs Playwright with Chromium and Pillow.
"""
import io
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
ICONS = {"icon-192.png": 192, "icon-512.png": 512, "apple-touch-icon.png": 180}
PREVIEWS = ("public/og-image-v4.jpg", "artifacts/ask-and-talk-github-banner.jpg")
# The homepage scene without its buttons, with a larger logo.
PREVIEW_CSS = """
    .home-header nav, .menu-button, .story a.button, .story .button-quiet, .scroll-cue, .story h1 + p { visibility: hidden !important }
    .home-header .brand { font-size: 1.9rem !important; translate: 40px 34px }
    .story h1 { translate: 40px 72px }
"""


def icons(browser):
    drawing = (ROOT / "scripts/brand/app-icon.svg").read_text(encoding="utf8")
    for name, size in ICONS.items():
        page = browser.new_page(viewport={"width": size, "height": size})
        page.set_content(f"<style>body{{margin:0}}svg{{display:block;width:{size}px}}</style>{drawing}")
        picture = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
        picture.quantize(64).save(ROOT / "public" / name, optimize=True)
        page.close()


def preview(browser):
    page = browser.new_page(viewport={"width": 1280, "height": 640}, reduced_motion="reduce")
    page.goto("http://127.0.0.1:8787/", wait_until="networkidle")
    page.add_style_tag(content=PREVIEW_CSS)
    page.wait_for_timeout(400)
    picture = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
    for file in PREVIEWS:
        picture.save(ROOT / file, quality=88, optimize=True, progressive=True)


def readme(browser):
    """GitHub strips CSS from Markdown, so the styled parts of the README are pictures."""
    page = browser.new_page(viewport={"width": 1280, "height": 900}, device_scale_factor=2)
    # Opening the file, not setting its content, lets it load the font and the logo.
    page.goto((ROOT / "scripts/brand/readme.html").as_uri())
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(300)
    for item in page.query_selector_all("[data-file]"):
        picture = Image.open(io.BytesIO(item.screenshot(omit_background=True)))
        target = ROOT / "artifacts/readme" / item.get_attribute("data-file")
        if target.stem == "colors":
            picture.convert("RGB").save(target, quality=86, method=6)
        else:
            picture.save(target, lossless=True, method=6)
        print(target.name, picture.size, f"{target.stat().st_size // 1024} KB")


if __name__ == "__main__":
    with sync_playwright() as play:
        chromium = play.chromium.launch()
        {"icons": icons, "preview": preview, "readme": readme}[sys.argv[1]](chromium)
        chromium.close()
