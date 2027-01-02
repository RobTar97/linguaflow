import { GraduationCap, LayoutGrid, MessageCircle, Settings2, Users } from "lucide-react";
import { lazy, Suspense, useState, type MouseEvent } from "react";
import { localeNames } from "../i18n/localeNames";
import { workspaceCopy } from "../i18n/workspaceCopy";
import { addressOf } from "../workspace/address";
import { useLearningWorkspace } from "../workspace/context";
import type { WorkspaceRoute } from "../workspace/contracts";
import { Brand } from "./Brand";

const Settings = lazy(() => import("./Settings"));

/**
 * The same bar on every screen: four places to go and one place for settings.
 * On phones the places sit at the bottom, in reach of the thumb. Students in a
 * class don't see them, so they can't wander off in the middle of a question.
 */
export function AppHeader() {
  const { profile, route, activeRoom, canControlActiveRoom, navigate, updateGoal } = useLearningWorkspace();
  const [settings, setSettings] = useState(false);
  if (!profile) return null;
  const { goal } = profile;
  const copy = workspaceCopy[goal.interfaceLocale];
  const inRoom = route === "teacher-room" || route === "student-room";
  const tabs: Array<{ label: string; icon: typeof Users; to: WorkspaceRoute; on: boolean }> = [
    { label: copy.tabTalk, icon: MessageCircle, to: "talk", on: route === "talk" },
    { label: copy.tabPairs, icon: Users, to: "pairs", on: route === "pairs" },
    { label: copy.tabTopics, icon: LayoutGrid, to: "explore", on: route === "explore" || route === "saved" },
    { label: copy.tabClass, icon: GraduationCap, to: profile.role === "teacher" ? "teacher" : "join", on: route === "teacher" || route === "join" || inRoom },
  ];

  function follow(event: MouseEvent, to: WorkspaceRoute) {
    // Real links, so opening a new tab still works.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  }

  return (
    <>
      <header className="app-header">
        <a className="app-home" href="/"><Brand /></a>
        {route !== "student-room" && (
          <nav className="tabs" aria-label={copy.menu}>
            {tabs.map(({ label, icon: Icon, to, on }) => (
              <a key={label} href={addressOf(to)} aria-current={on ? "page" : undefined} onClick={(event) => follow(event, to)}>
                <Icon size={22} aria-hidden="true" />
                {label}
              </a>
            ))}
          </nav>
        )}
        <button className="goal-chip" type="button" aria-haspopup="dialog" onClick={() => setSettings(true)}>
          <span className="sr-only">{copy.settings}: </span>
          {localeNames[goal.targetLanguage]} · {goal.level}
          <Settings2 size={18} aria-hidden="true" />
        </button>
      </header>
      {activeRoom && !inRoom && (
        <button className="room-return" type="button" onClick={() => navigate(canControlActiveRoom ? "teacher-room" : "student-room")}>
          {copy.backToRoom} {activeRoom.code} →
        </button>
      )}
      {settings && (
        <Suspense>
          <Settings
            goal={goal}
            onChange={updateGoal}
            onData={() => { setSettings(false); navigate("data"); }}
            onClose={() => setSettings(false)}
          />
        </Suspense>
      )}
    </>
  );
}
