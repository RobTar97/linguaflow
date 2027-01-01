<div align="center">

![Two speech-bubble characters share a picnic while the scene scrolls from day to sunset](artifacts/linguaflow-picnic-story.webp)

# LinguaFlow

**Questions that get two people talking in English, Polish or Japanese.**

[Try it](https://linguaflow.witcherblade3.workers.dev) ·
[Watch the film](https://linguaflow.witcherblade3.workers.dev/#film) ·
[Documentation](docs/README.md) ·
[Contribute](CONTRIBUTING.md)

[![CI](https://img.shields.io/github/actions/workflow/status/RobTar97/linguaflow/ci.yml?branch=main&style=flat-square&label=checks&color=294cdc)](https://github.com/RobTar97/linguaflow/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-294cdc?style=flat-square)](LICENSE)
[![English, Polish, Japanese](https://img.shields.io/badge/languages-EN_·_PL_·_JA-294cdc?style=flat-square)](#what-is-included)

</div>

Speaking practice often stalls before the first sentence. LinguaFlow gives you the
question, an example answer and a translation for when you get stuck. There is no
account, no advertising, no tracking and no AI at runtime.

![Pair practice with a question, example, translation and follow-up card](artifacts/linguaflow-pair-practice.png)

## Use it

| You are | Open | What happens |
|---|---|---|
| Two people with one screen | [`/app/?pair=1`](https://linguaflow.witcherblade3.workers.dev/app/?pair=1) | Pick one of 48 activities. A asks, B answers, then draw a follow-up. |
| Practising alone | [`/app/`](https://linguaflow.witcherblade3.workers.dev/app/) | Choose a language and level on one screen, then start a topic. |
| Teaching | [`/app/?role=teacher`](https://linguaflow.witcherblade3.workers.dev/app/?role=teacher) | Pick a topic, create a room and share the code, or send a self-paced link. |
| Joining a class | The teacher's link or [`/app/?role=student`](https://linguaflow.witcherblade3.workers.dev/app/?role=student) | Type your name and the room code. |

The [learner guide](docs/LEARNER_GUIDE.md) and [teacher guide](docs/TEACHER_GUIDE.md)
cover the details.

![Teacher view of a synchronized eight-step guided room](artifacts/linguaflow-guided-teacher-room-v2.png)

## Run it

You need Node.js 22.13 or later.

```bash
git clone https://github.com/RobTar97/linguaflow.git
cd linguaflow
npm install
npm run dev
```

Development mode keeps rooms in the browser, so you don't need a Cloudflare account.

| Command | Purpose |
|---|---|
| `npm run check` | Everything CI runs: secrets, lint, tests, build, SEO, size budgets and Worker tests |
| `npm run check:content` | Validate the topics after an edit |
| `npm run generate:japanese-readings` | Rebuild furigana and romaji after any Japanese edit |
| `npm run preview:cloudflare` | Run the real Worker with live rooms on your computer |
| `npm run pack:validate`, `npm run pack:build` | Check or build a portable `.lfpack` topic pack |

## Host your own

LinguaFlow is one Cloudflare Worker with static files and two Durable Object
classes. It needs no database and no application secrets.

```bash
npx wrangler login
npm run deploy
```

Set `PUBLIC_SITE_URL` to your address first. The [deployment guide](docs/DEPLOYMENT.md)
covers domains, automatic deploys and rollback.

## What is included

| | |
|---|---:|
| Conversation topics | **48** |
| Questions in those topics | **300** |
| Pair activities | **48 in 6 groups** |
| Questions with example answers in those activities | **240** |
| Follow-up cards for the listener | **18** |
| Translated vocabulary entries | **723** |
| Levels | **A1 to C1** |
| Interface languages | **English, Polish, Japanese** |

Topics come in three language pairs: English and Polish, English and Japanese, Polish
and Japanese, with 16 topics each. The app works offline after the first visit, except
for live rooms.

Pair activities were drafted with AI assistance. Their levels are suggestions, and they
[still need review by native speakers](docs/CONTENT_GUIDE.md#review-status). That is the
most useful way to help right now.

## How it fits together

```mermaid
flowchart LR
  C["Questions in EN / PL / JA"] --> B["React app"]
  B -->|"HTTP + WebSocket"| W["Cloudflare Worker"]
  W --> R["Room<br/>one object each, gone after 8 hours"]
  W --> L["Rate limiter"]
  W --> A["Static pages and files"]
  B --> S["Your settings<br/>stay in the browser"]
```

```text
src/content/      the questions, in three languages
src/domain/       types and rules without any interface code
src/features/     setup, topics, pairs, teacher and room screens
src/platform/     browser storage, sound and the room connection
worker/           API, rooms and rate limiter
scripts/landing/  the homepage
scripts/film/     the launch film, from 3D scene to final file
docs/             guides for learners, teachers, contributors and operators
```

Read [the architecture guide](docs/ARCHITECTURE.md) before a larger code change.

## Contribute

You don't have to write code. Correcting one Polish sentence, testing a lesson with a
class or adding one activity all help. Start with [CONTRIBUTING.md](CONTRIBUTING.md), or
open a [pair activity](https://github.com/RobTar97/linguaflow/issues/new?template=pair_activity.yml)
or [topic](https://github.com/RobTar97/linguaflow/issues/new?template=topic_card.yml) issue.

The [roadmap](docs/ROADMAP.md) shows what is planned and [GOVERNANCE.md](GOVERNANCE.md)
explains how decisions are made. Everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Privacy and security

LinguaFlow doesn't collect email addresses, recordings, transcripts or analytics. Room
codes give access to a class. They are not proof of identity, so use first names or
nicknames. Read the [privacy boundary](docs/PRIVACY.md) and
[security model](docs/SECURITY_MODEL.md) before running it for a school, and report
vulnerabilities [privately](SECURITY.md).

## License

Code and curriculum are [MIT licensed](LICENSE). The music in the launch film has
[its own terms](THIRD_PARTY_NOTICES.md). Maintained by [@RobTar97](https://github.com/RobTar97).
