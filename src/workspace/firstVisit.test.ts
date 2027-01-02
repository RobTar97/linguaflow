import { describe, expect, it } from "vitest";
import { profileFromLink, startingGoal, startingProfile } from "./firstVisit";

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

  it("keeps what someone chose in setup when they open a link", () => {
    const chosen = { name: "Kasia", role: "teacher" as const, setupComplete: true, goal: startingGoal("pl") };
    expect(startingProfile(chosen, "?practice=space-exploration&target=JA&support=EN&level=B2", "en")).toBe(chosen);
  });

  it("lets a practice link replace an unfinished student profile but keeps the name", () => {
    const student = { ...profileFromLink("?role=student", "en")!, name: "Ken" };
    expect(startingProfile(student, "?practice=space-exploration&target=JA&support=PL&level=B2", "en")).toMatchObject({
      name: "Ken", role: "learner", setupComplete: true, goal: { targetLanguage: "JA" },
    });
    expect(startingProfile(student, "", "en")).toBe(student);
  });

  it("opens shared questions at once, in the language of the link", () => {
    expect(profileFromLink("?talk=what-if&lang=JA&ui=PL", "en")).toMatchObject({
      role: "learner", setupComplete: false, goal: { interfaceLocale: "PL", nativeLanguage: "PL", targetLanguage: "JA" },
    });
    expect(profileFromLink("?pair=1", "en")?.goal).toMatchObject({ targetLanguage: "EN", nativeLanguage: "PL" });
    const chosen = { name: "Kasia", role: "learner" as const, setupComplete: true, goal: startingGoal("ja") };
    expect(startingProfile(chosen, "?pair=1&lang=JA", "ja")?.goal).toMatchObject({ targetLanguage: "JA", nativeLanguage: "EN" });
    expect(startingProfile(chosen, "?pair=1&lang=EN", "ja")).toBe(chosen);
  });

  it("starts at the level of a shared link", () => {
    expect(profileFromLink("?talk=1&level=A1", "en")?.goal.level).toBe("A1");
    expect(profileFromLink("?talk=1&level=Z9", "en")?.goal.level).toBe(startingGoal("en").level);
    const chosen = { name: "Kasia", role: "learner" as const, setupComplete: true, goal: startingGoal("ja") };
    expect(startingProfile(chosen, "?talk=1&level=C1", "ja")?.goal).toEqual({ ...chosen.goal, level: "C1" });
  });

  it("asks everyone else", () => {
    expect(profileFromLink("", "en")).toBeNull();
    expect(profileFromLink("?role=teacher", "en")).toBeNull();
    expect(profileFromLink("?room=nonsense", "en")).toBeNull();
  });
});
