import { readFileSync } from "node:fs";
import { topicCatalog } from "../../src/catalog/topicCatalog";
import { collections, pairs, type Group } from "../../src/content/pairs";
import talk from "../../src/content/talk.json";
import { groupNames, groupTints } from "../../src/features/pairs/labels";

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/** Numbers shown in public copy. They come from the content, so they can't drift. */
export const contentCounts = {
  topics: topicCatalog.all().length,
  topicQuestions: topicCatalog.all().reduce((total, topic) => total + 1 + topic.followUps.EN.length, 0),
  words: topicCatalog.all().reduce((total, topic) => total + topic.vocabulary.EN.length, 0),
  talkQuestions: talk.reduce((total, starter) => total + starter.questions.length, 0),
  pairActivities: pairs.length,
  pairQuestions: pairs.reduce((total, deck) => total + deck.turns.length, 0),
};

/** Back to front. scripts/render-picnic.py renders one transparent image per layer. */
const layers = ["clouds", "far", "mid", "near", "front"] as const;

const picks: [Group, string][] = [
  ["everyday", "Pack a picnic, invent a pet or settle a deadline."],
  ["play", "Draw a secret hat or run a café on the moon."],
  ["travel", "Catch the island ferry or report a leaking bottle."],
  ["feelings", "Say no kindly, or make an apology that helps."],
  ["food", "Cook from what’s left in the fridge, or save a small restaurant."],
  ["culture", "Start a band, or agree on one film for tonight."],
  ["work", "Cancel a meeting or give feedback on a first draft."],
  ["civic", "Share one room between two clubs, or plan a bus stop."],
];

function picture(name: string, size: [number, number]) {
  return `<picture><source media="(max-width:640px)" type="image/avif" srcset="/images/picnic/${name}-small.avif" /><source media="(max-width:640px)" srcset="/images/picnic/${name}-small.webp" /><img src="/images/picnic/${name}.webp" width="${size[0]}" height="${size[1]}" alt="" /></picture>`;
}

/** Width and height from a WebP header, so a new render needs no edits here. */
function webpSize(path: string): [number, number] {
  const bytes = readFileSync(`public${path}`);
  return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1];
}

/** A sheet from scripts/pack-sections.py: two columns, read top to bottom. */
function sprite(name: string, frames: number, pose: number) {
  const path = `/images/sections/${name}`;
  const [width, height] = webpSize(`${path}.webp`);
  const rows = frames / 2;
  return `<span class="sprite" style="--rows:${rows};--row:${pose % rows};--column:${Math.floor(pose / rows)};aspect-ratio:${width / 2}/${height / rows}"><picture><source media="(max-width:640px)" srcset="${path}-small.webp" /><img src="${path}.webp" width="${width}" height="${height}" alt="" loading="lazy" decoding="async" /></picture></span>`;
}

function scene() {
  const art = layers.map((name) => {
    const actors = name === "near"
      ? `<div class="cast">${picture("cast", [1520, 9135])}</div>
          <b class="say say-a say-ask">What fruit should we bring?</b><b class="say say-b say-answer">Let’s bring apples.</b><b class="say say-a say-more">Red or green?</b><b class="say say-b say-pick">Green, please.</b>`
      : "";
    const sun = name === "clouds" ? `<i class="sun"></i>` : "";
    return `${sun}<div class="layer l-${name}">${picture(name, [2240, 1260])}${actors}</div>`;
  });
  return `<div class="scene" aria-hidden="true"><i class="dusk"></i><i class="dusk"></i>${art.join("\n        ")}<i class="glow"></i></div>`;
}

/** The pair practice card from the app, opened step by step while you scroll. */
function practiceCard() {
  const row = (name: string, label: string, text: string) =>
    `<div class="help help-${name}"><b>${label}<i></i></b><div class="fold"><div>${text}</div></div></div>`;
  return `<div class="play" aria-hidden="true">
            <div class="play-card">
              <p>Plan a picnic. Draw what you both want.</p>
              <div class="play-turn">
                <p class="cue"><span>A asks</span><svg width="34" height="12" viewBox="0 0 34 12"><path d="M1 6h31M27 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg><span>B answers</span></p>
                <strong>What fruit should we bring?</strong>
                ${row("example", "Example answer", "<p>Let’s bring apples.</p>")}
                ${row("translation", "Translation", `<p lang="pl">Jakie owoce zabierzemy?<br />Weźmy jabłka.</p><p lang="ja">果物は何を持っていこうか？<br />りんごにしよう。</p>`)}
                ${row("deeper", "Ask more", "<p><small>Go deeper</small>Why?</p>")}
              </div>
            </div>
            ${sprite("stuck", 24, 19)}
          </div>`;
}

