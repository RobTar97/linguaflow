import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { Plugin } from "vite";
import { topicCatalog } from "../src/catalog/topicCatalog";
import { categoryCopy } from "../src/content/topics";
import { localeNames } from "../src/i18n/localeNames";
import talk from "../src/content/talk.json";
import readings from "../src/content/japaneseReadings.json";
import { collections, type Group } from "../src/content/pairs";
import { levels, type TalkStarter } from "../src/domain/talkSession";
import type { Level, Locale, Topic } from "../src/domain/types";
import { groupNames } from "../src/features/pairs/labels";
import { levelNames } from "../src/i18n/workspaceCopy";
import { categoryTint } from "../src/ui/categoryTint";
import { contentCounts, homepageContent, minifyCss } from "./landing/page";
import { bilingualCopy, bilingualUi, PHRASES_PER_LEVEL, teacherCopy } from "./language-pages";
import { lessonMinutes, levelGuides, levelPageCopy } from "./level-guides";

const OUTPUT_DIR = resolve("dist");
// The app and the generated pages share one set of colors and fonts.
const TOKENS = minifyCss(readFileSync(resolve("src/styles/tokens.css"), "utf8"));
const css = (name: string) => minifyCss(readFileSync(resolve(`scripts/landing/${name}.css`), "utf8"));
const BASE_STYLES = `${TOKENS}${css("base")}`;
// The homepage and the other pages load one small file each. The version in the
// address keeps a cached file from meeting newer HTML.
const stylesheets = { "landing.css": css("landing"), "pages.css": css("pages") };
function stylesheet(name: keyof typeof stylesheets) {
  const version = createHash("sha256").update(stylesheets[name]).digest("hex").slice(0, 8);
  return `<link rel="stylesheet" href="/${name}?v=${version}" />`;
}
const FONT_PRELOAD = `<link rel="preload" href="/fonts/rubik-latin.woff2" as="font" type="font/woff2" crossorigin />`;
const CONTENT_LAST_MODIFIED = "2027-01-02";
const SITE_LAST_MODIFIED = "2027-01-02";
const REPOSITORY_URL = "https://github.com/RobTar97/linguaflow";
const locales: Locale[] = ["EN", "PL", "JA"];
const starters = talk as TalkStarter[];
/** Every page that teaches one language to readers of another. */
const bilingualPairs = locales.flatMap((reader) =>
  locales.filter((target) => bilingualCopy[reader][target]).map((target) => ({ reader, target })));
/** The same page in each language. */
type PathFor = (locale: Locale) => string;
const languageLabels: Record<Locale, Record<Locale, string>> = {
  EN: { EN: "English", PL: "Polish", JA: "Japanese" },
  PL: { EN: "angielski", PL: "polski", JA: "japoński" },
  JA: { EN: "英語", PL: "ポーランド語", JA: "日本語" },
};

const questionCount = contentCounts.topicQuestions + contentCounts.talkQuestions;

const localeConfig = {
  EN: {
    code: "en",
    og: "en_US",
    hubTitle: `${questionCount} English Conversation Questions by Level (A1–C1)`,
    hubDescription:
      "English conversation questions for lessons, pairs and language exchanges. Choose a level, a topic or a kind of question. Free, no sign-up.",
    hubHeading: "English conversation questions",
    hubIntro:
      "Start with a kind of question, your level or a topic you’d talk about anyway. Everything is free, and there is nothing to sign up for.",
    questions: "Conversation questions",
    vocabulary: "Useful vocabulary",
    useTitle: "How to use this conversation topic",
    useSteps: [
      "Read the central prompt aloud and give everyone quiet thinking time.",
      "Use the follow-up questions naturally instead of treating them as a test.",
      "Review the vocabulary only when a speaker needs support.",
    ],
    cta: "Practise this topic in LinguaFlow",
    allTopics: "All English conversation topics",
    category: "Category",
    level: "CEFR level",
    languagePair: "Language pair",
    mainPrompt: "Central conversation prompt",
    related: "Related conversation topics",
    word: "Word",
    support: "Translation",
    part: "Part of speech",
    home: "Home",
  },
  PL: {
    code: "pl",
    og: "pl_PL",
    hubTitle: `${questionCount} pytań do rozmowy po polsku na każdy poziom (A1–C1)`,
    hubDescription:
      "Pytania do rozmowy po polsku na lekcję, do pracy w parach i do wymiany językowej. Wybierz poziom, temat albo rodzaj pytania. Za darmo, bez konta.",
    hubHeading: "Pytania do rozmowy po polsku",
    hubIntro:
      "Zacznij od rodzaju pytania, swojego poziomu albo tematu, o którym i tak chce się rozmawiać. Wszystko jest za darmo i bez zakładania konta.",
    questions: "Pytania do rozmowy",
    vocabulary: "Przydatne słownictwo",
    useTitle: "Jak korzystać z tego tematu",
    useSteps: [
      "Przeczytaj pytanie główne na głos i daj wszystkim chwilę na zastanowienie.",
      "Zadawaj pytania dodatkowe naturalnie, bez zamieniania rozmowy w test.",
      "Sięgaj do słownictwa wtedy, gdy rozmówca potrzebuje wsparcia.",
    ],
    cta: "Ćwicz ten temat w LinguaFlow",
    allTopics: "Wszystkie tematy po polsku",
    category: "Kategoria",
    level: "Poziom CEFR",
    languagePair: "Para językowa",
    mainPrompt: "Główne pytanie do rozmowy",
    related: "Powiązane tematy do rozmowy",
    word: "Słowo",
    support: "Tłumaczenie",
    part: "Część mowy",
    home: "Strona główna",
  },
  JA: {
    code: "ja",
    og: "ja_JP",
    hubTitle: `日本語会話の質問${questionCount}問｜レベル別・トピック別`,
    hubDescription:
      "日本語の会話練習に使える質問集。A1からC1までのレベル、トピック、質問の種類から選べます。授業やペア練習、言語交換に。無料・登録不要。",
    hubHeading: "日本語の会話質問",
    hubIntro:
      "質問の種類、自分のレベル、話したいトピックのどれからでも始められます。すべて無料で、登録も要りません。",
    questions: "会話の質問",
    vocabulary: "役立つ語彙",
    useTitle: "この会話トピックの使い方",
    useSteps: [
      "メインの質問を声に出して読み、考える時間を取りましょう。",
      "テストのようにせず、会話の流れに合わせて追加質問を使いましょう。",
      "話し手が必要なときだけ語彙サポートを確認しましょう。",
    ],
    cta: "LinguaFlowでこのトピックを練習",
    allTopics: "日本語の会話トピック一覧",
    category: "カテゴリー",
    level: "CEFRレベル",
    languagePair: "言語ペア",
    mainPrompt: "メインの会話質問",
    related: "関連する会話トピック",
    word: "単語",
    support: "訳",
    part: "品詞",
    home: "ホーム",
  },
} as const;

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function jsonLd(value: unknown) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

function cleanBaseUrl(value: string) {
  return value.trim().replace(/\/+$/, "");
}

function topicPath(locale: Locale, topic: Topic) {
  return `/${localeConfig[locale].code}/topics/${topic.id}/`;
}

function starterPath(locale: Locale, { id }: TalkStarter) {
  return `/${localeConfig[locale].code}/questions/${id}/`;
}

