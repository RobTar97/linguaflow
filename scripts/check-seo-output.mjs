import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const DIST_DIR = fileURLToPath(new URL("../dist/", import.meta.url));
const REPOSITORY_URL = "https://github.com/RobTar97/linguaflow";
// The same order as in vite.config.ts.
const { homepage: liveUrl } = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const expectedBaseUrl = (
  process.env.PUBLIC_SITE_URL ||
  (process.env.WORKERS_CI ? liveUrl : "https://askandtalk.example")
).replace(/\/+$/, "");
const failures = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? walk(path) : [path];
    }),
  );
  return nested.flat();
}

function match(html, pattern) {
  return html.match(pattern)?.[1]?.trim() ?? "";
}

function textContent(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Japanese characters take twice the room in a search result. */
function resultWidth(text) {
  return [...text.replace(/&[a-z0-9#]+;/gi, "x")].reduce((width, letter) => width + (letter > "\u2e80" ? 2 : 1), 0);
}

const files = await walk(DIST_DIR);
const outputFiles = new Set(files);
const htmlFiles = files.filter((file) => extname(file) === ".html");
const indexPages = htmlFiles.filter((file) => file.endsWith("index.html"));
const indexablePages = indexPages.filter(
  (file) => relative(DIST_DIR, file).replaceAll("\\", "/") !== "app/index.html",
);
const topicPages = indexPages.filter((file) =>
  /[\\/](en|pl|ja)[\\/]topics[\\/][a-z0-9-]+[\\/]index\.html$/.test(file),
);
const questionPages = indexPages.filter((file) =>
  /[\\/](en|pl|ja)[\\/]questions[\\/][a-z-]+[\\/]index\.html$/.test(file),
);
const levelPages = indexPages.filter((file) =>
  /[\\/](en|pl|ja)[\\/]levels[\\/][abc][12][\\/]index\.html$/.test(file),
);
const canonicals = new Set();
const titles = new Set();
const alternates = new Map();
const topicImagePaths = new Set();

if (indexPages.length !== 211) {
  failures.push(`Expected 211 HTML entry pages, found ${indexPages.length}.`);
}
if (indexablePages.length !== 210) {
  failures.push(`Expected 210 indexable HTML pages, found ${indexablePages.length}.`);
}
if (questionPages.length !== 36) {
  failures.push(`Expected 36 localized question pages, found ${questionPages.length}.`);
}
if (levelPages.length !== 15) {
  failures.push(`Expected 15 localized lesson pages, found ${levelPages.length}.`);
}
if (topicPages.length !== 144) {
  failures.push(`Expected 144 localized topic pages, found ${topicPages.length}.`);
}

for (const file of indexablePages) {
  const html = await readFile(file, "utf8");
  const name = relative(DIST_DIR, file);
  const title = match(html, /<title>([\s\S]*?)<\/title>/i);
  const description = match(
    html,
    /<meta\s+name="description"\s+content="([^"]+)"/i,
  );
  const canonical = match(
    html,
    /<link\s+rel="canonical"\s+href="([^"]+)"/i,
  );
  const headings = html.match(/<h1(?:\s[^>]*)?>/gi)?.length ?? 0;
  const schemaText = match(
    html,
    /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i,
  );

  if (!title || resultWidth(title) > 66) {
    failures.push(`${name}: a search result would cut the title “${title}”.`);
  }
  if (!description || resultWidth(description) > 170) {
    failures.push(`${name}: a search result would cut the description.`);
  }
  if (!canonical.startsWith(`${expectedBaseUrl}/`)) {
    failures.push(`${name}: canonical must use ${expectedBaseUrl}.`);
  }
  if (canonicals.has(canonical)) {
    failures.push(`${name}: duplicate canonical ${canonical}.`);
  }
  canonicals.add(canonical);
  if (titles.has(title)) failures.push(`${name}: another page has the title “${title}”.`);
  titles.add(title);
  alternates.set(canonical, [...html.matchAll(/<link rel="alternate" hreflang="[a-z-]+" href="([^"]+)"/g)].map(([, href]) => href));
  if (headings !== 1) failures.push(`${name}: expected exactly one h1.`);
  if (!/<meta\s+name="robots"\s+content="index, follow/i.test(html)) {
    failures.push(`${name}: missing index/follow robots directive.`);
  }
  if (!schemaText) {
    failures.push(`${name}: missing JSON-LD.`);
  } else {
    try {
      const schema = JSON.parse(schemaText);
      if (schema["@context"] !== "https://schema.org") {
        failures.push(`${name}: JSON-LD must use https://schema.org.`);
      }
    } catch {
      failures.push(`${name}: JSON-LD is not valid JSON.`);
    }
  }
  if (html.includes("__PUBLIC_SITE_URL__") || html.includes("__HOMEPAGE_SCHEMA__")) {
    failures.push(`${name}: unresolved SEO placeholder.`);
  }
}

for (const [page, others] of alternates) {
  for (const other of others) {
    if (!canonicals.has(other)) failures.push(`${page}: its translation ${other} does not exist.`);
  }
}

const homepage = await readFile(join(DIST_DIR, "index.html"), "utf8");
const homepageMain = match(homepage, /<main[^>]*>([\s\S]*?)<\/main\s*>/i);
if (!homepageMain) {
  failures.push("Homepage is missing its public main content.");
}
if (!/<main\b[^>]*class="[^"]*\bpage\b[^"]*"[^>]*>/i.test(homepage)) {
  failures.push("Homepage main content is missing the shared page container class.");
}
if (!homepage.includes('href="#main-content"') || !homepage.includes('id="main-content"')) {
  failures.push("Homepage needs a working skip-to-content link.");
}
const homepageWords = textContent(homepageMain).split(/\s+/).filter(Boolean).length;
const video = homepageMain.match(/<video\b[^>]*>/i)?.[0] ?? "";
if (!video.includes('preload="none"') || !video.includes("controls") || /\bautoplay\b/i.test(video)) {
  failures.push("The launch film needs native controls and user-initiated playback.");
}
for (const asset of ["images/launch-poster.webp", "media/ask-and-talk.mp4", "media/ask-and-talk.en.vtt"]) {
  if (!homepageMain.includes(`"/${asset}"`) || !files.includes(join(DIST_DIR, asset))) {
    failures.push(`Missing launch film resource: ${asset}.`);
  }
}
const captions = await readFile(join(DIST_DIR, "media/ask-and-talk.en.vtt"), "utf8");
if (!captions.startsWith("WEBVTT") || !captions.includes("-->") || !homepageMain.includes('kind="captions"')) {
  failures.push("The launch film requires an English caption track.");
}
if (homepageWords < 500) {
  failures.push(`Homepage contains ${homepageWords} visible words; expected at least 500.`);
}

const workspace = await readFile(join(DIST_DIR, "app", "index.html"), "utf8");
if (!workspace.includes('name="robots" content="noindex, follow"')) {
  failures.push("Interactive workspace must be noindex, follow.");
}
if (!/<script[^>]+src="\/assets\/[^"]+\.js"/.test(workspace)) {
  failures.push("Interactive workspace is missing its application entry script.");
}