function pickTiles() {
  return picks.map(([group, text]) => {
    const decks = collections[group];
    const levels = [...new Set(decks.map((deck) => deck.level))].sort();
    const range = [...new Set([levels[0], levels.at(-1)])].join("–");
    return `<li><a href="/app/?pair=1&amp;group=${group}" style="--tint:var(--tint-${groupTints[group]})">${sprite(`turn-${group}`, 12, 7)}<strong>${groupNames.EN[group].replaceAll("&", "&amp;")}</strong><span>${text}</span><small>${decks.length} activities, ${range}</small></a></li>`;
  }).join("");
}

/** One question, four screens. They change together, like a live room does. */
function classroom() {
  const topic = topicCatalog.all().find((item) => item.id === "at-the-cafe");
  if (!topic) throw new Error("The homepage class scene needs the topic at-the-cafe.");
  const questions = topic.followUps.EN.slice(0, 3);
  const total = topic.followUps.EN.length + 1;
  const stack = `<ol class="swap">${questions.map((question, i) => `<li><small>${i + 2} / ${total}</small>${escapeHtml(question)}</li>`).join("")}</ol>`;
  const students = [["mint", "Aiko"], ["coral", "Ola"], ["mango", "Ken"]]
    .map(([color, name], i) => `<li style="--late:${i + 1}%">${sprite(`class-${color}`, 8, 0)}<div class="phone">${stack}<b>${name}</b></div></li>`)
    .join("");
  return `<div class="room" aria-hidden="true">
            <div class="board"><p><span>${escapeHtml(topic.title.EN)}</span><span>Room KTM-4825</span></p>${stack}</div>
            <ul class="students">${students}</ul>
          </div>`;
}

function closing() {
  const lazy = (html: string) => html.replace("<img ", `<img loading="lazy" `);
  const art = (["far", "mid", "near", "front"] as const).map((name) =>
    `<div class="layer l-${name}">${lazy(picture(name, [2240, 1260]))}${name === "near" ? `<div class="cast">${lazy(picture("cast", [1520, 9135]))}</div>` : ""}</div>`);
  return `<section class="closing" aria-labelledby="closing-heading">
      <div class="scene" aria-hidden="true">${art.join("")}<i class="glow"></i></div>
      <div class="closing-copy">
        <h2 id="closing-heading">Your turn.</h2>
        <p>Sit next to someone, open one card and ask the first question. It’s free, and there is nothing to sign up for.</p>
        <a class="button" href="/app/?pair=1">Try pair practice</a>
      </div>
    </section>`;
}

