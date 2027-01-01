import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { Plugin } from "vite";
import { topicCatalog } from "../src/catalog/topicCatalog";
import { categoryCopy } from "../src/content/topics";
import type { Locale, Topic } from "../src/domain/types";
import { categoryTint } from "../src/ui/categoryTint";
import { contentCounts, homepageContent, minifyCss } from "./landing/page";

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
const CONTENT_LAST_MODIFIED = "2026-08-04";
const SITE_LAST_MODIFIED = "2027-01-01";
const REPOSITORY_URL = "https://github.com/RobTar97/linguaflow";
const locales: Locale[] = ["EN", "PL", "JA"];
const languageLabels: Record<Locale, Record<Locale, string>> = {
  EN: { EN: "English", PL: "Polish", JA: "Japanese" },
  PL: { EN: "angielski", PL: "polski", JA: "japoński" },
  JA: { EN: "英語", PL: "ポーランド語", JA: "日本語" },
};

const localeConfig = {
  EN: {
    code: "en",
    og: "en_US",
    hubTitle: "Conversation Questions in English | LinguaFlow",
    hubDescription:
      "Browse free English conversation questions, CEFR-level prompts, and multilingual vocabulary for learners, teachers, and language exchanges.",
    hubHeading: "English conversation questions",
    hubIntro:
      "Choose a real-life topic and use the central prompt, follow-up questions, and vocabulary to practise speaking English. Every resource is free, classroom-ready, and available without an account.",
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
    hubTitle: "Pytania do rozmowy po polsku | LinguaFlow",
    hubDescription:
      "Bezpłatne pytania do rozmowy po polsku, tematy według poziomu CEFR i wielojęzyczne słownictwo dla uczniów i nauczycieli.",
    hubHeading: "Pytania do rozmowy po polsku",
    hubIntro:
      "Wybierz temat z życia codziennego i wykorzystaj pytanie główne, pytania dodatkowe oraz słownictwo do ćwiczenia mówienia po polsku. Każdy materiał jest bezpłatny i gotowy do użycia na lekcji.",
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
    hubTitle: "日本語の会話質問・トピック | LinguaFlow",
    hubDescription:
      "学習者、教師、言語交換向けの無料の日本語会話質問、CEFR別トピック、多言語の語彙サポートを探せます。",
    hubHeading: "日本語の会話質問",
    hubIntro:
      "日常に近いトピックを選び、メインの質問、追加質問、語彙を使って日本語で話す練習ができます。すべて無料で、アカウントなしでも授業や言語交換に利用できます。",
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

function alternateLinks(baseUrl: string, topic?: Topic) {
  return [
    ...locales.map((locale) => {
      const path = topic ? topicPath(locale, topic) : `/${localeConfig[locale].code}/`;
      return `<link rel="alternate" hreflang="${localeConfig[locale].code}" href="${baseUrl}${path}" />`;
    }),
    `<link rel="alternate" hreflang="x-default" href="${baseUrl}${topic ? topicPath("EN", topic) : "/"}" />`,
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
    path: "/og-image-v3.jpg",
    alt: "Two speech-bubble characters share a picnic. One asks: What fruit should we bring?",
    width: 1280,
    height: 640,
  };
  const copy = localeConfig[locale];
  return `<!doctype html>
<html lang="${copy.code}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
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
  },
  PL: {
    skip: "Przejdź do treści", home: "Strona główna LinguaFlow", topics: "Tematy", teachers: "Dla nauczycieli", start: "Zacznij mówić",
    about: "Otwarty projekt do ćwiczenia rozmów, we dwoje albo z całą klasą. Licencja MIT.",
    practise: "Ćwicz", pair: "Ćwiczenia w parach", solo: "Samodzielnie", join: "Dołącz do pokoju", teach: "Poprowadź lekcję",
    project: "Projekt", aboutLink: "O projekcie", privacy: "Prywatność", source: "Kod na GitHubie",
    level: "Poziom", all: "Wszystkie", again: "A teraz powiedz to na głos.",
  },
  JA: {
    skip: "本文へ移動", home: "LinguaFlow ホーム", topics: "トピック", teachers: "先生向け", start: "話してみる",
    about: "二人でもクラスでも使える、オープンソースの会話練習。MITライセンス。",
    practise: "練習する", pair: "ペア練習", solo: "ひとりで", join: "ルームに参加", teach: "授業で使う",
    project: "プロジェクト", aboutLink: "LinguaFlowについて", privacy: "プライバシー", source: "GitHubのソースコード",
    level: "レベル", all: "すべて", again: "さあ、声に出してみましょう。",
  },
} as const;

/** The topic data has the English name. */
const partNames: Record<Locale, Record<string, string>> = {
  EN: {},
  PL: { noun: "rzeczownik", verb: "czasownik", adjective: "przymiotnik", adverb: "przysłówek", phrase: "zwrot", expression: "wyrażenie" },
  JA: { noun: "名詞", verb: "動詞", adjective: "形容詞", adverb: "副詞", phrase: "フレーズ", expression: "表現" },
};

function header(locale: Locale, className = "page") {
  const copy = shared[locale];
  return `<a class="skip-link" href="#main-content">${copy.skip}</a><header class="site-header ${className}">
    <a class="brand" href="/" aria-label="${copy.home}">Lingua<span>Flow</span></a>
    <nav aria-label="LinguaFlow">
      <a href="/${localeConfig[locale].code}/">${copy.topics}</a>
      <a href="/teachers/">${copy.teachers}</a>
      <a class="nav-cta" href="/app/?role=learner">${copy.start}</a>
    </nav>
  </header>`;
}

function footer(locale: Locale, topic?: Topic) {
  const copy = shared[locale];
  const list = (title: string, links: [string, string, string?][]) =>
    `<div><b>${title}</b><ul>${links.map(([href, label, lang]) => `<li><a href="${href}"${lang ? ` lang="${lang}" hreflang="${lang}"` : ""}>${label}</a></li>`).join("")}</ul></div>`;
  // On a topic page the language links lead to the same topic.
  const languages = ([["EN", "English"], ["PL", "Polski"], ["JA", "日本語"]] as const).map(
    ([code, label]): [string, string, string] => [topic ? topicPath(code, topic) : `/${localeConfig[code].code}/`, label, localeConfig[code].code],
  );
  return `<footer class="site-footer"><div class="page">
    <div><a class="brand" href="/" aria-label="${copy.home}">Lingua<span>Flow</span></a><p>${copy.about}</p></div>
    ${list(copy.practise, [["/app/?pair=1", copy.pair], ["/app/?role=learner", copy.solo], ["/app/?role=student", copy.join], ["/app/?role=teacher", copy.teach]])}
    ${list(copy.topics, languages)}
    ${list(copy.project, [["/teachers/", copy.teachers], ["/about/", copy.aboutLink], ["/privacy/", copy.privacy], [REPOSITORY_URL, copy.source]])}
  </div></footer>`;
}

/** Topic tiles on the homepage, in topic lists and under "Related". */
function topicTiles(topics: readonly Topic[], locale: Locale) {
  return topics.map((topic) =>
    `<li data-level="${topic.level}"><a href="${topicPath(locale, topic)}"><i style="--tint:${categoryTint(topic.category)}"><img src="${topicImagePath(topic, "webp")}" width="440" height="440" alt="" loading="lazy" decoding="async" /></i><strong>${escapeHtml(topic.title[locale])}</strong><small>${topic.level} · ${escapeHtml(categoryCopy[topic.category][locale])}</small></a></li>`,
  ).join("");
}

function topicDescription(topic: Topic, locale: Locale) {
  const title = topic.title[locale];
  const pair = topic.languages
    .map((language) => languageLabels[locale][language])
    .join("–");
  const suffix = {
    EN: `${topic.level} ${pair} conversation questions with follow-up prompts and vocabulary. Start practising free with LinguaFlow.`,
    PL: `Pytania do rozmowy na poziomie ${topic.level} (${pair}), dodatkowe podpowiedzi i słownictwo. Ćwicz bezpłatnie z LinguaFlow.`,
    JA: `${topic.level}レベル（${pair}）の会話質問、追加質問、語彙を収録。LinguaFlowで無料で練習できます。`,
  }[locale];
  const description = `${title}. ${topic.description[locale]} ${suffix}`;
  if (description.length <= 158) return description;
  const shortened = description.slice(0, 158);
  return `${shortened.slice(0, shortened.lastIndexOf(" ")).replace(/[.,;:!?-]+$/, "")}.`;
}

function topicTitle(topic: Topic, locale: Locale) {
  const suffix = {
    EN: "Conversation Questions",
    PL: "Pytania do rozmowy",
    JA: "会話の質問",
  }[locale];
  const maxTopicLength = locale === "JA" ? 28 : 34;
  const name =
    topic.title[locale].length > maxTopicLength
      ? `${topic.title[locale].slice(0, maxTopicLength - 1).trim()}…`
      : topic.title[locale];
  return `${name}: ${suffix}`;
}

function practiceUrl(topic: Topic) {
  const [support, target] = topic.languages;
  const params = new URLSearchParams({
    practice: topic.id,
    target,
    support,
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
  const canonicalPath = topicPath(locale, topic);
  const canonical = `${baseUrl}${canonicalPath}`;
  const imagePath = topicImagePath(topic);
  const imageUrl = `${baseUrl}${imagePath}`;
  const imageAlt = {
    EN: `${topic.title.EN} conversation topic illustration`,
    PL: `Ilustracja tematu rozmowy: ${topic.title.PL}`,
    JA: `${topic.title.JA}の会話トピックのイラスト`,
  }[locale];
  const languagePair = topic.languages
    .map((language) => languageLabels[locale][language])
    .join(" ↔ ");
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
        teaches: `${topic.title[locale]} conversation in ${languagePair}`,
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
  const vocabularyRows = topic.vocabulary[locale]
    .map(
      (item) =>
        `<tr><td><strong>${escapeHtml(item.word)}</strong></td><td>${escapeHtml(item.translation)}</td><td>${partNames[locale][item.part] ?? escapeHtml(item.part)}</td></tr>`,
    )
    .join("");
  const relatedTopics = topicCatalog
    .all()
    .filter((candidate) => candidate.id !== topic.id && candidate.category === topic.category)
    .slice(0, 4);
  const body = `${header(locale)}
    <main id="main-content">
      <div class="band" style="--tint:${categoryTint(topic.category)}">
        <div class="page band-grid">
          <div>
            <a class="back" href="/${copy.code}/">${copy.allTopics}</a>
            <h1>${escapeHtml(topic.title[locale])}</h1>
            <p class="lede">${escapeHtml(topic.description[locale])}</p>
            <ul class="facts"><li>${topic.level}</li><li>${escapeHtml(languagePair.replace(" ↔ ", "–"))}</li><li>${escapeHtml(categoryCopy[topic.category][locale])}</li></ul>
            <a class="button" href="${practiceUrl(topic)}">${copy.cta}</a>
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
            <thead><tr><th scope="col">${copy.word}</th><th scope="col">${copy.support}</th><th scope="col">${copy.part}</th></tr></thead>
            <tbody>${vocabularyRows}</tbody>
          </table>
        </section>
        ${relatedTopics.length ? `<section><h2>${copy.related}</h2><ul class="wall">${topicTiles(relatedTopics, locale)}</ul></section>` : ""}
        ${invitation(shared[locale].again, practiceUrl(topic), copy.cta)}
      </div>
    </main>
    ${footer(locale, topic)}`;
  return documentShell({
    baseUrl,
    locale,
    title: topicTitle(topic, locale),
    description: topicDescription(topic, locale),
    canonicalPath,
    alternates: alternateLinks(baseUrl, topic),
    body,
    schema,
    image: { path: imagePath, alt: imageAlt, width: 960, height: 504 },
    twitterCard: "summary",
  });
}

function hubPage(baseUrl: string, locale: Locale) {
  const copy = localeConfig[locale];
  const canonicalPath = `/${copy.code}/`;
  const canonical = `${baseUrl}${canonicalPath}`;
  const topics = topicCatalog.all();
  const levels = [...new Set(topics.map((topic) => topic.level))].sort();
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

function supportingPage(
  baseUrl: string,
  path: string,
  title: string,
  description: string,
  heading: string,
  lede: string,
  sections: [string, string][],
  next: { text: string; href: string; label: string },
  schemaType: "AboutPage" | "WebPage",
  image?: { path: string; alt: string; width: number; height: number },
) {
  const canonical = `${baseUrl}${path}`;
  return documentShell({
    baseUrl,
    locale: "EN",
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
      inLanguage: "en",
      dateModified: CONTENT_LAST_MODIFIED,
      isPartOf: { "@id": `${baseUrl}/#website` },
    },
    body: `${header("EN")}
      <main id="main-content">
        <div class="band"><div class="page${image ? " band-grid" : ""}">
          <div><h1>${heading}</h1><p class="lede">${lede}</p></div>
          ${image ? `<picture><source media="(max-width: 720px)" srcset="/images/linguaflow-class-720.webp" /><img class="feature-visual" src="${image.path}" width="${image.width}" height="${image.height}" alt="${image.alt}" fetchpriority="high" /></picture>` : ""}
        </div></div>
        <div class="page content">
          <div class="reading">${sections.map(([title, text]) => `<section class="split"><h2>${title}</h2><p>${text}</p></section>`).join("")}</div>
          ${invitation(next.text, next.href, next.label)}
        </div>
      </main>
      ${footer("EN")}`,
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
    `Practise English, Polish, and Japanese with ${contentCounts.topics} free conversation topics, ${contentCounts.pairActivities} pair activities, vocabulary and live teacher rooms.`;
  return documentShell({
    baseUrl,
    locale: "EN",
    title: "Language Conversation Practice | LinguaFlow",
    description,
    canonicalPath: "/",
    type: "website",
    alternates: alternateLinks(baseUrl),
    schema: homepageSchema(baseUrl),
    stylesheet: "landing.css",
    body: `${header("EN", "home-header")}${homepageContent(topicTiles(featuredTopics(), "EN"), REPOSITORY_URL)}${footer("EN")}`,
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
  const simplePaths = ["/", "/about/", "/privacy/", "/teachers/"];
  const entries = [
    ...simplePaths.map(
      (path) => `<url><loc>${baseUrl}${path}</loc><lastmod>${SITE_LAST_MODIFIED}</lastmod></url>`,
    ),
    ...locales.map((locale) => {
      const alternates = alternateLinks(baseUrl).replaceAll(
        '<link rel="alternate"',
        '<xhtml:link rel="alternate"',
      );
      return `<url><loc>${baseUrl}/${localeConfig[locale].code}/</loc><lastmod>${CONTENT_LAST_MODIFIED}</lastmod>${alternates}</url>`;
    }),
    ...topicCatalog.all().flatMap((topic) =>
      locales.map((locale) => {
        const alternates = alternateLinks(baseUrl, topic).replaceAll(
          '<link rel="alternate"',
          '<xhtml:link rel="alternate"',
        );
        return `<url><loc>${baseUrl}${topicPath(locale, topic)}</loc><lastmod>${CONTENT_LAST_MODIFIED}</lastmod>${alternates}</url>`;
      }),
    ),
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
        for (const topic of topicCatalog.all()) {
          await writeOutput(
            `${localeConfig[locale].code}/topics/${topic.id}/index.html`,
            topicPage(baseUrl, topic, locale),
          );
        }
      }

      await writeOutput(
        "about/index.html",
        supportingPage(
          baseUrl,
          "/about/",
          "About LinguaFlow | Open-Source Language Practice",
          "Learn how LinguaFlow’s open-source, multilingual conversation curriculum is built, reviewed, licensed, and maintained for learners and teachers.",
          "About LinguaFlow",
          "LinguaFlow is an open-source language conversation platform maintained by RobTar97 and community contributors. Its purpose is simple: make thoughtful speaking practice easier to start, adapt, inspect, and share.",
          [
            ["What the project publishes", `The repository contains the complete English, Polish, and Japanese curriculum, topic metadata, interface translations, learner and teacher flows, accessibility behavior, security boundaries, and deployment configuration. The current library has ${contentCounts.topics} topics with ${contentCounts.topicQuestions} guided questions, ${contentCounts.pairActivities} pair activities with ${contentCounts.pairQuestions} more, 723 vocabulary entries, 12 visual categories, and CEFR coverage from A1 through C1.`],
            ["How quality is maintained", "Conversation content is human-reviewable source data rather than hidden generated output. Automated checks validate language coverage, question counts, vocabulary completeness, unique identifiers, pack safety, security patterns, production types, and performance budgets. Portable packs expose authorship, license, source, compatibility, and factual review assertions; missing review is shown openly as unreviewed."],
            ["Ownership, licensing, and contact", "LinguaFlow is released under the MIT License. Governance, security reporting, contribution expectations, architectural decisions, and release history are public in the source repository. Questions and non-sensitive feedback can be opened in GitHub issues. Security vulnerabilities should use GitHub private vulnerability reporting instead of a public issue."],
          ],
          { text: "Read the source and the history.", href: REPOSITORY_URL, label: "Open GitHub" },
          "AboutPage",
        ),
      );
      await writeOutput(
        "privacy/index.html",
        supportingPage(
          baseUrl,
          "/privacy/",
          "LinguaFlow Privacy | Local Preferences and Temporary Rooms",
          "Understand what LinguaFlow stores locally, what temporary classroom rooms contain, what it does not collect, and how self-hosters control deployment data.",
          "Privacy at LinguaFlow",
          "LinguaFlow is designed to support conversation practice without collecting the conversation. The public application does not require an account and does not include advertising or analytics SDKs.",
          [
            ["Information kept in your browser", "Your display name, role, interface language, support language, target language, CEFR level, saved topic identifiers, private topic notes, vocabulary bookmarks, installed topic packs, active-room state, and sound preference are stored in the current browser. You can export the learner-owned portion as versioned JSON and preview a merge before importing it elsewhere. Room history and access tokens are excluded. Clearing site data removes local preferences and installed packs."],
            ["Temporary live-room information", "A teacher-created room stores a short access code, room name, teacher display name, topic selection, language choices, current question index, and participant display names and statuses. Production rooms expire after eight hours and can be ended earlier by the teacher. Room codes are classroom access codes, not identity authentication, so participants should use first names, initials, or classroom nicknames."],
            ["Information the application does not collect", "LinguaFlow does not collect audio, video, conversation transcripts, email addresses, passwords, precise location, payment data, advertising identifiers, or analytics cookies. The deployed infrastructure may process ordinary request metadata such as IP addresses temporarily for delivery, security, and rate limiting. Self-hosted operators are responsible for their own infrastructure logs and institutional policies."],
            ["Open implementation", "The storage boundaries, room expiration, API validation, and security headers are documented in the public repository. This page describes the default project; an independent deployment may add services with different practices and should publish its own notice."],
          ],
          { text: "Nothing to sign up for.", href: "/app/?pair=1", label: "Try pair practice" },
          "WebPage",
        ),
      );
      await writeOutput(
        "teachers/index.html",
        supportingPage(
          baseUrl,
          "/teachers/",
          "Free Conversation Questions for Language Teachers | LinguaFlow",
          "Prepare English, Polish, and Japanese speaking lessons with free CEFR-level conversation questions, practice links, and synchronized classroom rooms.",
          "Conversation questions and live rooms for language teachers",
          "LinguaFlow gives language teachers a searchable library of CEFR-level conversation material and two simple ways to share it: independent practice links and synchronized live rooms.",
          [
            ["Prepare a speaking activity", "Choose one of 48 real-life topics or an installed portable topic pack, set the support and target languages, and select a level from A1 to C1. Each core topic includes a central question, at least five follow-up prompts, vocabulary, timing, objectives, warm-up guidance, and difficulty adaptations. Lesson notes have a print layout and installed content remains available during low connectivity."],
            ["Send self-paced conversation practice", "A practice link preserves the topic, language direction, and CEFR level without creating a shared learner record. Each student moves through the questions independently. This is useful for homework, tutoring preparation, language exchange, and groups working at different speeds."],
            ["Guide a synchronized classroom room", "Create a room, share its short code or invite link, and advance one question for everyone. Students join with a display name and do not need an account. Temporary connection loss falls back to periodic refresh, and rooms expire after eight hours. The teacher can end a room immediately."],
            ["Adapt and contribute", "The curriculum and application are open source under the MIT License. Teachers can review every prompt, propose clearer level calibration, improve translations, add culturally relevant topics, or deploy an independent copy for their community."],
          ],
          { text: "Open a room before the next lesson.", href: "/app/?role=teacher", label: "Teach a class" },
          "WebPage",
          {
            path: "/images/linguaflow-class-1200.webp",
            alt: "A blue speech-bubble teacher shows three learners the steps of a lesson on a board",
            width: 1200,
            height: 675,
          },
        ),
      );
      await writeOutput(
        "404.html",
        `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Page not found | LinguaFlow</title><link rel="icon" href="/favicon.svg" type="image/svg+xml" />${FONT_PRELOAD}<style>${BASE_STYLES}</style>${stylesheet("pages.css")}</head><body>${header("EN")}<main id="main-content"><div class="band lost"><div class="page band-grid"><div><h1>Mint can’t find that page.</h1><p class="lede">The address may have changed, or it never existed. Pick another way to start talking.</p><p><a class="button" href="/app/?pair=1">Try pair practice</a> <a class="button-quiet" href="/en/">See all topics</a></p></div><img class="feature-visual topic-visual" src="/images/sections/mint-puzzled.webp" width="360" height="350" alt="" /></div></div></main>${footer("EN")}</body></html>`,
      );
      await writeOutput("sitemap.xml", sitemap(baseUrl));
      await writeOutput(
        "robots.txt",
        `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`,
      );
      await writeOutput(
        "llms.txt",
        `# LinguaFlow\n> Open-source, account-free conversation practice for English, Polish, and Japanese learners, teachers, and classrooms.\n\n## Main pages\n- [Public homepage](${baseUrl}/): Searchable project overview and curriculum directory.\n- [Interactive workspace](${baseUrl}/app/): Learner, teacher, and student workspace (not indexed).\n- [English conversation questions](${baseUrl}/en/): 48 CEFR-level topic resources in English.\n- [Polish conversation questions](${baseUrl}/pl/): 48 CEFR-level topic resources in Polish.\n- [Japanese conversation questions](${baseUrl}/ja/): 48 CEFR-level topic resources in Japanese.\n- [Teacher guide](${baseUrl}/teachers/): Self-paced links and synchronized live rooms.\n- [About](${baseUrl}/about/): Project ownership, curriculum, review process, and license.\n- [Privacy](${baseUrl}/privacy/): Local storage and temporary-room data boundaries.\n- [Source code](${REPOSITORY_URL}): MIT-licensed implementation and authored curriculum.\n\n## Key facts\n- ${contentCounts.topics} conversation topics with ${contentCounts.topicQuestions} guided questions.\n- ${contentCounts.pairActivities} two-person activities with ${contentCounts.pairQuestions} questions and example answers.\n- English, Polish, and Japanese content and interface copy.\n- CEFR levels A1, A2, B1, B2, and C1.\n- No account, advertising SDK, analytics cookie, audio recording, or transcript collection in the default project.\n- Live rooms expire after eight hours and can be ended by the teacher.\n- Content last reviewed: ${CONTENT_LAST_MODIFIED}.\n`,
      );

      const index = await readFile(builtIndexPath, "utf8");
      if (index.includes("__PUBLIC_SITE_URL__") || index.includes("__HOMEPAGE_SCHEMA__")) {
        throw new Error("SEO placeholders remain in the built homepage.");
      }
    },
  };
}
