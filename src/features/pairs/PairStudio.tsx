import { useEffect, useState } from "react";
import type { PairDeck, collections } from "../../content/pairs";
import everyday from "../../content/everyday.json?url";
import play from "../../content/play.json?url";
import travel from "../../content/travel.json?url";
import civic from "../../content/civic.json?url";
import { localeNames } from "../../content/topics";
import type { Locale } from "../../domain/types";
import { Brand } from "../../ui/Brand";
import { TurnCue } from "../../ui/TurnCue";
import { JapaneseText } from "../../ui/JapaneseText";
import { JapaneseReadingControls } from "../../ui/JapaneseReadingControls";
import { useLearningWorkspace } from "../../workspace/context";

type Group = keyof typeof collections;
const groups = { everyday, play, travel, civic } satisfies Record<Group, string>;
const groupNames = {
  EN: { everyday: "Everyday plans", play: "Imagine & play", travel: "Travel & services", civic: "Community decisions" },
  PL: { everyday: "Codzienne plany", play: "Wyobraźnia i zabawa", travel: "Podróże i usługi", civic: "Wspólne decyzje" },
  JA: { everyday: "日々の予定", play: "想像と遊び", travel: "旅行とサービス", civic: "地域の話し合い" },
};
const labels = {
  EN: ["Pair practice", "Language", "Activity", "Example answer", "Back", "Next turn", "Finish", "Swap roles", "Tell your partner one thing you remember from their answers.", "Workspace", "Translation"],
  PL: ["Ćwiczenia w parach", "Język", "Zadanie", "Przykładowa odpowiedź", "Wstecz", "Dalej", "Zakończ", "Zamieńcie się rolami", "Przypomnij jedną rzecz z odpowiedzi drugiej osoby.", "Panel", "Tłumaczenie"],
  JA: ["ペア練習", "練習する言語", "テーマ", "答え方の例", "戻る", "次の質問", "終了", "役割を交代", "相手の答えで覚えていることを一つ伝えよう。", "学習画面", "訳を見る"],
};

export default function PairStudio() {
  const {profile} = useLearningWorkspace();
  const requested = new URLSearchParams(location.search).get("ui") ?? navigator.language.slice(0,2).toUpperCase();
  const locale: Locale = profile?.goal.interfaceLocale ?? (requested === "PL" || requested === "JA" ? requested : "EN");
  const initial = new URLSearchParams(location.search).get("lang");
  const [lang, setLang] = useState<Locale>(initial === "PL" || initial === "JA" ? initial : "EN");
  const entry = new URLSearchParams(location.search).get("group");
  const [group, setGroup] = useState<Group>(entry && Object.hasOwn(groups, entry) ? entry as Group : "everyday");
  const ui = labels[locale];
  const languages = Object.keys(localeNames) as Locale[];
  return <main className="duet" lang={locale.toLowerCase()}>
    <header className="setup-header"><a href="/"><Brand /></a>
      {lang === "JA" && <JapaneseReadingControls locale={locale} />}
      <a href="/app/">{ui[9]}</a>
    </header>
    <h1>{ui[0]}</h1>
    <div className="duet-options">
      <label>{ui[1]}<select value={lang} onChange={e => {
        setLang(e.target.value as Locale);
        const url = new URL(location.href);
        url.searchParams.set("lang", e.target.value);
        history.replaceState(history.state, "", url);
      }}>
        {languages.map(l => <option key={l} value={l}>{localeNames[l]}</option>)}
      </select></label>
      <label>{{EN:"Category", PL:"Kategoria", JA:"カテゴリー"}[locale]}
        <span className="deck-select">
        <span aria-hidden="true">{groupNames[locale][group]}</span>
        <select value={group} onChange={e => {
          const next = e.target.value as Group;
          setGroup(next);
          const url = new URL(location.href);
          url.searchParams.set("group", next);
          history.replaceState(history.state, "", url);
        }}>
          {(Object.keys(groups) as Group[]).map(g =>
            <option key={g} value={g}>{groupNames[locale][g]}</option>)}
        </select>
        </span>
      </label>
    </div>
    <Collection key={group} group={group} lang={lang} locale={locale} support={profile?.goal.nativeLanguage ?? locale} />
  </main>;
}

