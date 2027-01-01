import { useEffect, useState } from "react";
import type { Group, PairDeck } from "../../content/pairs";
import { nextDeck, surpriseDeck } from "../../domain/pairSession";
import { questionsForLevel } from "../../domain/talkSession";
import type { Locale } from "../../domain/types";
import { secureRandomInt } from "../../platform/secureRandom";
import { browserStorage } from "../../platform/storage";
import { AnswerHelp } from "../../ui/AnswerHelp";
import { JapaneseText } from "../../ui/JapaneseText";
import { Listen } from "../../ui/Listen";
import { Modal } from "../../ui/Modal";
import { TurnCue } from "../../ui/TurnCue";
import { useSwipe } from "../../ui/useSwipe";
import { useLearningWorkspace } from "../../workspace/context";
import { groupList, groupUrls, loadDecks, useDecks } from "./decks";
import { groupNames, groupTints, labels, type PairLabels } from "./labels";

const DONE_KEY = "linguaflow:pairs-done";
const levels = ["A1", "A2", "B1", "B2", "C1"];

function readDone(): string[] {
  const saved = browserStorage.get<unknown>(DONE_KEY, []);
  return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : [];
}

/** Keeps the address shareable without adding history entries. */
function updateAddress(values: Record<string, string>) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(values)) url.searchParams.set(key, value);
  history.replaceState(history.state, "", url);
}

export default function PairStudio() {
  const { profile } = useLearningWorkspace();
  const [query] = useState(() => new URLSearchParams(location.search));
  const { interfaceLocale: locale, targetLanguage: lang, nativeLanguage, level } = profile!.goal;
  const ui = labels[locale];
  const [group, setGroup] = useState<Group>(() => {
    const value = query.get("group");
    return value && Object.hasOwn(groupUrls, value) ? (value as Group) : "everyday";
  });
  const [deckId, setDeckId] = useState(() => query.get("deck") ?? "");
  const [choosing, setChoosing] = useState(false);
  const [done, setDone] = useState(readDone);
  const [attempt, setAttempt] = useState(0);
  const { decks, failed } = useDecks(group, attempt);
  const deck = decks?.find((item) => item.id === deckId) ?? (decks && questionsForLevel(decks, level)[0]);

  function choose(nextGroup: Group, id: string) {
    setGroup(nextGroup);
    setDeckId(id);
    setChoosing(false);
    updateAddress({ group: nextGroup, deck: id });
  }

  function finish(id: string) {
    if (done.includes(id)) return;
    const next = [...done, id];
    setDone(next);
    // Practice still works when storage is full or blocked.
    try { browserStorage.set(DONE_KEY, next); } catch { /* progress is optional */ }
  }

  return (
    <main className="talk">
      <h1 className="sr-only">{ui.title}</h1>
        <button type="button" className="duet-choose" aria-haspopup="dialog" onClick={() => setChoosing(true)}>
          <img src={`/images/picnic/prop-${group}.webp`} width="56" height="56" alt="" />
          <span>
            <small>{groupNames[locale][group]}{deck && ` · ${deck.level}`}</small>
            {deck?.title[locale] ?? "…"}
          </span>
          <b>{ui.change}</b>
        </button>
      {failed && (
        <button type="button" className="secondary-button" onClick={() => setAttempt(attempt + 1)}>{ui.retry}</button>
      )}
      {!failed && !deck && <progress aria-label={ui.activity} />}
      {deck && decks && (
        <Practice
          key={deck.id}
          deck={deck}
          next={nextDeck(decks, deck.id, done)}
          lang={lang}
          locale={locale}
          support={nativeLanguage}
          only={profile!.setupComplete}
          ui={ui}
          tint={groupTints[group]}
          onFinish={() => finish(deck.id)}
          onNext={(id) => choose(group, id)}
        />
      )}
      {choosing && (
        <Chooser
          group={group}
          currentId={deck?.id ?? ""}
          done={done}
          locale={locale}
          ui={ui}
          onChoose={choose}
          onClose={() => setChoosing(false)}
        />
      )}
    </main>
  );
}

