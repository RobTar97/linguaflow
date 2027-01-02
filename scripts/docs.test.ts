import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { topicCatalog } from "../src/catalog/topicCatalog";
import { pairs } from "../src/content/pairs";
import talk from "../src/content/talk.json";

const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "*.md"], { encoding: "utf8" })
  .split("\n")
  .filter((file) => file && existsSync(file));

/** Code blocks can show links and headings that are only examples. */
const read = (file: string) => readFileSync(file, "utf8").replace(/^```[\s\S]*?^```/gm, "");

/** The address GitHub gives each heading. A repeated heading gets a number. */
function anchors(file: string) {
  const seen = new Map<string, number>();
  return [...read(file).matchAll(/^#{1,6} (.+)$/gm)].map(([, heading]) => {
    const slug = heading
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}_ -]/gu, "")
      .replaceAll(" ", "-");
    const before = seen.get(slug) ?? 0;
    seen.set(slug, before + 1);
    return before ? `${slug}-${before}` : slug;
  });
}

function brokenLinks(file: string) {
  const text = read(file);
  const links = [
    ...text.matchAll(/\]\(([^)\s]+)\)/g),
    ...text.matchAll(/(?:href|src|srcset)="([^"]+)"/g),
  ].map(([, link]) => link);
  return links.filter((link) => {
    if (/^[a-z]+:/i.test(link)) return false;
    const [path, anchor] = link.split("#");
    const target = path ? resolve(dirname(file), path) : resolve(file);
    if (!existsSync(target)) return true;
    return Boolean(anchor) && statSync(target).isFile() && !anchors(target).includes(anchor);
  });
}

describe("documents", () => {
  it.each(files)("%s has no broken links", (file) => {
    expect(brokenLinks(file)).toEqual([]);
  });

  const topics = topicCatalog.all().length;
  const talkQuestions = talk.reduce((sum, kind) => sum + kind.questions.length, 0);
  it.each([
    ["README.md", [`${talkQuestions} open questions`, `${talkQuestions} in ${talk.length} kinds`, `${pairs.length} activities`, `${pairs.length} small activities`, `${topics} topics`]],
    ["AGENTS.md", [`${talkQuestions} Talk questions in ${talk.length} kinds`, `${pairs.length} pair activities`, `${topics} topics`]],
    ["docs/OPEN_PLATFORM.md", [`${talkQuestions} questions`, `${topics} authored topics`]],
    ["docs/ROADMAP.md", [`${pairs.length} activities`, `all ${topics} topics`]],
  ])("%s has the current counts", (file, counts) => {
    const text = read(file).replace(/\s+/g, " ");
    expect(counts.filter((count) => !text.includes(count))).toEqual([]);
  });
});
