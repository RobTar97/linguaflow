import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readingEntry, type StoredReading } from "../domain/japaneseReading";
import followUps from "./followUps.json";
import { collections, pairs } from "./pairs";

const readings = Object.fromEntries(
  Object.entries(JSON.parse(readFileSync("src/content/japaneseReadings.json", "utf8")) as Record<string, StoredReading>)
    .map(([text, stored]) => [text, readingEntry(stored)]),
);

describe("shared-screen conversations", () => {
  it("gives every activity a stable, unique id for links and progress", () => {
    const ids = pairs.map((deck) => deck.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it("covers A1 to C1 and has readings for every follow-up card", () => {
    expect(new Set(pairs.map((deck) => deck.level))).toEqual(new Set(["A1", "A2", "B1", "B2", "C1"]));
    for (const { text } of followUps) {
      for (const value of Object.values(text)) expect(value.trim()).not.toBe("");
      expect(readings[text.JA].segments.map((s: { text: string }) => s.text).join("")).toBe(text.JA);
    }
  });
  it("has something for every level in every category", () => {
    for (const [group, decks] of Object.entries(collections)) {
      expect([...new Set(decks.map((deck) => deck.level))].sort(), group).toEqual(["A1", "A2", "B1", "B2", "C1"]);
    }
  });
  it("has eight complete categories with five exchanges per activity", () => {
    expect(Object.keys(collections)).toHaveLength(8);
    for (const decks of Object.values(collections)) {
      expect(decks.length).toBeGreaterThanOrEqual(6);
      for (const deck of decks) {
        expect(deck.level).toMatch(/^(A1|A2|B1|B2|C1)$/);
        expect(deck.turns).toHaveLength(5);
        for (const turn of deck.turns) expect(turn).toHaveLength(2);
      }
    }
    expect(collections.travel.every(d => d.fixedRoles)).toBe(true);
  });
  it("keeps the reviewed readings that a dictionary gets wrong", () => {
    const segments = Object.values(readings)
      .flatMap((entry) => entry.segments);
    for (const [word, reading] of [["二人", "ふたり"], ["二日", "ふつか"], ["何色", "なにいろ"], ["七時", "しちじ"]]) {
      const found = new Set(segments.filter((segment) => segment.text === word).map((segment) => segment.reading));
      expect(found, word).toEqual(new Set([reading]));
    }
  });
  for (const locale of ["EN", "PL", "JA"] as const) {
    it(`provides distinct questions, goals and model answers in ${locale}`, () => {
      const questions = new Set<string>();
      for (const deck of pairs) {
        expect(deck.title[locale].trim()).not.toBe("");
        expect(deck.goal[locale].trim()).not.toBe("");
        expect(deck.turns.length).toBeGreaterThanOrEqual(5);
        for (const [question, answer] of deck.turns) {
          expect(question[locale]).toMatch(/[?？]$/);
          expect(questions.has(question[locale]), question[locale]).toBe(false);
          questions.add(question[locale]);
          expect(answer[locale].trim()).not.toBe("");
          if (locale === "JA") {
            for (const text of [question.JA, answer.JA]) {
              expect(readings[text].segments.map((s: { text: string }) => s.text).join("")).toBe(text);
            }
          }
        }
      }
      expect(questions.size).toBeGreaterThanOrEqual(335);
    });
  }
});