function Practice({ deck, next, tint, lang, locale, support, only, ui, onFinish, onNext }: {
  deck: PairDeck;
  next: PairDeck;
  tint: number;
  lang: Locale;
  locale: Locale;
  support: Locale;
  /** Translate into `support` only. Without it, show every other language. */
  only: boolean;
  ui: PairLabels;
  onFinish: () => void;
  onNext: (id: string) => void;
}) {
  const [step, setStep] = useState(0);
  const [swap, setSwap] = useState(false);
  const [moved, setMoved] = useState<"next" | "back">("next");
  const total = deck.turns.length;
  const finished = step === total;
  const [question, example] = deck.turns[step] ?? [];
  const order = only ? [support] : (["EN", "PL", "JA"] as const).filter((code) => code !== lang);

  function forward() {
    if (step === total - 1) onFinish();
    setMoved("next");
    setStep(step + 1);
  }

  const onward = finished ? undefined : forward;
  const back = step && !finished ? () => { setMoved("back"); setStep(step - 1); } : undefined;
  const swipe = useSwipe(onward, back);

  function replay() {
    setStep(0);
    setSwap(!swap);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (document.querySelector("dialog[open]")) return;
      if (event.target instanceof Element && event.target.closest("select, input, textarea")) return;
      if (event.key === "ArrowRight") onward?.();
      if (event.key === "ArrowLeft") back?.();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <section className="talk-card" style={{ background: `var(--tint-${tint})` }} {...swipe}>
        <p className="talk-count">
          {finished ? <span /> : <span>{step + 1} / {total}</span>}
          <progress value={Math.min(step + 1, total)} max={total} aria-label={ui.title} />
        </p>
        {finished || step ? null : <p className="talk-hint">{deck.goal[locale]}</p>}
        {!finished && <TurnCue turn={(deck.fixedRoles ? 0 : step) + Number(swap)} locale={locale} />}
        <div aria-live="polite" aria-atomic="true">
          <h2 key={`${step}:${lang}`} className={`is-${moved}`} lang={(finished ? locale : lang).toLowerCase()}>
            {finished ? ui.recap : <JapaneseText text={question[lang]} language={lang} />}
          </h2>
        </div>
        {finished ? (
          <ol className="duet-recap" lang={lang.toLowerCase()}>
            {deck.turns.map(([asked]) => <li key={asked.EN}><JapaneseText text={asked[lang]} language={lang} /></li>)}
          </ol>
        ) : (
          <Listen text={question[lang]} language={lang} locale={locale} />
        )}
      </section>

      {!finished && (
        <AnswerHelp
          key={`${step}:${lang}`}
          language={lang}
          locale={locale}
          level={deck.level}
          example={example[lang]}
          translations={order.map((code) => [code, question[code]])}
        />
      )}

      <footer className={`talk-steps ${finished ? "is-end" : ""}`}>
        {finished ? (
          <>
            <button type="button" className="secondary-button" onClick={replay}>{ui.swap}</button>
            <button type="button" className="primary-button" onClick={() => onNext(next.id)}>{ui.next}: {next.title[locale]}</button>
          </>
        ) : (
          <>
            <button type="button" className="secondary-button" disabled={!back} onClick={back}>{ui.back}</button>
            <button type="button" className="primary-button" onClick={forward}>{step === total - 1 ? ui.finish : ui.turn} →</button>
          </>
        )}
      </footer>
    </>
  );
}

function Chooser({ group, currentId, done, locale, ui, onChoose, onClose }: {
  group: Group;
  currentId: string;
  done: string[];
  locale: Locale;
  ui: PairLabels;
  onChoose: (group: Group, id: string) => void;
  onClose: () => void;
}) {
  const [open, setOpen] = useState(group);
  const [level, setLevel] = useState("");
  const [attempt, setAttempt] = useState(0);
  const { decks, failed } = useDecks(open, attempt);
  const shown = decks?.filter((deck) => !level || deck.level === level);

  async function surprise() {
    // Visit the groups in a random order until one has a match for the level.
    const pool = [...groupList];
    while (pool.length) {
      const [candidate] = pool.splice(secureRandomInt(pool.length), 1);
      const found = await loadDecks(candidate).catch(() => []);
      const pick = surpriseDeck(found, { currentId, done, level, random: secureRandomInt });
      if (pick) {
        onChoose(candidate, pick.id);
        return;
      }
    }
  }

  return (
    <Modal className="duet-dialog" label={ui.choose} onClose={onClose}>
      <div className="duet-sheet">
        <header>
          <h2>{ui.choose}</h2>
          <button type="button" className="secondary-button" onClick={surprise}>{ui.surprise}</button>
          <button type="button" className="secondary-button" onClick={onClose}>{ui.close}</button>
        </header>
        <div className="duet-groups" role="group" aria-label={ui.category}>
          {groupList.map((name) => (
            <button type="button" key={name} aria-pressed={name === open} onClick={() => setOpen(name)}>
              <img src={`/images/picnic/prop-${name}.webp`} width="72" height="72" alt="" />
              {groupNames[locale][name]}
            </button>
          ))}
        </div>
        <div className="chips" role="group" aria-label={ui.level}>
          {["", ...levels].map((value) => (
            <button type="button" key={value} aria-pressed={value === level} onClick={() => setLevel(value)}>{value || ui.all}</button>
          ))}
        </div>
        {failed && (
          <button type="button" className="secondary-button" onClick={() => setAttempt(attempt + 1)}>{ui.retry}</button>
        )}
        {shown?.length === 0 && <p>{ui.none}</p>}
        <ul className="duet-list">
          {shown?.map((deck) => (
            <li key={deck.id}>
              <button type="button" aria-current={deck.id === currentId || undefined} onClick={() => onChoose(open, deck.id)}>
                <b>{deck.level}</b>
                <span><strong>{deck.title[locale]}</strong>{deck.goal[locale]}</span>
                {done.includes(deck.id) && <em>{ui.done}</em>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}