export function homepageContent(topicTiles: string, starterBubbles: string, levelBubbles: string, repositoryUrl: string, translatedLinks: string) {
  const { topics, topicQuestions, talkQuestions, pairActivities, pairQuestions } = contentCounts;
  return `<main id="main-content" class="page home">
    <section class="story" aria-labelledby="home-heading">
      <div class="stage">
        ${scene()}
        <div class="hero-copy">
          <h1 id="home-heading">Take turns. Talk together.</h1>
          <p>Ask and Talk gives two people a question worth asking. Share one screen and practise speaking English, Polish or Japanese. It’s free, and there is no account.</p>
          <div class="home-actions">
            <a class="button" href="/app/?pair=1">Try pair practice</a>
            <a class="button-quiet" href="#film">Watch the film</a>
          </div>
        </div>
        <ol class="beats">
          <li><h2>Ask it out loud.</h2><p>One of you reads the question. The other one only has to listen.</p></li>
          <li><h2>Pass the turn.</h2><p>Your partner answers in their own words, as short or as long as they like.</p></li>
          <li><h2>Then look up.</h2><p>Ask something that isn’t on the card. That’s where the talking starts.</p></li>
          <li><h2>One question can last an afternoon.</h2><a class="button" href="/app/?pair=1&amp;group=everyday&amp;deck=picnic-for-two">Plan the picnic together</a></li>
        </ol>
        <p class="scroll-cue" aria-hidden="true">Scroll to hear the question</p>
      </div>
    </section>
    <section class="stuck" aria-labelledby="stuck-heading">
      <div class="stuck-stage">
        <i class="tail"></i>
        <div class="stuck-field">
          <h2 id="stuck-heading">Stuck?</h2>
          <ol class="rescues">
            <li><h3>Peek at an example.</h3><p>One tap shows a short answer. Borrow it, then change a word to make it yours.</p></li>
            <li><h3>Check the translation.</h3><p>Every question and answer comes in all three languages. It stays closed until you need it.</p></li>
            <li><h3>Ask one more.</h3><p>The listener gets one more question, so the talk doesn’t stop at “apples”.</p><a class="button" href="/app/?pair=1&amp;group=everyday&amp;deck=picnic-for-two">Open this card</a></li>
          </ol>
          ${practiceCard()}
        </div>
      </div>
    </section>
    <section class="ways" aria-labelledby="ways-heading">
      <div class="lead">
        <h2 id="ways-heading">Twelve ways to get someone talking.</h2>
        <div><p>Pick the start of a question and the app gives you the rest: ${talkQuestions} of them, from “Do you like tea?” to questions that stay with you for a week. Pick your level and it starts there. Can’t find the words? Borrow the start of an answer, see an example or check the translation.</p>
        <a class="button" href="/app/?talk=1">Give me a question</a></div>
      </div>
      ${starterBubbles}
      <h3>Or take a 30-minute lesson for your level.</h3>
      ${levelBubbles}
      <p class="translated">${translatedLinks}</p>
    </section>
    <section class="picks" aria-labelledby="pick-heading">
      <div class="lead">
        <h2 id="pick-heading">What will you try together?</h2>
        <p>There are ${pairActivities} activities, each with a shared goal and five questions. Follow the A and B cues, stay with a good answer for as long as you like, then swap roles and play it again.</p>
      </div>
      <ul>${pickTiles()}</ul>
    </section>
    <section class="launch" id="film" aria-labelledby="film-title">
      <div class="lead">
        <h2 id="film-title">Hear both sides of the conversation.</h2>
        <p>Blue and Mint plan a picnic in 26 seconds, with voices in English, Polish and Japanese. When Mint gets stuck, you see what to do.</p>
      </div>
      <video controls playsinline preload="none" width="1920" height="1080" poster="/images/launch-poster.webp" aria-labelledby="film-title">
        <source src="/media/ask-and-talk.mp4" type="video/mp4">
        <track kind="captions" src="/media/ask-and-talk.en.vtt" srclang="en" label="English" default>
        <a href="/media/ask-and-talk.mp4">Download the 26-second film</a>
      </video>
    </section>
    <section class="class" aria-labelledby="class-heading">
      <div class="class-stage">
        <div class="class-copy">
          <h2 id="class-heading">One question for the whole class.</h2>
          <p>Open a room and share its code. When you move on, every phone moves with you. Give pairs time to talk, then ask each person for one thing they remember about their partner.</p>
          <div class="home-actions"><a class="button" href="/app/?role=teacher">Teach a class</a><a class="button-quiet" href="/app/?role=student">Join with a code</a></div>
          <p class="note">Nobody is graded or recorded, and students don’t need an account. Rooms expire after eight hours.</p>
        </div>
        ${classroom()}
      </div>
    </section>
    <section class="library" id="topic-library" aria-labelledby="library-heading">
      <div class="lead">
        <h2 id="library-heading">Explore ${topics} topics</h2>
        <div><p>Practising on your own? Pick something you’d talk about anyway. Every topic has a main question, at least five follow-ups, useful vocabulary and notes for whoever leads the conversation. Together with everything above, that’s ${topicQuestions + pairQuestions + talkQuestions} questions from A1 to C1.</p>
        <a class="button" href="/app/?tab=topics">Find a topic in the app</a></div>
      </div>
      <ul class="wall">${topicTiles}</ul>
      <nav class="languages" aria-label="Browse all topics by language"><a href="/en/">See all ${topics} topics</a><a href="/pl/" lang="pl">Wszystkie tematy po polsku</a><a href="/ja/" lang="ja">日本語のトピック一覧</a></nav>
    </section>
    <section class="open" aria-labelledby="open-heading">
      <h2 id="open-heading">Make it your lesson.</h2>
      <div><p>Ask and Talk is open source. A teacher can change a question, a speaker can improve a translation and a school can run its own copy. Preview a topic pack in your browser before you share it. Each pack records its authors and license.</p>
      <p class="open-links"><a href="${repositoryUrl}">Source on GitHub</a><a href="/app/?contribute=1">Preview a topic pack</a><a href="/about/">About the project</a></p></div>
    </section>
    ${closing()}
  </main>`;
}

/** Keeps the stylesheets readable in the repository and small in production. */
export function minifyCss(css: string) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/ ?([{};,]) ?/g, "$1")
    .replace(/: /g, ":")
    .replaceAll(";}", "}")
    .trim();
}
