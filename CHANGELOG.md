# Changelog

All notable project changes are documented here.

## Unreleased

### Changed

- LinguaFlow is now called Ask and Talk, and has a new logo. Many other language apps were
  called LinguaFlow. Saved words, notes, rooms and links keep working.
- The project page on GitHub shows the logo, where to start, and one question in all three
  languages. The documents match how the site runs today.

## 0.10.0 — 2027-01-02

A full review of the code, the security, how people find the site and how it is described.

### Added

- 100 Polish or Japanese questions with English next to them, for people who aren't ready to
  do without. The same lists exist for Polish and Japanese speakers, in three languages and
  sorted from A1 to C1. Japanese has romaji.
- The page for teachers in Polish and Japanese. All three now say what a lesson looks like,
  what it costs and what happens to students' names.
- Teachers can take a name out of a room, for example a joke or a guest.
- “Delete my data” under “Your data” removes everything from a shared or school computer.
- “Your data” in Polish and Japanese, and the messages about connection and updates.
- A screen with a reload button when part of the app doesn't download. It used to stay empty.

### Fixed

- When a whole class joined at the same moment, most names disappeared from the room. In a
  test with 29 students only 6 were left. Now everyone stays.
- Students can leave a room without a connection, or after it has expired.
- A phone that slept or changed networks notices that its live connection is gone and gets
  a new one.
- Rooms ask the server for news only when the live connection is down. A school behind one
  address no longer runs into the request limit.
- The app works when the browser refuses to save anything, as some private windows do.
- “Copied” appears only when something was copied. Otherwise the text is shown for copying.
- Joining a full room says that it is full.
- One student can no longer block the teacher by sending many requests from the school
  network, and a flood of requests no longer uses up the storage writes that rooms need.
- Adding learner data from a file never removes your own notes.
- A broken or harmful topic pack can't freeze the page or stop topics from opening.
- Pictures in topic packs are visible on the live site.

### Changed

- Room codes have four digits, such as KTM-4825, which makes them much harder to guess.
  Codes with three digits still work.
- Page titles say how many questions there are, in which language and for which level.
- The homepage says at the top that LinguaFlow is free and has no accounts.
- The “About” page is shorter and says what still needs checking by native speakers.

## 0.9.1 — 2027-01-02

LinguaFlow has a new logo, drawn from the site's own speech bubbles.

### Changed

- The logo is an L shaped like a speech bubble, with Mint inside it. It is on every page,
  the app icon, the link preview, the film and the README clips.
- The name is written in one color.

## 0.9.0 — 2027-01-02

Everyone gets questions at their own level now, from a first sentence to a debate, and the
app downloads less on a phone.

### Added

- 77 more Talk questions, 185 in total, and three new kinds: “Do you like…?”, “Can you…?”
  and “Is it ever right to…?”. Every kind now has questions at each level it covers.
- Seven more pair activities, so every group has something for every level from A1 to C1.
  There are 67 activities with 335 questions.
- A 30-minute lesson for each level in all three languages, such as `/en/levels/a1/`, with
  a plan, tips for whoever leads it, and matching questions, activities and topics.
- Change your level on the Talk card itself. Links can carry a level too, such as
  `/app/?talk=what-if&level=A2`.
- The README and the guides show each part of the app in a short clip, with a tall version
  for phones and a still one for people who prefer less motion.
- `AGENTS.md`, a one-page start for coding agents and new contributors.

### Changed

- **Start conversation** stays on the screen while you look through a topic. On phones it
  was two screens further down.
- Kinds of question that fit your level come first in Talk.
- Talk, Pairs and shared practice links show their first question sooner on slow phones,
  and the homepage downloads about a third less there.
- The offline copy is 1.4 MB instead of 2.3 MB and downloads after the first screen. Topic
  pictures are kept once you have seen them.
- Romaji is spelled the way people type it: “sanpo” and “shinpai” instead of “sampo” and
  “shimpai”.

### Fixed

