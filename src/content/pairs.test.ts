import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collections, pairs } from "./pairs";

const readings = JSON.parse(readFileSync("public/data/japanese-readings.json", "utf8"));

describe("shared-screen conversations", () => {
  it("has four complete categories with five exchanges per activity", () => {
    expect(Object.keys(collections)).toHaveLength(4);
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
      expect(questions.size).toBeGreaterThanOrEqual(120);
    });
  }
});
