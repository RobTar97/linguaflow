import { localeNames } from "../i18n/localeNames";
import type { LanguageCode, LearningGoal, Level } from "../domain/types";
import { levelNames, workspaceCopy } from "../i18n/workspaceCopy";

const languages = Object.keys(localeNames) as LanguageCode[];
const levels: Level[] = ["A1", "A2", "B1", "B2", "C1"];

export function Choice<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
}) {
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

/** Languages and level, the same in setup and in settings. */
export function GoalChoices({ goal, onChange }: { goal: LearningGoal; onChange: (goal: LearningGoal) => void }) {
  const copy = workspaceCopy[goal.interfaceLocale];
  return (
    <>
      <Choice
        label={copy.targetLanguage}
        options={languages.map((code) => [code, localeNames[code]])}
        value={goal.targetLanguage}
        onChange={(targetLanguage) => onChange({
          ...goal,
          targetLanguage,
          // Swapping keeps both answers useful when someone picks the language they read.
          nativeLanguage: goal.nativeLanguage === targetLanguage ? goal.targetLanguage : goal.nativeLanguage,
        })}
      />
      <Choice
        label={copy.nativeLanguage}
        options={languages.filter((code) => code !== goal.targetLanguage).map((code) => [code, localeNames[code]])}
        value={goal.nativeLanguage}
        onChange={(nativeLanguage) => onChange({ ...goal, nativeLanguage })}
      />
      <Choice
        label={`${copy.level}: ${levelNames[goal.interfaceLocale][goal.level]}`}
        options={levels.map((level) => [level, level])}
        value={goal.level}
        onChange={(level) => onChange({ ...goal, level })}
      />
    </>
  );
}
