<div align="center">

![Two speech-bubble characters share a picnic while the scene scrolls from day to sunset](artifacts/linguaflow-picnic-story.webp)

# LinguaFlow

**Conversation prompts that help people start talking—and keep talking.**

Open-source, level-aware speaking practice for English, Polish, and Japanese
learners, teachers, and classrooms.

[![CI](https://img.shields.io/github/actions/workflow/status/RobTar97/linguaflow/ci.yml?branch=main&style=flat-square&label=checks)](https://github.com/RobTar97/linguaflow/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-18181b?style=flat-square)](LICENSE)
[![48 topics](https://img.shields.io/badge/library-48_topics-e9532b?style=flat-square)](docs/CONTENT_GUIDE.md)
[![EN · PL · JA](https://img.shields.io/badge/languages-EN_·_PL_·_JA-2563eb?style=flat-square)](#language-coverage)
[![Cloudflare Workers](https://img.shields.io/badge/deploy-Cloudflare_Workers-f38020?style=flat-square)](docs/DEPLOYMENT.md)

[Quick start](#quick-start) · [How it works](#how-it-works) ·
[Documentation](docs/README.md) · [Open platform](docs/OPEN_PLATFORM.md) ·
[Teaching](docs/TEACHER_GUIDE.md) · [Contributing](CONTRIBUTING.md) ·
[Deploy](docs/DEPLOYMENT.md) · [Search readiness](docs/SEO.md) ·
[Security](SECURITY.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Assets](docs/ASSETS.md)

</div>

## Why LinguaFlow?

Speaking practice often stalls before the first sentence. Learners need a useful
question, teachers need material they can trust, and multilingual groups need
translation support that does not take over the conversation.

LinguaFlow turns an interface language, support language, target language, and
CEFR level into a focused speaking workspace:

- **Partners** open `/app/?pair=1` on a shared screen without setup, pick one of
  48 activities and take turns asking. Try the
  [26-second demo](public/media/linguaflow.mp4) or [read the captions](public/media/linguaflow.en.vtt).
- **Learners** browse, search, save, and practise topics independently.
- **Teachers** send self-paced practice links or choose a shared-question or
  eight-step guided live room.
- **Students** open an invite link, follow synchronized phases and prompts, and
  need no account.

The public `/` and localized topic pages are crawlable static HTML. The
interactive learner and teacher workspace lives at `/app/` and is deliberately
noindexed so search engines discover the durable curriculum pages instead of
session state.

There is no AI answer generation, advertising, tracking SDK, external font
request, or paid API dependency at runtime. The core curriculum is reviewable
as TypeScript. Pair activities are editable JSON. They were drafted with AI
assistance, their levels are suggestions rather than a formal assessment, and
they [still need review by native speakers](docs/CONTENT_GUIDE.md#review-status).

## What is included

| | Current public library |
|---|---:|
| Conversation topics | **48** |
| Core prompts, including follow-ups | **300** |
| Shared-screen pair activities | **48 in 6 groups** |
| Additional pair questions with model answers | **240** |
| Follow-up cards for the listener | **18** |
| Translated vocabulary entries | **723** |
| Visual categories | **12** |
| Language pairs | **3** |
| CEFR levels | **A1–C1** |
| Interface languages | **English, Polish, Japanese** |

Each topic includes a central prompt, five or six follow-up questions, useful
vocabulary, category and level metadata, multilingual copy, and original
artwork. Gentle optional sound cues confirm question changes and successful
classroom actions without carrying essential information. Search covers titles,
descriptions, prompts, questions, and vocabulary in all three languages.
Production builds also generate 144 crawlable localized topic resources from
the same validated catalog.

![Learner topic browser with filters and topic details](artifacts/linguaflow-learner-workspace.png)

## How it works

| Role | Flow |
|---|---|
| Two people, one screen | Pick an activity → A asks, B answers → draw a follow-up → swap roles or take the next one |
| Learner | Choose a learning goal → browse or search → open a topic → follow the guided questions |
| Teacher · self-paced | Choose a topic and language direction → copy its practice link → learners advance independently |
| Teacher · live | Choose a topic and session format → create a room → share its invite → guide questions, pauses, reflection, and completion |
| Student | Open the invite, add a display name, and follow the teacher’s synchronized phase and prompt |

![Pair practice with a question, example, translation and follow-up card](artifacts/linguaflow-pair-practice.png)

![Teacher Studio with language direction, CEFR level, and guided or shared session format](artifacts/linguaflow-teacher-studio-guided-v2.png)

![Teacher view of a synchronized eight-step guided training room](artifacts/linguaflow-guided-teacher-room-v2.png)

![Synchronized guided student room on mobile](artifacts/linguaflow-guided-student-mobile-v2.png)

### Language choices are intentionally separate

- **Interface language** controls navigation and instructions.
- **Support language** provides translations and explanations.
- **Target language** is the language participants are encouraged to speak.
- **CEFR level** controls the expected complexity.

Support and target languages cannot be identical. The setup flow explains each
choice before saving it.

![Language setup explaining interface, support, and target languages](artifacts/linguaflow-language-setup-v2.png)

## Language coverage

| Pair | Topics | Guided questions | Typical uses |
|---|---:|---:|---|
| English ↔ Polish | 16 | 100 | independent practice, tutoring, mixed-language groups |
| English ↔ Japanese | 16 | 100 | conversation classes, exchange sessions, self-study |
| Polish ↔ Japanese | 16 | 100 | direct practice without routing every explanation through English |

Topics span daily life, work and careers, travel and culture, relationships,
technology, health, education, environment, food, arts, science, and society.

## Quick start

Requirements: Node.js 22.13+ and npm 10+.

```bash
git clone https://github.com/RobTar97/linguaflow.git
cd linguaflow
npm install
npm run dev
```

Open the URL printed by Vite. Development mode uses a browser-local room
adapter, so curriculum and UI work does not require a Cloudflare account.

Run the complete release gate:

```bash
npm run check
```

To exercise the real Worker, rate limiter, and Durable Objects locally:

```bash
npm run preview:cloudflare
```

## Deploy to Cloudflare

LinguaFlow deploys as one Cloudflare Worker with static assets and two
SQLite-backed Durable Object classes. It requires no application secret,
external database, or client-side environment variable.

```bash
npm install
npx wrangler login
npm run deploy
```

For automated deployment, add `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` as encrypted GitHub Actions secrets—never as source
files, workflow literals, `VITE_*` variables, or repository variables. Then set
the non-sensitive repository variable `CLOUDFLARE_DEPLOY_ENABLED=true`. Follow
the [complete deployment and rollback guide](docs/DEPLOYMENT.md).

## Architecture

```mermaid
flowchart LR
  B["React browser app"] -->|"same-origin HTTP + WebSocket"| W["Cloudflare Worker"]
  W --> A["Static assets"]
  W --> R["RoomCoordinator<br/>one object per room"]
  W --> L["ApiRateLimiter<br/>sharded per client"]
  R --> E["Live synchronization<br/>and 8-hour expiry"]
  B --> S["Local preferences<br/>and teacher token"]
  C["Authored EN / PL / JA curriculum"] --> B
```

The browser never receives Cloudflare credentials. Room reads are protected by
an unguessable short access code; teacher mutations additionally require a
browser-held random token. Mutating requests are same-origin only and pass
strict schema, size, and rate checks. See the
[architecture](docs/ARCHITECTURE.md) and
[security model](docs/SECURITY_MODEL.md).

## Open-platform direction

LinguaFlow is designed as a small, complete application with explicit seams
for curriculum, localization, room backends, experience foundations, public
discovery, and deployment. It does not yet expose an arbitrary runtime plugin
API or promise a stable third-party HTTP API.

The first public extension contract is the versioned `.lfpack` topic-pack
format, with CLI and browser validation, attribution, review assertions,
compatibility information, account-free preview, and local installation.
Teacher facilitation metadata, learner-owned data export/import, printable
lessons, and offline self-paced access are also implemented foundations. The
community roadmap next prioritizes deeper review tooling and self-hosting
diagnostics. Optional identity and federated catalogs remain later explorations
because they expand privacy, moderation, and compatibility responsibilities.

Read the [open-platform guide](docs/OPEN_PLATFORM.md) for the capability model
and proposal checklist, the [community vision](docs/VISION.md) for strategic
decision filters, and the [roadmap](docs/ROADMAP.md) for ordered opportunities.

## Security and privacy by default

- no secrets are committed or compiled into browser assets;
- no external API keys are required by the application;
- common credential patterns are rejected by `npm run audit:secrets`;
- GitHub Actions dependencies are pinned to immutable commit SHAs;
- API mutations require a matching origin;
- payloads, names, status values, and question indexes are validated;
- request bodies are capped at 64 KB and abusive clients are rate-limited;
- rooms expire after eight hours and can be ended immediately;
- CSP, framing, MIME-sniffing, referrer, and permissions headers ship by default;
- no audio, video, transcript, email address, password, analytics cookie, or
  precise location is collected.

Room codes are classroom access codes, not identity authentication. Use first
names, initials, or classroom nicknames—never sensitive learner records. Read
[SECURITY.md](SECURITY.md) and [the privacy boundary](docs/PRIVACY.md) before
running an institutional deployment.

## Repository map

```text
src/
  catalog/       search, filtering, recommendations, validation
  content/       authored EN/PL/JA curriculum
  domain/        stable product types
  features/      setup, learner, pair, teacher, and room experiences
  i18n/          workspace interface copy
  motion/        reusable accessible animation presets
  platform/      browser storage, sound, and room-service adapters
  styles/        tokens, layouts, states, responsive behavior
  ui/            shared presentational components
  workspace/     profile, role, route, saved-topic, and room state
worker/           same-origin API, room coordinator, rate limiter
scripts/          release, security, SEO generation, and deployment checks
  landing/       public homepage markup and stylesheet
docs/             product, architecture, content, role, and deployment guides
public/           metadata, headers, original artwork, audio, social assets
```

Start with [the architecture guide](docs/ARCHITECTURE.md) for code changes or
[the content guide](docs/CONTENT_GUIDE.md) to add a conversation topic or a
[pair activity](docs/CONTENT_GUIDE.md#pair-activities). Audio
contributors should read the [sound-design guide](docs/SOUND_DESIGN.md). The
[documentation index](docs/README.md) maps every guide by audience and task.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start fast frontend development |
| `npm run test` | Run catalog and behavior tests |
| `npm run check:content` | Validate the complete topic library |
| `npm run generate:japanese-readings` | Rebuild furigana and romaji after any Japanese edit |
| `npm run pack:validate`, `npm run pack:build` | Validate or build a portable `.lfpack` topic pack |
| `npm run audit:secrets` | Scan project text for common credential patterns |
| `npm run audit:seo` | Validate generated pages, metadata, schema, sitemap, and crawl files |
| `npm run audit:performance` | Enforce production bundle, HTML, image, and audio budgets |
| `npm run check:deploy` | Require a final HTTPS `PUBLIC_SITE_URL` before deployment |
| `npm run lint` | Run ESLint |
| `npm run build` | Type-check and create production assets |
| `npm run types:worker` | Type-check the Worker and Durable Objects |
| `npm run preview:cloudflare` | Run the complete production architecture locally |
| `npm run check` | Run every required release gate |
| `npm run deploy` | Check and deploy to Cloudflare Workers |

## Contributing

Code, accessibility fixes, teaching feedback, translations, new topics,
self-hosting improvements, and documentation work are welcome. You do not need
to implement application code to make a meaningful contribution.

1. Read [CONTRIBUTING.md](CONTRIBUTING.md).
2. Choose an issue form or propose a focused change.
3. Keep curriculum natural in English, Polish, and Japanese.
4. Run `npm run check`.
5. Open a pull request using the supplied checklist.

Community expectations are defined in the [Code of Conduct](CODE_OF_CONDUCT.md).
Project decisions and maintainer responsibilities are defined in
[GOVERNANCE.md](GOVERNANCE.md).
General help belongs in [support channels](SUPPORT.md). Security concerns should
use GitHub private vulnerability reporting, not a public issue.

## Project status

LinguaFlow is suitable for conversation practice, lesson preparation, workshops,
and small live classroom rooms. It does not yet provide user accounts,
institutional administration, permanent attendance, moderation tools, or
conversation recording. These boundaries are intentional and tracked in the
[roadmap](docs/ROADMAP.md).

## License and maintenance

Code is released under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md)
for the separate soundtrack terms that apply to the launch film. Maintained by
[@RobTar97](https://github.com/RobTar97); ownership rules are recorded in
[`.github/CODEOWNERS`](.github/CODEOWNERS).
