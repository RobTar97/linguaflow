import { describe, expect, it } from "vitest";
import followUps from "../content/followUps.json";
import { cardsForLevel, drawCard, nextDeck, surpriseDeck, type FollowUpCard } from "./pairSession";

const decks = [
  { id: "a", level: "A1" },
  { id: "b", level: "A2" },
  { id: "c", level: "A2" },
  { id: "d", level: "B1" },
];
const first = () => 0;

describe("follow-up cards", () => {
  const cards = followUps as FollowUpCard[];

  it.each(["A1", "A2", "B1", "B2", "C1"])("offers every kind of card at %s", (level) => {
    const available = cardsForLevel(cards, level);
    expect(available.length).toBeGreaterThanOrEqual(6);
    expect(new Set(available.map((card) => card.kind))).toEqual(new Set(["check", "deepen", "connect"]));
  });

  it("does not repeat the card on the table", () => {
    const [one, two] = cards;
    expect(drawCard([one, two], one, first)).toBe(two);
    expect(drawCard([one], one, first)).toBe(one);
    expect(drawCard([], undefined, first)).toBeUndefined();
  });
});

describe("choosing the next activity", () => {
  it("skips finished activities and wraps", () => {
    expect(nextDeck(decks, "a", ["b"]).id).toBe("c");
    expect(nextDeck(decks, "d", ["a"]).id).toBe("b");
  });

  it("moves on even when everything is finished", () => {
    expect(nextDeck(decks, "b", ["a", "b", "c", "d"]).id).toBe("c");
    expect(nextDeck([decks[0]], "a", ["a"]).id).toBe("a");
  });

  it("surprises with an unfinished activity at the chosen level", () => {
    const pick = (done: string[], level?: string) =>
      surpriseDeck(decks, { currentId: "b", done, level, random: first })?.id;
    expect(pick([])).toBe("a");
    expect(pick(["a"])).toBe("c");
    expect(pick([], "A2")).toBe("c");
    expect(pick(["c"], "A2")).toBe("c");
    expect(pick([], "C1")).toBeUndefined();
  });
});