function levelPath(locale: Locale, level: Level) {
  return `/${localeConfig[locale].code}/levels/${level.toLowerCase()}/`;
}

/** Opens the app in the language of the page. */
function appUrl(locale: Locale, query: string) {
  return `/app/?${query}${locale === "EN" ? "" : `&amp;lang=${locale}&amp;ui=${locale}`}`;
}

function bilingualPath(reader: Locale, target: Locale) {
  return `/${localeConfig[reader].code}/learn/${languageLabels.EN[target].toLowerCase()}/`;
}

/** The address of the English page is older than the other two. */
const teacherPath: PathFor = (locale) => (locale === "EN" ? "/teachers/" : `/${localeConfig[locale].code}/teachers/`);

/** Japanese characters take twice the room in a search result. */
function resultWidth(text: string) {
  return [...text].reduce((width, letter) => width + (letter > "\u2e80" ? 2 : 1), 0);
}

/** The first text that a search result shows whole, or the last one. */
function fitting(limit: number, ...texts: string[]) {
  return texts.find((text) => resultWidth(text) <= limit) ?? texts[texts.length - 1];
}

function talkUrl(locale: Locale, id = "1") {
  return appUrl(locale, `talk=${id}`);
}

function alternateLinks(baseUrl: string, pathFor?: PathFor, versions: Locale[] = locales) {
  return [
    ...versions.map((locale) => {
      const path = pathFor?.(locale) ?? `/${localeConfig[locale].code}/`;
      return `<link rel="alternate" hreflang="${localeConfig[locale].code}" href="${baseUrl}${path}" />`;
    }),
    `<link rel="alternate" hreflang="x-default" href="${baseUrl}${pathFor?.(versions[0]) ?? "/"}" />`,
  ].join("\n    ");
}

function documentShell(options: {
  baseUrl: string;
  locale: Locale;
  title: string;
  description: string;
  canonicalPath: string;
  body: string;
  schema: unknown;
  alternates?: string;
  type?: string;
  image?: { path: string; alt: string; width: number; height: number };
  twitterCard?: "summary" | "summary_large_image";
  stylesheet?: keyof typeof stylesheets;
}) {
  const { baseUrl, locale, title, description, canonicalPath, body, schema } =
    options;
  const canonical = `${baseUrl}${canonicalPath}`;
  const image = options.image ?? {
    path: "/og-image-v4.jpg",
    alt: "Two speech-bubble characters share a picnic. One asks: What fruit should we bring?",
    width: 1280,
    height: 640,
  };
  const copy = localeConfig[locale];
  return `<!doctype html>
<html lang="${copy.code}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#f4f7fe" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <link rel="canonical" href="${canonical}" />
    ${options.alternates ?? ""}
    <meta property="og:type" content="${options.type ?? "article"}" />
    <meta property="og:site_name" content="LinguaFlow" />
    <meta property="og:locale" content="${copy.og}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${baseUrl}${image.path}" />
    <meta property="og:image:width" content="${image.width}" />
    <meta property="og:image:height" content="${image.height}" />
    <meta property="og:image:alt" content="${escapeHtml(image.alt)}" />
    <meta name="twitter:card" content="${options.twitterCard ?? "summary_large_image"}" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${baseUrl}${image.path}" />
    <meta name="twitter:image:alt" content="${escapeHtml(image.alt)}" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />
    <title>${escapeHtml(title)}</title>
    ${FONT_PRELOAD}
    <style>${BASE_STYLES}</style>
    ${stylesheet(options.stylesheet ?? "pages.css")}
    <script type="application/ld+json">${jsonLd(schema)}</script>
  </head>
  <body>
    ${body}
  </body>
</html>`;
}

const shared = {
  EN: {
    skip: "Skip to content", home: "LinguaFlow home", topics: "Topics", teachers: "For teachers", start: "Start speaking",
    about: "Open-source conversation practice for two people or a whole class. MIT License.",
    practise: "Practise", pair: "Pair practice", solo: "On your own", join: "Join a room", teach: "Teach a class",
    project: "Project", aboutLink: "About", privacy: "Privacy", source: "Source on GitHub",
    level: "Level", all: "All", again: "Now say it out loud.",
    menu: "Menu", close: "Close", talk: "Talk", ask: "Start with a question", askMore: "More ways to ask", allTopics: "All topics",
    begin: "Ways to begin an answer", talkCta: "Talk about these questions",
    talkTitle: (name: string, n: number) => `${name} ${n} Conversation Questions | LinguaFlow`,
    talkLede: (n: number, range: string) => `${n} questions from ${range}, each with an example answer. Read one aloud, answer it, then swap.`,
  },
  PL: {
    skip: "Przejdź do treści", home: "Strona główna LinguaFlow", topics: "Tematy", teachers: "Dla nauczycieli", start: "Zacznij mówić",
    about: "Otwarty projekt do ćwiczenia rozmów, we dwoje albo z całą klasą. Licencja MIT.",
    practise: "Ćwicz", pair: "Ćwiczenia w parach", solo: "Samodzielnie", join: "Dołącz do pokoju", teach: "Poprowadź lekcję",
    project: "Projekt", aboutLink: "O projekcie", privacy: "Prywatność", source: "Kod na GitHubie",
    level: "Poziom", all: "Wszystkie", again: "A teraz powiedz to na głos.",
    menu: "Menu", close: "Zamknij", talk: "Rozmowa", ask: "Zacznij od pytania", askMore: "Inne rodzaje pytań", allTopics: "Wszystkie tematy",
    begin: "Jak zacząć odpowiedź", talkCta: "Porozmawiaj o tych pytaniach",
    talkTitle: (name: string, n: number) => `${name} ${n} pytań do rozmowy | LinguaFlow`,
    talkLede: (n: number, range: string) => `${n} pytań na poziomach ${range}, każde z przykładową odpowiedzią. Przeczytaj jedno na głos, odpowiedz, a potem się zamieńcie.`,
  },
  JA: {
    skip: "本文へ移動", home: "LinguaFlow ホーム", topics: "トピック", teachers: "先生向け", start: "話してみる",
    about: "二人でもクラスでも使える、オープンソースの会話練習。MITライセンス。",
    practise: "練習する", pair: "ペア練習", solo: "ひとりで", join: "ルームに参加", teach: "授業で使う",
    project: "プロジェクト", aboutLink: "LinguaFlowについて", privacy: "プライバシー", source: "GitHubのソースコード",
    level: "レベル", all: "すべて", again: "さあ、声に出してみましょう。",
    menu: "メニュー", close: "閉じる", talk: "話す", ask: "質問から始める", askMore: "ほかの聞き方", allTopics: "すべてのトピック",
    begin: "答え方のヒント", talkCta: "この質問で話してみる",
    talkTitle: (name: string, n: number) => `${name} 会話の質問${n}選 | LinguaFlow`,
    talkLede: (n: number, range: string) => `${range}レベルの質問が${n}問。どれも答えの例つきです。声に出して読み、答えたら交代しましょう。`,
  },
} as const;

/** The topic data has the English name. */
const partNames: Record<Locale, Record<string, string>> = {
  EN: {},
  PL: { noun: "rzeczownik", verb: "czasownik", adjective: "przymiotnik", adverb: "przysłówek", phrase: "zwrot", expression: "wyrażenie" },
  JA: { noun: "名詞", verb: "動詞", adjective: "形容詞", adverb: "副詞", phrase: "フレーズ", expression: "表現" },
};

