// Build-time catalog. PairStudio fetches one hashed JSON collection at a time.
import everyday from "./everyday.json";
import play from "./play.json";
import travel from "./travel.json";
import civic from "./civic.json";
import type { LocalizedText } from "../domain/types";

export interface PairDeck {
  title: LocalizedText;
  goal: LocalizedText;
  level: string;
  fixedRoles?: boolean;
  turns: LocalizedText[][];
}

export const collections = { everyday, play, travel, civic };
export const pairs: PairDeck[] = Object.values(collections).flat();