- Japanese with furigana breaks between phrases, so “か？” no longer ends up alone on a line.
- Vocabulary in the topic panel no longer breaks in the middle of a word on tablets.
- “Have you ever swum in the sea in winter?” is an A2 question, not A1.

## 0.8.0 — 2027-01-02

Getting to a question now takes one tap, and the app and the public pages are built for a
phone first.

### Added

- **Talk.** Nine ways to start a question, from “What’s your favourite…?” to “What if…?”,
  with 108 questions in English, Polish and Japanese. Each has a level, three ways to
  begin an answer and an example.
- Two more groups of pair activities, Food & home and Music, film & books, for a total of
  60 activities with 300 questions.
- A page for each kind of question in all three languages, such as
  `/en/questions/what-if/`.
- Listen: hear a question read aloud by a voice installed on the device. The button only
  appears when the device has one.
- Swipe left and right to move between questions.
- A menu on phones for the public pages. It works without JavaScript.
- A homepage section with the nine kinds of question.

### Changed

- The app has four tabs: Talk, Pairs, Topics and Class. On phones they sit at the bottom
  of the screen. The browser's Back button returns to the previous screen, and every
  screen has its own address.
- Language, level, interface language, sound and Japanese readings are in one place and
  change at once.
- The same four kinds of help sit under every question: Help me start, Example answer,
  Translation and Ask more.
- Every topic is available in every language pair. Before, each topic belonged to one.
- Topic search, level and category are on the page instead of in a filter panel.
- Topic pages show their vocabulary in all three languages and keep the practice button
  in reach on phones.
- The homepage takes less scrolling.
- Japanese readings are stored in a more compact format.

### Fixed

- On the homepage, the town hall no longer covers part of “Community decisions” on wide
  screens.

## 0.7.0 — 2027-01-01

The homepage keeps telling its story below the picnic, and every public page now looks
like part of it.

### Added

- Two more scroll-driven scenes on the homepage. "Stuck?" opens as Mint's next speech
  bubble and shows the practice card step by step, and a class scene shows one question
  on a board and three phones that change together.
- Activity objects on the homepage turn in 3D as you scroll past them.
- A level filter on the topic lists. It works without JavaScript.
- A shared footer with every way to practise, and links to the same topic in the other
  two languages.
- `scripts/render-sections.py` and `scripts/pack-sections.py` rebuild the new characters
  and objects.

### Changed

- Topic pages, topic lists, the teacher guide, About, Privacy and the error page follow
  the homepage: flat color bands, the topic's picture without a frame, and the main
  question in a speech bubble. Topic lists show all 48 pictures.
- The homepage shows a picture for each of the twelve categories and ends where it
  started, at the picnic.
- Headers and footers of Polish and Japanese pages are translated, and so are the parts
  of speech in their vocabulary tables.
- Setup and the room form greet people with Mint.
- The CSS budget has separate limits for the app and for public pages, which are never
  loaded together.

### Removed

- The row of statistics and the separate list of roles on the homepage. The scenes they
  described link to the same places.

## 0.6.0 — 2027-01-01

Pair practice doubles in size, the homepage tells its story as you scroll, and getting
started takes one screen. This release also replaces every picture, adds a launch film
and clears all known dependency vulnerabilities.

### Added

- 24 more pair activities in English, Polish and Japanese, for a total of 48 in six
  groups with 240 questions. Feelings & friends and Work & study are new.
- An activity chooser with level filter, random pick and finished marks, links to
  a single activity, a recap after the last turn, and arrow-key navigation.
- Follow-up cards that suggest one more question for the listener, in pair
  practice and in self-paced sessions.
- A scroll-driven picnic scene on the homepage, rendered in Blender from original
  geometry and animated with CSS only. It has a complete static version for
  reduced motion and older browsers, and scripts to rebuild it.
- A 26-second launch film in the same style, with the app's real card, voices in all
  three languages and captions. Its full source is in `scripts/film/`.
- Facilitation guides for all 48 topics, private notes, vocabulary bookmarks,
  printable lessons, and import and export of a learner's own data as JSON.
- Portable `.lfpack` topic packs: commands to build and validate them, installation in
  the browser, and a public preview for contributors that needs no account.
