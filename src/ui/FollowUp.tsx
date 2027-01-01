import { useState } from "react";
import followUps from "../content/followUps.json";
import { cardsForLevel, drawCard, type FollowUpCard } from "../domain/pairSession";
import type { Locale } from "../domain/types";
import { secureRandomInt } from "../platform/secureRandom";
import { JapaneseText } from "./JapaneseText";

const copy = {
  EN: { draw: "Draw a follow-up", again: "Another follow-up", check: "Check", deepen: "Go deeper", connect: "Connect" },
  PL: { draw: "Wylosuj pytanie dodatkowe", again: "Inne pytanie", check: "Upewnij się", deepen: "Zapytaj głębiej", connect: "Połącz wątki" },
  JA: { draw: "追加の質問を引く", again: "別の質問を引く", check: "確かめる", deepen: "深める", connect: "つなげる" },
};

/** One more question for the listener. Mount with a key per turn so each turn starts clean. */
export function FollowUp({ level, language, support, locale }: {
  level: string;
  language: Locale;
  support: Locale;
  locale: Locale;
}) {
  const [card, setCard] = useState<FollowUpCard>();
  const labels = copy[locale];
  const draw = () => setCard(drawCard(cardsForLevel(followUps as FollowUpCard[], level), card, secureRandomInt));
  return (
    <div className="follow-up">
      <div aria-live="polite">
        {card && (
          <p key={card.text.EN}>
            <b>{labels[card.kind]}</b>
            <strong lang={language.toLowerCase()}><JapaneseText text={card.text[language]} language={language} /></strong>
            {support !== language && <small lang={support.toLowerCase()}>{card.text[support]}</small>}
          </p>
        )}
      </div>
      <button type="button" onClick={draw}>{card ? labels.again : labels.draw}</button>
    </div>
  );
}
