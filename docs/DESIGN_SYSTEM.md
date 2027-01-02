# Design system

![The palette: cobalt for questions and actions, mint for answers and follow-ups, ink for text, a pale blue canvas and six soft tints behind pictures](../artifacts/readme/colors.webp)

One file holds the fonts, type sizes and colors for the whole product:
[`src/styles/tokens.css`](../src/styles/tokens.css). The app imports it, and the
homepage and every generated topic page inline the same file at build time. Change
a value there and it changes everywhere.

## Rules

1. Use a token. Don't add hex colors or font names to component styles.
   `src/styles/tokens.test.ts` fails the build if `app.css` does.
2. Pick a color by its role, not by how it looks.
3. Never use color as the only signal. Pair it with a label, icon or shape.
4. Write labels in sentence case. Uppercase hurts Polish diacritics and does
   nothing in Japanese. The room code is the one exception.

## Type

**Rubik** sets all Latin text. Its softly squared letters match the speech-bubble
characters, and it covers every Polish letter (ą ć ę ł ń ó ś ź ż). It is one variable font under the SIL Open Font License, served from
`public/fonts/`, so no visitor contacts a font service. Latin and Latin Extended
are separate files; browsers fetch the second only when a page uses Polish
letters.

**Japanese** uses the reader's own system font: Hiragino Sans, Noto Sans JP,
BIZ UDPGothic or Meiryo. A Japanese web font costs megabytes, which is a poor
trade on a phone in a classroom.

| Token | Size | Use |
|---|---:|---|
| `--text-xs` | 13px | Labels, badges, counts. Nothing smaller. |
| `--text-sm` | 15px | Supporting text, buttons, list items |
| body | 16px | Reading text and form fields |
| `--text-md` | 17px | Emphasized body text |
| `--text-lg` | 20px | Card titles |
| `--text-xl` | 24px | Section titles |
| `--text-2xl` | 30px | Screen titles |

Sizes are in `rem`, so they follow the reader's browser setting. Large questions
and homepage headlines use `clamp()` on top of this scale.

| Weight | Use |
|---:|---|
| 400 | Body |
| 500 | Quiet emphasis |
| 600 | Buttons, labels, `strong` |
| 700 | Headings |

Headings use `-0.02em` letter spacing and slightly wider word spacing. Japanese
text resets both and breaks lines between phrases where the browser supports it.

## Color

| Role | Tokens | Meaning |
|---|---|---|
| Cobalt | `--brand`, `--brand-dark`, `--brand-line`, `--brand-soft`, `--brand-subtle` | Actions, selection, focus, speaker A |
| Mint | `--mint`, `--mint-soft`, `--mint-ink` | Speaker B, follow-up cards, success |
| Coral | `--danger`, `--danger-soft`, `--danger-ink` | Errors only |
| Mango | `--warn`, `--warn-soft`, `--warn-ink` | Warnings only |
| Neutrals | `--ink`, `--ink-2`, `--ink-3`, `--canvas`, `--surface`, `--surface-muted`, `--border`, `--border-strong` | Text, backgrounds, edges |

Pictures sit on the flat tints `--tint-1` to `--tint-6`. Each topic category has a
fixed tint, set in `src/ui/categoryTint.ts` for the app and the public pages.

The neutrals carry a trace of cobalt, so greys and blues read as one family. The
Blender scene and topic illustrations may use any color; the interface around
them may not.

### Contrast

Text needs at least 4.5:1 and control edges at least 3:1.

| Pair | Ratio |
|---|---:|
| `--ink` on `--canvas` | 15.9 |
| `--ink-2` on `--canvas` | 7.6 |
| `--ink-3` on `--canvas` | 5.4 |
| `--brand` on `--canvas` | 6.2 |
| White on `--brand` | 6.6 |
| `--mint-ink` on `--mint-soft` | 6.7 |
| `--border-strong` on `--canvas` | 3.3 |

`src/styles/tokens.test.ts` recalculates these pairs, so a palette change that
makes text hard to read fails the checks.

## Examples

```css
/* Yes: says what the color is for, and follows the palette. */
.follow-up { color: var(--mint-ink); background: var(--mint-soft); }

/* No: a one-off green at a one-off size. */
.follow-up { color: #0b6b4f; font-size: 12px; }
```

## Public pages

Every page opens on a full-width band in one flat color, and the main picture stands
on it without a frame, border or shadow. After the band:

- Headings speak for themselves. No small label above them and no section numbers.
- Cobalt bubbles are for something you say out loud, such as a topic's main question.
- Cards and tiles have 16px corners and either a color or a border, not both.
- Use the shared `.wall` tiles for topics, so a topic looks the same everywhere.
- Body text stays under 70 characters per line.

## Navigation

- The app has four places: Talk, Pairs, Topics and Class. They sit at the bottom on
  phones and at the top on wider screens, with the same names and order.
- Settings have one entry, the chip with the language and level. Don't add a second place
  to change either.
- Help with an answer uses `AnswerHelp`, so the same four buttons appear everywhere.
- Each screen has one filled cobalt button: the next step.
- Everything you can tap is at least 44px high. Hover effects go inside
  `@media (hover: hover)`, because on a touch screen they stick after a tap.
- A swipe always has a visible button that does the same.

## Before you open a pull request

- Look at the change in English, Polish and Japanese, at 320px and 1440px wide, and once on a real phone.
- Polish labels run longest. Let them wrap; don't cut them off.
- Run `npm run check`. The budgets, gzipped, are 13 KiB for the app's CSS, 7 KiB for a public page's and 64 KiB for fonts.
