import { afterEach, describe, expect, it, vi } from "vitest";
import { browserStorage } from "./storage";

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
});
