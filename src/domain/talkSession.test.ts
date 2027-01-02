import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readingEntry, type StoredReading } from "./japaneseReading";
import starters from "../content/talk.json";
import { levels, questionsForLevel, splitAtStem, startersForLevel, type TalkStarter } from "./talkSession";

const all = starters as TalkStarter[];
const readings = Object.fromEntries(
  Object.entries(JSON.parse(readFileSync("src/content/japaneseReadings.json", "utf8")) as Record<string, StoredReading>)
    .map(([text, stored]) => [text, readingEntry(stored)]),
);
const locales = ["EN", "PL", "JA"] as const;

describe("talk starters", () => {
  it("have stable, unique ids for links", () => {
    expect(new Set(all.map(({ id }) => id)).size).toBe(all.length);
    for (const { id } of all) expect(id).toMatch(/^[a-z]+(-[a-z]+)*$/);
  });

  it.each(locales)("are complete in %s", (locale) => {
    const asked = new Set<string>();
    for (const starter of all) {
      expect(starter.name[locale].trim()).not.toBe("");
      expect(starter.hint[locale].trim()).not.toBe("");
      expect(starter.frames[locale]).toHaveLength(3);
      expect(starter.questions.length).toBeGreaterThanOrEqual(12);
      for (const { ask, answer } of starter.questions) {
        expect(ask[locale]).toMatch(/[?？]$/);
        expect(answer[locale].trim()).not.toBe("");
        expect(splitAtStem(ask[locale], starter.stem[locale])[1], ask[locale]).not.toBe("");
        expect(asked.has(ask[locale]), ask[locale]).toBe(false);
        asked.add(ask[locale]);
      }
    }
  });

  it("have at least three questions at every level from their first one to C1, easiest first", () => {
    for (const { id, questions } of all) {
      const order = questions.map(({ level }) => levels.indexOf(level));
      expect(order, id).toEqual([...order].sort());
      for (const level of levels.slice(order[0])) {
        expect(questions.filter((question) => question.level === level).length, `${id} ${level}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("give beginners enough to start with", () => {
    const order = startersForLevel(all, "A1").map(({ id }) => id);
    expect(order.slice(0, 6)).toEqual(["like", "can", "favourite", "often", "rather", "last"]);
    expect(order).toHaveLength(all.length);
  });

  it("have a reading for every Japanese line", () => {
    for (const { frames, questions } of all) {
      for (const text of [...frames.JA, ...questions.flatMap(({ ask, answer }) => [ask.JA, answer.JA])]) {
        expect(readings[text]?.segments.map((part: { text: string }) => part.text).join(""), text).toBe(text);
      }
    }
  });

  it("begin near the learner's level and lose nothing on the way", () => {
    const questions = all.flatMap((starter) => starter.questions);
    const order = questionsForLevel(questions, "B1");
    expect(order).toHaveLength(questions.length);
    expect([...new Set(order.map(({ level }) => level))]).toEqual(["B1", "A2", "B2", "A1", "C1"]);
  });
});

describe("splitAtStem", () => {
  it("keeps the original letters", () => {
    expect(splitAtStem("Możesz polecieć?", "możesz")).toEqual(["", "Możesz", " polecieć?"]);
    expect(splitAtStem("Why?", "What if")).toEqual(["Why?", "", ""]);
  });
});
