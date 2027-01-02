# Visual asset guide

Ask and Talk keeps generated illustrations, application captures, icons, and
sound cues separate so contributors can review provenance and avoid presenting
concept artwork as product evidence.

## Asset classes

| Class | Location | Rule |
|---|---|---|
| Product captures | `artifacts/` | Capture from the real application at the documented viewport. Do not retouch controls or invent states. |
| Clips | `artifacts/readme/` | Record them with `scripts/readme/record.py`. See [README clips](#readme-clips). |
| README graphics | `artifacts/readme/logo*`, `button-*`, `colors` | Draw them in `scripts/brand/readme.html` and export with `scripts/brand/export.py readme`. The logo has a version for dark mode. |
| Public illustrations | `public/images/` | No embedded text, flags as language shorthand, third-party marks, or unlicensed characters. Record how the image was produced. |
| Topic pictures | `public/images/topics/` | One picture per topic and category, in the shared toy style. See [Topic and category pictures](#topic-and-category-pictures). |
| Logo | `public/favicon.svg`, `public/logo-on-dark.svg` | Hand-written SVG. See [Logo](#logo). |
| Install icons | `public/icon-*.png`, `public/apple-touch-icon.png` | Export from `scripts/brand/app-icon.svg` with `scripts/brand/export.py icons`. |
| Social preview | `public/og-image-v4.jpg` | The homepage scene at 1280 × 640, safe for a centered social crop. Update metadata and documentation together. |

## Logo

The logo is a lowercase “a” built from the site's two speech bubbles. Cobalt bends over
mint and makes the stem. Mint is the bowl, with one sharp corner and the characters' eyes. There are three paths on a 64 × 64 grid, in `--brand`,
`--mint` and `--ink`.

| File | Use |
|---|---|
| `public/favicon.svg` | Browser tab, page headers, the app |
| `public/logo-on-dark.svg` | Dark and cobalt backgrounds, with a white stem |
| `scripts/brand/app-icon.svg` | Source of the app icons, inside the area every phone shows |

Write the name in one color, “Ask and Talk”, with a small “and”. Don't shorten it to
“A&T”. Don't tilt the logo, outline it or add a gradient, and never redraw it with an image generator. After a change, run
`python scripts/brand/export.py icons`, then `readme` and `preview`.

## Picnic scene and activity props

Everything in `public/images/picnic/` is rendered from original geometry in
[`scripts/render-picnic.py`](../scripts/render-picnic.py) with Blender 5.2 and
Cycles (rendered 2027-01-01). The script uses no downloaded models, textures,
fonts or generated images, so the results are covered by the repository's MIT
License.

| Files | Use |
|---|---|
| `clouds`, `far`, `mid`, `near`, `front` | Homepage depth layers, 2240 × 1260 |
| `cast` | 30 frames of the two characters in two columns |
| `*-small` | The same files for screens up to 640 pixels wide |
| `prop-{group}` | Homepage cards and the pair-practice chooser, 420 × 420 |

[Rebuild instructions](LANDING_PAGE.md#rebuild-the-images) are in the landing-page
guide. These images are decorative and use empty alternative text.

`public/images/sections/` comes from the same set of characters and objects, rendered
with EEVEE by [`scripts/render-sections.py`](../scripts/render-sections.py)
(2027-01-01) under the same license. `stuck`, `class-*` and `turn-*` are sprite sheets in
two columns. `mint-cheer` and `mint-puzzled` are single frames for the app, page endings
and the error page.

## Topic and category pictures

Every picture belongs to the world of the homepage scene: small toy objects, and
the blue and mint speech bubbles instead of people. There are no human figures,
so nothing suggests that one nationality speaks one language.

The pictures were generated for Ask and Talk on 2027-01-01 with the built-in image
tool of OpenAI's Codex CLI. The only reference images were our own Blender
renders: the six activity props and the homepage scene. The exact wording is in
the repository:

| File | Contents |
|---|---|
| [`scripts/topic-art/style.txt`](../scripts/topic-art/style.txt) | The style shared by every picture |
| [`scripts/topic-art/sheets.json`](../scripts/topic-art/sheets.json) | What each picture shows, six per sheet |
| [`scripts/topic-art/pack.py`](../scripts/topic-art/pack.py) | Cuts the sheets and writes the files below |

| Output | Size | Use |
|---|---|---|
| `art-{atlas}-{index}.webp` | 440 × 440, transparent | The app, on a tint that follows the category |
| `art-{atlas}-{index}.jpg` | 960 × 504 | Public topic pages and link previews |
| `category-{index}.webp` | 240 × 240, transparent | The category list |

`{atlas}` and `{index}` are the `atlas` and `artIndex` of the topic. A test checks
that every topic has a picture of its own.

To add or replace a picture:

1. Describe it in `sheets.json`. Use one clear idea and two to four large objects.
2. Generate a 3 × 2 sheet at 1536 × 1024 with a transparent background. Send
   `style.txt`, the six descriptions, and `public/images/picnic/` as references.
3. Look at it at 48 pixels wide. Reject brand-like stripes, recognizable
   products, letters, flags and extra limbs.
4. Put the sheets in one folder and run `python scripts/topic-art/pack.py folder`.

`public/images/ask-and-talk-class-720.webp` and `-1200.webp` on the teachers page
were made the same way: Blue stands at a board with three circles and teaches a
mint, a yellow and a red speech bubble.

## README clips

The README and the guides show the real app in motion.
[`scripts/readme/record.py`](../scripts/readme/record.py) opens it in Chromium, taps
through a short scene and writes three files per clip:

| File | Shown to |
|---|---|
| `{clip}.webp`, 1280 × 800 | Computers |
| `{clip}-tall.webp`, 600 × 1067 | Screens up to 600 pixels wide |
| `{clip}-still.webp` | People whose system asks for reduced motion |

`home` is the homepage scene at 960 × 540 and has no tall version.

```bash
npm run preview:cloudflare               # in another terminal
pip install playwright pillow
python -m playwright install chromium
python scripts/readme/record.py talk     # or every clip, without a name
```

To change a scene, edit its function in `record.py`. Keep one caption per step, leave
each step on the screen for about two seconds, and keep a clip under 1.5 MB. Scrolling
costs the most. Rooms in a clip are local, and the student is fictional.

## Product capture specification

Use a clean local Worker build with seeded, fictional names only.

- Desktop: 1440 × 1000.
- Mobile: 390 × 844.
- Browser zoom: 100%.
- Capture light mode with sound state visible when relevant.
- Never include real room codes, learner identities, tokens, console output, or
  browser extensions.
- Preserve the entire viewport; crop only outside the viewport frame.
- Use factual alt text that names the screen and visible task.

The three captures in use are the language setup, Teacher Studio and a guided room on a
student’s phone. Everything else is a clip.

## Contribution and optimization rules

1. Use lowercase kebab-case filenames and add `-v2`, `-v3`, and so on instead
   of silently overwriting a public illustration.
2. Keep public raster images below 600 KiB unless the performance budget and
   rationale are deliberately updated.
3. Supply intrinsic width and height for every HTML image.
4. Give informative images localized alt text; decorative images use an empty
   alt or an equivalent accessible-name strategy.
5. Record the source, generator or capture procedure, date, final prompt when
   applicable, and any reference assets.
6. Confirm the contributor has the right to release the asset under the
   repository license. Do not submit classroom photos or personal data.
7. Run `npm run check`, which validates SEO output and image budgets.
