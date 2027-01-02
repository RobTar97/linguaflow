import { Shuffle } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import talkUrl from "../../content/talk.json?url";
import { questionsForLevel, splitAtStem, type TalkStarter } from "../../domain/talkSession";
import type { Locale } from "../../domain/types";
import { japaneseReadings } from "../../platform/japaneseReadings";
import { secureRandomInt } from "../../platform/secureRandom";
import { soundEffects } from "../../platform/soundEffects";
import { AnswerHelp } from "../../ui/AnswerHelp";
import { JapaneseText } from "../../ui/JapaneseText";
import { Listen } from "../../ui/Listen";
import { useSwipe } from "../../ui/useSwipe";
import { useLearningWorkspace } from "../../workspace/context";
import { talkLabels } from "./labels";

let saved: TalkStarter[] | undefined;

function useStarters(attempt: number) {
  const [starters, setStarters] = useState(saved);
  const [failed, setFailed] = useState(-1);
  useEffect(() => {
    if (saved) return;
    let active = true;
    fetch(talkUrl)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("Missing questions"))))
      .then((data: TalkStarter[]) => { saved = data; if (active) setStarters(data); })
      .catch(() => { if (active) setFailed(attempt); });
    return () => { active = false; };
  }, [attempt]);
  return { starters, failed: failed === attempt };
}

/** Marks the words every question of this kind shares. Readings win over the mark. */
function Question({ text, stem, language }: { text: string; stem: string; language: Locale }) {
  const reading = useSyncExternalStore(japaneseReadings.subscribe, japaneseReadings.getPreferences);
  if (language === "JA" && (reading.furigana || reading.romaji)) return <JapaneseText text={text} language={language} />;
  const [before, match, after] = splitAtStem(text, stem);
  return <>{before}<mark>{match}</mark>{after}</>;
}

export default function TalkStudio() {
  const { profile } = useLearningWorkspace();
  const { goal, setupComplete } = profile!;
  const { interfaceLocale: locale, targetLanguage: lang } = goal;
  const ui = talkLabels[locale];
  const [attempt, setAttempt] = useState(0);
  const { starters, failed } = useStarters(attempt);
  const [starterId, setStarterId] = useState(() => new URLSearchParams(location.search).get("talk") ?? "");
  const [index, setIndex] = useState(0);
  const [moved, setMoved] = useState<"next" | "back">("next");
  const chips = useRef<HTMLDivElement>(null);

  const at = Math.max(starters?.findIndex(({ id }) => id === starterId) ?? 0, 0);
  const starter = starters?.[at];
  const upcoming = starters?.[(at + 1) % starters.length];
  const questions = starter ? questionsForLevel(starter.questions, goal.level) : [];
  const question = questions[index];
  const last = index === questions.length - 1;
  // Until someone has chosen their languages, show both other ones.
  const translations = setupComplete ? [goal.nativeLanguage] : (["EN", "PL", "JA"] as const).filter((code) => code !== lang);

  function show(nextIndex: number, direction: "next" | "back") {
    setIndex(nextIndex);
    setMoved(direction);
  }

  function open(id: string, nextIndex = 0) {
    setStarterId(id);
    show(nextIndex, "next");
    const url = new URL(location.href);
    url.searchParams.set("talk", id);
    history.replaceState(history.state, "", url);
  }

  function forward() {
    soundEffects.play("question-step");
    if (last) open(upcoming!.id);
    else show(index + 1, "next");
  }

  function surprise() {
    const others = starters!.filter(({ id }) => id !== starter!.id);
    open(others[secureRandomInt(others.length)].id, secureRandomInt(4));
  }

  const back = index ? () => show(index - 1, "back") : undefined;
  const swipe = useSwipe(question && forward, back);

  useEffect(() => {
    const row = chips.current;
    const chip = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (row && chip) row.scrollTo({ left: at ? chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2 : 0 });
  }, [at, starters]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (document.querySelector("dialog[open]")) return;
      if (event.key === "ArrowRight" && question) forward();
      if (event.key === "ArrowLeft") back?.();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!starter || !question) {
    return (
      <main className="talk">
        {failed
          ? <button type="button" className="secondary-button" onClick={() => setAttempt(attempt + 1)}>{ui.empty}</button>
          : <progress aria-label={ui.title} />}
      </main>
    );
  }

  return (
    <main className="talk">
      <h1 className="sr-only">{ui.title}</h1>
      <div className="chips" ref={chips} role="group" aria-label={ui.starters}>
        <button type="button" className="surprise" onClick={surprise}><Shuffle size={18} aria-hidden="true" />{ui.surprise}</button>
        {starters!.map(({ id, name }) => (
          <button key={id} type="button" aria-pressed={id === starter.id} onClick={() => open(id)}>{name[locale]}</button>
        ))}
      </div>

      <section className="talk-card" style={{ background: `var(--tint-${starter.tint})` }} {...swipe}>
        <p className="talk-count">{index + 1} / {questions.length}<b>{question.level}</b></p>
        <div aria-live="polite" aria-atomic="true">
          <h2 key={question.ask.EN} className={`is-${moved}`} lang={lang.toLowerCase()}>
            <Question text={question.ask[lang]} stem={starter.stem[lang]} language={lang} />
          </h2>
        </div>
        <Listen text={question.ask[lang]} language={lang} locale={locale} />
        <p className="talk-hint">{starter.hint[locale]}</p>
      </section>

      <AnswerHelp
        key={question.ask.EN}
        language={lang}
        locale={locale}
        level={question.level}
        frames={starter.frames[lang]}
        example={question.answer[lang]}
        translations={translations.map((code) => [code, question.ask[code]])}
      />

      <footer className="talk-steps">
        <button type="button" className="secondary-button" disabled={!back} onClick={back}>{ui.back}</button>
        <button type="button" className="primary-button" onClick={forward}>{last ? upcoming!.name[locale] : ui.next} →</button>
      </footer>
    </main>
  );
}
