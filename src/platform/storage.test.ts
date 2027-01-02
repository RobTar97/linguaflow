import { afterEach, describe, expect, it, vi } from "vitest";
import { browserStorage, eraseBrowserStorage } from "./storage";

afterEach(() => vi.unstubAllGlobals());

describe("browser storage", () => {
  it("keeps the visit working when the browser refuses to store", () => {
    const refuse = () => { throw new DOMException("No.", "QuotaExceededError"); };
    vi.stubGlobal("window", { localStorage: { getItem: () => null, setItem: refuse, removeItem: refuse } });
    browserStorage.set("note", { text: "apples" });
    expect(browserStorage.get("note", null)).toEqual({ text: "apples" });
    browserStorage.remove("note");
    expect(browserStorage.get("note", null)).toBeNull();
  });

  it("erases what belongs to Ask and Talk and nothing else", () => {
    const stored: Record<string, unknown> = { "linguaflow-profile-v2": "{}", "linguaflow:pairs-done": "[]", "other-site": "1" };
    Object.defineProperty(stored, "removeItem", { value: (key: string) => { delete stored[key]; } });
    vi.stubGlobal("window", { localStorage: stored });
    eraseBrowserStorage();
    expect(Object.keys(stored)).toEqual(["other-site"]);
  });
});
