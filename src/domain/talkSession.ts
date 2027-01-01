import type { Level, Locale, LocalizedText } from "./types";

export interface TalkQuestion {
  level: Level;
  ask: LocalizedText;
  answer: LocalizedText;
}

/** One way to open a question, such as "What if…?", with questions and help. */
export interface TalkStarter {
  /** Stable. Used in links, so never rename a published id. */
  id: string;
  tint: number;
  name: LocalizedText;
  hint: LocalizedText;
  /** The words that repeat in these questions. */
  stem: LocalizedText;
  /** Ways to begin an answer. */
  frames: Record<Locale, string[]>;
  questions: TalkQuestion[];
}

const levels: string[] = ["A1", "A2", "B1", "B2", "C1"];

/** Questions at the learner's level first, then the nearest levels, easier before harder. */
export function questionsForLevel<T extends { level: string }>(questions: readonly T[], level: Level): T[] {
  const own = levels.indexOf(level);
  const distance = (item: T) => {
    const gap = levels.indexOf(item.level) - own;
    return Math.abs(gap) * 2 + (gap > 0 ? 1 : 0);
  };
  return [...questions].sort((a, b) => distance(a) - distance(b));
}

/** Splits a question around the words that repeat, so they can stand out. */
export function splitAtStem(question: string, stem: string): [before: string, stem: string, after: string] {
  const at = question.toLocaleLowerCase().indexOf(stem.toLocaleLowerCase());
  return at < 0
    ? [question, "", ""]
    : [question.slice(0, at), question.slice(at, at + stem.length), question.slice(at + stem.length)];
}
