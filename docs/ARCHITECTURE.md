# Architecture

Ask and Talk combines a statically generated public curriculum site with a
client-side React workspace at `/app/`. Both are organized around product
boundaries rather than technical file types and are generated from the same
validated topic catalog.

```mermaid
flowchart LR
  UI[Feature screens] --> WS[Learning workspace]
  UI --> CAT[Topic catalog]
  UI --> I18N[Interface copy]
  WS --> STORE[Browser storage adapter]
  WS --> API[Room service client]
  API -->|HTTP + WebSocket| WORKER[Cloudflare Worker API]
  WORKER --> DO[Durable Object per room code]
  WORKER --> RATE[Cloudflare rate limits per client]
  CAT --> CONTENT[Authored topic content]
  CAT --> SEO[Static localized search pages]
  WS --> DOMAIN[Domain types]
  CAT --> DOMAIN
  UI --> MOTION[Motion presets]
```

## Boundaries

### `domain`

Stable product language: topics, learning goals, profiles, roles, and rooms.
This layer must not import React or browser APIs.

### `content`

Human-authored multilingual curriculum data. Content is static TypeScript in
the first release so type errors are caught at build time and contributions remain easy
to review.

### `catalog`

The read API over content. It owns search, filtering, recommendations, and
validation. Feature code should not reimplement topic eligibility rules. The
production build also reads this boundary to generate canonical language hubs,
topic resources, schema, sitemap, robots, and AI-discovery files without
duplicating curriculum data.

### `packs`

The portable curriculum Module. It owns the `.lfpack` archive adapter, manifest
schema, semantic validator, normalization into runtime topics, IndexedDB
repository interface, and dynamic catalog provider. One intake Module carries
an archive through validation and preview before it can cross the installation
seam. Feature code consumes the catalog and never parses ZIP or pack JSON
directly.

### `learnerData`

The Learner library Module. It owns the single browser record for saved Topics,
private Topic notes, and vocabulary bookmarks, including migration from the
three legacy records. Versioned export, deterministic merge, limits, and
validation use the same interface as workspace commands and tests.

### `workspace`

The application state boundary. It owns profile setup, role routing, saved
topics, active-room state, and commands that change those values. `address.ts` maps each
screen to an address such as `/app/?tab=topics`, so links and the browser's Back button
work. Add a screen there first. The provider
is deliberately separate from context and contracts to preserve fast refresh
and keep imports directional.

### `platform`

Adapters for environmental capabilities. Browser storage lives here so it can
later be replaced without teaching every feature about `localStorage`. Local
and Worker Room adapters satisfy one Room interface and run the same domain
rules. The sound-effects Module owns cue assets, volume, browser playback, and
the persisted mute preference so features only name an event.

### `features`

User-facing flows:

- `setup`: role and learning-goal onboarding;
- `talk`: open questions by the way they start;
- `explore`: learner browsing, details, saves, and independent sessions;
- `pairs`: two people sharing one screen, independent of profiles and rooms;
- `teacher`: topic selection and room creation;
- `rooms`: join, shared-question, and guided teacher/student room experiences.

Features may consume domain types, catalog APIs, workspace commands, shared UI,
copy, and motion. They should not import content arrays directly.

`pairs` loads one JSON group at a time through `decks.ts`, because the full set is
only needed at build time. Choosing the next activity, a random one or a follow-up
card is pure logic in `domain/pairSession.ts`. It takes its random source as an
argument, so it can be tested. The IDs of finished activities are the only thing it
stores.

## What loads when

A phone on a slow connection should only download what is on the screen.

| When | What |
|---|---|
| First screen | The app shell, one screen and its questions, requested together |
| Topics, Class or a practice link opens | The topic catalog, through `load()` in `packs/context.tsx` |
| Three seconds after the start | The service worker, which then keeps an offline copy of the app and all questions |
| A topic picture is seen | That picture is kept for offline use |

