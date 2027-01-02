import { BookOpen, Languages, Lightbulb, MessageCirclePlus } from "lucide-react";
import { useId, useState } from "react";
import followUps from "../content/followUps.json";
import { cardsForLevel, drawCard, type FollowUpCard } from "../domain/pairSession";
import type { Locale } from "../domain/types";
import { secureRandomInt } from "../platform/secureRandom";
import { JapaneseText } from "./JapaneseText";

const labels = {
  EN: { start: "Help me start", example: "Example answer", translation: "Translation", more: "Ask more", again: "Another one" },
  PL: { start: "Jak zacząć?", example: "Przykładowa odpowiedź", translation: "Tłumaczenie", more: "Dopytaj", again: "Inne pytanie" },
  JA: { start: "答え方のヒント", example: "答えの例", translation: "訳を見る", more: "もっと聞く", again: "別の質問" },
};

/**
 * Four kinds of help, one open at a time, the same wherever someone answers a
 * question. Mount with a key per question so each one starts closed.
 */
export function AnswerHelp({ language, locale, level, frames, example, translations }: {
  language: Locale;
  locale: Locale;
  level: string;
  /** Ways to begin an answer. */
  frames?: string[];
  example?: string;
  translations: Array<[Locale, string]>;
}) {
  const id = useId();
  const [open, setOpen] = useState<"start" | "example" | "translation" | "more" | null>(null);
  const [card, setCard] = useState<FollowUpCard>();
  const ui = labels[locale];
  const lang = language.toLowerCase();

  function toggle(name: NonNullable<typeof open>) {
    if (name === "more") setCard(drawCard(cardsForLevel(followUps as FollowUpCard[], level), card, secureRandomInt));
    setOpen(open === name && name !== "more" ? null : name);
  }

  const buttons = [
    ...(frames ? [["start", ui.start, Lightbulb] as const] : []),
    ...(example ? [["example", ui.example, BookOpen] as const] : []),
    ...(translations.length ? [["translation", ui.translation, Languages] as const] : []),
    ["more", open === "more" ? ui.again : ui.more, MessageCirclePlus] as const,
  ];

  return (
    <div className="answer-help">
      <div className="help-buttons">
        {buttons.map(([name, label, Icon]) => (
          <button key={name} type="button" aria-expanded={open === name} aria-controls={id} onClick={() => toggle(name)}>
            <Icon size={20} aria-hidden="true" />{label}
          </button>
        ))}
      </div>
      <div id={id} className="help-panel" aria-live="polite">
        {open === "start" && frames?.map((frame) => <p key={frame} lang={lang}><JapaneseText text={frame} language={language} /></p>)}
        {open === "example" && example && <p lang={lang}><JapaneseText text={example} language={language} /></p>}
        {open === "translation" && translations.map(([code, text]) => (
          <p key={code} lang={code.toLowerCase()}><JapaneseText text={text} language={code} /></p>
        ))}
        {open === "more" && card && (
          <p key={card.text.EN} lang={lang}>
            <JapaneseText text={card.text[language]} language={language} />
            {translations.map(([code]) => <small key={code} lang={code.toLowerCase()}>{card.text[code]}</small>)}
          </p>
        )}
      </div>
    </div>
  );
}