function header(locale: Locale, className = "page", pathFor?: PathFor) {
  const copy = shared[locale];
  const links = `<a href="/app/?pair=1">${copy.pair}</a>
      <a href="/${localeConfig[locale].code}/">${copy.topics}</a>
      <a href="${teacherPath(locale)}">${copy.teachers}</a>`;
  // The phone menu is a native popover: no script, and Escape or a tap outside closes it.
  return `<a class="skip-link" href="#main-content">${copy.skip}</a><header class="site-header ${className}">
    <a class="brand" href="/" aria-label="${copy.home}">LinguaFlow</a>
    <nav aria-label="LinguaFlow">
      ${links}
      <a class="nav-cta" href="${talkUrl(locale)}">${copy.start}</a>
    </nav>
    <button class="menu-button" type="button" popovertarget="menu" aria-label="${copy.menu}"><i></i></button>
    <div class="menu" id="menu" popover>
      <button type="button" popovertarget="menu" popovertargetaction="hide">${copy.close}</button>
      <nav aria-label="${copy.menu}"><a href="${talkUrl(locale)}">${copy.talk}</a>
      ${links}
      <a href="/app/?role=student">${copy.join}</a></nav>
      <p>${languageLinks(pathFor).map(([href, label, lang]) => `<a href="${href}" lang="${lang}" hreflang="${lang}">${label}</a>`).join("")}</p>
    </div>
  </header>`;
}

/** On a topic or question page the language links lead to the same page. */
function languageLinks(pathFor?: PathFor) {
  return locales.map((code): [string, string, string] => [pathFor?.(code) ?? `/${localeConfig[code].code}/`, localeNames[code], localeConfig[code].code]);
}

function footer(locale: Locale, pathFor?: PathFor) {
  const copy = shared[locale];
  const list = (title: string, links: [string, string, string?][]) =>
    `<div><b>${title}</b><ul>${links.map(([href, label, lang]) => `<li><a href="${href}"${lang ? ` lang="${lang}" hreflang="${lang}"` : ""}>${label}</a></li>`).join("")}</ul></div>`;
  return `<footer class="site-footer"><div class="page">
    <div><a class="brand" href="/" aria-label="${copy.home}">LinguaFlow</a><p>${copy.about}</p></div>
    ${list(copy.practise, [[talkUrl(locale), copy.talk], ["/app/?pair=1", copy.pair], ["/app/?role=student", copy.join], ["/app/?role=teacher", copy.teach]])}
    ${list(copy.topics, languageLinks(pathFor))}
    ${list(copy.project, [[teacherPath(locale), copy.teachers], ["/about/", copy.aboutLink], ["/privacy/", copy.privacy], [REPOSITORY_URL, copy.source]])}
  </div></footer>`;
}

/** Speech bubbles that lead to one kind of question. Blue and mint take turns. */
function starterBubbles(locale: Locale, except?: TalkStarter) {
  return `<ul class="bubbles">${starters.filter((starter) => starter !== except).map((starter) =>
    `<li><a href="${starterPath(locale, starter)}">${escapeHtml(starter.name[locale])}</a></li>`).join("")}</ul>`;
}

/** One lesson for each level, easiest first. */
function levelBubbles(locale: Locale, except?: Level) {
  return `<ul class="bubbles">${levels.filter((level) => level !== except).map((level) =>
    `<li><a href="${levelPath(locale, level)}">${level} ${levelNames[locale][level]}</a></li>`).join("")}</ul>`;
}

/** Topic tiles on the homepage, in topic lists and under "Related". */
function topicTiles(topics: readonly Topic[], locale: Locale) {
  return topics.map((topic) =>
    `<li data-level="${topic.level}"><a href="${topicPath(locale, topic)}"><i style="--tint:${categoryTint(topic.category)}"><img src="${topicImagePath(topic, "webp")}" width="440" height="440" alt="" loading="lazy" decoding="async" /></i><strong>${escapeHtml(topic.title[locale])}</strong><small>${topic.level} · ${escapeHtml(categoryCopy[topic.category][locale])}</small></a></li>`,
  ).join("");
}

function topicDescription(topic: Topic, locale: Locale) {
  const more = topic.followUps[locale].length;
  const rest = {
    EN: `Plus ${more} more ${topic.level} questions in English, with useful words in Polish and Japanese. Free, no sign-up.`,
    PL: `Do tego ${more} pytań po polsku na poziomie ${topic.level} i słowa po angielsku i japońsku. Za darmo, bez konta.`,
    JA: `ほかに${more}問の質問と、英語・ポーランド語の訳つき単語。${topic.level}の日本語会話練習に。無料・登録不要。`,
  }[locale];
  const space = locale === "JA" ? "" : " ";
  return fitting(160, `${topic.mainPrompt[locale]}${space}${rest}`, `${topic.description[locale]}${space}${rest}`, `${topic.title[locale]}. ${rest}`);
}

function topicTitle(topic: Topic, locale: Locale) {
  const count = topic.followUps[locale].length + 1;
  const name = topic.title[locale];
  return {
    EN: fitting(60, `${name}: ${count} English Conversation Questions (${topic.level})`, `${name}: ${count} Conversation Questions (${topic.level})`, `${name}: ${topic.level} Conversation Questions`),
    PL: fitting(60, `${name}: ${count} pytań do rozmowy po polsku (${topic.level})`, `${name}: ${count} pytań do rozmowy (${topic.level})`),
    JA: fitting(62, `${name}｜日本語会話の質問${count}問（${topic.level}）| LinguaFlow`, `${name}｜日本語会話の質問${count}問（${topic.level}）`),
  }[locale];
}

function practiceUrl(topic: Topic, target: Locale) {
  const params = new URLSearchParams({
    practice: topic.id,
    target,
    level: topic.level,
  });
  return `/app/?${escapeHtml(params.toString())}`;
}

/** The JPG has a background for link previews. The WebP is transparent, for the pages. */
function topicImagePath(topic: Topic, format: "jpg" | "webp" = "jpg") {
  return `/images/topics/art-${topic.atlas ?? 1}-${topic.artIndex}.${format}`;
}

function invitation(text: string, href: string, label: string) {
  return `<aside class="again"><img src="/images/sections/mint-cheer.webp" width="360" height="365" alt="" loading="lazy" /><p>${text}</p><a class="button" href="${href}">${label}</a></aside>`;
}

