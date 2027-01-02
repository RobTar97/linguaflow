import { readFile, readdir, realpath, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  inspectTopicPackArchive,
  inspectTopicPackDocument,
  writeAcceptedTopicPack,
} from "../src/packs/intake";
import type { PortableTopic, TopicPackManifest } from "../src/packs/types";

async function loadDirectory(directory: string) {
  const root = await realpath(directory);
  /** A link in someone else's folder could point anywhere, and its target would end up in the pack. */
  async function readInside(...parts: string[]) {
    const file = await realpath(path.join(root, ...parts));
    const relative = path.relative(root, file);
    if (relative.startsWith("..") || path.isAbsolute(relative)) {
      throw new Error(`${parts.join("/")} points outside the pack folder.`);
    }
    return readFile(file);
  }
  const manifest = JSON.parse((await readInside("manifest.json")).toString("utf8")) as TopicPackManifest;
  const topicDirectory = path.join(root, "topics");
  const topics = await Promise.all(
    (await readdir(topicDirectory)).filter((name) => name.endsWith(".json")).sort().map(async (name) =>
      JSON.parse((await readInside("topics", name)).toString("utf8")) as PortableTopic,
    ),
  );
  const assets = new Map<string, Uint8Array>();
  const assetDirectory = path.join(root, "assets");
  try {
    for (const name of await readdir(assetDirectory)) assets.set(`assets/${name}`, await readInside("assets", name));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  const licenseText = (await readInside(manifest.license.file)).toString("utf8");
  return inspectTopicPackDocument({ manifest, topics, assets, licenseText });
}

const [, , command, input, output] = process.argv;
if (!command || !input || !["validate", "build"].includes(command)) {
  console.error("Usage: npm run pack:validate -- <file.lfpack|directory>\n       npm run pack:build -- <directory> [output.lfpack]");
  process.exit(2);
}

const result = input.endsWith(".lfpack")
  ? inspectTopicPackArchive(await readFile(input))
  : await loadDirectory(input);

for (const item of result.validation.issues) console.log(`${item.severity.toUpperCase()} ${item.code} ${item.path}: ${item.message}`);
if (!result.accepted) process.exit(1);

if (command === "build") {
  const destination = output ?? `${result.accepted.record.manifest.id}-${result.accepted.record.manifest.version}.lfpack`;
  await writeFile(destination, writeAcceptedTopicPack(result.accepted));
  console.log(`Built ${destination} (${result.accepted.document.topics.length} topics).`);
} else {
  console.log(`Valid ${result.accepted.record.manifest.id}@${result.accepted.record.manifest.version} (${result.accepted.document.topics.length} topics).`);
}
