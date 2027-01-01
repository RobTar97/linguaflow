import { topicCatalog } from "../../src/catalog/topicCatalog";
import { collections, pairs } from "../../src/content/pairs";

type Group = keyof typeof collections;

/** Numbers shown in public copy. They come from the content, so they can't drift. */
export const contentCounts = {
  topics: topicCatalog.all().length,
  topicQuestions: topicCatalog.all().reduce((total, topic) => total + 1 + topic.followUps.EN.length, 0),
  pairActivities: pairs.length,
  pairQuestions: pairs.reduce((total, deck) => total + deck.turns.length, 0),
};

/** Back to front. scripts/render-picnic.py renders one transparent image per layer. */
const layers = ["clouds", "far", "mid", "near", "front"] as const;

const picks: [Group, string, string, string][] = [
  ["everyday", "Everyday plans", "var(--tint-1)", "Pack a picnic, invent a pet or settle a deadline."],
  ["play", "Imagine &amp; play", "var(--tint-2)", "Draw a secret hat or run a café on the moon."],
  ["feelings", "Feelings &amp; friends", "var(--tint-3)", "Say no kindly, or make an apology that helps."],
  ["travel", "Travel &amp; services", "var(--tint-4)", "Catch the island ferry or report a leaking bottle."],
  ["work", "Work &amp; study", "var(--tint-5)", "Cancel a meeting or give feedback on a first draft."],
  ["civic", "Community decisions", "var(--tint-6)", "Share one room between two clubs, or plan a bus stop."],
];