function topicPage(baseUrl: string, topic: Topic, locale: Locale) {
  const copy = localeConfig[locale];
  const pathFor: PathFor = (code) => topicPath(code, topic);
  const canonicalPath = pathFor(locale);
  const canonical = `${baseUrl}${canonicalPath}`;
  const imagePath = topicImagePath(topic);
  const imageUrl = `${baseUrl}${imagePath}`;
  const imageAlt = {
    EN: `${topic.title.EN} conversation topic illustration`,
    PL: `Ilustracja tematu rozmowy: ${topic.title.PL}`,
    JA: `${topic.title.JA}の会話トピックのイラスト`,
  }[locale];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${canonical}#page`,
        url: canonical,
        name: topic.title[locale],
        description: topic.description[locale],
        inLanguage: copy.code,
        dateModified: CONTENT_LAST_MODIFIED,
        isPartOf: { "@id": `${baseUrl}/#website` },
        mainEntity: { "@id": `${canonical}#resource` },
        primaryImageOfPage: { "@id": `${canonical}#image` },
      },
      {
        "@type": "LearningResource",
        "@id": `${canonical}#resource`,
        name: topic.title[locale],
        description: topic.description[locale],
        inLanguage: copy.code,
        educationalLevel: topic.level,
        learningResourceType: "Conversation prompts",
        isAccessibleForFree: true,
        license: `${REPOSITORY_URL}/blob/main/LICENSE`,
        teaches: `${topic.title[locale]} conversation in ${languageLabels[locale][locale]}`,
        image: imageUrl,
      },
      {
        "@type": "ImageObject",
        "@id": `${canonical}#image`,
        contentUrl: imageUrl,
        caption: imageAlt,
        width: 960,
        height: 504,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: copy.home,
            item: `${baseUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: copy.allTopics,
            item: `${baseUrl}/${copy.code}/`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: topic.title[locale],
            item: canonical,
          },
        ],
      },
    ],
  };
  const questionItems = topic.followUps[locale]
    .map((question) => `<li>${escapeHtml(question)}</li>`)
    .join("");
  const others = locales.filter((code) => code !== locale);
  const vocabularyRows = topic.vocabulary[locale]
    .map((item, index) =>
      `<tr><td><strong>${escapeHtml(item.word)}</strong></td>${others.map((code) => `<td lang="${localeConfig[code].code}">${escapeHtml(topic.vocabulary[code][index].word)}</td>`).join("")}<td>${partNames[locale][item.part] ?? escapeHtml(item.part)}</td></tr>`)
    .join("");
  const relatedTopics = topicCatalog
    .all()
    .filter((candidate) => candidate.id !== topic.id && candidate.category === topic.category)
    .slice(0, 4);
  const body = `${header(locale, "page", pathFor)}
    <main id="main-content" class="with-cta">
      <div class="band" style="--tint:${categoryTint(topic.category)}">
        <div class="page band-grid">
          <div>
            <a class="back" href="/${copy.code}/">${copy.allTopics}</a>
            <h1>${escapeHtml(topic.title[locale])}</h1>
            <p class="lede">${escapeHtml(topic.description[locale])}</p>
            <ul class="facts"><li>${topic.level}</li><li>${escapeHtml(categoryCopy[topic.category][locale])}</li></ul>
            <a class="button" href="${practiceUrl(topic, locale)}">${copy.cta}</a>
          </div>
          <img class="feature-visual topic-visual" src="${topicImagePath(topic, "webp")}" width="440" height="440" alt="${escapeHtml(imageAlt)}" fetchpriority="high" />
        </div>
      </div>
      <div class="page content">
        <section class="ask"><h2 class="sr">${copy.mainPrompt}</h2><p>${escapeHtml(topic.mainPrompt[locale])}</p></section>
        <div class="topic-body">
          <section><h2>${copy.questions}</h2><ol class="questions">${questionItems}</ol></section>
          <aside class="use"><h2>${copy.useTitle}</h2><ol>${copy.useSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol></aside>
        </div>
        <section>
          <h2>${copy.vocabulary}</h2>
          <table class="vocab">
            <thead><tr><th scope="col">${copy.word}</th>${others.map((code) => `<th scope="col">${languageLabels[locale][code]}</th>`).join("")}<th scope="col">${copy.part}</th></tr></thead>
            <tbody>${vocabularyRows}</tbody>
          </table>
        </section>
        ${relatedTopics.length ? `<section><h2>${copy.related}</h2><ul class="wall">${topicTiles(relatedTopics, locale)}</ul></section>` : ""}
        ${invitation(shared[locale].again, practiceUrl(topic, locale), copy.cta)}
      </div>
      <p class="cta-bar"><a class="button" href="${practiceUrl(topic, locale)}">${copy.cta}</a></p>
    </main>
    ${footer(locale, pathFor)}`;
  return documentShell({
    baseUrl,
    locale,
    title: topicTitle(topic, locale),
    description: topicDescription(topic, locale),
    canonicalPath,
    alternates: alternateLinks(baseUrl, pathFor),
    body,
    schema,
    image: { path: imagePath, alt: imageAlt, width: 960, height: 504 },
    twitterCard: "summary",
  });
}

/** One kind of question: a dozen or more to ask, with ways to begin and example answers. */
function starterPage(baseUrl: string, starter: TalkStarter, locale: Locale) {
  const copy = localeConfig[locale];
  const ui = shared[locale];
  const pathFor: PathFor = (code) => starterPath(code, starter);
  const canonical = `${baseUrl}${pathFor(locale)}`;
  const name = starter.name[locale];
  const levels = starter.questions.map(({ level }) => level).sort();
  const lede = ui.talkLede(starter.questions.length, [...new Set([levels[0], levels.at(-1)])].join("–"));
  const cta = `<a class="button" href="${talkUrl(locale, starter.id)}">${ui.talkCta}</a>`;
  const samples = starter.questions.filter((_, index) => index % 5 === 1).slice(0, 3);
  const body = `${header(locale, "page", pathFor)}
    <main id="main-content" class="with-cta">
      <div class="band" style="--tint:var(--tint-${starter.tint})">
        <div class="page band-grid">
          <div>
            <a class="back" href="/${copy.code}/">${copy.hubHeading}</a>
            <h1>${escapeHtml(name)}</h1>
            <p class="lede">${lede}</p>
            ${cta}
          </div>
          <div class="samples" aria-hidden="true">${samples.map(({ ask }) => `<p>${escapeHtml(ask[locale])}</p>`).join("")}</div>
        </div>
      </div>
      <div class="page content">
        <div class="topic-body">
          <section><h2>${copy.questions}</h2><ol class="questions">${starter.questions.map(({ level, ask, answer }) => `<li><b>${level}</b>${escapeHtml(ask[locale])}<small>${escapeHtml(answer[locale])}</small></li>`).join("")}</ol></section>
          <aside class="use"><h2>${ui.begin}</h2><p>${escapeHtml(starter.hint[locale])}</p><ul>${starter.frames[locale].map((frame) => `<li>${escapeHtml(frame)}</li>`).join("")}</ul></aside>
        </div>
      </div>
      <div class="page content">
        <section><h2>${ui.askMore}</h2>${starterBubbles(locale, starter)}</section>
        ${invitation(ui.again, talkUrl(locale, starter.id), ui.talkCta)}
      </div>
      <p class="cta-bar">${cta}</p>
    </main>
    ${footer(locale, pathFor)}`;
  return documentShell({
    baseUrl,
    locale,
    title: ui.talkTitle(name, starter.questions.length),
    description: `${name} ${lede}`,
    canonicalPath: pathFor(locale),
    alternates: alternateLinks(baseUrl, pathFor),
    body,
    schema: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "LearningResource",
          "@id": `${canonical}#resource`,
          url: canonical,
          name,
          description: lede,
          inLanguage: copy.code,
          educationalLevel: [...new Set(levels)],
          learningResourceType: "Conversation prompts",
          isAccessibleForFree: true,
          license: `${REPOSITORY_URL}/blob/main/LICENSE`,
          dateModified: CONTENT_LAST_MODIFIED,
          isPartOf: { "@id": `${baseUrl}/#website` },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [[copy.home, `${baseUrl}/`], [copy.hubHeading, `${baseUrl}/${copy.code}/`], [name, canonical]]
            .map(([label, item], index) => ({ "@type": "ListItem", position: index + 1, name: label, item })),
        },
      ],
    },
  });
}

