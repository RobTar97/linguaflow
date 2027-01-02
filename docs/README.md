# Documentation

Pick what you want to do. Each row opens one guide.

<a href="https://linguaflow.witcherblade3.workers.dev/app/?talk=what-if">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="../artifacts/readme/talk-still.webp">
    <source media="(max-width: 600px)" srcset="../artifacts/readme/talk-tall.webp">
    <img src="../artifacts/readme/talk.webp" alt="Talk on a phone: choosing a kind of question, opening help, changing the level and going to the next question">
  </picture>
</a>

## Use Ask and Talk

| You want to | Read |
|---|---|
| Practise alone or with a friend | [Learner guide](LEARNER_GUIDE.md) |
| Teach with it | [Teacher guide](TEACHER_GUIDE.md) |
| Know what it stores about you | [Privacy boundary](PRIVACY.md) |

## Add or correct content

| You want to | Read |
|---|---|
| Correct a sentence, or add questions | [Content guide](CONTENT_GUIDE.md) |
| Add a pair activity | [Pair activities](CONTENT_GUIDE.md#pair-activities) |
| Share topics as a file | [Topic packs](TOPIC_PACKS.md), then the [preview page](https://linguaflow.witcherblade3.workers.dev/app/?contribute=1) |
| Draft topics with AI | [AI authoring](AI_AUTHORING.md), a proposal that is not built yet |

## Change the code

| You want to | Read |
|---|---|
| Start, or point a coding agent here | [AGENTS.md](../AGENTS.md) |
| Open a pull request | [Contributing](../CONTRIBUTING.md) |
| Understand how the parts connect | [Architecture](ARCHITECTURE.md) and the [decision records](adr/) |
| Look up a word such as “support language” | [Glossary](GLOSSARY.md) |
| Change colors, fonts or styles | [Design system](DESIGN_SYSTEM.md) |
| Change movement or sound | [Motion](MOTION.md) and [sound design](SOUND_DESIGN.md) |
| Replace a picture or record the README clips | [Visual assets](ASSETS.md) |
| Change the homepage | [Landing page](LANDING_PAGE.md) |
| Propose a larger function | [Open platform](OPEN_PLATFORM.md) |

## Run and release it

| You want to | Read |
|---|---|
| Host your own copy | [Deployment](DEPLOYMENT.md) |
| Move the site to its own domain | [Domain plan](DEPLOYMENT.md#move-the-public-site-to-its-own-domain) |
| Check the security boundaries | [Security model](SECURITY_MODEL.md) |
| Help people find the site | [SEO](SEO.md) |
| Publish a version | [Release checklist](RELEASE_CHECKLIST.md) |
| Configure the repository | [GitHub operations](GITHUB.md) |

## Know where it is going

| You want to | Read |
|---|---|
| See what is planned | [Roadmap](ROADMAP.md) |
| Know who it is for and what it won't do | [Product guide](PRODUCT.md) |
| Read the long-term idea | [Community vision](VISION.md) |
| Know who decides | [Governance](../.github/GOVERNANCE.md) |

These documents use three labels. **Implemented** is on `main` today. **Planned** is an
accepted direction without a date. **Exploring** still needs evidence or a design. An idea
in a vision or roadmap document is not a promise.

## Keeping this up to date

If a change affects a screen, command, data format, privacy boundary or deployment step,
update its guide in the same pull request. Lead with the result, keep headings in order,
and link to code instead of repeating it. `scripts/docs.test.ts` checks that every link
between the documents works and that the counts in them match the content.
