# Search and deployment readiness

Ask and Talk’s searchable surface is generated from the same validated topic
catalog as the application. Search pages never duplicate the curriculum in a
second hand-maintained data source.

It does not claim rankings, indexing or traffic. Only Google Search Console can show
those, and the project is not connected to it yet.

## Audit of 2027-01-02

Every public page of the live site was read and compared with what ranks for the same
searches.

| Finding | What was done |
|---|---|
| No broken links, orphan pages, duplicate titles or missing canonicals. Every page is at most two clicks from the homepage | Now checked on every build |
| Topic titles didn't say how many questions, which language or which level. The pages that rank do | Titles such as “Morning Routines: 6 English Conversation Questions (A2)” |
| All 48 Japanese topic descriptions were too long for a search result, because the limit counted letters instead of width | Limits follow the width people see |
| Searches such as “Polish conversation questions with English” return ten-line lists, and we had the questions but no page with translations | Six pages at `/{locale}/learn/{language}/` with 100 questions each |
| The teacher page was English only, for readers coming from Polish and Japanese pages | `/pl/teachers/` and `/ja/teachers/` |
| At least 15 other products are called LinguaFlow, most of them for language learning, so the old name couldn't be won | The project is called Ask and Talk. TMview and J-PlatPat had no such mark on 2027-01-02. Internal names such as `linguaflow:pairs-done` stay, so nobody loses saved work |
| The site lives on a `workers.dev` address | Open. [The plan](DEPLOYMENT.md#move-the-public-site-to-its-own-domain) is `askandtalk.com`, not bought yet. It should come before any promotion |

## Generated public architecture

The production build emits **210 canonical pages**:

- `/` — crawlable public product explanation and topic directory;
- `/app/` — noindexed interactive learner and teacher workspace;
- `/en/`, `/pl/`, `/ja/` — localized conversation-topic hubs;
- 144 pages at `/{locale}/topics/{stable-topic-id}/`;
- 36 pages at `/{locale}/questions/{kind}/`, one for each way to start a question;
- 15 pages at `/{locale}/levels/{level}/`, a 30-minute lesson for each level;
- 6 pages at `/{locale}/learn/{language}/`, 100 questions with translations for
  readers of another language;
- `/teachers/`, `/pl/teachers/` and `/ja/teachers/`;
- `/about/` and `/privacy/`, in English;
- a real noindexed `404.html`.

Every topic page contains the localized title, description, category, CEFR
label, central prompt, follow-up questions, vocabulary,
usage guidance, related topics, and a practice link. Stable topic IDs avoid URL
changes when translations improve.

The build also emits:

- `/sitemap.xml` with 210 canonical URLs and reciprocal EN/PL/JA/x-default
  hreflang annotations;
- `/robots.txt` with the canonical sitemap and API exclusion;
- `/llms.txt` with product facts, public sections, source, license, and privacy;
- absolute canonical, Open Graph, and Twitter metadata, including 48 optimized
  topic illustrations shared across localized variants;
- `WebSite`, `Organization` and `WebApplication` schema on the homepage;
- `WebPage`, `LearningResource`, and visible `BreadcrumbList` schema on topics.

No rating, review, accreditation, learner-count, efficacy, AI-powered, or
organizational claims are fabricated. `FAQPage`, `HowTo`, `Course`, and
`SearchAction` schema are intentionally omitted because the current product does
not support those claims or eligibility rules.

## Keyword-to-page map

Keywords describe the actual content and are not repeated unnaturally.

| Search intent | Primary page |
|---|---|
| open-source language conversation platform | `/` |
| English conversation questions | `/en/` |
| Polish conversation questions / pytania do rozmowy po polsku | `/pl/` |
| Japanese conversation questions / 日本語 会話 質問 | `/ja/` |
| Polish / Japanese conversation questions with English | `/en/learn/polish/`, `/en/learn/japanese/` |
| pytania do konwersacji po angielsku z tłumaczeniem | `/pl/learn/english/` |
| 英会話 質問 日本語訳 | `/ja/learn/english/` |
| speaking lessons for language teachers, lekcje konwersacji, 会話 授業 教材 | `/teachers/`, `/pl/teachers/`, `/ja/teachers/` |
| remote work conversation questions | `/en/topics/remote-work/` and alternates |
| what if / would you rather / have you ever questions | `/en/questions/what-if/` and the other kinds, with alternates |
| A1 / B2 English speaking lesson, 日本語会話 中級 | `/en/levels/a1/` and the other levels, with alternates |
| topic-specific questions by CEFR level | corresponding localized topic page |
| Ask and Talk privacy, data, or account requirements | `/privacy/` |
| Ask and Talk open source, license, or maintainer | `/about/` |

The 48 topic pages target their natural long-tail subject. Category and
level-filter pages should only be added when they include distinct educational
guidance; they must not be created as thin keyword permutations. The lesson pages pass
that test because each has its own plan, description and tips.

## Automated quality gate

`npm run audit:seo` validates the built artifact:

- 210 indexable pages, 144 localized topic pages, 36 question pages and 15 lesson pages
  exist;
- canonical URLs are absolute, unique, and use `PUBLIC_SITE_URL`;
- titles and descriptions exist, fit a search result and don't repeat; robots
  directives, one H1 and parseable JSON-LD exist;
- every hreflang address leads to a page that exists;
- topic pages carry full hreflang, learning-resource, and breadcrumb markup;
- topic pages reference existing illustration files and `ImageObject` schema;
- the homepage exposes at least 500 visible words in initial HTML;
- the sitemap contains exactly the canonical pages, no parameters,
  `priority`, or `changefreq`;
- robots and `llms.txt` reference the expected public identity.

`npm run check:deploy` separately refuses deployment unless
`PUBLIC_SITE_URL` is a valid non-example HTTPS origin with no path, query,
fragment, or credentials.

## When the domain changes

The steps for buying and connecting it are in
[Deployment](DEPLOYMENT.md#move-the-public-site-to-its-own-domain). These are the checks for search.

1. Add the repository variable `PUBLIC_SITE_URL`, for example
   `https://your-final-domain.tld`.
2. Run `npm run check:deploy`, `npm run check`, and
   `npx wrangler deploy --dry-run`.
3. Confirm the custom domain, apex/www policy, and HTTPS redirect in Cloudflare.
4. Deploy, then fetch `/`, one page from each locale, `/sitemap.xml`,
   `/robots.txt`, `/llms.txt`, a room link, `/api`, and an unknown path.
5. Validate schema with Google’s
   [Rich Results Test](https://search.google.com/test/rich-results) and
   [Schema.org Validator](https://validator.schema.org/).
6. Add the canonical property to
   [Google Search Console](https://search.google.com/search-console/about),
   submit `/sitemap.xml`, and inspect the homepage and representative EN, PL,
   and JA topic URLs.
7. Measure mobile LCP, INP, and CLS with PageSpeed Insights and review field
   data when it becomes available.
8. Request indexing only after canonical, hreflang, status, and rendered-content
   checks pass.

Google recommends unique public URLs for multilingual versions, sitemap
submission, useful on-page descriptions, and structured data that matches
visible content. See the official
[multilingual-site guidance](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites),
[sitemap documentation](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap),
[snippet guidance](https://developers.google.com/search/docs/appearance/snippet),
and [structured-data introduction](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data).

## Post-launch measurements

Review monthly during the first quarter:

- valid indexed pages versus the expected 210;
- excluded/duplicate pages and soft 404s;
- impressions and clicks by locale, topic, and query;
- sitemap discovery and last-read status;
- mobile p75 LCP, INP, and CLS;
- crawl errors, structured-data warnings, and manual actions;
- external mentions, teacher feedback, and qualified translation reviews.

Never generate shallow pages merely to increase indexed URL count. Add new
search pages only when they provide distinct, reviewed value for a learner or
teacher.
