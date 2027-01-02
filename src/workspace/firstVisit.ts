import { levels } from "../domain/talkSession";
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
  if (stored?.setupComplete) return withLinkedGoal(stored, search);
  const linked = profileFromLink(search, browserLanguage);
  if (stored && !linked?.setupComplete) return withLinkedGoal(stored, search);
  return linked ? { ...linked, name: stored?.name ?? "" } : stored;
}

function read(params: URLSearchParams, key: string) {
  return supported.find((code) => code === params.get(key));
}

/** Practice links bring their own level, which is not the learner's. */
function readLevel(params: URLSearchParams) {
  if (!params.has("talk") && !params.has("pair")) return undefined;
  return levels.find((level) => level === params.get("level"));
}

/** A shared question opens in the language and at the level it was shared in. */
function withLinkedGoal(profile: WorkspaceProfile, search: string): WorkspaceProfile {
  const params = new URLSearchParams(search);
  const { goal } = profile;
  const targetLanguage = read(params, "lang") ?? goal.targetLanguage;
  const level = readLevel(params) ?? goal.level;
  if (targetLanguage === goal.targetLanguage && level === goal.level) return profile;
  return {
    ...profile,
    goal: { ...goal, level, targetLanguage, nativeLanguage: goal.nativeLanguage === targetLanguage ? goal.targetLanguage : goal.nativeLanguage },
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
    return { name: "", role: "learner", setupComplete: false, goal: { ...goal, interfaceLocale, nativeLanguage, targetLanguage, level: readLevel(params) ?? goal.level } };
  }
  return null;
}