- The app works offline after the first visit, with notices for lost connections and
  updates. Topics from installed packs also work in live rooms.

### Changed

- Setup is one screen instead of three, filled in from the browser's language. Names are
  only asked for when someone joins a room.
- Room invitations, the student entry and self-paced links skip setup.
- Learners see every topic in their language pair, sorted by how close it is to their
  level, instead of only the one or two at that exact level.
- Teachers create a room right after picking a topic. Name, languages, level and format
  moved into Room options.
- Every topic and category has a new picture in the toy style of the homepage
  scene, and no two topics share one. Pictures keep their proportions.
- The app, homepage and topic pages share one typeface, Rubik, served from this site,
  and one palette built around the logo's cobalt. Small text is at least 13px.
- Faster on phones: pair practice, setup and joining a room no longer wait for the topic
  library, and the animation library is a third smaller. All JavaScript together is
  limited to 200 KiB gzip, and the first load to 90 KiB.
- The offline download shrank from 4.85 MB to about 2.3 MB.
- Practice, filters and topics on phones open in native dialogs that close with Escape
  and return focus.

### Fixed

- Search engines and link previews get the real address of the live site instead of a
  placeholder.
- Opening a practice link works for people who last used LinguaFlow as a teacher or a
  student, and its languages and level are kept after a refresh.
- Room options were covered by a floating button in the teacher studio.
- The learner header overlapped its search box on medium-sized screens.
- Twelve topics showed the artwork of another topic in the app.
- Polish and Japanese labels were cut off on small phones in the category list and
  live-room steps, and live rooms were wider than a 320px screen in Polish.
- Corrected furigana for counters, dates, times and context-dependent words in
  existing and new Japanese text, and added word spacing to romaji.

### Security

- All known vulnerabilities in dependencies are resolved. `npm audit` reports none.
- Stricter validation of topic packs, learner-data imports and topic copies sent to
  live rooms.

### Documentation

- A shorter README with current screenshots, a documentation index, and guides for
  design, pair activities, topic packs and extending the platform.
- An issue form for wording, readings and levels.
- A draft proposal for AI-assisted authoring with your own key. Nothing of it is built.

## 0.5.0 — 2026-08-04

### Added

- An optional eight-step guided teacher–student training lifecycle with lobby,
  warm-up, practice, pause/resume, reflection, completion, and restart.
- Synchronized phase progress and support states for students, while retaining
  the lightweight shared-question room format and compatibility with old rooms.
- A generated teacher-training illustration, install icons, 36 public topic
  illustration crops, image schema, and a documented visual-asset contract.
- Automated post-deployment origin smoke testing for public pages, the app,
  search files, status codes, security headers, and install assets.

### Changed

- Topic resources now expose their approved artwork as visible images,
  topic-specific social metadata, and `ImageObject` structured data.
- Live question sounds follow authored prompt changes rather than pause/resume
  cursor changes, and guided completion uses the existing success cue.
- Cloudflare development tooling and audited transitive dependencies were
  refreshed; the high-severity dependency audit now reports zero findings.

## 0.4.0 — 2026-07-30

### Added

- 144 statically generated topic resources across English, Polish, and
  Japanese, plus localized hubs and public teacher, about, and privacy pages.
- Unique titles, descriptions, canonicals, hreflang clusters, Open Graph
  metadata, `WebPage`, `LearningResource`, `BreadcrumbList`, `WebSite`, and
  `WebApplication` structured data.
- Generated XML sitemap, crawl policy, `llms.txt`, related-topic links, and an
  automated 151-page SEO release gate.
- A deployment preflight that requires the final public HTTPS origin before
  Cloudflare publishing can start.

### Changed

- Unknown public routes now return a real 404 instead of the application shell.
- Live-room links receive `X-Robots-Tag: noindex, noarchive`, and `/api` now
  returns noindexed JSON instead of public HTML.
- Performance budgets now measure the homepage payload plus per-page and total
  generated HTML.

## 0.3.1 — 2026-07-29

### Added

- Three original, lightweight interface cues for question changes, successful
  classroom actions, and sound enablement.
