import { useEffect, useState } from "react";
import type { Group, PairDeck } from "../../content/pairs";
import everyday from "../../content/everyday.json?url";
import play from "../../content/play.json?url";
import travel from "../../content/travel.json?url";
import civic from "../../content/civic.json?url";
import work from "../../content/work.json?url";
import feelings from "../../content/feelings.json?url";
import food from "../../content/food.json?url";
import culture from "../../content/culture.json?url";

export const groupUrls = { everyday, play, feelings, travel, food, culture, work, civic } satisfies Record<Group, string>;
export const groupList = Object.keys(groupUrls) as Group[];

/** The group in the address, for shared links. */
export function startingGroup(): Group {
  const value = new URLSearchParams(location.search).get("group");
  return value && Object.hasOwn(groupUrls, value) ? (value as Group) : "everyday";
}

const cache = new Map<Group, Promise<PairDeck[]>>();

export function loadDecks(group: Group): Promise<PairDeck[]> {
  const saved = cache.get(group);
  if (saved) return saved;
  const request = fetch(groupUrls[group]).then(async (response) => {
    const data: unknown = response.ok ? await response.json() : null;
    if (!Array.isArray(data) || !data.length) throw new Error(`Missing collection: ${group}`);
    return data as PairDeck[];
  });
  cache.set(group, request);
  // A failed download must not block the retry button.
  request.catch(() => cache.delete(group));
  return request;
}

/** Change `attempt` to ask again after a failure. */
export function useDecks(group: Group, attempt = 0) {
  const [state, setState] = useState<{ group: Group; attempt: number; decks?: PairDeck[] }>();
  useEffect(() => {
    let active = true;
    loadDecks(group).then(
      (decks) => { if (active) setState({ group, attempt, decks }); },
      () => { if (active) setState({ group, attempt }); },
    );
    return () => { active = false; };
  }, [group, attempt]);
  const current = state?.group === group && state.attempt === attempt ? state : undefined;
  return { decks: current?.decks, failed: Boolean(current && !current.decks) };
}
