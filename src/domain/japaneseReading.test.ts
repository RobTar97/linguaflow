import { describe, expect, it } from "vitest";
import { readingEntry, readingPhrases } from "./japaneseReading";

const phrases = (...parts: Array<string | [string, string]>) =>
  readingPhrases(readingEntry(["", ...parts]).segments).map(({ parts, whole }) => [parts.map((part) => part.text).join(""), whole]);

describe("readingPhrases", () => {
  it("keeps the kana with the kanji before it", () => {
    expect(phrases(["果物", "くだもの"], "は", ["何", "なに"], "を", ["持っ", "もっ"], "ていこうか？")).toEqual([
      ["果物は", true],
      ["何を", true],
      ["持っていこうか？", true],
    ]);
  });

  it("keeps neighbouring kanji words together", () => {
    expect(phrases("もし", ["十分", "じゅっぷん"], ["間", "かん"], "あれば")).toEqual([["もし", true], ["十分間あれば", true]]);
  });

  it("lets a long phrase break", () => {
    expect(phrases(["行っ", "いっ"], "てみたいところはありますか？")).toEqual([["行ってみたいところはありますか？", false]]);
  });
});
