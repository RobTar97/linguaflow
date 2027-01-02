import { gzipSync } from "node:zlib";
import { readdir, readFile, stat } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const DIST_DIR = fileURLToPath(new URL("../dist/", import.meta.url));
const limits = {
  // Every script the app can load, including screens most people never open.
  // The cap below is the one learners feel on a first visit. The last 4 KiB came with the
  // Polish and Japanese data screen and the connection checks of live rooms.
  javascriptGzip: 204 * 1024,
  initialJavascriptGzip: 90 * 1024,
  // Nobody loads the app's stylesheet and a public page's together, so each has
  // its own limit. The public limit applies to the larger of landing.css and pages.css.
  appCssGzip: 13 * 1024,
  publicCssGzip: 7 * 1024,
  documentAssetsGzip: 200 * 1024,
  // A hundred Japanese questions with romaji and translation. It is all text, and the page
  // has one picture. The homepage follows with about 9 KiB.
  largestHtmlGzip: 12 * 1024,
  // All 211 pages together, about 19 KiB each. Nobody downloads this; it catches
  // markup that grows on every page. Raise it only when pages are added.
  totalHtml: 4.25 * 1024 * 1024,
  largestImage: 600 * 1024,
  largestAudio: 16 * 1024,
  totalAudio: 32 * 1024,
  // One variable family, split so that only pages with Polish load the second file.
  totalFonts: 64 * 1024,
  // Downloaded after the first visit to the app, on whatever connection that is.
  offlinePrecache: 1.5 * 1024 * 1024,
};

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? walk(path) : [path];
    }),
  );
  return files.flat();
}

const files = await walk(DIST_DIR);
const indexHtml = await readFile(join(DIST_DIR, "app", "index.html"), "utf8");
const entryScript =
  indexHtml.match(/<script[^>]+src="\/([^"]+\.js)"/)?.[1] ?? "";
if (!entryScript) throw new Error("App entry script is missing from the built HTML.");
// Vite may extract shared entry dependencies into modulepreload links. Count
// those too, so splitting a bundle cannot hide initial-load regressions.
const initialScripts = new Set([
  entryScript,
  ...[...indexHtml.matchAll(/<link\b[^>]*>/g)]
    .map(([tag]) => /rel="modulepreload"/.test(tag)
      ? tag.match(/href="\/([^"]+\.js)"/)?.[1] : undefined)
    .filter(Boolean),
]);
const serviceWorker = await readFile(join(DIST_DIR, "app", "sw.js"), "utf8");
const precacheFiles = new Set(
  [...serviceWorker.matchAll(/\burl:"([^"]+)"/g)].map((match) => {
    const url = new URL(match[1], "https://askandtalk.example/app/sw.js");
    return url.pathname.slice(1);
  }),
);
if (!precacheFiles.has(entryScript)) throw new Error("Offline cache paths must resolve to the built JS entry.");
for (const collection of ["everyday", "travel", "play", "civic", "work", "feelings", "food", "culture", "talk"]) {
  if (![...precacheFiles].some(path => path.startsWith(`assets/${collection}-`) && path.endsWith(".json"))) {
    throw new Error(`Missing offline activity collection: ${collection}`);
  }
}
if (!precacheFiles.has("app/index.html")) {
  throw new Error("Offline precache must include the app shell.");
}
if ([...precacheFiles].some((file) => file.endsWith(".html") && file !== "app/index.html")) {
  throw new Error("Public HTML pages must not be downloaded during offline app installation.");
}
const totals = {
  javascriptGzip: 0,
  initialJavascriptGzip: 0,
  appCssGzip: 0,
  publicCssGzip: 0,
  documentAssetsGzip: 0,
  largestHtmlGzip: 0,
  totalHtml: 0,
  largestImage: 0,
  largestAudio: 0,
  totalAudio: 0,
  totalFonts: 0,
  offlinePrecache: 0,
};
let largestImageName = "";
let largestAudioName = "";

