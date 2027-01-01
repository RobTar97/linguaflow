# Changelog

All notable project changes are documented here.

## Unreleased

### Added

- A new launch film in the style of the homepage: animated in 3D, with the app's real
  card, voices in all three languages and captions. Its full source is in
  `scripts/film/`.
- A scroll-driven picnic scene on the homepage, rendered in Blender from original
  geometry and animated with CSS only. It has a complete static version for
  reduced motion and older browsers, and scripts to rebuild it.
- 24 more pair activities in English, Polish and Japanese, for a total of 48 in six
  groups with 240 questions. Feelings & friends and Work & study are new.
- Follow-up cards that suggest one more question for the listener, in pair
  practice and in self-paced sessions.
- An activity chooser with level filter, random pick and finished marks, links to
  a single activity, a recap after the last turn, and arrow-key navigation.
- A design system guide and shared tokens for fonts, type sizes and colors, with
  tests for contrast and stray colors.
- A pair-activity guide and an issue form for wording, readings and levels.
- Versioned `.lfpack` curriculum archives with bounded ZIP parsing, manifest
  and semantic validation, CLI build/validate commands, and IndexedDB install.
- A public account-free contributor preview for learner, teacher, provenance,
  review, and print views.
- Baseline facilitation guides for all 48 core topics, learner-owned JSON
  import/export, private notes, vocabulary bookmarks, and printable lessons.
- A scoped offline application shell, installed-pack access, connectivity and
  update notices, and bounded imported-topic snapshots for online live rooms.

### Fixed

- Search engines and link previews get the real address of the live site instead of a
  placeholder.
- Opening a practice link works for people who last used LinguaFlow as a teacher or a
  student, and its languages and level are kept after a refresh.
- Room options were covered by a floating button in the teacher studio.
- The learner header overlapped its search box on medium-sized screens.
- All known vulnerabilities in development dependencies (`npm audit` reports none).
- Twelve topics showed the artwork of another topic in the app.
- Japanese vocabulary was padded twice in practice sessions and live rooms.
- Polish and Japanese labels were cut off on small phones in the category list and
  live-room steps, and live rooms were wider than a 320px screen in Polish.
- Corrected furigana for counters, dates, times and context-dependent words in
  existing and new Japanese text, and added word spacing to romaji.

### Changed

- Setup is one screen instead of three, filled in from the browser's language. Names are
  only asked for when someone joins a room.
- Room invitations, the student entry and self-paced links skip setup.
- Learners see every topic in their language pair, sorted by how close it is to their
  level, instead of only the one or two at that exact level.
- Teachers create a room right after picking a topic. Name, languages, level and format
  moved into Room options.
- A shorter README, and no more obsolete screenshots, plans or dated review reports.
- Every topic and category has a new picture in the toy style of the homepage
  scene, and no two topics share one. The teachers page and link preview match.
  Pictures keep their proportions instead of being stretched to fit the card.
- The app, homepage and topic pages now share one typeface, Rubik, served from
  this site, and one palette built around the logo's cobalt. Small text grew from
  as little as 8px to at least 13px, and labels are no longer uppercase.
- README screenshots show the current design.
- The homepage markup and stylesheet moved to `scripts/landing/`.
- Faster on phones: pair practice, setup and joining a room no longer wait for the topic
  library, and the animation library is a third smaller. The total JavaScript budget is
  200 KiB gzip, down from 208.
- Rebuilt the public homepage as a faster editorial speaking experience with a
  single multilingual motion signature, clearer role paths, fewer dashboard
  patterns, stronger accessibility, and responsive layouts.
- Landing-page role choices carry into setup.
- The JavaScript-free landing visual system is emitted as a cacheable static
  stylesheet; the total CSS budget is 16 KiB gzip while the combined document
  asset budget remains 200 KiB gzip.
- Polished public-page typography and navigation, learner category browsing,
  mobile search, touch targets, focus indicators, and mobile teacher setup.
- Replaced practice, filter, and mobile topic overlays with native dialogs for
  Escape dismissal, background isolation, and focus restoration. Added localized
  note labels and exposed selected navigation, role, level, and bookmark states.
- Reduced the offline installation from 232 files / 4.85 MB to 44 files / 1.77 MB
  by excluding public curriculum pages and their separate illustrations. Added
  an offline-download budget and included modulepreloads in initial JS checks.
- Updated vulnerable development dependencies and the Vitest runner; the full
  dependency audit reports no known vulnerabilities as of 2026-10-03.
- Updated release smoke checks for semantic headings and working skip links.

- Hardened topic-pack archive, metadata, learner-data import, installed-version,
  and imported-room-snapshot validation; added local pack removal and clearer
  contributor-preview accessibility and failure states.
- The total lazy JavaScript budget is 204 KiB gzip to include portable archive,
  hardened data import, and offline modules; the stricter 90 KiB initial budget
  is unchanged and the current entry is below 70 KiB.

### Documentation

- Added a landing-page experience contract covering hierarchy, visual and
  motion rules, onboarding continuity, performance limits, and release QA.
- Added a task-oriented documentation index, an open-platform capability and
  extension guide, and a north-star community product vision.
- Reframed the roadmap around versioned topic packs, contributor preview,
  transparent review metadata, teaching portability, learner-owned data, and
  self-hosting diagnostics.
- Aligned product, architecture, governance, support, and contribution guides
  around explicit proposal states and compatibility rules.
- Added a provider-neutral, draft-first BYOK AI authoring proposal and ADR with
  explicit credential, privacy, validation, provenance, and human-review gates.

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
