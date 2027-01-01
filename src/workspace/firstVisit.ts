import type { LanguageCode, WorkspaceProfile } from "../domain/types";
import { readEntryRole, readShareIntent } from "../platform/shareLinks";
import { workspaceDefaults } from "./contracts";

const supported: LanguageCode[] = ["EN", "PL", "JA"];

/** Languages to start with, based on the browser. Visitors usually read the one they already speak. */
export function startingGoal(browserLanguage: string) {
  const own = supported.find((code) => code.toLowerCase() === browserLanguage.slice(0, 2).toLowerCase());
  if (!own) return workspaceDefaults.goal;
  return {
    ...workspaceDefaults.goal,
    interfaceLocale: own,
    nativeLanguage: own,
    targetLanguage: own === "EN" ? "JA" as const : "EN" as const,
  };
}

/** What someone chose in setup always wins. Before that, the link they opened decides. */
export function startingProfile(stored: WorkspaceProfile | null, search: string, browserLanguage: string) {
  if (stored?.setupComplete) return withLinkedLanguage(stored, search);
  const linked = profileFromLink(search, browserLanguage);
  if (stored && !linked?.setupComplete) return withLinkedLanguage(stored, search);
  return linked ? { ...linked, name: stored?.name ?? "" } : stored;
}

function read(params: URLSearchParams, key: string) {
  return supported.find((code) => code === params.get(key));
}

/** A shared question opens in the language it was shared in. */
function withLinkedLanguage(profile: WorkspaceProfile, search: string): WorkspaceProfile {
  const target = read(new URLSearchParams(search), "lang");
  const { goal } = profile;
  if (!target || target === goal.targetLanguage) return profile;
  return {
    ...profile,
    goal: { ...goal, targetLanguage: target, nativeLanguage: goal.nativeLanguage === target ? goal.targetLanguage : goal.nativeLanguage },
  };
}

/**
 * A profile for links that already say what the visitor wants, so they skip setup:
 * a room invitation, the student entry, a question to talk about, a pair activity
 * or a self-paced practice link.
 * Students choose their own languages later, when they first open the topics.
 */
export function profileFromLink(search: string, browserLanguage: string): WorkspaceProfile | null {
  const intent = readShareIntent(search);
  const goal = startingGoal(browserLanguage);
  if (intent?.kind === "practice") {
    return {
      name: "",
      role: "learner",
      setupComplete: true,
      goal: {
        interfaceLocale: goal.interfaceLocale,
        nativeLanguage: intent.supportLanguage,
        targetLanguage: intent.targetLanguage,
        level: intent.level,
      },
    };
  }
  if (intent?.kind === "join" || readEntryRole(search) === "student") {
    return { name: "", role: "student", setupComplete: false, goal };
  }
  const params = new URLSearchParams(search);
  if (params.has("talk") || params.has("pair")) {
    const interfaceLocale = read(params, "ui") ?? goal.interfaceLocale;
    const targetLanguage = read(params, "lang") ?? "EN";
    const nativeLanguage = [interfaceLocale, goal.nativeLanguage, "PL" as const, "EN" as const].find((code) => code !== targetLanguage)!;
    return { name: "", role: "learner", setupComplete: false, goal: { ...goal, interfaceLocale, nativeLanguage, targetLanguage } };
  }
  return null;
}