/** A 30-minute lesson for one level, with everything the library has for it. */
function levelPage(baseUrl: string, level: Level, locale: Locale) {
  const copy = localeConfig[locale];
  const ui = levelPageCopy[locale];
  const guide = levelGuides[locale][level];
  const pathFor: PathFor = (code) => levelPath(code, level);
  const canonical = `${baseUrl}${pathFor(locale)}`;
  const kinds = starters
    .map((starter) => ({ starter, questions: starter.questions.filter((question) => question.level === level) }))
    .filter(({ questions }) => questions.length);
  const total = kinds.reduce((sum, { questions }) => sum + questions.length, 0);
  const activities = (Object.keys(collections) as Group[]).flatMap((group) =>
    collections[group].filter((deck) => deck.level === level).map((deck) => ({ group, deck })));
  const topics = topicCatalog.all().filter((topic) => topic.level === level);
  const href = appUrl(locale, `talk=1&amp;level=${level}`);
  const cta = `<a class="button" href="${href}">${ui.cta(level)}</a>`;
  const description = ui.description(level, total, activities.length);
  const body = `${header(locale, "page", pathFor)}
    <main id="main-content" class="with-cta">
      <div class="band" style="--tint:var(--tint-${levels.indexOf(level) + 1})">
        <div class="page band-grid">
          <div>
            <a class="back" href="/${copy.code}/">${copy.hubHeading}</a>
            <h1>${ui.heading(level)}</h1>
            <p class="lede">${guide.can}</p>
            ${cta}
          </div>
          <div class="samples" aria-hidden="true">${[1, 3, 5].map((index) => `<p>${escapeHtml(kinds[index].questions[0].ask[locale])}</p>`).join("")}</div>
        </div>
      </div>
      <div class="page content">
        <div class="topic-body">
          <section><h2>${ui.plan}</h2><ol class="questions plan">${ui.steps.map((step, index) => `<li><b>${ui.minutes(lessonMinutes[index])}</b><span>${step}</span></li>`).join("")}</ol></section>
          <aside class="use"><h2>${ui.tips}</h2><ul>${guide.tips.map((tip) => `<li>${tip}</li>`).join("")}</ul></aside>
        </div>
        <section><h2>${ui.questions(level)}</h2><div class="kinds">${kinds.map(({ starter, questions }) =>
          `<div><h3><a href="${starterPath(locale, starter)}">${escapeHtml(starter.name[locale])}</a></h3><ul>${questions.map(({ ask }) => `<li>${escapeHtml(ask[locale])}</li>`).join("")}</ul></div>`).join("")}</div></section>
        <section><h2>${ui.activities}</h2><ul class="decks">${activities.map(({ group, deck }) =>
          `<li><a href="${appUrl(locale, `pair=1&amp;group=${group}&amp;deck=${deck.id}&amp;level=${level}`)}"><small>${escapeHtml(groupNames[locale][group])}</small><strong>${escapeHtml(deck.title[locale])}</strong><span>${escapeHtml(deck.goal[locale])}</span></a></li>`).join("")}</ul></section>
        <section><h2>${ui.topics}</h2><ul class="wall">${topicTiles(topics, locale)}</ul></section>
        <section><h2>${ui.others}</h2>${levelBubbles(locale, level)}</section>
        ${invitation(shared[locale].again, href, ui.cta(level))}
      </div>
      <p class="cta-bar">${cta}</p>
    </main>
    ${footer(locale, pathFor)}`;
  return documentShell({
    baseUrl,
    locale,
    title: fitting(66, ui.title(level, levelNames[locale][level]), ui.title(level, levelNames[locale][level]).replace(" | LinguaFlow", "")),
    description,
    canonicalPath: pathFor(locale),
    alternates: alternateLinks(baseUrl, pathFor),
    body,
    schema: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "LearningResource",
          "@id": `${canonical}#resource`,
          url: canonical,
          name: ui.heading(level),
          description,
          inLanguage: copy.code,
          educationalLevel: level,
          learningResourceType: "Lesson plan",
          timeRequired: "PT30M",
          isAccessibleForFree: true,
          license: `${REPOSITORY_URL}/blob/main/LICENSE`,
          dateModified: CONTENT_LAST_MODIFIED,
          isPartOf: { "@id": `${baseUrl}/#website` },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [[copy.home, `${baseUrl}/`], [copy.hubHeading, `${baseUrl}/${copy.code}/`], [ui.heading(level), canonical]]
            .map(([label, item], index) => ({ "@type": "ListItem", position: index + 1, name: label, item })),
        },
      ],
    },
  });
}

/** Twenty questions for a level, taking turns between the kinds so that no two in a row sound alike. */
function questionMix(level: Level) {
  const kinds = starters.map((starter) => starter.questions.filter((question) => question.level === level));
  const longest = Math.max(...kinds.map((questions) => questions.length));
  return Array.from({ length: longest }, (_, turn) => kinds.flatMap((questions) => questions[turn] ?? []))
    .flat()
    .slice(0, PHRASES_PER_LEVEL);
}

/** Words for a list with translations, with the real number of questions in them. */
function bilingualText(reader: Locale, target: Locale) {
  const count = String(levels.reduce((sum, level) => sum + questionMix(level).length, 0));
  const copy = bilingualCopy[reader][target]!;
  return Object.fromEntries(Object.entries(copy).map(([key, text]) => [key, text.replace("{count}", count)])) as unknown as typeof copy;
}

