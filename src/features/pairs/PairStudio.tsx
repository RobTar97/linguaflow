import { useEffect, useState } from "react";
import type { PairDeck } from "../../content/pairs";
import { localeNames } from "../../content/topics";
import { nextDeck, surpriseDeck } from "../../domain/pairSession";
import type { Locale } from "../../domain/types";
import { secureRandomInt } from "../../platform/secureRandom";
import { browserStorage } from "../../platform/storage";
import { Brand } from "../../ui/Brand";
import { FollowUp } from "../../ui/FollowUp";
import { JapaneseReadingControls } from "../../ui/JapaneseReadingControls";
import { JapaneseText } from "../../ui/JapaneseText";
import { Modal } from "../../ui/Modal";
import { TurnCue } from "../../ui/TurnCue";
import { useLearningWorkspace } from "../../workspace/context";
import { groupList, groupUrls, loadDecks, useDecks, type Group } from "./decks";
import { groupNames, labels, type PairLabels } from "./labels";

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
  const requested = query.get("ui") ?? navigator.language.slice(0, 2).toUpperCase();
  const locale: Locale = profile?.goal.interfaceLocale ?? (requested === "PL" || requested === "JA" ? requested : "EN");
  const ui = labels[locale];
  const [lang, setLang] = useState<Locale>(() => {
    const value = query.get("lang");
    return value === "PL" || value === "JA" ? value : "EN";
  });
  const [group, setGroup] = useState<Group>(() => {
    const value = query.get("group");
    return value && Object.hasOwn(groupUrls, value) ? (value as Group) : "everyday";
  });
  const [deckId, setDeckId] = useState(() => query.get("deck") ?? "");
  const [choosing, setChoosing] = useState(false);
  const [done, setDone] = useState(readDone);
  const [attempt, setAttempt] = useState(0);
  const { decks, failed } = useDecks(group, attempt);
  const deck = decks?.find((item) => item.id === deckId) ?? decks?.[0];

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
    <main className="duet" lang={locale.toLowerCase()}>
      <header className="setup-header">
        <a href="/"><Brand /></a>
        {lang === "JA" && <JapaneseReadingControls locale={locale} />}
        <a href="/app/">{ui.workspace}</a>
      </header>
      <h1>{ui.title}</h1>
      <div className="duet-bar">
        <button type="button" className="duet-choose" aria-haspopup="dialog" onClick={() => setChoosing(true)}>
          <img src={`/images/picnic/prop-${group}.webp`} width="56" height="56" alt="" />
          <span>
            <small>{groupNames[locale][group]}{deck && ` · ${deck.level}`}</small>
            {deck?.title[locale] ?? "…"}
          </span>
          <b>{ui.change}</b>
        </button>
        <label>
          {ui.language}
          <select value={lang} onChange={(event) => {
            setLang(event.target.value as Locale);
            updateAddress({ lang: event.target.value });
          }}>
            {(Object.keys(localeNames) as Locale[]).map((code) => <option key={code} value={code}>{localeNames[code]}</option>)}
          </select>
        </label>
      </div>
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
          support={profile?.goal.nativeLanguage ?? locale}
          ui={ui}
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

function Practice({ deck, next, lang, locale, support, ui, onFinish, onNext }: {
  deck: PairDeck;
  next: PairDeck;
  lang: Locale;
  locale: Locale;
  support: Locale;
  ui: PairLabels;
  onFinish: () => void;
  onNext: (id: string) => void;
}) {
  const [step, setStep] = useState(0);
  const [swap, setSwap] = useState(false);
  const total = deck.turns.length;
  const finished = step === total;
  const [question, example] = deck.turns[step] ?? [];
  const order = [...new Set<Locale>([support, locale, "EN", "PL", "JA"])].filter((code) => code !== lang);

  function forward() {
    if (step === total - 1) onFinish();
    setStep(step + 1);
  }

  function replay() {
    setStep(0);
    setSwap(!swap);
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (document.querySelector("dialog[open]")) return;
      if (event.target instanceof Element && event.target.closest("select, input, textarea")) return;
      if (event.key === "ArrowRight" && !finished) forward();
      if (event.key === "ArrowLeft" && step) setStep(step - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <section className="duet-card">
      <p className="duet-goal">{deck.goal[locale]}</p>
      <progress value={Math.min(step + 1, total)} max={total} aria-label={ui.title} />
      <div className="duet-turn">
        <div aria-live="polite" aria-atomic="true">
          <div key={`${step}:${lang}`} className="duet-question">
            {!finished && <TurnCue turn={(deck.fixedRoles ? 0 : step) + Number(swap)} locale={locale} />}
            <h2 lang={(finished ? locale : lang).toLowerCase()}>
              {finished ? ui.recap : <JapaneseText text={question[lang]} language={lang} />}
            </h2>
          </div>
        </div>
        {finished ? (
          <ol className="duet-recap" lang={lang.toLowerCase()}>
            {deck.turns.map(([asked]) => <li key={asked.EN}><JapaneseText text={asked[lang]} language={lang} /></li>)}
          </ol>
        ) : (
          <div key={`${step}:${lang}`} className="duet-help">
            <small>{ui.hint}</small>
            <details>
              <summary>{ui.example}</summary>
              <p lang={lang.toLowerCase()}><JapaneseText text={example[lang]} language={lang} /></p>
            </details>
            <details>
              <summary>{ui.translation}</summary>
              {order.map((code) => <p key={code} lang={code.toLowerCase()}>{question[code]}<br />{example[code]}</p>)}
            </details>
            <FollowUp level={deck.level} language={lang} support={order[0]} locale={locale} />
          </div>
        )}
      </div>
      <footer>
        {finished ? (
          <>
            <button type="button" className="secondary-button" onClick={replay}>{ui.swap}</button>
            <button type="button" className="primary-button" onClick={() => onNext(next.id)}>{ui.next}: {next.title[locale]}</button>
          </>
        ) : (
          <>
            <button type="button" className="secondary-button" disabled={!step} onClick={() => setStep(step - 1)}>{ui.back}</button>
            <span>{step + 1} / {total}</span>
            <button type="button" className="primary-button" onClick={forward}>{step === total - 1 ? ui.finish : ui.turn}</button>
          </>
        )}
      </footer>
    </section>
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
        <div className="duet-levels" role="group" aria-label={ui.level}>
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