for (const file of [...topicPages, ...questionPages, ...levelPages]) {
  const html = await readFile(file, "utf8");
  const name = relative(DIST_DIR, file);
  for (const code of ["en", "pl", "ja", "x-default"]) {
    if (!html.includes(`hreflang="${code}"`)) {
      failures.push(`${name}: missing ${code} hreflang.`);
    }
  }
  if (!html.includes('"@type":"LearningResource"')) {
    failures.push(`${name}: missing LearningResource schema.`);
  }
  if (!html.includes('"@type":"BreadcrumbList"')) {
    failures.push(`${name}: missing BreadcrumbList schema.`);
  }
  if (!topicPages.includes(file)) continue;
  if (!html.includes('"@type":"ImageObject"')) {
    failures.push(`${name}: missing ImageObject schema.`);
  }
  const imagePath = match(
    html,
    /<img class="feature-visual topic-visual" src="([^"]+)"/i,
  );
  if (!/^\/images\/topics\/art-[1234]-(?:[0-9]|1[01])\.webp$/.test(imagePath)) {
    failures.push(`${name}: missing a valid topic illustration path.`);
  } else {
    topicImagePaths.add(imagePath);
    if (!outputFiles.has(join(DIST_DIR, imagePath.slice(1)))) {
      failures.push(`${name}: topic illustration does not exist in build output.`);
    }
  }
}

if (topicImagePaths.size !== 48) {
  failures.push(
    `Expected 48 original topic illustration assets, found ${topicImagePaths.size}.`,
  );
}

const sitemap = await readFile(join(DIST_DIR, "sitemap.xml"), "utf8");
const sitemapUrls = sitemap.match(/<url>/g)?.length ?? 0;
if (sitemapUrls !== 210) {
  failures.push(`Sitemap contains ${sitemapUrls} URLs; expected 210.`);
}
if (
  sitemap.includes("<priority>") ||
  sitemap.includes("<changefreq>") ||
  /<loc>[^<]*\?/.test(sitemap)
) {
  failures.push("Sitemap contains deprecated fields or parameterized URLs.");
}
if (!sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"')) {
  failures.push("Sitemap is missing the hreflang XHTML namespace.");
}

const robots = await readFile(join(DIST_DIR, "robots.txt"), "utf8");
if (!robots.includes(`Sitemap: ${expectedBaseUrl}/sitemap.xml`)) {
  failures.push("robots.txt does not reference the canonical sitemap.");
}
if (!robots.includes("Disallow: /api/")) {
  failures.push("robots.txt does not exclude API routes.");
}

const llms = await readFile(join(DIST_DIR, "llms.txt"), "utf8");
const markdownLinks = [...llms.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map(
  ([, value]) => new URL(value),
);
const hasRepositoryLink = markdownLinks.some(
  (url) =>
    url.protocol === "https:" &&
    url.hostname === "github.com" &&
    url.pathname.replace(/\/$/, "") === "/RobTar97/linguaflow",
);
if (!llms.includes("# Ask and Talk") || !hasRepositoryLink) {
  failures.push("llms.txt is missing the project identity or source link.");
}

console.log(
  [
    `Indexable SEO pages: ${indexablePages.length}`,
    `Noindexed app entries: ${indexPages.length - indexablePages.length}`,
    `Localized topic pages: ${topicPages.length}`,
    `Localized question pages: ${questionPages.length}`,
    `Localized lesson pages: ${levelPages.length}`,
    `Topic illustration assets: ${topicImagePaths.size}`,
    `Sitemap URLs: ${sitemapUrls}`,
    `Unique canonicals: ${canonicals.size}`,
    `Homepage visible words: ${homepageWords}`,
  ].join("\n"),
);

if (failures.length) {
  console.error(`SEO output check failed:\n- ${failures.join("\n- ")}`);
  process.exitCode = 1;
}
