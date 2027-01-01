// Build-time catalog. PairStudio fetches one hashed JSON collection at a time.
import everyday from "./everyday.json";
import play from "./play.json";
import travel from "./travel.json";
import civic from "./civic.json";
import work from "./work.json";
import feelings from "./feelings.json";
import food from "./food.json";
import culture from "./culture.json";
import type { LocalizedText } from "../domain/types";

export interface PairDeck {
  /** Stable. Used in links and saved progress, so never rename a published id. */
  id: string;
  title: LocalizedText;
  goal: LocalizedText;
  level: string;
  fixedRoles?: boolean;
  turns: LocalizedText[][];
}

export const collections = { everyday, play, feelings, travel, food, culture, work, civic };
export type Group = keyof typeof collections;
export const pairs: PairDeck[] = Object.values(collections).flat();
