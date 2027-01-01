# Topic and translation guide

Topic content is the heart of LinguaFlow. A strong card should help two people
start speaking within seconds and continue for 15–25 minutes.

## Topic shape

Each topic in `src/content` contains:

- a stable kebab-case `id`;
- one CEFR level;
- exactly two supported languages;
- one category;
- localized title, description, and main prompt;
- at least five localized follow-up questions;
- five or six localized vocabulary concepts;
- an artwork atlas and cell index.

The current editorial standard is five or six follow-ups and five vocabulary
concepts in English, Polish, and Japanese. The public catalog contains 48
topics, 16 for each language pair, across 12 visual categories.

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

## Translation review

For each locale, verify:

- the question is natural when spoken aloud;
- politeness and directness fit the language;
- no translation accidentally narrows or changes the answer;
- technical terms are common enough for the stated level;
- Japanese punctuation and register are consistent;
- Polish inflection and aspect are idiomatic;
- vocabulary direction matches the displayed prompt language.

## Pair activities

A pair activity is a small shared task for two people on one screen. Each JSON
file in `src/content` is one group: `everyday`, `play`, `feelings`, `travel`,
`work` and `civic`. One activity looks like this:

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
5. Keep questions unique across the whole collection.
6. Run `npm run generate:japanese-readings`, then `npm run check`.

Link straight to an activity with
`/app/?pair=1&group=travel&deck=the-island-ferry&lang=JA`. `ui=PL` or `ui=JA`
sets the interface language for a first visit.

### Follow-up cards

`src/content/followUps.json` has 18 cards the listener can draw. `kind` is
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
and regenerate. Do not edit `public/data/japanese-readings.json` by hand.

### Review status

The 48 pair activities and 18 follow-up cards were drafted with AI assistance.
Automated tests check their structure, not whether a phrase sounds natural. Review
by native Polish and Japanese speakers and level checks by teachers are still
open. [Report a wording problem](https://github.com/RobTar97/linguaflow/issues/new?template=pair_activity.yml),
even a small one.

## Adding artwork

Topic artwork uses a 4 × 3 atlas. Set `atlas` to `1`, `2`, or `3` and `artIndex` from
`0` through `11`. Artwork should remain legible in both 16:9 cards and wider
detail crops. Avoid embedded text, flags as language shorthand, logos, and
stereotyped cultural imagery.

The build exposes approved atlas cells as optimized 362 × 362 topic images for
the public search pages. Do not edit those derived files independently. Update
the atlas and regenerate all affected cells so the application card, public
page, schema, and social metadata remain consistent. See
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
