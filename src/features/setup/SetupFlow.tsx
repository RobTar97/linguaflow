import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { localeNames } from "../../i18n/localeNames";
import type { LanguageCode, Locale } from "../../domain/types";
import { workspaceCopy } from "../../i18n/workspaceCopy";
import { readEntryRole } from "../../platform/shareLinks";
import { soundEffects } from "../../platform/soundEffects";
import { Brand } from "../../ui/Brand";
import { Choice, GoalChoices } from "../../ui/Choice";
import { useLearningWorkspace } from "../../workspace/context";
import { startingGoal } from "../../workspace/firstVisit";

const languages = Object.keys(localeNames) as LanguageCode[];

/** One screen, already filled in with a sensible guess. */
export default function SetupFlow() {
  const { profile, completeSetup, navigate, switchRole } = useLearningWorkspace();
  const [goal, setGoal] = useState(() => profile?.goal ?? startingGoal(navigator.language));
  const [way, setWay] = useState<"alone" | "pair" | "teach">(
    (profile?.role ?? readEntryRole()) === "teacher" ? "teach" : "alone",
  );
  const copy = workspaceCopy[goal.interfaceLocale];

  useEffect(() => {
    document.documentElement.lang = goal.interfaceLocale.toLowerCase();
  }, [goal.interfaceLocale]);

  function finish() {
    soundEffects.play("action-success");
    completeSetup({
      name: profile?.name ?? "",
      role: way === "teach" ? "teacher" : "learner",
      setupComplete: true,
      goal,
    });
    if (way === "pair") navigate("pairs");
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
        <GoalChoices goal={goal} onChange={setGoal} />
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
