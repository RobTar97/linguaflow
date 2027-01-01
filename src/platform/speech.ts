import type { Locale } from "../domain/types";

const engine = typeof speechSynthesis === "undefined" ? undefined : speechSynthesis;

/** Only voices that run on the device. Others send the text to a server. */
function voice(language: Locale) {
  const own = engine?.getVoices().filter((item) =>
    item.localService && item.lang.slice(0, 2).toLowerCase() === language.toLowerCase()) ?? [];
  return own.find((item) => item.default) ?? own[0];
}

export const speech = {
  has: (language: Locale) => Boolean(voice(language)),
  say(text: string, language: Locale) {
    const chosen = voice(language);
    if (!engine || !chosen) return;
    engine.cancel();
    const line = new SpeechSynthesisUtterance(text);
    line.voice = chosen;
    line.lang = chosen.lang;
    line.rate = 0.9;
    engine.speak(line);
  },
  stop: () => engine?.cancel(),
  /** Browsers load their voices after the page. */
  subscribe(listener: () => void) {
    engine?.addEventListener?.("voiceschanged", listener);
    return () => engine?.removeEventListener?.("voiceschanged", listener);
  },
};
