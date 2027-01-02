"""Record the README clips from the running app.

    npm run preview:cloudflare                  # in another terminal
    python scripts/readme/record.py             # every clip
    python scripts/readme/record.py talk class  # only these

Each clip becomes three files in artifacts/readme: NAME.webp for computers,
NAME-tall.webp for phones and NAME-still.webp for people who prefer no motion.
The app is the real one. Captions and the finger come from stage.html.

Needs Playwright with Chromium and Pillow.
"""
import base64
import io
import re
import sys
from pathlib import Path

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "artifacts/readme"
SITE = "http://127.0.0.1:8787"
# A second address for the same server, so the student has separate storage.
SITE_2 = "http://localhost:8787"
STEP = 0.095  # seconds between frames while something moves
WIDE, TALL = (1280, 800), (720, 1280)
ENGLISH = "lang=EN&ui=EN&level=B1"
# Chromium blocks live connections from a framed local page. The real app is never framed.
FLAGS = ["--disable-features=LocalNetworkAccessChecks,LocalNetworkAccessChecksWebSockets"]


class Stage:
    """One browser page with the app in iframes, and the frames recorded from it."""

    def __init__(self, browser, tall, color, frames, prepare=(), dark=False, furigana=False):
        self.tall = tall
        size = TALL if tall else WIDE
        self.context = browser.new_context(
            viewport={"width": size[0], "height": size[1]}, has_touch=True, is_mobile=True,
            service_workers="block", locale="en-US")
        self.context.route(re.compile(r"/(app|en)/"), self.unframe)
        self.context.route(re.compile(r"/__stage/"), self.serve)
        for address in prepare:
            page = self.context.new_page()
            page.goto(address, wait_until="networkidle")
            if furigana:
                page.evaluate("""localStorage.setItem('linguaflow-japanese-reading-preferences',
                    JSON.stringify({ furigana: true, romaji: false }))""")
            page.close()
        self.page = self.context.new_page()
        self.page.on("pageerror", lambda error: print("page:", error))
        self.page.goto(f"{SITE}/__stage/stage.html")
        self.frames = {f["name"]: f for f in frames}
        self.page.evaluate("options => setStage(options)", {"color": color, "dark": dark, "tall": tall, "frames": frames})
        self.page.wait_for_load_state("networkidle")
        self.page.wait_for_timeout(1500)
        self.shots = []

    @staticmethod
    def serve(route):
        name = route.request.url.rsplit("/", 1)[1]
        route.fulfill(path=ROOT / ("src/styles/tokens.css" if name == "tokens.css" else f"scripts/readme/{name}"))

    @staticmethod
    def unframe(route):
        """The site refuses to be framed. Lift that here, in the recording only."""
        if route.request.resource_type != "document":
            return route.continue_()
        answer = route.fetch()
        blocked = ("x-frame-options", "content-security-policy")
        route.fulfill(response=answer, headers={k: v for k, v in answer.headers.items() if k not in blocked})

    def app(self, name="app"):
        return self.page.frame(name=name)

    def record(self):
        self.cast = self.context.new_cdp_session(self.page)

        def keep(event):
            self.shots.append((event["metadata"]["timestamp"], event["data"]))
            self.cast.send("Page.screencastFrameAck", {"sessionId": event["sessionId"]})

        self.cast.on("Page.screencastFrame", keep)
        self.cast.send("Page.startScreencast", {"format": "png"})

    def wait(self, seconds):
        self.page.wait_for_timeout(seconds * 1000)

    def say(self, text):
        self.page.evaluate("text => say(text)", text)

    def tap(self, selector, text=None, name="app", act=None):
        """Show a finger on the element, then press it."""
        target = self.app(name).locator(selector)
        target = (target.filter(has_text=text) if text else target).first
        box = target.evaluate(
            "e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] }")
        frame = self.frames[name]
        spot = [frame["x"] + box[0] * frame["scale"], frame["y"] + box[1] * frame["scale"]]
        self.page.evaluate("([x, y]) => finger('', x, y)", spot)
        self.wait(.1)
        self.page.evaluate("finger('near')")
        self.wait(.45)
        self.page.evaluate("finger('down')")
        self.wait(.16)
        act(target) if act else self.page.touchscreen.tap(*spot)
        self.wait(.12)
        self.page.evaluate("finger('')")

    def scroll(self, distance, seconds, name="app"):
        self.app(name).evaluate("""([distance, ms]) => new Promise(done => {
            document.documentElement.style.scrollBehavior = 'auto'
            const from = scrollY, start = performance.now()
            const move = now => {
                const t = Math.min(1, (now - start) / ms)
                scrollTo(0, from + distance * (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2))
                t < 1 ? requestAnimationFrame(move) : done()
            }
            requestAnimationFrame(move)
        })""", [distance, seconds * 1000])

    def now(self):
        return self.page.evaluate("Date.now()") / 1000

    def save(self, name, still):
        """Write the clip, and for the wide one the picture at the moment `still`."""
        end = self.now()
        self.cast.send("Page.stopScreencast")
        self.context.close()
        pictures, times = [], []
        for time, data in self.shots:
            picture = Image.open(io.BytesIO(base64.b64decode(data))).convert("RGB")
            if pictures and not ImageChops.difference(picture, pictures[-1]).getbbox():
                continue
            if len(times) > 1 and time - times[-1] < STEP:
                pictures[-1] = picture  # too soon: show the newer picture instead
                continue
            pictures.append(picture)
            times.append(time)
        if self.tall:
            pictures = [picture.resize((600, 1067), Image.LANCZOS) for picture in pictures]
        lengths = [round((b - a) * 1000) for a, b in zip(times, times[1:] + [end])]
        write(pictures, lengths, f"{name}{'-tall' if self.tall else ''}")
        if not self.tall:
            at = max(i for i, time in enumerate(times) if time <= still)
            pictures[at].save(OUT / f"{name}-still.webp", quality=86, method=6)