function Collection({group, lang, locale, support}: {group: Group; lang: Locale; locale: Locale; support: Locale}) {
  const [pairs, setPairs] = useState<PairDeck[]>([]);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [swap, setSwap] = useState(false);
  const ui = labels[locale];
  const translations = [...new Set<Locale>([support, locale, "EN", "PL", "JA"])].filter(l => l !== lang);
  function choose(next: number) {
    setIndex(next); setStep(0); setSwap(false);
  }
  useEffect(() => {
    const controller = new AbortController();
    fetch(groups[group], {signal: controller.signal})
      .then(response => {
        if (!response.ok) throw new Error("Missing collection");
        return response.json();
      })
      .then(data => {
        if (!Array.isArray(data) || !data.length) throw new Error("Invalid collection");
        setPairs(data);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [group]);
  if (failed) return <button className="secondary-button" onClick={() => location.reload()}>
    {{EN:"Couldn’t load activities. Retry", PL:"Nie udało się wczytać zadań. Spróbuj ponownie", JA:"読み込みに失敗しました。再試行"}[locale]}
  </button>;
  if (!pairs.length) return <progress aria-label={ui[2]} />;
  const deck = pairs[index];
  const total = deck.turns.length;
  const done = step === total;
  const [question, example] = deck.turns[step] ?? [];
  return <>
    <div className="duet-options">
      <label>{ui[2]}<span className="deck-select">
        <span aria-hidden="true">{deck.level} · {deck.title[locale]}</span>
        <select value={index} onChange={e => choose(Number(e.target.value))}>
        {pairs.map((item, i) => <option key={i} value={i}>{item.level} · {item.title[locale]}</option>)}
      </select></span></label>
    </div>
    <section className="duet-card">
      <strong>{deck.goal[locale]}</strong>
      <progress value={Math.min(step + 1, total)} max={total} aria-label={ui[0]} />
      <div className="duet-turn">
        <div aria-live="polite" aria-atomic="true">
          <div key={index + ":" + step + lang} className="duet-question">
            {!done && <TurnCue turn={(deck.fixedRoles ? 0 : step) + Number(swap)} locale={locale} />}
            <h2 lang={(done ? locale : lang).toLowerCase()}>{done ? ui[8] : <JapaneseText text={question[lang]} language={lang} />}</h2>
          </div>
        </div>
        {done ? <button className="secondary-button" onClick={() => choose((index+1)%pairs.length)}>
          {{EN:"Try another activity",PL:"Kolejne zadanie",JA:"別のテーマで練習"}[locale]}
        </button> : <div key={index + ":" + step + lang}>
          <small>{{EN:"Listen, then ask about one detail.", PL:"Posłuchaj i dopytaj o jeden szczegół.", JA:"答えを聞いて、もう一つ質問しよう。"}[locale]}</small>
          <details><summary>{ui[3]}</summary><span lang={lang.toLowerCase()}><JapaneseText text={example[lang]} language={lang} /></span></details>
          <details><summary>{ui[10]}</summary>{translations.map(l =>
            <p key={l} lang={l.toLowerCase()}>{question[l]}<br/>{example[l]}</p>)}</details>
        </div>}
      </div>
      <footer>
        <button className="secondary-button" disabled={!step} onClick={() => setStep(step - 1)}>{ui[4]}</button>
        <span>{done ? {EN:"Done",PL:"Gotowe",JA:"完了"}[locale] : `${step+1} / ${total}`}</span>
        <button className="primary-button" onClick={() => {
          if (done) { setStep(0); setSwap(!swap); } else setStep(step + 1);
        }}>{done ? ui[7] : step === total - 1 ? ui[6] : ui[5]}</button>
      </footer>
    </section>
  </>;
}
