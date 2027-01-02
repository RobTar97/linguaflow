import { Volume2 } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import { localeNames } from "../i18n/localeNames";
import type { Locale } from "../domain/types";
import { workspaceCopy } from "../i18n/workspaceCopy";
import { speech } from "../platform/speech";

/** Reads the question aloud. Hidden when the device has no voice of its own for the language. */
export function Listen({ text, language, locale }: { text: string; language: Locale; locale: Locale }) {
  const available = useSyncExternalStore(speech.subscribe, () => speech.has(language));
  useEffect(() => () => speech.stop(), [text]);
  if (!available) return null;
  return (
    <button type="button" className="listen" onClick={() => speech.say(text, language)} aria-label={`${workspaceCopy[locale].listen} (${localeNames[language]})`}>
      <Volume2 size={22} aria-hidden="true" />
    </button>
  );
}
