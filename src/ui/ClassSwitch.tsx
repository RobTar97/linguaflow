import { workspaceCopy } from "../i18n/workspaceCopy";
import { useLearningWorkspace } from "../workspace/context";

/** Joining and teaching are two sides of the same place. */
export function ClassSwitch({ side }: { side: "student" | "teacher" }) {
  const { profile, switchRole } = useLearningWorkspace();
  const copy = workspaceCopy[profile!.goal.interfaceLocale];
  return (
    <div className="segmented" role="group" aria-label={copy.tabClass}>
      <button type="button" aria-pressed={side === "student"} onClick={() => switchRole("student")}>{copy.join}</button>
      <button type="button" aria-pressed={side === "teacher"} onClick={() => switchRole("teacher")}>{copy.teach}</button>
    </div>
  );
}
