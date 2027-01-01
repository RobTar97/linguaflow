import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(`src/styles/${file}`, "utf8");
const colors = Object.fromEntries(
  [...read("tokens.css").matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((match) => [match[1], match[2]]),
);

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(colors[a]), luminance(colors[b])].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe("design tokens", () => {
  it.each([
    ["ink", "canvas", 4.5],
    ["ink-2", "canvas", 4.5],
    ["ink-3", "canvas", 4.5],
    ["ink-3", "surface-muted", 4.5],
    ["ink-3", "brand-soft", 4.5],
    ["brand", "canvas", 4.5],
    ["brand", "brand-soft", 4.5],
    ["surface", "brand", 4.5],
    ["mint-ink", "mint-soft", 4.5],
    ["danger-ink", "danger-soft", 4.5],
    ["warn-ink", "warn-soft", 4.5],
    ["border-strong", "canvas", 3],
  ])("keeps %s readable on %s", (text, background, minimum) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(minimum);
  });

  it("keeps colors and fonts out of the app stylesheet", () => {
    const css = read("app.css");
    expect(css.match(/#[0-9a-f]{3,8}\b(?=[^{}]*;)/gi)?.filter((color) => color !== "#000") ?? []).toEqual([]);
    expect(css.match(/font-family:(?!\s*(?:var\(|inherit))[^;]+/g) ?? []).toEqual([]);
  });
});
