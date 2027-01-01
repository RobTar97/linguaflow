import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import KuroshiroModule from "kuroshiro";
import KuromojiAnalyzer from "kuroshiro-analyzer-kuromoji";
import { topicCatalog } from "../src/catalog/topicCatalog";
import { pairs } from "../src/content/pairs";
import starters from "../src/content/talk.json";
import followUps from "../src/content/followUps.json";
import type { StoredReading } from "../src/domain/japaneseReading";
import { corrections } from "./japanese-reading-corrections";

interface Token {
  surface_form: string;
  reading?: string;
  pronunciation?: string;
  pos?: string;
  pos_detail_1?: string;
  basic_form?: string;
}

const Kuroshiro = KuroshiroModule.default;
const analyzer = new KuromojiAnalyzer();
const texts = new Set<string>();
const hasKanji = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u;
const punctuation: Record<string, string> = {
  "。": ".", "、": ",", "？": "?", "！": "!", "「": "“", "」": "”", "・": " ", "：": ":", "（": "(", "）": ")",
};

function add(value: string | undefined) {
  if (value?.trim() && /[\u3040-\u30ff\u3400-\u9fff]/u.test(value)) {
    texts.add(value.trim());
  }
}

for (const topic of topicCatalog.all()) {
  add(topic.title.JA);
  add(topic.description.JA);
  add(topic.mainPrompt.JA);
  topic.followUps.JA.forEach(add);
  topic.vocabulary.JA.forEach((item) => {
    add(item.word);
    add(item.translation);
    add(item.part);
  });
  topic.facilitation?.objectives.JA.forEach(add);
  topic.facilitation?.tips.JA.forEach(add);
  add(topic.facilitation?.preparation.JA);
  add(topic.facilitation?.warmUp.JA);
  add(topic.facilitation?.easier.JA);
  add(topic.facilitation?.harder.JA);
  add(topic.facilitation?.sensitiveContent?.JA);
}

for (const deck of pairs) {
  deck.turns.flat().forEach((line) => add(line.JA));
}
followUps.forEach((card) => add(card.text.JA));
for (const starter of starters) {
  starter.frames.JA.forEach(add);
  for (const { ask, answer } of starter.questions) { add(ask.JA); add(answer.JA); }
}
await analyzer.init();

/** Replaces dictionary guesses with reviewed readings, merging tokens where needed. */
function correct(text: string, tokens: Token[]): Token[] {
  const result: Token[] = [];
  let offset = 0;
  for (let i = 0; i < tokens.length;) {
    let used = 0;
    for (const { text: word, reading, before, after } of corrections) {
      if (!text.startsWith(word, offset)) continue;
      if (before && !before.test(text.slice(0, offset))) continue;
      if (after && !after.test(text.slice(offset + word.length))) continue;
      let length = 0;
      let count = 0;
      while (length < word.length && i + count < tokens.length) length += tokens[i + count++].surface_form.length;
      if (length !== word.length) continue;
      const kana = [...reading].map((c) => /[\u3041-\u3096]/u.test(c) ? String.fromCharCode(c.charCodeAt(0) + 0x60) : c).join("");
      result.push({ surface_form: word, reading: kana, pronunciation: kana.replace(/([オコソトノホモヨロョゴゾドボポ])ウ/gu, "$1ー"), pos: "名詞" });
      used = count;
      offset += length;
      break;
    }
    if (!used) {
      result.push(tokens[i]);
      offset += tokens[i].surface_form.length;
      used = 1;
    }
    i += used;
  }
  return result;
}

/** Groups endings with their verb so that learners see words, not one long string. */
function romanize(tokens: Token[]): string {
  const words: Array<{ kana: string; inflects: boolean }> = [];
  for (const token of tokens) {
    const kana = token.pronunciation ?? token.reading ?? token.surface_form;
    const last = words.at(-1);
    const ending = (token.pos === "助動詞" && !["です", "だ"].includes(token.basic_form ?? "")) || (token.pos === "助詞" && ["て", "で", "ちゃ", "じゃ", "ば", "たり"].includes(token.surface_form) && token.pos_detail_1 === "接続助詞")
      || (token.pos === "動詞" && token.pos_detail_1 === "接尾");
    const suffix = token.pos === "名詞" && token.pos_detail_1 === "接尾";
    const mark = token.pos === "記号" || token.surface_form in punctuation;
    if (last && (mark || suffix || /[ッっ]$/u.test(last.kana) || (ending && last.inflects))) last.kana += kana;
    else words.push({ kana, inflects: false });
    if (["動詞", "形容詞", "助動詞"].includes(token.pos ?? "") || ending) words.at(-1)!.inflects = true;
  }
  return words
    .map(({ kana }) => Kuroshiro.Util.kanaToRomaji(kana, "hepburn"))
    .join(" ")
    .replace(/[。、？！「」・：（）]/gu, (mark) => punctuation[mark])
    .replace(/ +([.,?!”)])/gu, "$1")
    .replace(/([.,?!”])(?=[^\s.,?!”)])/gu, "$1 ")
    .replace(/([“(]) +/gu, "$1")
    .trim();
}

const readings: Record<string, StoredReading> = {};
for (const text of [...texts].sort((a, b) => a.localeCompare(b, "ja"))) {
  const tokens = correct(text, (await analyzer.parse(text)) as Token[]);
  const parts: Array<string | [string, string]> = [];
  for (const token of tokens) {
    const last = parts.length - 1;
    if (hasKanji.test(token.surface_form) && token.reading) parts.push([token.surface_form, Kuroshiro.Util.kanaToHiragna(token.reading)]);
    else if (typeof parts[last] === "string") parts[last] += token.surface_form;
    else parts.push(token.surface_form);
  }
  readings[text] = [romanize(tokens), ...parts];
}

const output = resolve("public/data/japanese-readings.json");
await writeFile(output, `${JSON.stringify(readings)}\n`, "utf8");
console.log(`Japanese readings: ${Object.keys(readings).length} entries → ${output}`);