/** Questions in one language for people who read another. */
function bilingualPage(baseUrl: string, reader: Locale, target: Locale) {
  const page = bilingualText(reader, target);
  const ui = bilingualUi[reader];
  const copy = localeConfig[reader];
  const readers = locales.filter((code) => code !== target);
  const pathFor: PathFor = (code) => bilingualPath(code, target);
  const canonical = `${baseUrl}${pathFor(reader)}`;
  const href = `/app/?talk=1&amp;lang=${target}&amp;ui=${reader}`;
  const cta = `<a class="button" href="${href}">${ui.cta}</a>`;
  const mixes = levels.map((level) => ({ level, questions: questionMix(level) }));
  const spoken = (text: string) => `<span lang="${localeConfig[target].code}">${escapeHtml(text)}</span>`;
  const romaji = (text: string) => target === "JA"
    ? `<small lang="ja-Latn">${escapeHtml((readings as unknown as Record<string, [string]>)[text][0])}</small>`
    : "";
  const other = bilingualPairs.find((pair) => pair.reader === reader && pair.target !== target)!;
  const body = `${header(reader)}
    <main id="main-content" class="with-cta">
      <div class="band" style="--tint:var(--tint-${target === "JA" ? 4 : target === "PL" ? 2 : 5})">
        <div class="page band-grid">
          <div><h1>${page.heading}</h1><p class="lede">${page.lede}</p>${cta}</div>
          <div class="samples" aria-hidden="true">${[0, 2, 3].map((index) => `<p lang="${localeConfig[target].code}">${escapeHtml(mixes[0].questions[index].ask[target])}</p>`).join("")}</div>
        </div>
      </div>
      <div class="page content">
        <nav aria-label="${shared[reader].level}"><ul class="bubbles">${levels.map((level) => `<li><a href="#${level.toLowerCase()}">${level} ${levelNames[reader][level]}</a></li>`).join("")}</ul></nav>
        <aside class="use"><h2>${ui.use}</h2><ol>${ui.tips.map((tip) => `<li>${tip}</li>`).join("")}</ol></aside>
        ${mixes.map(({ level, questions }) => `<section id="${level.toLowerCase()}"><h2>${level} ${levelNames[reader][level]}</h2><ol class="questions phrases">${questions.map(({ ask }) =>
          `<li>${spoken(ask[target])}${romaji(ask[target])}<small>${escapeHtml(ask[reader])}</small></li>`).join("")}</ol></section>`).join("\n        ")}
        <section><h2>${ui.more}</h2><p><a class="back" href="/${localeConfig[target].code}/" hreflang="${localeConfig[target].code}" lang="${localeConfig[target].code}">${localeConfig[target].hubHeading}</a></p></section>
        <section><h2>${ui.others}</h2><p><a class="back" href="${bilingualPath(reader, other.target)}">${bilingualText(reader, other.target).link}</a></p></section>
        ${invitation(shared[reader].again, href, ui.cta)}
      </div>
      <p class="cta-bar">${cta}</p>
    </main>
    ${footer(reader)}`;
  return documentShell({
    baseUrl,
    locale: reader,
    title: page.title,
    description: page.description,
    canonicalPath: pathFor(reader),
    alternates: alternateLinks(baseUrl, pathFor, readers),
    body,
    schema: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "LearningResource",
          "@id": `${canonical}#resource`,
          url: canonical,
          name: page.heading,
          description: page.description,
          inLanguage: [localeConfig[target].code, copy.code],
          teaches: languageLabels[reader][target],
          educationalLevel: levels,
          learningResourceType: "Conversation prompts",
          isAccessibleForFree: true,
          license: `${REPOSITORY_URL}/blob/main/LICENSE`,
          dateModified: CONTENT_LAST_MODIFIED,
          isPartOf: { "@id": `${baseUrl}/#website` },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [[copy.home, `${baseUrl}/`], [page.heading, canonical]]
            .map(([label, item], index) => ({ "@type": "ListItem", position: index + 1, name: label, item })),
        },
      ],
    },
  });
}

function teacherPage(baseUrl: string, locale: Locale) {
  const copy = teacherCopy[locale];
  const levelLinks = levels
    .map((level) => `<a href="${levelPath(locale, level)}">${level} ${levelNames[locale][level]}</a>`)
    .join(locale === "JA" ? "、" : ", ");
  return supportingPage({
    baseUrl,
    locale,
    path: teacherPath(locale),
    alternates: alternateLinks(baseUrl, teacherPath),
    title: copy.title,
    description: copy.description,
    heading: copy.heading,
    lede: copy.lede,
    action: `<a class="button" href="/app/?role=teacher">${copy.cta}</a>`,
    sections: copy.sections.map(([title, text]) => [title, text.replace("{levels}", levelLinks)]),
    next: { text: copy.closing, href: "/app/?role=teacher", label: copy.cta },
    schemaType: "WebPage",
    image: { path: "/images/linguaflow-class-1200.webp", alt: copy.imageAlt, width: 1200, height: 675 },
  });
}

function hubPage(baseUrl: string, locale: Locale) {
  const copy = localeConfig[locale];
  const canonicalPath = `/${copy.code}/`;
  const canonical = `${baseUrl}${canonicalPath}`;
  const topics = topicCatalog.all();
  const filter = ["", ...levels].map((level) =>
    `<input type="radio" name="level" id="l-${level || "all"}"${level ? "" : " checked"} /><label for="l-${level || "all"}">${level || shared[locale].all}</label>`,
  ).join("");
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${canonical}#page`,
    url: canonical,
    name: copy.hubHeading,
    description: copy.hubDescription,
    inLanguage: copy.code,
    dateModified: CONTENT_LAST_MODIFIED,
    isPartOf: { "@id": `${baseUrl}/#website` },
  };
  const body = `${header(locale)}
    <main id="main-content">
      <div class="band">
        <div class="page band-grid">
          <div><h1>${copy.hubHeading}</h1><p class="lede">${copy.hubIntro}</p></div>
          <div class="trio">${topics.slice(8, 11).map((topic) => `<img src="${topicImagePath(topic, "webp")}" width="440" height="440" alt="" />`).join("")}</div>
        </div>
      </div>
      <div class="page hub">
        <h2>${shared[locale].ask}</h2>
        ${starterBubbles(locale)}
        <h2>${levelPageCopy[locale].byLevel}</h2>
        ${levelBubbles(locale)}
        <p class="translated">${bilingualPairs.filter(({ target }) => target === locale).map(({ reader, target }) =>
          `<a href="${bilingualPath(reader, target)}" lang="${localeConfig[reader].code}" hreflang="${localeConfig[reader].code}">${bilingualText(reader, target).link}</a>`).join("")}</p>
        <h2>${shared[locale].allTopics}</h2>
        <fieldset class="levels"><legend>${shared[locale].level}</legend>${filter}</fieldset>
        <ul class="wall">${topicTiles(topics, locale)}</ul>
      </div>
    </main>
    ${footer(locale)}`;
  return documentShell({
    baseUrl,
    locale,
    title: copy.hubTitle,
    description: copy.hubDescription,
    canonicalPath,
    alternates: alternateLinks(baseUrl),
    body,
    schema,
    type: "website",
  });
}

function supportingPage({ baseUrl, path, title, description, heading, lede, sections, next, schemaType, image, action = "", alternates, locale = "EN" }: {
  baseUrl: string;
  path: string;
  title: string;
  description: string;
  heading: string;
  lede: string;
  sections: [string, string][];
  next: { text: string; href: string; label: string };
  schemaType: "AboutPage" | "WebPage";
  image?: { path: string; alt: string; width: number; height: number };
  /** The button beside the picture, for pages that ask people to do something. */
  action?: string;
  alternates?: string;
  locale?: Locale;
}) {
  const canonical = `${baseUrl}${path}`;
  return documentShell({
    baseUrl,
    locale,
    alternates,
    title,
    description,
    canonicalPath: path,
    type: "website",
    image,
    schema: {
      "@context": "https://schema.org",
      "@type": schemaType,
      "@id": `${canonical}#page`,
      url: canonical,
      name: heading,
      description,
      inLanguage: localeConfig[locale].code,
      dateModified: CONTENT_LAST_MODIFIED,
      isPartOf: { "@id": `${baseUrl}/#website` },
    },
    body: `${header(locale, "page", alternates ? teacherPath : undefined)}
      <main id="main-content">
        <div class="band"><div class="page${image ? " band-grid" : ""}">
          <div><h1>${heading}</h1><p class="lede">${lede}</p>${action}</div>
          ${image ? `<picture><source media="(max-width: 720px)" srcset="/images/linguaflow-class-720.webp" /><img class="feature-visual" src="${image.path}" width="${image.width}" height="${image.height}" alt="${image.alt}" fetchpriority="high" /></picture>` : ""}
        </div></div>
        <div class="page content">
          <div class="reading">${sections.map(([title, text]) => `<section class="split"><h2>${title}</h2><p>${text}</p></section>`).join("")}</div>
          ${invitation(next.text, next.href, next.label)}
        </div>
      </main>
      ${footer(locale)}`,
  });
}

