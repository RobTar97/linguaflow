import { describe, expect, it } from "vitest";
import { strToU8, zipSync } from "fflate";
import { readTopicPackArchive, writeTopicPackArchive } from "./archive";
import type { PortableTopic, TopicPackDocument } from "./types";

const questions = ["One?", "Two?", "Three?", "Four?", "Five?"];
const words = ["one", "two", "three", "four", "five"].map((word) => ({ word, translation: word, part: "noun" }));
const localized = (value: string) => ({ EN: value, PL: value, JA: value });
const localizedList = (value: string[]) => ({ EN: value, PL: value, JA: value });
const topic: PortableTopic = {
  id: "community-gardens", level: "B1", languages: ["EN", "PL"], category: "Environment",
  title: { EN: "Community gardens", PL: "Ogrody społeczne" },
  description: { EN: "Talk about shared gardens.", PL: "Porozmawiaj o wspólnych ogrodach." },
  mainPrompt: { EN: "What makes a shared garden work?", PL: "Co sprawia, że wspólny ogród działa?" },
  followUps: { EN: questions, PL: questions.map((item) => `PL ${item}`) },
  vocabulary: { EN: words, PL: words },
  facilitation: {
    durationMinutes: { min: 15, max: 25 },
    groupSize: { min: 2, max: 12 },
    objectives: localizedList(["Exchange perspectives"]),
    preparation: localized("Review the prompts."),
    warmUp: localized("Share one example."),
    tips: localizedList(["Invite a follow-up question."]),
    easier: localized("Use sentence starters."),
    harder: localized("Compare two viewpoints."),
  },
};

const pack: TopicPackDocument = {
  manifest: {
    schemaVersion: "1.0", id: "community-pack", version: "1.0.0",
    title: { EN: "Community conversations" }, description: { EN: "Local conversation lessons." },
    defaultLocale: "EN", locales: ["EN", "PL"],
    license: { spdx: "CC-BY-4.0", file: "LICENSE.md" },
    authors: [{ displayName: "Example contributor" }], compatibility: { linguaflow: ">=0.5.0" },
  },
  topics: [topic], assets: new Map(), licenseText: "Example license",
};

describe("topic pack archives", () => {
  it("round-trips a valid, review-transparent pack", () => {
    const result = readTopicPackArchive(writeTopicPackArchive(pack));
    expect(result.valid).toBe(true);
    expect(result.pack?.manifest.id).toBe("community-pack");
    expect(result.issues).toContainEqual(expect.objectContaining({ code: "review.unverified", severity: "warning" }));
  });

  it("rejects missing localized content", () => {
    const invalid = structuredClone(topic);
    invalid.title.PL = "";
    const result = readTopicPackArchive(writeTopicPackArchive({ ...pack, topics: [invalid] }));
    expect(result.valid).toBe(false);
    expect(result.issues).toContainEqual(expect.objectContaining({ code: "localized.missing", path: "topics[0].title.PL" }));
  });

  it("rejects unsafe archive paths instead of silently skipping them", () => {
    const archive = zipSync({
      "manifest.json": strToU8("{}"),
      "../outside.json": strToU8("{}"),
    });
    const result = readTopicPackArchive(archive);
    expect(result.valid).toBe(false);
    expect(result.issues).toContainEqual(expect.objectContaining({ code: "archive.path" }));
  });

  it("measures what comes out of an archive, not the sizes it claims", () => {
    const archive = zipSync({ "assets/big.bin": new Uint8Array(51 * 1024 * 1024) }, { level: 9 });
    expect(archive.byteLength).toBeLessThan(100_000);
    // Claim zero bytes in the local header and in the directory.
    const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength);
    for (let at = 0; at + 4 <= archive.byteLength; at += 1) {
      const signature = view.getUint32(at, true);
      if (signature === 0x04034b50) view.setUint32(at + 22, 0, true);
      if (signature === 0x02014b50) view.setUint32(at + 24, 0, true);
    }
    expect(readTopicPackArchive(archive).issues).toContainEqual(expect.objectContaining({ code: "archive.expandedSize" }));
  });

  it("rejects broken archives and ones with too many files", () => {
    const whole = writeTopicPackArchive(pack);
    for (const bytes of [whole.subarray(0, whole.byteLength / 3), strToU8("not a ZIP file"), new Uint8Array()]) {
      expect(readTopicPackArchive(bytes).issues).toContainEqual(expect.objectContaining({ code: "archive.invalid" }));
    }
    const crowded = zipSync(Object.fromEntries(Array.from({ length: 401 }, (_, index) => [`assets/${index}.png`, new Uint8Array(1)])));
    expect(readTopicPackArchive(crowded).issues).toContainEqual(expect.objectContaining({ code: "archive.fileCount" }));
  });

  it("checks languages that a topic has but doesn't need", () => {
    for (const change of [
      (item: PortableTopic) => { Object.assign(item.vocabulary, { JA: {} }); },
      (item: PortableTopic) => { Object.assign(item.followUps, { JA: "text" }); },
      (item: PortableTopic) => { Object.assign(item.title, { JA: { toString: 1 } }); },
      (item: PortableTopic) => { Object.assign(item.facilitation.tips!, { JA: [5] }); },
    ]) {
      const invalid = structuredClone(topic);
      change(invalid);
      expect(readTopicPackArchive(writeTopicPackArchive({ ...pack, topics: [invalid] })).valid).toBe(false);
    }
  });
});