function picture(name: string, size: [number, number]) {
  return `<picture><source media="(max-width:640px)" srcset="/images/picnic/${name}-small.webp" /><img src="/images/picnic/${name}.webp" width="${size[0]}" height="${size[1]}" alt="" /></picture>`;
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

function pickCards() {
  return picks.map(([group, name, tint, text]) => {
    const decks = collections[group];
    const levels = [...new Set(decks.map((deck) => deck.level))].sort();
    const range = [...new Set([levels[0], levels.at(-1)])].join("–");
    return `<li><a href="/app/?pair=1&amp;group=${group}" style="--tint:${tint}"><img src="/images/picnic/prop-${group}.webp" width="420" height="420" alt="" loading="lazy" /><strong>${name}</strong><span>${text}</span><small>${decks.length} activities, ${range}</small></a></li>`;
  }).join("");
}

export function homepageContent(topicLinks: string, repositoryUrl: string) {
  const { topics, topicQuestions, pairActivities, pairQuestions } = contentCounts;
  return `<main id="main-content" class="page home">
    <section class="story" aria-labelledby="home-heading">
      <i class="story-mark" id="how-it-works"></i>
      <div class="stage">
        ${scene()}
        <div class="hero-copy">
          <h1 id="home-heading">Take turns. Talk together.</h1>
          <p>LinguaFlow gives two people a question worth asking. Share one screen and practise speaking English, Polish or Japanese.</p>
          <div class="home-actions">
            <a class="button" href="/app/?pair=1">Try pair practice</a>
            <a class="button-quiet" href="#film">Watch the film</a>
          </div>
        </div>
        <ol class="beats">
          <li><h2>Ask it out loud.</h2><p>One of you reads the question. The other one only has to listen.</p></li>
          <li><h2>Pass the turn.</h2><p>Your partner answers in their own words. If the sentence won’t come, one tap shows an example.</p></li>
          <li><h2>Then look up.</h2><p>Ask something that isn’t on the card. Stuck? Draw a follow-up.</p></li>
          <li><h2>One question can last an afternoon.</h2><a class="button" href="/app/?pair=1&amp;group=everyday&amp;deck=picnic-for-two">Plan the picnic together</a></li>
        </ol>
        <p class="scroll-cue" aria-hidden="true">Scroll to hear the question</p>
      </div>
    </section>
    <dl class="proof">
      <div><dt>real-life topics</dt><dd>${topics}</dd></div>
      <div><dt>pair activities</dt><dd>${pairActivities}</dd></div>
      <div><dt>questions</dt><dd>${topicQuestions + pairQuestions}</dd></div>
      <div><dt>complete languages</dt><dd>3</dd></div>
      <div><dt>CEFR levels</dt><dd>A1–C1</dd></div>
    </dl>
    <section class="picks" aria-labelledby="pick-heading">
      <h2 id="pick-heading">What will you try together?</h2>
      <p>Each activity gives you a shared goal and five questions. Follow the A and B cues, stay with a good answer for as long as you like, then swap roles and play it again.</p>
      <ul>${pickCards()}</ul>
    </section>
    <section class="launch" id="film" aria-labelledby="film-title">
      <h2 id="film-title">Hear both sides of the conversation.</h2>
      <p>In 26 seconds, two speakers turn a single question into a plan. The film shows when to open an example, how to check a translation and when to hand the next question to your partner.</p>
      <video controls playsinline preload="none" width="1920" height="1080" poster="/images/launch-poster.webp" aria-labelledby="film-title">
        <source src="/media/linguaflow.mp4" type="video/mp4">
        <track kind="captions" src="/media/linguaflow.en.vtt" srclang="en" label="English" default>
        <a href="/media/linguaflow.mp4">Download the 26-second film</a>
      </video>
    </section>
    <section class="roles" aria-labelledby="role-heading">
      <h2 id="role-heading">On your own, or with a class?</h2>
      <ul>
        <li><a href="/app/?role=learner"><strong>Learner</strong><span>Practise alone with one question at a time. Open vocabulary and translations when you need them, and keep private notes on your device.</span><b aria-hidden="true">→</b></a></li>
        <li><a href="/app/?role=teacher"><strong>Teacher</strong><span>Choose a topic, open a room and guide everyone through the same conversation without building another slide deck.</span><b aria-hidden="true">→</b></a></li>
        <li><a href="/app/?role=student"><strong>Student</strong><span>Join with a short room code and follow the teacher’s current question. No account, recording or transcript.</span><b aria-hidden="true">→</b></a></li>
      </ul>
    </section>
    <section class="class" aria-labelledby="class-heading">
      <div class="class-grid">
        <div>
          <h2 id="class-heading">One question for the whole class.</h2>
          <p>Project a question for the room or let students join on their own devices. Give pairs time to talk, pause to collect a few answers, then ask each person to share one detail they remember about their partner.</p>
          <a class="button" href="/app/?role=teacher">Teach a class</a>
          <p class="note">LinguaFlow does not grade speech, record audio, collect transcripts, require an account or add advertising trackers. Live rooms are temporary and expire after eight hours.</p>
        </div>
        <div class="card-sheet">
          <div><span>Remote work</span><span>B2</span></div>
          <p class="asked">What helps people feel connected when they work far apart?</p>
          <p>Support can appear in English, Polish or Japanese without replacing the language you are practising.</p>
        </div>
      </div>
    </section>
    <section class="library" id="topic-library" aria-labelledby="library-heading">
      <div class="library-intro">
        <h2 id="library-heading">Explore ${topics} topics</h2>
        <p>Every topic has a main question, at least five follow-ups, useful vocabulary and notes for the person leading the conversation. Here is one from each of the twelve categories.</p>
      </div>
      <nav class="languages" aria-label="Browse curriculum by language"><a href="/en/">Browse in English</a><a href="/pl/" lang="pl">Przeglądaj po polsku</a><a href="/ja/" lang="ja">日本語で見る</a></nav>
      <ul class="topics">${topicLinks}</ul>
      <p>The full collection covers daily life, work, travel, relationships, technology, health, education, environment, food, arts, science and society. <a href="/en/">See all ${topics} topics</a></p>
    </section>
    <section class="open" aria-labelledby="open-heading">
      <div><h2 id="open-heading">Make it your lesson.</h2><p>LinguaFlow is open source, so a teacher can change a question, a speaker can improve a translation and a school can run its own copy. Preview a topic pack in your browser before you share it. Each pack records its authors and license.</p></div>
      <div class="open-links"><a href="${repositoryUrl}">Source on GitHub</a><a href="/app/?contribute=1">Preview a topic pack</a><a href="/about/">About the project</a><a href="/privacy/">Privacy</a></div>
    </section>
  </main>`;
}

/** Keeps landing.css readable in the repository and small in production. */
export function minifyCss(css: string) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/ ?([{};,]) ?/g, "$1")
    .replace(/: /g, ":")
    .replaceAll(";}", "}")
    .trim();
}