/** One topic from each of the twelve categories. */
function featuredTopics() {
  return [...new Map(topicCatalog.all().map((topic) => [topic.category, topic])).values()];
}

function homepageSchema(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: `${baseUrl}/`,
        name: "LinguaFlow",
        description:
          "Open-source conversation practice for English, Polish, and Japanese learners, teachers, and classrooms.",
        inLanguage: ["en", "pl", "ja"],
        publisher: { "@id": `${baseUrl}/#organization` },
      },
      {
        // Other products share the name. This ties the site to its source.
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        name: "LinguaFlow",
        url: `${baseUrl}/`,
        logo: `${baseUrl}/icon-512.png`,
        sameAs: [REPOSITORY_URL],
      },
      {
        "@type": "WebApplication",
        "@id": `${baseUrl}/#application`,
        name: "LinguaFlow",
        url: `${baseUrl}/`,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires a modern web browser",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: 0,
          priceCurrency: "USD",
        },
        featureList: [
          `${contentCounts.topics} multilingual conversation topics`,
          `${contentCounts.talkQuestions} open questions in ${starters.length} kinds, with example answers`,
          `${contentCounts.pairActivities} pair speaking activities`,
          "English, Polish, and Japanese interface and prompts",
          "CEFR levels A1 through C1",
          "Self-paced practice links",
          "Synchronized teacher-led rooms",
        ],
        license: `${REPOSITORY_URL}/blob/main/LICENSE`,
        codeRepository: REPOSITORY_URL,
      },
    ],
  };
}

function homepagePage(baseUrl: string) {
  const description =
    `Questions that get two people talking, in English, Polish or Japanese. ${contentCounts.pairActivities} pair activities, ${contentCounts.topics} topics and lessons from A1 to C1. Free, no sign-up.`;
  return documentShell({
    baseUrl,
    locale: "EN",
    title: "English, Polish & Japanese Speaking Practice | LinguaFlow",
    description,
    canonicalPath: "/",
    type: "website",
    alternates: alternateLinks(baseUrl),
    schema: homepageSchema(baseUrl),
    stylesheet: "landing.css",
    body: `${header("EN", "home-header")}${homepageContent(topicTiles(featuredTopics(), "EN"), starterBubbles("EN"), levelBubbles("EN"), REPOSITORY_URL, bilingualPairs.filter(({ reader }) => reader === "EN").map(({ reader, target }) => `<a href="${bilingualPath(reader, target)}">${bilingualText(reader, target).link}</a>`).join(""))}${footer("EN")}`,
  });
}

function workspacePage(index: string, baseUrl: string) {
  return index
    .replace(
      /<meta\s+name="robots"[\s\S]*?\/>/i,
      '<meta name="robots" content="noindex, follow" />',
    )
    .replace(
      /<link rel="canonical" href="[^"]+" \/>/,
      `<link rel="canonical" href="${baseUrl}/app/" />`,
    )
    .replace(/\s*<link rel="alternate"[^>]+\/>/g, "")
    .replace(
      /<title>[^<]+<\/title>/,
      "<title>LinguaFlow Workspace</title>",
    )
    .replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      "",
    );
}

async function writeOutput(path: string, content: string) {
  const outputPath = resolve(OUTPUT_DIR, path);
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, content, "utf8");
}