Pictures are left out of the offline copy on purpose. They were 1 MB of 2.3 MB, and most
visitors never open all 48 topics. Offline, a picture that was never seen leaves its flat
color. This follows the [web.dev advice on precaching](https://web.dev/learn/performance/prefetching-prerendering-precaching):
keep too little rather than too much.

## State model

The workspace coordinates these durable browser values:

- profile and learning goal;
- active room.
- the Learner library as one versioned record;
- installed packs in the separate IndexedDB pack repository.

Development mode selects the browser-local Room adapter once for fast UI work.
Production selects the same-origin Worker adapter. Both use the same Room
construction, normalization, participant, and cursor rules. Each room code maps to one SQLite-backed Durable
Object, which serializes joins and teacher updates and automatically expires
after eight hours. Teacher mutations require a browser-held secret token. See
ADR 0003. A hibernating WebSocket subscription broadcasts room snapshots. The
browser sends a small `ping` to notice a dead connection, also when someone comes
back to the tab, and asks over HTTP only while the connection is down. See ADR 0004.

The room object reads the request body before it reads the room. Waiting for
anything except storage between reading and writing would let another request in,
and one of the two changes would be lost.

Live rooms declare either `shared-question` or `guided-training`. Guided
training uses a versioned eight-step plan. Its lobby, pause bit, authored prompt
index, reflection, and completion state are encoded into the existing bounded
room cursor, so the same authorized update and broadcast path synchronizes the
whole lifecycle. Missing mode metadata is interpreted as the legacy shared
question format. See ADR 0005.

Self-paced practice links do not use room state. Their validated query
parameters identify the topic, support language, target language, and level;
each browser owns its own question index.

The Worker validates origin, content type, body size, room schema, participant
schema, and teacher authorization before state changes. Three rate limiting bindings in
`wrangler.jsonc` count reads, writes, and room creation. The key is derived from the
client address with SHA-256, with IPv6 clients grouped by their /64 network. Teacher
actions and leaving have a key of their own for each room token. The counts never touch
storage, so refused requests can't use up the daily writes that rooms need.

## Extension seams and stability

| Seam | Current contract | Expected evolution |
|---|---|---|
| Curriculum | Typed core topics plus schema-versioned `.lfpack` archives through the runtime catalog | Bundled approved packs and migrations for future schema majors |
| Localization | Compile-time EN/PL/JA domain and workspace copy | Locale registration only after fallback, layout, SEO, and review contracts exist |
| Room service | Feature-facing client with local and Worker behavior | Additional adapters may preserve authorization, expiry, errors, and synchronization |
| Learner data | Versioned, user-controlled preview-and-merge JSON import/export | Optional adapters may synchronize only with explicit consent |
| Public discovery | Build generated from the validated catalog | Pack-aware canonical pages without a duplicate content database |
| Deployment | Cloudflare Worker and Durable Objects | Other hosts may implement equivalent same-origin and temporary-state behavior |

These are extension seams, not stable third-party APIs. Before version 1.0,
internal TypeScript interfaces may change with migration notes. Shared external
formats must carry an explicit schema version, fixtures, compatibility tests,
and documented failure behavior.

Do not add arbitrary runtime plugin loading to create extensibility. Prefer
data formats for curriculum, adapters for environmental services, and normal
reviewed code for trusted UI behavior. See the
[open-platform guide](OPEN_PLATFORM.md).

## Adding a backend

Keep feature contracts stable and replace implementations behind boundaries:

1. add authenticated profile and saved-topic repositories;
2. add authenticated participant identity across devices;
3. add institutional moderation and retention controls;
4. preserve the catalog as a pure read model unless content becomes remote.

## Architectural rules

- Imports point inward toward domain contracts.
- Features communicate through workspace commands, not shared mutable state.
- Content validation must remain runnable without a browser.
- Motion never carries business state.
- Sound never carries business state or essential feedback.
- UI localization and target-language content are separate concepts.
- Release limitations are described in docs and UI rather than hidden.