for (const file of files) {
  const extension = extname(file).toLowerCase();
  const size = (await stat(file)).size;
  const relativePath = relative(DIST_DIR, file).replaceAll("\\", "/");
  if (precacheFiles.has(relativePath)) totals.offlinePrecache += size;
  if ([".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif"].includes(extension)) {
    if (size > totals.largestImage) {
      totals.largestImage = size;
      largestImageName = relative(DIST_DIR, file);
    }
    continue;
  }
  if ([".mp3", ".ogg", ".opus", ".wav", ".m4a"].includes(extension)) {
    totals.totalAudio += size;
    if (size > totals.largestAudio) {
      totals.largestAudio = size;
      largestAudioName = relative(DIST_DIR, file);
    }
    continue;
  }
  if (extension === ".woff2") {
    totals.totalFonts += size;
    continue;
  }
  if (![".html", ".css", ".js"].includes(extension)) continue;

  const gzipSize = gzipSync(await readFile(file)).byteLength;
  if (extension === ".html") {
    totals.totalHtml += size;
    totals.largestHtmlGzip = Math.max(totals.largestHtmlGzip, gzipSize);
    if (relative(DIST_DIR, file).replaceAll("\\", "/") === "app/index.html") {
      totals.documentAssetsGzip += gzipSize;
    }
  }
  if (extension === ".js") {
    totals.javascriptGzip += gzipSize;
    if (initialScripts.has(relativePath)) {
      totals.initialJavascriptGzip += gzipSize;
      totals.documentAssetsGzip += gzipSize;
    }
  }
  if (extension === ".css") {
    if (["landing.css", "pages.css"].includes(relativePath)) {
      totals.publicCssGzip = Math.max(totals.publicCssGzip, gzipSize);
    } else {
      totals.appCssGzip += gzipSize;
      totals.documentAssetsGzip += gzipSize;
    }
  }
}

const kib = (bytes) => `${(bytes / 1024).toFixed(1)} KiB`;
const failures = Object.entries(limits).filter(
  ([metric, limit]) => totals[metric] > limit,
);

console.log(
  [
    `JavaScript gzip: ${kib(totals.javascriptGzip)} / ${kib(limits.javascriptGzip)}`,
    `Initial JavaScript gzip: ${kib(totals.initialJavascriptGzip)} / ${kib(limits.initialJavascriptGzip)}`,
    `App CSS gzip: ${kib(totals.appCssGzip)} / ${kib(limits.appCssGzip)}`,
    `Largest public page CSS gzip: ${kib(totals.publicCssGzip)} / ${kib(limits.publicCssGzip)}`,
    `App shell + CSS + JS gzip: ${kib(totals.documentAssetsGzip)} / ${kib(limits.documentAssetsGzip)}`,
    `Largest HTML gzip: ${kib(totals.largestHtmlGzip)} / ${kib(limits.largestHtmlGzip)}`,
    `Total generated HTML: ${kib(totals.totalHtml)} / ${kib(limits.totalHtml)}`,
    `Largest image: ${kib(totals.largestImage)} / ${kib(limits.largestImage)} (${largestImageName})`,
    `Largest audio: ${kib(totals.largestAudio)} / ${kib(limits.largestAudio)} (${largestAudioName})`,
    `Total audio: ${kib(totals.totalAudio)} / ${kib(limits.totalAudio)}`,
    `Fonts: ${kib(totals.totalFonts)} / ${kib(limits.totalFonts)}`,
    `Offline precache: ${kib(totals.offlinePrecache)} / ${kib(limits.offlinePrecache)} (${precacheFiles.size} files)`,
  ].join("\n"),
);

if (failures.length) {
  console.error(
    `Performance budget exceeded: ${failures.map(([metric]) => metric).join(", ")}`,
  );
  process.exitCode = 1;
}
