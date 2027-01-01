import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { localeNames } from "../../content/topics";
import type { LanguageCode, Level, Locale } from "../../domain/types";
import { levelNames, workspaceCopy } from "../../i18n/workspaceCopy";
import { readEntryRole } from "../../platform/shareLinks";
import { soundEffects } from "../../platform/soundEffects";
import { Brand } from "../../ui/Brand";
import { useLearningWorkspace } from "../../workspace/context";
import { startingGoal } from "../../workspace/firstVisit";

const languages = Object.keys(localeNames) as LanguageCode[];
const cefrLevels: Level[] = ["A1", "A2", "B1", "B2", "C1"];

interface ChoiceProps<T extends string> {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
}

function Choice<T extends string>({ label, options, value, onChange }: ChoiceProps<T>) {
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div>
        {options.map(([key, name]) => (
          <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** One screen, already filled in with a sensible guess. */
export default function SetupFlow() {
  const { profile, completeSetup, switchRole } = useLearningWorkspace();
  const [goal, setGoal] = useState(() => profile?.goal ?? startingGoal(navigator.language));
  const [way, setWay] = useState<"alone" | "pair" | "teach">(
    (profile?.role ?? readEntryRole()) === "teacher" ? "teach" : "alone",
  );
  const copy = workspaceCopy[goal.interfaceLocale];

  useEffect(() => {
    document.documentElement.lang = goal.interfaceLocale.toLowerCase();
  }, [goal.interfaceLocale]);

  function setTarget(targetLanguage: LanguageCode) {
    setGoal({
      ...goal,
      targetLanguage,
      // Swapping keeps both answers useful when someone picks the language they read.
      nativeLanguage: goal.nativeLanguage === targetLanguage ? goal.targetLanguage : goal.nativeLanguage,
    });
  }

  function finish() {
    soundEffects.play("action-success");
    completeSetup({
      name: profile?.name ?? "",
      role: way === "teach" ? "teacher" : "learner",
      setupComplete: true,
      goal,
    });
    if (way === "pair") location.assign(`/app/?pair=1&lang=${goal.targetLanguage}`);
  }

  return (
    <main className="setup-shell">
      <header className="setup-header">
        <a href="/"><Brand /></a>
        <label className="compact-locale-select">
          <span className="sr-only">{copy.interfaceLanguage}</span>
          <select
            value={goal.interfaceLocale}
            onChange={(event) => setGoal({ ...goal, interfaceLocale: event.target.value as Locale })}
          >
            {languages.map((code) => <option key={code} value={code}>{localeNames[code]}</option>)}
          </select>
        </label>
      </header>
      <section className="setup-card">
        <div className="setup-title">
          <h1>{copy.setupTitle}</h1>
          <img src="/images/sections/mint-cheer.webp" width="360" height="365" alt="" />
        </div>
        <Choice
          label={copy.targetLanguage}
          options={languages.map((code) => [code, localeNames[code]])}
          value={goal.targetLanguage}
          onChange={setTarget}
        />
        <Choice
          label={copy.nativeLanguage}
          options={languages.filter((code) => code !== goal.targetLanguage).map((code) => [code, localeNames[code]])}
          value={goal.nativeLanguage}
          onChange={(nativeLanguage) => setGoal({ ...goal, nativeLanguage })}
        />
        <Choice
          label={`${copy.level}: ${levelNames[goal.interfaceLocale][goal.level]}`}
          options={cefrLevels.map((level) => [level, level])}
          value={goal.level}
          onChange={(level) => setGoal({ ...goal, level })}
        />
        <Choice
          label={copy.chooseRole}
          options={[["alone", copy.learner], ["pair", copy.pair], ["teach", copy.teacher]]}
          value={way}
          onChange={setWay}
        />
        <button className="primary-button" type="button" onClick={finish}>
          {copy.start}
          <ArrowRight size={18} />
        </button>
        <p>
          {copy.privacyNote}{" "}
          <button type="button" className="text-button" onClick={() => switchRole("student")}>{copy.haveCode}</button>
        </p>
      </section>
    </main>
  );
}
