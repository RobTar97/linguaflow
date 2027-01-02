# Topic and translation guide

Topic content is the heart of Ask and Talk. A strong card should help two people
start speaking within seconds and continue for 15–25 minutes.

## Topic shape

Each topic in `src/content` contains:

- a stable kebab-case `id`;
- one CEFR level;
- one category;
- localized title, description, and main prompt;
- at least five localized follow-up questions;
- five or six localized vocabulary concepts;
- an `atlas` and `artIndex` that name its picture.

The current editorial standard is five or six follow-ups and five vocabulary
concepts in English, Polish, and Japanese. The public catalog contains 48
topics across 12 visual categories. Every topic works in every language pair, so
the vocabulary lists of the three languages must hold the same concepts in the same
order.

Small collections live in `topics.ts`, `moreTopics.ts`, `expandedTopics.ts`,
and `categoryTopics.ts`. Add a new collection when a focused contribution would
make an existing file difficult to review, then register it once in
`topicCatalog.ts`. Feature code must never import a content collection directly.

## Writing sequence

1. Choose a relatable situation or decision.
2. Write one open main prompt with no single correct answer.
3. Add concrete follow-ups before abstract ones.
4. Select vocabulary participants may actually need to answer.
5. Review against the target CEFR level.
6. Translate for meaning and naturalness, not word order.
7. Run `npm run check:content`.

## CEFR guidance

| Level | Prompt characteristics |
|---|---|
| A1 | immediate routines, preferences, short concrete answers |
| A2 | familiar experiences, simple reasons, comparisons |
| B1 | connected explanations, plans, advantages and disadvantages |
| B2 | viewpoints, trade-offs, social or professional consequences |
| C1 | nuanced claims, systems, ethics, uncertainty, synthesis |

Do not make a topic “advanced” by adding rare facts. Increase the reasoning and
language complexity instead.