function sitemap(baseUrl: string) {
  const url = (path: string, lastModified: string, alternates = "") =>
    `<url><loc>${baseUrl}${path}</loc><lastmod>${lastModified}</lastmod>${alternates.replaceAll("<link ", "<xhtml:link ")}</url>`;
  const inEachLanguage = (pathFor?: PathFor) => locales.map((locale) =>
    url(pathFor?.(locale) ?? `/${localeConfig[locale].code}/`, CONTENT_LAST_MODIFIED, alternateLinks(baseUrl, pathFor)));
  const entries = [
    ...["/", "/about/", "/privacy/"].map((path) => url(path, SITE_LAST_MODIFIED)),
    ...inEachLanguage(teacherPath),
    ...inEachLanguage(),
    ...bilingualPairs.map(({ reader, target }) => url(bilingualPath(reader, target), CONTENT_LAST_MODIFIED,
      alternateLinks(baseUrl, (code) => bilingualPath(code, target), locales.filter((code) => code !== target)))),
    ...topicCatalog.all().flatMap((topic) => inEachLanguage((code) => topicPath(code, topic))),
    ...starters.flatMap((starter) => inEachLanguage((code) => starterPath(code, starter))),
    ...levels.flatMap((level) => inEachLanguage((code) => levelPath(code, level))),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>`;
}

export function seoStaticPages(baseUrlValue: string): Plugin {
  const baseUrl = cleanBaseUrl(baseUrlValue);
  let building = false;
  return {
    name: "linguaflow-seo-static-pages",
    enforce: "pre",
    configResolved(config) {
      building = config.command === "build";
    },
    transformIndexHtml(html) {
      return html
        .replaceAll("__PUBLIC_SITE_URL__", baseUrl)
        .replace("<!-- SEO_STATIC_CONTENT -->", "")
        .replace("__HOMEPAGE_SCHEMA__", jsonLd(homepageSchema(baseUrl)));
    },
    async closeBundle() {
      // Vitest and dev servers close the plugin too. Never turn the already
      // generated static homepage into the application shell on shutdown.
      if (!building) return;
      const builtIndexPath = resolve(OUTPUT_DIR, "index.html");
      const builtIndex = await readFile(builtIndexPath, "utf8");
      if (!builtIndex.includes('type="module"')) throw new Error("Missing workspace module");
      await writeOutput("app/index.html", workspacePage(builtIndex, baseUrl));
      for (const [name, styles] of Object.entries(stylesheets)) await writeOutput(name, styles);
      await writeOutput("index.html", homepagePage(baseUrl));

      for (const locale of locales) {
        await writeOutput(
          `${localeConfig[locale].code}/index.html`,
          hubPage(baseUrl, locale),
        );
        for (const starter of starters) {
          await writeOutput(
            `${localeConfig[locale].code}/questions/${starter.id}/index.html`,
            starterPage(baseUrl, starter, locale),
          );
        }
        for (const level of levels) {
          await writeOutput(`${levelPath(locale, level).slice(1)}index.html`, levelPage(baseUrl, level, locale));
        }
        for (const topic of topicCatalog.all()) {
          await writeOutput(
            `${localeConfig[locale].code}/topics/${topic.id}/index.html`,
            topicPage(baseUrl, topic, locale),
          );
        }
      }

      for (const { reader, target } of bilingualPairs) {
        await writeOutput(`${bilingualPath(reader, target).slice(1)}index.html`, bilingualPage(baseUrl, reader, target));
      }
      for (const locale of locales) {
        await writeOutput(`${teacherPath(locale).slice(1)}index.html`, teacherPage(baseUrl, locale));
      }

      await writeOutput(
        "about/index.html",
        supportingPage({
          baseUrl,
          path: "/about/",
          title: "About LinguaFlow: Free, Open-Source Speaking Practice",
          description: "Who makes LinguaFlow, what is in it, what still needs checking and how to help. Free and open source, with no accounts, ads or tracking.",
          heading: "About LinguaFlow",
          lede: "Most language apps have you tapping. LinguaFlow gives two people a question and then gets out of the way, because you learn to speak by speaking to someone.",
          sections: [
            ["What is in it", `There are ${contentCounts.talkQuestions} open questions with example answers, ${contentCounts.pairActivities} pair activities with ${contentCounts.pairQuestions} more, and ${contentCounts.topics} topics with ${contentCounts.topicQuestions} questions and ${contentCounts.words} words to go with them. Everything exists in English, Polish and Japanese, from A1 to C1.`],
            ["Who makes it", `RobTar97, with help from <a href="${REPOSITORY_URL}/graphs/contributors">contributors</a>. There is no company behind it and nothing to buy.`],
            ["What still needs checking", `Automatic checks make sure nothing is missing in any language. They can’t tell if a line sounds natural. Polish and Japanese are still waiting for a full read by native speakers, and the levels for a look by more teachers. If something sounds odd, <a href="${REPOSITORY_URL}/issues">tell us</a>. One sentence is enough.`],
            ["Use it, change it, share it", `The code and the questions have the MIT License. Change a question for your class, or run a copy for your school. The <a href="${REPOSITORY_URL}#readme">project page</a> explains how.`],
          ],
          next: { text: "Read the source and the history.", href: REPOSITORY_URL, label: "Open GitHub" },
          schemaType: "AboutPage",
        }),
      );
      await writeOutput(
        "privacy/index.html",
        supportingPage({
          baseUrl,
          path: "/privacy/",
          title: "Privacy: What LinguaFlow Stores, and What It Doesn’t",
          description: "LinguaFlow has no accounts, ads, analytics or recordings. See what stays in your browser and what a class room holds for eight hours.",
          heading: "Privacy at LinguaFlow",
          lede: "No account, no ads, no analytics, and nobody listens in. Your practice stays in your browser.",
          sections: [
            ["Information kept in your browser", "Your display name, role, interface language, support language, target language, CEFR level, saved topic identifiers, private topic notes, vocabulary bookmarks, installed topic packs, active-room state, and sound preference are stored in the current browser. You can export the learner-owned portion as versioned JSON and preview a merge before importing it elsewhere. Room history and access tokens are excluded. Clearing site data removes local preferences and installed packs."],
            ["Temporary live-room information", "A teacher-created room stores a short access code, room name, teacher display name, topic selection, language choices, current question index, and participant display names and statuses. Production rooms expire after eight hours and can be ended earlier by the teacher. Room codes are classroom access codes, not identity authentication, so participants should use first names, initials, or classroom nicknames."],
            ["Information the application does not collect", "LinguaFlow does not collect audio, video, conversation transcripts, email addresses, passwords, precise location, payment data, advertising identifiers, or analytics cookies. The deployed infrastructure may process ordinary request metadata such as IP addresses temporarily for delivery, security, and rate limiting. Self-hosted operators are responsible for their own infrastructure logs and institutional policies."],
            ["Open implementation", "The storage boundaries, room expiration, API validation, and security headers are documented in the public repository. This page describes the default project; an independent deployment may add services with different practices and should publish its own notice."],
          ],
          next: { text: "Nothing to sign up for.", href: "/app/?talk=1", label: "Start speaking" },
          schemaType: "WebPage",
        }),
      );
      await writeOutput(
        "404.html",
        `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,follow"><title>Page not found | LinguaFlow</title><link rel="icon" href="/favicon.svg" type="image/svg+xml" />${FONT_PRELOAD}<style>${BASE_STYLES}</style>${stylesheet("pages.css")}</head><body>${header("EN")}<main id="main-content"><div class="band lost"><div class="page band-grid"><div><h1>Mint can’t find that page.</h1><p class="lede">The address may have changed, or it never existed. Pick another way to start talking.</p><p><a class="button" href="/app/?pair=1">Try pair practice</a> <a class="button-quiet" href="/en/">See all topics</a></p></div><img class="feature-visual topic-visual" src="/images/sections/mint-puzzled.webp" width="360" height="350" alt="" /></div></div></main>${footer("EN")}</body></html>`,
      );
      await writeOutput("sitemap.xml", sitemap(baseUrl));
      await writeOutput(
        "robots.txt",
        `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`,
      );
      await writeOutput(
        "llms.txt",
        `# LinguaFlow\n> Open-source, account-free conversation practice for English, Polish, and Japanese learners, teachers, and classrooms.\n\n## Main pages\n- [Public homepage](${baseUrl}/): Searchable project overview and curriculum directory.\n- [Interactive workspace](${baseUrl}/app/): Learner, teacher, and student workspace (not indexed).\n- [English conversation questions](${baseUrl}/en/): ${contentCounts.topics} CEFR-level topic resources in English.\n- [Polish conversation questions](${baseUrl}/pl/): ${contentCounts.topics} CEFR-level topic resources in Polish.\n- [Japanese conversation questions](${baseUrl}/ja/): ${contentCounts.topics} CEFR-level topic resources in Japanese.\n${starters.map((starter) => `- [${starter.name.EN}](${baseUrl}${starterPath("EN", starter)}): ${starter.questions.length} questions with example answers.\n`).join("")}${levels.map((level) => `- [${level} speaking lesson](${baseUrl}${levelPath("EN", level)}): A 30-minute plan with the questions, activities and topics for this level.\n`).join("")}${bilingualPairs.map(({ reader, target }) => `- [${bilingualText(reader, target).heading}](${baseUrl}${bilingualPath(reader, target)}): In ${languageLabels.EN[target]}, translated into ${languageLabels.EN[reader]}.\n`).join("")}- [For teachers](${baseUrl}/teachers/): Lesson plans, practice links and live rooms.\n- [About](${baseUrl}/about/): Project ownership, curriculum, review process, and license.\n- [Privacy](${baseUrl}/privacy/): Local storage and temporary-room data boundaries.\n- [Source code](${REPOSITORY_URL}): MIT-licensed implementation and authored curriculum.\n\n## Key facts\n- ${contentCounts.topics} conversation topics with ${contentCounts.topicQuestions} guided questions.\n- ${contentCounts.talkQuestions} open questions in ${starters.length} kinds (“What if…?”, “Would you rather…?”), with answer starters and example answers.\n- ${contentCounts.pairActivities} two-person activities with ${contentCounts.pairQuestions} questions and example answers.\n- English, Polish, and Japanese content and interface copy.\n- CEFR levels A1, A2, B1, B2, and C1.\n- No account, advertising SDK, analytics cookie, audio recording, or transcript collection in the default project.\n- Live rooms expire after eight hours and can be ended by the teacher.\n- Content last reviewed: ${CONTENT_LAST_MODIFIED}.\n`,
      );

      const index = await readFile(builtIndexPath, "utf8");
      if (index.includes("__PUBLIC_SITE_URL__") || index.includes("__HOMEPAGE_SCHEMA__")) {
        throw new Error("SEO placeholders remain in the built homepage.");
      }
    },
  };
}
