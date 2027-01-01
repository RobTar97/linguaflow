import type { LearningRoom, WorkspaceProfile } from "../domain/types";
import { readEntryRole, readShareIntent } from "../platform/shareLinks";
import type { WorkspaceRoute } from "./contracts";

/** Every screen has its own address, so Back, reload and bookmarks work. */
const addresses: Record<WorkspaceRoute, string> = {
  setup: "?tab=setup",
  talk: "?talk=1",
  pairs: "?pair=1",
  explore: "?tab=topics",
  saved: "?tab=saved",
  teacher: "?tab=teach",
  join: "?tab=join",
  data: "?tab=data",
  "teacher-room": "?tab=room",
  "student-room": "?tab=room",
};

export function addressOf(route: WorkspaceRoute) {
  return `/app/${addresses[route]}`;
}

/** The screen an address asks for, or null when it leaves the choice to us. */
export function requestedRoute(search: string): WorkspaceRoute | null {
  const params = new URLSearchParams(search);
  if (readShareIntent(search)?.kind === "practice") return "explore";
  if (params.has("talk")) return "talk";
  if (params.has("pair")) return "pairs";
  const tab = params.get("tab");
  if (tab && tab !== "room") {
    return (Object.keys(addresses) as WorkspaceRoute[]).find((route) => addresses[route] === `?tab=${tab}`) ?? null;
  }
  const role = readEntryRole(search);
  return role === "teacher" ? "teacher" : role === "student" ? "join" : null;
}

export function startingRoute(
  profile: WorkspaceProfile | null,
  activeRoom: LearningRoom | null,
  search: string,
  controlsRoom: boolean,
): WorkspaceRoute {
  if (!profile) return "setup";
  const intent = readShareIntent(search);
  const room = activeRoom && (controlsRoom ? "teacher-room" : "student-room");
  if (intent?.kind === "join") return room && activeRoom.code === intent.code ? room : "join";
  const requested = requestedRoute(search);
  if (requested) return requested;
  if (room && (profile.role !== "learner" || new URLSearchParams(search).get("tab") === "room")) return room;
  if (profile.role === "teacher") return "teacher";
  if (profile.role === "student") return "join";
  return profile.setupComplete ? "talk" : "setup";
}
