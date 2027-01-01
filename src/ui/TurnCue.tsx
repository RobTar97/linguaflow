import type { Locale } from "../domain/types";

export function PairLink({ locale, target }: { locale: Locale; target: Locale }) {
  return <a className="pair-link" href={`/app/?pair=1&lang=${target}`}>
    {{ EN: "Practise in pairs", PL: "Ćwicz w parach", JA: "ペアで練習" }[locale]} →
  </a>;
}

export function TurnCue({ turn, locale }: { turn: number; locale: Locale }) {
  const reverse = turn % 2 === 1;
  const [ask, answer] = {
    EN: ["asks", "answers"], PL: ["pyta", "odpowiada"], JA: ["が質問", "が答える"],
  }[locale];
  return <div className="turn-cue">
    <b>{reverse ? "B" : "A"} {ask}</b>
    <svg width="78" height="32" viewBox="0 0 78 32" aria-hidden="true">
      <path d="M5 17H72M67 12L72 17L67 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <g key={turn} className="pass" fill={reverse ? "var(--mint-ink)" : "var(--brand)"}>
        <path d="M12 2h10a12 12 0 0 1 0 24h-6l-8 5 1-5A12 12 0 0 1 12 2Z"/>
        <path d="M10 14h.1m7 0h.1m7 0h.1" stroke="white" strokeWidth="4" strokeLinecap="round"/>
      </g>
    </svg>
    <b>{reverse ? "A" : "B"} {answer}</b>
  </div>;
}
