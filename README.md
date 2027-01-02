<div align="center">

<a href="https://linguaflow.witcherblade3.workers.dev">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="artifacts/readme/home-still.webp">
    <img src="artifacts/readme/home.webp" width="960" alt="Two speech-bubble characters share a picnic and ask each other what fruit to bring, while the scene scrolls from day to sunset">
  </picture>
</a>

# Ask and Talk

**Questions that get two people talking in English, Polish or Japanese.**

[Open the app](https://linguaflow.witcherblade3.workers.dev/app/?talk=1) ·
[Website](https://linguaflow.witcherblade3.workers.dev) ·
[Film](https://linguaflow.witcherblade3.workers.dev/#film) ·
[Documentation](docs/README.md)

[![CI](https://img.shields.io/github/actions/workflow/status/RobTar97/linguaflow/ci.yml?branch=main&style=flat-square&label=checks&color=294cdc)](https://github.com/RobTar97/linguaflow/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/RobTar97/linguaflow?style=flat-square&label=release&color=294cdc)](https://github.com/RobTar97/linguaflow/releases/latest)
[![MIT license](https://img.shields.io/badge/license-MIT-294cdc?style=flat-square)](LICENSE)

</div>

Speaking practice often stalls before the first sentence. Ask and Talk gives you the
question, and help for when you get stuck. It is free, works offline after the first
visit, and has no accounts, advertising, tracking or AI at runtime.

**See it:** [Talk](#talk) · [Pairs](#pairs) · [Topics](#topics) · [Lessons](#lessons) · [Class](#class)<br>
**Use the code:** [Run it](#run-it) · [Host your own](#host-your-own) · [How it works](#how-it-fits-together) · [Contribute](#contribute)

## Talk

Answer open questions out loud, alone or with someone. There are 185 in 12 kinds, from
“Do you like…?” to “Is it ever right to…?”.

<a href="https://linguaflow.witcherblade3.workers.dev/app/?talk=what-if">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="artifacts/readme/talk-still.webp">
    <source media="(max-width: 600px)" srcset="artifacts/readme/talk-tall.webp">
    <img src="artifacts/readme/talk.webp" alt="Talk on a phone: choosing “What if…?”, opening the first words and an example answer, lowering the level from B1 to A2, and going to the next question">
  </picture>
</a>

[Try “What if…?”](https://linguaflow.witcherblade3.workers.dev/app/?talk=what-if) · [Learner guide](docs/LEARNER_GUIDE.md#talk)

## Pairs

One phone, two people, 67 small activities. A asks, B answers, and the listener always has
one more question. Japanese comes with furigana and romaji if you want them.

<a href="https://linguaflow.witcherblade3.workers.dev/app/?pair=1">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="artifacts/readme/pairs-still.webp">
    <source media="(max-width: 600px)" srcset="artifacts/readme/pairs-tall.webp">
    <img src="artifacts/readme/pairs.webp" alt="Pairs on a phone in Japanese: speaker A asks what fruit to bring, the translation opens, a follow-up question appears, and then B asks">
  </picture>
</a>

[Start an activity](https://linguaflow.witcherblade3.workers.dev/app/?pair=1) · [Guide for two](docs/LEARNER_GUIDE.md#practising-with-a-partner)

## Topics

Search 48 topics, or filter them by level, and have a longer conversation. Each has its
own questions and vocabulary.

<a href="https://linguaflow.witcherblade3.workers.dev/app/?tab=topics">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="artifacts/readme/topics-still.webp">
    <source media="(max-width: 600px)" srcset="artifacts/readme/topics-tall.webp">
    <img src="artifacts/readme/topics.webp" alt="Topics on a phone: scrolling the list, searching for “space”, opening Space Exploration and starting the conversation">
  </picture>
</a>

[Browse topics](https://linguaflow.witcherblade3.workers.dev/app/?tab=topics) · [Learner guide](docs/LEARNER_GUIDE.md#topics)

## Lessons

Every level from A1 to C1 has a 30-minute plan on one page, with the questions to ask.

<a href="https://linguaflow.witcherblade3.workers.dev/en/levels/a1/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="artifacts/readme/lesson-still.webp">
    <source media="(max-width: 600px)" srcset="artifacts/readme/lesson-tall.webp">
    <img src="artifacts/readme/lesson.webp" alt="The A1 lesson page on a phone: a plan with minutes, questions grouped by kind, and pair activities">
  </picture>
</a>

[A1](https://linguaflow.witcherblade3.workers.dev/en/levels/a1/) ·
[A2](https://linguaflow.witcherblade3.workers.dev/en/levels/a2/) ·
[B1](https://linguaflow.witcherblade3.workers.dev/en/levels/b1/) ·
[B2](https://linguaflow.witcherblade3.workers.dev/en/levels/b2/) ·
[C1](https://linguaflow.witcherblade3.workers.dev/en/levels/c1/)

## Class

A teacher opens a room, students type a code, and everyone sees the same question. Nobody
signs up, and the room disappears after eight hours.

<a href="https://linguaflow.witcherblade3.workers.dev/app/?role=teacher">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="artifacts/readme/class-still.webp">
    <source media="(max-width: 600px)" srcset="artifacts/readme/class-tall.webp">
    <img src="artifacts/readme/class.webp" alt="A teacher's computer and a student's phone: the teacher opens a room, the student joins with the code, and both screens move to the next question together">
  </picture>
</a>

[Open a room](https://linguaflow.witcherblade3.workers.dev/app/?role=teacher) ·
[Join one](https://linguaflow.witcherblade3.workers.dev/app/?role=student) ·
[Teacher guide](docs/TEACHER_GUIDE.md)

## Run it

You need Node.js 22.13 or later. You don't need a Cloudflare account.

```bash
git clone https://github.com/RobTar97/linguaflow.git
cd linguaflow
npm install
npm run dev
```

<details>
<summary><b>Other commands</b></summary>

| Command | Purpose |
|---|---|
| `npm run check` | Everything CI runs: secrets, lint, tests, build, SEO, size budgets and Worker tests |
| `npm run check:content` | Validate the topics after an edit |
| `npm run generate:japanese-readings` | Rebuild furigana and romaji after any Japanese edit |
| `npm run preview:cloudflare` | Run the real Worker with live rooms on your computer |
| `npm run pack:validate`, `npm run pack:build` | Check or build a portable `.lfpack` topic pack |

</details>

## Host your own

Ask and Talk is one Cloudflare Worker with static files and two Durable Object classes. It
needs no database and no application secrets. Set `PUBLIC_SITE_URL` to your address, then:

```bash
npx wrangler login
npm run deploy
```

The [deployment guide](docs/DEPLOYMENT.md) covers domains, automatic deploys and rollback.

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

<details>
<summary><b>Folders</b></summary>

```text
src/content/      the questions, in three languages
src/domain/       types and rules without any interface code
src/features/     setup, talk, pairs, topics, teacher and room screens
src/platform/     browser storage, sound and the room connection
worker/           API, rooms and rate limiter
scripts/landing/  the homepage
scripts/readme/   the clips on this page, recorded from the real app
scripts/film/     the launch film, from 3D scene to final file
docs/             guides for learners, teachers, contributors and operators
```

</details>

Read [the architecture guide](docs/ARCHITECTURE.md) before a larger code change. Coding
agents start with [AGENTS.md](AGENTS.md).

## Contribute

You don't have to write code. The questions were drafted with AI assistance, and the
Polish and Japanese [need review by native speakers](docs/CONTENT_GUIDE.md#review-status).
Levels are suggestions until teachers check them. Correcting one sentence is the most useful thing you can do right now.

| You have | You could |
|---|---|
| Ten minutes | [Report a sentence that sounds wrong](https://github.com/RobTar97/linguaflow/issues/new?template=bug_report.yml) |
| A lesson to teach | Try an activity with your class and [tell us what happened](https://github.com/RobTar97/linguaflow/discussions) |
| An idea | Draft a [pair activity](https://github.com/RobTar97/linguaflow/issues/new?template=pair_activity.yml) or a [topic](https://github.com/RobTar97/linguaflow/issues/new?template=topic_card.yml) |
| A free evening | Pick something from the [roadmap](docs/ROADMAP.md) and read [CONTRIBUTING.md](CONTRIBUTING.md) |

[GOVERNANCE.md](GOVERNANCE.md) explains how decisions are made, and everyone follows the
[Code of Conduct](CODE_OF_CONDUCT.md).

## Privacy and security

Ask and Talk doesn't collect email addresses, recordings, transcripts or analytics. Room
codes give access to a class. They are not proof of identity, so use first names or
nicknames. Read the [privacy boundary](docs/PRIVACY.md) and
[security model](docs/SECURITY_MODEL.md) before running it for a school, and report
vulnerabilities [privately](SECURITY.md).

## License

Code and curriculum are [MIT licensed](LICENSE). The music in the launch film has
[its own terms](THIRD_PARTY_NOTICES.md). Maintained by [@RobTar97](https://github.com/RobTar97).
