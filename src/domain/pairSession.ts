import type { LocalizedText } from "./types";

export type FollowUpKind = "check" | "deepen" | "connect";

export interface FollowUpCard {
  bands: string[];
  kind: FollowUpKind;
  text: LocalizedText;
}

interface Deck {
  id: string;
  level: string;
}

/** Cards written for this CEFR level. */
export function cardsForLevel<T extends FollowUpCard>(cards: readonly T[], level: string): T[] {
  return cards.filter((card) => card.bands.includes(level));
}

/** Draws another card without showing the same one twice in a row. */
export function drawCard<T>(
  cards: readonly T[],
  current: T | undefined,
  random: (max: number) => number,
): T | undefined {
  const fresh = cards.filter((card) => card !== current);
  return fresh.length ? fresh[random(fresh.length)] : cards[0];
}

/** The next unfinished activity in reading order, wrapping once. Falls back to the next one. */
export function nextDeck<T extends Deck>(decks: readonly T[], currentId: string, done: readonly string[]): T {
  const at = decks.findIndex((deck) => deck.id === currentId);
  const rest = [...decks.slice(at + 1), ...decks.slice(0, Math.max(at, 0))];
  return rest.find((deck) => !done.includes(deck.id)) ?? rest[0] ?? decks[0];
}

/** A surprise activity: not the current one, and unfinished while any are left. */
export function surpriseDeck<T extends Deck>(
  decks: readonly T[],
  { currentId, done, level, random }: {
    currentId: string;
    done: readonly string[];
    level?: string;
    random: (max: number) => number;
  },
): T | undefined {
  const pool = decks.filter((deck) => deck.id !== currentId && (!level || deck.level === level));
  const fresh = pool.filter((deck) => !done.includes(deck.id));
  const from = fresh.length ? fresh : pool;
  return from.length ? from[random(from.length)] : undefined;
}
