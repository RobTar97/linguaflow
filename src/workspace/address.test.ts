import { describe, expect, it } from "vitest";
import type { LearningRoom, WorkspaceProfile } from "../domain/types";
import { addressOf, requestedRoute, startingRoute } from "./address";
import { workspaceDefaults } from "./contracts";

const learner: WorkspaceProfile = { name: "", role: "learner", setupComplete: true, goal: workspaceDefaults.goal };
const room = { code: "KTM-482" } as LearningRoom;

describe("app addresses", () => {
  it("finds its way back to every screen that has an address", () => {
    for (const route of ["setup", "talk", "pairs", "explore", "saved", "teacher", "join", "data"] as const) {
      expect(requestedRoute(new URL(addressOf(route), "https://x.test").search)).toBe(route);
    }
  });

  it("opens the screen a link asks for, even before setup is finished", () => {
    const fresh = { ...learner, setupComplete: false };
    expect(startingRoute(fresh, null, "?talk=what-if&lang=JA", false)).toBe("talk");
    expect(startingRoute(fresh, null, "?pair=1&group=food", false)).toBe("pairs");
    expect(startingRoute(fresh, null, "?tab=nonsense", false)).toBe("setup");
    expect(startingRoute(null, null, "?tab=topics", false)).toBe("setup");
  });

  it("starts learners in Talk and brings classes back to their room", () => {
    expect(startingRoute(learner, null, "", false)).toBe("talk");
    expect(startingRoute({ ...learner, role: "teacher" }, room, "", true)).toBe("teacher-room");
    expect(startingRoute({ ...learner, role: "student" }, room, "", false)).toBe("student-room");
    expect(startingRoute({ ...learner, role: "student" }, null, "?tab=room", false)).toBe("join");
  });

  it("keeps Back usable while a room is open", () => {
    expect(startingRoute({ ...learner, role: "student" }, room, "?tab=topics", false)).toBe("explore");
  });

  it("opens the join form for an invitation to a different room", () => {
    const student = { ...learner, role: "student" as const };
    expect(startingRoute(student, room, "?room=KTM-482", false)).toBe("student-room");
    expect(startingRoute(student, room, "?room=ABC-123", false)).toBe("join");
  });
});