- A persistent, localized sound-effects control in learner, teacher, and
  student headers.
- Audio asset performance budgets and a public sound-design contribution guide.

### Changed

- Sound playback is limited to meaningful, user-initiated moments and visible
  live-room question changes; routine navigation remains quiet.

## 0.3.0 — 2026-07-29

### Added

- Four visual categories—food, arts, science, and society—and twelve
  fully-localized topics, bringing the library to 48 topics and 288 questions.
- Illustrated category discovery and question-level search previews.
- Shareable self-paced practice links that preserve topic, language direction,
  and level without creating learner accounts or shared progress.
- Shareable live-room invite links and hibernating Durable Object WebSocket
  synchronization with periodic-refresh resilience.
- Enforced JavaScript, CSS, document-asset, and image performance budgets.
- Public project governance and an architecture decision for practice links and
  synchronized live rooms.

### Changed

- Prompts and vocabulary now consistently use the target language while
  navigation uses the interface language and optional help uses the support
  language.
- Topic, question, and setup transitions no longer serialize outgoing and
  incoming content; collection layout animation and paint-heavy hover motion
  were removed.

## 0.2.2 — 2026-07-24

### Security

- Removed modulo bias from cryptographically generated room codes by using
  rejection sampling for every random character and digit.

## 0.2.1 — 2026-07-24

### Changed

- Cloudflare deployment now remains safely disabled until the repository owner
  explicitly configures credentials and enables the deployment variable.
- Dependabot groups compatible minor and patch updates while leaving major
  upgrades for deliberate, separately tested maintenance work.
- Updated checkout and Node setup actions to their Node 24-backed releases,
  retaining immutable commit-SHA pinning.

## 0.2.0 — 2026-07-23

### Added

- Twelve new conversation topics for a total of 36, evenly distributed across
  EN ↔ PL, EN ↔ JA, and PL ↔ JA.
- Seventy-two new localized follow-up questions and 180 localized vocabulary
  entries.
- Search over main prompts, follow-up questions, words, and translations.
- Per-client Durable Object rate limiting with independent read, write, and
  room-creation buckets.
- Cross-platform secret-pattern scan in the release gate.
- Detailed security model and GitHub repository-operations guide.
- Purpose-built GitHub and social-preview banner.
- GitHub CODEOWNERS and categorized release-note configuration.

### Security

- Enforced same-origin API mutations, JSON content types, 32 KB body limits,
  strict room and participant schemas, bounded question indexes, and generic
  service errors.
- Replaced room-code `Math.random()` usage with `crypto.getRandomValues()`.
- Removed Google Fonts and all other browser-side third-party requests.
- Pinned every GitHub Action to a full immutable commit SHA.
- Upgraded Wrangler to 4.113.0 and overrode its vulnerable transitive Sharp
  release with audited Sharp 0.35.3.

### Changed

- Reworked the README around product value, role flows, measurable content
  coverage, architecture, privacy, deployment, and contribution paths.
- Expanded catalog validation to check descriptions, prompts, duplicate
  questions, artwork indexes, and complete vocabulary records.

## 0.1.0 — 2026-07-20

### Added

- Three-step role and language setup.
- Learner, teacher, and student workspace navigation.
- Teacher room builder and synchronized room sessions.
- Explicit interface, support, and target-language controls.
- Twelve additional multilingual topics for a total of 24.
- Topic catalog validation and Vitest coverage.
- Shared motion presets and reduced-motion behavior.
- Open-source contributor, security, architecture, curriculum, and role guides.
- Cloudflare Worker deployment with synchronized cross-device rooms.
- SQLite-backed Durable Object room coordination and automatic eight-hour expiry.
- Production metadata, favicon, manifest, security headers, and deploy workflow.
- Localized onboarding explanations for roles, language direction, and privacy.

### Changed

- Split the original application into domain, content, catalog, feature,
  workspace, platform, motion, and shared UI modules.
- Improved press, hover, progress, filter, detail, and question transitions.
- Replaced same-browser room simulation in production with a live room service.