The descriptions follow the spoken-interaction scales of the
[CEFR Companion Volume](https://rm.coe.int/chapter-3-communicative-language-activities-and-strategies/1680a084b4).
Two examples of the same idea at different levels:

| Level | Question | Why it fits |
|---|---|---|
| A1 | Do you like dogs? | One word is a complete answer |
| A2 | What if you lost your keys today? | A concrete situation and one simple plan |
| B1 | Is it ever right to break a promise? | Needs an opinion and a reason |
| B2 | Is it ever right to ignore a rule? | Needs a condition and a consequence |
| C1 | Is it ever right to judge the past by today’s standards? | Needs a position with limits |

Grammar counts too. “Have you ever…?” starts at A2, because the present perfect for
experience is first used reliably
[around that level](https://languageresearch.cambridge.org/english-grammar-profile/grammar-spotlight/464-spotlight-on-present-perfect-a1-a2).

## Translation review

For each locale, verify:

- the question is natural when spoken aloud;
- politeness and directness fit the language;
- no translation accidentally narrows or changes the answer;
- technical terms are common enough for the stated level;
- Japanese punctuation and register are consistent;
- Polish inflection and aspect are idiomatic;
- vocabulary direction matches the displayed prompt language.

## Talk questions

`src/content/talk.json` holds the twelve kinds of question in the **Talk** tab. One looks
like this, shortened to a single question:

```json
{
  "id": "what-if",
  "tint": 4,
  "name": { "EN": "What if…?", "PL": "…", "JA": "…" },
  "hint": { "EN": "Say what would happen first, then what comes next.", "PL": "…", "JA": "…" },
  "stem": { "EN": "What if", "PL": "…", "JA": "…" },
  "frames": { "EN": ["The first thing I’d do is…", "…", "…"], "PL": ["…"], "JA": ["…"] },
  "questions": [
    {
      "level": "A2",
      "ask": { "EN": "What if cats could talk?", "PL": "…", "JA": "…" },
      "answer": { "EN": "Mine would ask for more fish.", "PL": "…", "JA": "…" }
    }
  ]
}
```

- `id` is part of a public address, `/en/questions/what-if/`. Never change a published
  one.
- `frames` are three ways to begin an answer. They must fit every question in the group.
- `answer` is one short example a real person might give, at the level of the question.

Learners get questions at their own level first, so no level may be empty. A kind has at
least three questions at every level from its first one up to C1, and a test checks it:

| First level | Kinds |
|---|---|
| A1 | `like`, `can`, `favourite`, `often`, `rather`, `last` |
| A2 | `ever`, `could`, `what-if`, `think`, `why` |
| B1 | `ever-right` |

To add a question, add it to the group it starts like, in all three languages. It must
contain the group's `stem` word for word. Keep the questions ordered from easy to hard. To add a new kind, add a new object; the app, its
public pages, the sitemap and the counts on the homepage follow. Then update the page
counts in `scripts/check-seo-output.mjs`.

Link straight to a kind with `/app/?talk=what-if&lang=JA&ui=EN`. Add `&level=A2` to start at
a level.

## Pair activities

A pair activity is a small shared task for two people on one screen. Each JSON
file in `src/content` is one group: `everyday`, `play`, `feelings`, `travel`,
`food`, `culture`, `work` and `civic`. One activity looks like this:

```json
{
  "id": "picnic-for-two",
  "level": "A1",
  "title": { "EN": "Picnic for two", "PL": "…", "JA": "…" },
  "goal": { "EN": "Plan a picnic. Draw what you both want.", "PL": "…", "JA": "…" },
  "turns": [
    [
      { "EN": "What fruit should we bring?", "PL": "…", "JA": "…" },
      { "EN": "Let’s bring apples.", "PL": "…", "JA": "…" }
    ]
  ]
}
```

- `id` appears in links and saved progress. Never change a published one.
- `goal` tells the pair what they should have at the end: a plan, a drawing or a
  decision.
- `turns` holds exactly five `[question, example answer]` pairs. Speakers swap
  after every turn.
- `"fixedRoles": true` keeps A asking throughout, for a clerk and a passenger for
  example. Every `travel` activity uses it.

### Write one

1. Start from something two people could really need to agree on.
2. Make turn one easy to answer, and let each turn depend on the one before it.
3. Write questions that work after an unexpected answer. The example is only one
   possibility.
4. Write each language for the ear. Translate the intention, not the word order.
5. Keep questions unique across the whole collection, and every level filled in every
   group.
6. Run `npm run generate:japanese-readings`, then `npm run check`.

Link straight to an activity with
`/app/?pair=1&group=travel&deck=the-island-ferry&lang=JA`. `ui=PL` or `ui=JA`
sets the interface language for a first visit.

### Follow-up cards

`src/content/followUps.json` has 18 cards behind the **Ask more** button. `kind` is
`check` (make sure you understood), `deepen` (ask for more) or `connect` (bring in
your own view). Each card belongs to a level band, so beginners get short repair
questions and advanced speakers get probing ones. A card must fit any answer. The
kinds follow the interaction strategies in the
[CEFR Companion Volume](https://rm.coe.int/cefr-companion-volume/16809ea0d4).

### Japanese readings

Furigana and romaji are generated from a dictionary, which misreads some words in
context. For example, 二人 is ふたり, but the dictionary reads each character
separately. Put corrections in
[`scripts/japanese-reading-corrections.ts`](../scripts/japanese-reading-corrections.ts)
and regenerate. Do not edit `src/content/japaneseReadings.json` by hand.

### Review status

The 185 talk questions, 67 pair activities, the lesson pages and 18 follow-up cards were drafted with AI assistance.
Automated tests check their structure, not whether a phrase sounds natural. Review
by native Polish and Japanese speakers and level checks by teachers are still
open. [Report a wording problem](https://github.com/RobTar97/linguaflow/issues/new?template=pair_activity.yml),
even a small one.

## Lesson pages

`/{en,pl,ja}/levels/{a1…c1}/` is a 30-minute lesson for one level: a plan, three tips and
everything in the library that fits. The lists build themselves from the content. The
descriptions, steps and tips are written by hand in `scripts/level-guides.ts`.

The plan ends by answering the first questions again with a new partner. That is
deliberate: in a [study of task repetition](https://eprints.lancs.ac.uk/id/eprint/78248/1/Taskrepetion_SSLA_Authorversion.pdf),
learners spoke more fluently when they repeated the same task. Keep that step if you
change the plan.

## Adding artwork

Every topic has its own picture. Choose an unused `atlas` (`1` to `4`) and
`artIndex` (`0` to `11`), and add `art-{atlas}-{index}.webp` and `.jpg` to
`public/images/topics/`. Pictures use the toy style of the homepage and show
objects or the speech-bubble characters, not people. Avoid text, flags as
language shorthand, logos, and stereotyped cultural imagery. See
[`ASSETS.md`](ASSETS.md) for naming, provenance, optimization, accessibility,
and screenshot requirements.

## Validation

```bash
npm run check:content
```

The validator checks the total catalog size, duplicate IDs, pair coverage,
localized titles, follow-up counts, and vocabulary counts. Tests also confirm
that prompts, follow-ups, and vocabulary are searchable across scripts. Human
review is still required for level, pedagogy, translation quality, cultural
context, and safety.
