import { useSyncExternalStore } from "react";
import { localeNames } from "../i18n/localeNames";
import type { LearningGoal, Locale } from "../domain/types";
import { workspaceCopy } from "../i18n/workspaceCopy";
import { japaneseReadings } from "../platform/japaneseReadings";
import { soundEffects } from "../platform/soundEffects";
import { Choice, GoalChoices } from "./Choice";
import { Modal } from "./Modal";

function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: () => void }) {
  return (
    <label className="switch">
      {label}
      <input type="checkbox" role="switch" checked={on} onChange={onChange} />
    </label>
  );
}

/** The one place for languages, level, sound and reading help. Changes apply at once. */
export default function Settings({ goal, onChange, onData, onClose }: {
  goal: LearningGoal;
  onChange: (goal: LearningGoal) => void;
  onData: () => void;
  onClose: () => void;
}) {
  const copy = workspaceCopy[goal.interfaceLocale];
  const sound = useSyncExternalStore(soundEffects.subscribe, soundEffects.isEnabled);
  const reading = useSyncExternalStore(japaneseReadings.subscribe, japaneseReadings.getPreferences);
  return (
    <Modal className="sheet-dialog" label={copy.settings} onClose={onClose}>
      <div className="settings-sheet">
        <header>
          <h2>{copy.settings}</h2>
          <button type="button" className="secondary-button" onClick={onClose}>{copy.done}</button>
        </header>
        <GoalChoices goal={goal} onChange={onChange} />
        <Choice
          label={copy.interfaceLanguage}
          options={(Object.keys(localeNames) as Locale[]).map((code) => [code, localeNames[code]])}
          value={goal.interfaceLocale}
          onChange={(interfaceLocale) => onChange({ ...goal, interfaceLocale })}
        />
        <div className="switches">
          <Switch label={copy.sounds} on={sound} onChange={() => soundEffects.toggle()} />
          <Switch label={copy.furigana} on={reading.furigana} onChange={() => japaneseReadings.setFurigana(!reading.furigana)} />
          <Switch label={copy.romaji} on={reading.romaji} onChange={() => japaneseReadings.setRomaji(!reading.romaji)} />
        </div>
        <button type="button" className="text-button" onClick={onData}>{copy.yourData}</button>
      </div>
    </Modal>
  );
}
