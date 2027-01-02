# Working on Ask and Talk

Instructions for coding agents, and a fast start for people. Ask and Talk gives two people
a question worth asking in English, Polish or Japanese, with help for when they get stuck.
It is free and open source, and it has no accounts, tracking or AI at runtime.

Live: <https://linguaflow.witcherblade3.workers.dev>. Every merge to `main` deploys there.

## Where the project stands

- Released: **0.10.0** (2027-01-02). Newer work goes under "Unreleased" in
  [CHANGELOG.md](CHANGELOG.md).
- Content: 185 Talk questions in 12 kinds, 67 pair activities with 335 questions, 48 topics
  with 300 questions. Every level from A1 to C1 is covered in Talk, in every group of pair
  activities and in the topics.
- Public pages: 210, including a 30-minute lesson for each level and language, and six
  lists of 100 questions with translations.
- Open: Polish and Japanese need [review by native speakers](docs/CONTENT_GUIDE.md#review-status),
  levels need review by teachers, and the site needs Google Search Console and field
  performance data.
- Domain: `askandtalk.com` is the plan, but **nobody has bought it yet**. Use the `workers.dev`
  address until the maintainer says it is connected, then follow
  [the domain plan](docs/DEPLOYMENT.md#move-the-public-site-to-its-own-domain). Don't buy
  it, and don't promote the site before the move.

Update this section in the same pull request that changes it.

The project was called LinguaFlow until January 2027. Saved-data keys, the Worker, the pack
format and the repository keep `linguaflow` in their names. Renaming a key would delete what
people saved.

## Commands

```bash
npm install
npm run dev                          # rooms stay in the browser, no Cloudflare account
npm run check                        # everything CI runs, about two minutes
npx vitest run src/domain            # one folder of tests
npm run generate:japanese-readings   # after every Japanese edit
npm run preview:cloudflare           # the real Worker with live rooms
```

`npm run check` must pass before a pull request. Don't run two builds at once; they share
`dist/`.

## Where things are

| Path | What it holds |
|---|---|
| `src/content/` | Questions, activities and topics in three languages |
| `src/domain/` | Types and rules. No React, no browser APIs |
| `src/features/` | One folder per screen: setup, talk, pairs, explore, teacher, rooms |
| `src/workspace/` | Profile, routes and addresses. Add a screen in `address.ts` first |
| `src/platform/` | Browser storage, speech, sound and the room connection |
| `worker/` | API, rooms and request limits |
| `scripts/seo-static-pages.ts` | Every public page except the homepage body |
| `scripts/level-guides.ts` | Words for the lesson page of each level |
| `scripts/language-pages.ts` | Words for the teacher pages and the lists with translations |
| `scripts/landing/` | Homepage body and the stylesheets of the public pages |
| `scripts/brand/` | Exports the app icons, the link preview, and the README logo and buttons |
| `scripts/readme/` | Records the clips in the README and the guides |

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) before you move code between these. The
[glossary](docs/GLOSSARY.md) has the words to use in names, and the
[documentation index](docs/README.md) has everything else.

## Content rules

The full version is in [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md).

1. Every line exists in EN, PL and JA. Translate the intention, not the word order.
2. Never change a published `id`. It is part of an address and of saved progress.
3. A Talk kind has at least three questions at every level from its first one up to C1,
   ordered from easy to hard, and each contains the kind's `stem` word for word.
4. Example answers are short and sound like a person. Polish avoids gendered past forms
   about the speaker. Japanese uses です/ます in Talk and casual speech in pair activities.
5. After a Japanese edit, regenerate the readings and read the changed ones. The
   dictionary gets words like 十分間 wrong. Fix them in
   `scripts/japanese-reading-corrections.ts`, never in the generated file.
6. Don't write counts into code. The homepage and the lists take them from the content.

Example: to add “Do you like rain?”, put it in the `like` object of
`src/content/talk.json` with its level, the question and an answer in three languages,
then run `npm run generate:japanese-readings` and `npm run check`.

## Design rules

The full version is in [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

- Colors and fonts come from `src/styles/tokens.css`. No loose hex values elsewhere.
- Cobalt is for things said aloud, mint for answers and follow-ups.
- Phones first: tap targets of 44px or more, one main action in reach of the thumb.
- Public pages work without JavaScript. Motion is CSS and respects reduced motion.
- No labels above headings, no section numbers, no gradients, no stock-looking pictures.
- After a change to a screen that the README shows, run
  `python scripts/readme/record.py talk` (or `pairs`, `topics`, `lesson`, `class`, `home`).

## Performance rules

`npm run audit:performance` enforces the limits. Raise one only with the reason next to it.

- A screen downloads what it shows. Talk, Pairs and joining a room never load the topics:
  `load()` from `useTopicLibrary()` is called only by screens that need them.
- Start a screen's data together with its code, as `App.tsx` does for Talk and Pairs.
- The offline copy downloads after the first screen. Topic pictures are not in it; they
  are kept as people see them, and a missing one leaves its flat color.
- New homepage pictures need an AVIF version for phones and a WebP fallback.

## Live rooms

- In `RoomCoordinator`, read the request body before the room. Between reading the room and
  writing it, wait for storage only. Any other `await` lets another student's request in,
  and one of the two gets lost.
- The live connection carries every change. Ask the server again only when it is down.
- Count requests with the rate limiting bindings, never in a Durable Object. Storage
  writes are limited per day, and a flood would close every room.

## Security and privacy

- No analytics, no accounts, no recordings. Rooms expire after eight hours.
- Never commit keys, `.dev.vars` or real names. `npm run audit:secrets` checks.
- The content security policy allows only files from this site. Don't loosen it to add a
  service.

## Documentation rules

- Change the guide in the same pull request as the screen, command or format it describes.
- `scripts/docs.test.ts` fails on a broken link or a wrong count in the README or this
  file. Correct the document, not the test.
- The README is a visitor's first page: short text, one clip per section. Look at it on
  GitHub in light mode, dark mode and on a phone. More in
  [docs/GITHUB.md](docs/GITHUB.md#the-repository-page).
- Don't add files to the root folder if they can live in `docs/` or `.github/`.

## Git and releases

- Branch from `main`, one topic per pull request, squash merge. CI must pass and review
  comments must be resolved.
- Write commit titles and changelog lines for people who use Ask and Talk: say what changed
  for them.
- Add a line under "Unreleased" in the changelog for every visible change.
- A release needs the maintainer's decision. Then follow
  [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md): version in `package.json`,
  changelog heading, tag and GitHub release must match.
