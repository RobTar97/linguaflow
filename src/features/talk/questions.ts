import talkUrl from "../../content/talk.json?url";
import type { TalkStarter } from "../../domain/talkSession";

let request: Promise<TalkStarter[]> | undefined;

/** One download for the whole visit. App.tsx starts it together with the screen. */
export function loadStarters() {
  if (!request) {
    request = fetch(talkUrl)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("Missing questions"))));
    // A failed download must not block the retry button.
    request.catch(() => { request = undefined; });
  }
  return request;
}