def write(pictures, lengths, name, quality=70):
    file = OUT / f"{name}.webp"
    pictures[0].save(file, save_all=True, append_images=pictures[1:], duration=lengths, loop=0,
                     quality=quality, method=6, minimize_size=True)
    print(f"{file.name}: {len(pictures)} frames, {sum(lengths) / 1000:.1f} s, {file.stat().st_size / 1024:.0f} KB")


def phone(path, tall):
    place = {"height": 750, "scale": 1.4, "x": 87, "y": 190, "radius": 46} if tall else \
        {"height": 770, "scale": .98, "x": 810, "y": 22, "radius": 34}
    return {"name": "app", "src": SITE + path, "width": 390, **place}


def talk(browser, tall):
    path = f"/app/?talk=like&{ENGLISH}"
    s = Stage(browser, tall, "var(--tint-4)", [phone(path, tall)], [SITE + path])
    s.say("Pick how the question starts.")
    s.record()
    s.wait(1.4)
    s.app().locator(".chips").evaluate("""e => e.scrollTo({ behavior: 'smooth',
        left: [...e.children].find(x => x.innerText.startsWith('What if')).offsetLeft - 150 })""")
    s.wait(.9)
    s.tap(".chips button", "What if")
    s.wait(1.5)
    s.say("Stuck? Borrow the first words.")
    s.tap("button", "Help me start")
    s.wait(1.9)
    still = s.now()
    s.say("Or read an example answer.")
    s.tap("button", "Example answer")
    s.wait(1.9)
    s.say("Too hard? Lower the level.")
    s.tap(".talk-count select", act=lambda e: e.select_option("A2"))
    s.wait(1.8)
    s.say("Answer, then take the next one.")
    s.tap("button.primary-button")
    s.wait(1.8)
    s.save("talk", still)


def pairs(browser, tall):
    path = "/app/?pair=1&group=everyday&deck=picnic-for-two&lang=JA&ui=EN&level=A1"
    s = Stage(browser, tall, "var(--tint-1)", [phone(path, tall)], [SITE + path], furigana=True)
    s.say("One phone, two people. A asks.")
    s.record()
    s.wait(2)
    s.say("B answers. Lost? Translate it.")
    s.tap("button", "Translation")
    s.wait(1.9)
    s.say("A listens, then asks more.")
    s.tap("button", "Ask more")
    s.wait(2)
    still = s.now()
    s.say("Next turn: B asks.")
    s.tap("button.primary-button")
    s.wait(1.9)
    s.save("pairs", still)


