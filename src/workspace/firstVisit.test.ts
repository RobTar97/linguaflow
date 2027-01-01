import { describe, expect, it } from "vitest";
import { profileFromLink, startingGoal } from "./firstVisit";

describe("first visit", () => {
  it("suggests languages from the browser", () => {
    expect(startingGoal("pl-PL")).toMatchObject({ interfaceLocale: "PL", nativeLanguage: "PL", targetLanguage: "EN" });
    expect(startingGoal("en-GB")).toMatchObject({ interfaceLocale: "EN", nativeLanguage: "EN", targetLanguage: "JA" });
  });

  it("never suggests the same language twice", () => {
    for (const language of ["en", "pl", "ja", "de", ""]) {
      const goal = startingGoal(language);
      expect(goal.nativeLanguage).not.toBe(goal.targetLanguage);
    }
  });

  it("sends invited students straight to the room form", () => {
    expect(profileFromLink("?room=ABC-123", "ja")).toMatchObject({
      role: "student", setupComplete: false, goal: { interfaceLocale: "JA" },
    });
    expect(profileFromLink("?role=student", "en")?.role).toBe("student");
  });

  it("takes languages and level from a practice link", () => {
    expect(profileFromLink("?practice=space-exploration&target=JA&support=PL&level=B2", "en")).toMatchObject({
      role: "learner",
      setupComplete: true,
      goal: { interfaceLocale: "EN", nativeLanguage: "PL", targetLanguage: "JA", level: "B2" },
    });
  });

  it("asks everyone else", () => {
    expect(profileFromLink("", "en")).toBeNull();
    expect(profileFromLink("?role=teacher", "en")).toBeNull();
    expect(profileFromLink("?room=nonsense", "en")).toBeNull();
  });
});