def topics(browser, tall):
    s = Stage(browser, tall, "var(--tint-2)", [phone("/app/?tab=topics", tall)], [f"{SITE}/app/?talk=1&{ENGLISH}"])
    s.say("48 topics for a longer talk.")
    s.record()
    s.wait(1.3)
    s.scroll(620, 1.5)
    s.wait(.4)
    s.scroll(-620, .9)
    s.say("Search for what you love.")
    s.tap("input", act=lambda e: e.focus())
    s.app().locator("input").first.press_sequentially("space", delay=130)
    s.wait(1.4)
    still = s.now()
    s.say("Open it and start talking.")
    s.tap(".topic-card-hitbox", "Space Exploration")
    s.wait(1.7)
    s.tap("dialog .primary-button, [role=dialog] .primary-button")
    s.wait(2.4)
    s.save("topics", still)


def lesson(browser, tall):
    s = Stage(browser, tall, "var(--tint-6)", [phone("/en/levels/a1/", tall)])
    s.say("A 30-minute lesson for each level.")
    s.record()
    s.wait(1.7)
    still = s.now()
    s.say("Follow the plan.")
    s.scroll(560, 1.3)
    s.wait(1.9)
    s.say("Ask the questions.")
    s.scroll(1020, 1.6)
    s.wait(1.7)
    s.say("Then pick a pair activity.")
    s.scroll(1520, 1.7)
    s.wait(1.9)
    s.save("lesson", still)


def room(browser, tall):
    teacher = {"name": "teacher", "src": f"{SITE}/app/?role=teacher", "width": 1180, "height": 985, "radius": 20,
               **({"scale": .56, "x": 30, "y": 172} if tall else {"scale": .62, "x": 64, "y": 146})}
    student = {"name": "student", "src": f"{SITE_2}/app/?role=student", "width": 390, "height": 720, "radius": 30,
               **({"scale": .7, "x": 224, "y": 748} if tall else {"scale": .848, "x": 860, "y": 146})}
    s = Stage(browser, tall, "var(--brand)", [teacher, student],
              [f"{SITE}/app/?talk=1&{ENGLISH}", f"{SITE_2}/app/?talk=1&{ENGLISH}"], dark=True)
    t, a = s.app("teacher"), s.app("student")
    # Inside a frame the student starts without settings, so choose the languages first.
    a.goto(f"{SITE_2}/app/?talk=1&{ENGLISH}", wait_until="networkidle")
    a.goto(student["src"], wait_until="networkidle")
    s.wait(1)
    a = s.app("student")
    s.say("The teacher opens a room.")
    s.record()
    s.wait(1.5)
    s.tap("button", "Create teaching room", "teacher")
    t.wait_for_selector(".room-code-card")
    code = re.search(r"[A-Z]{3}-\d{3,4}", t.locator(".room-code-card").inner_text())[0]
    s.wait(1.5)
    s.say("Students join with the code.")
    fields = a.locator(".join-room-card input, .room-form input")
    for i in range(fields.count()):
        fields.nth(i).press_sequentially("Aiko" if i == 0 else code, delay=70)
    s.tap(".join-room-card button[type=submit], .room-form button[type=submit]", name="student")
    a.wait_for_selector(".presentation-board")
    s.wait(1.6)
    s.say("Every screen moves together.")
    for _ in range(3):
        s.tap(".presentation-controls .primary-button", name="teacher")
        s.wait(1.9)
    s.save("class", s.now())


def home(browser, tall):
    """The homepage scene follows the scroll position, so each frame is exact."""
    if tall:
        return
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    page.goto(SITE, wait_until="networkidle")
    page.evaluate("document.documentElement.style.scrollBehavior = 'auto'")
    pictures = []
    for y in range(0, 2440, 44):
        page.evaluate("y => scrollTo(0, y)", y)
        page.wait_for_timeout(60)
        pictures.append(Image.open(io.BytesIO(page.screenshot())).convert("RGB").resize((960, 540), Image.LANCZOS))
    page.close()
    write(pictures, [1400] + [95] * (len(pictures) - 2) + [1800], "home")
    pictures[0].save(OUT / "home-still.webp", quality=86, method=6)


CLIPS = {"home": home, "talk": talk, "pairs": pairs, "topics": topics, "lesson": lesson, "class": room}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as play:
        chromium = play.chromium.launch(args=FLAGS)
        for clip in sys.argv[1:] or CLIPS:
            for shape in (False, True):
                CLIPS[clip](chromium, shape)
        chromium.close()
