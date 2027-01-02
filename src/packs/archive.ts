import { strFromU8, strToU8, Unzip, UnzipInflate, zipSync } from "fflate";
import { PACK_LIMITS, validatePackDocument } from "./validator";
import type { PortableTopic, TopicPackDocument, TopicPackManifest, TopicPackValidationResult, ValidationIssue } from "./types";

function failure(code: string, path: string, message: string): TopicPackValidationResult {
  return { valid: false, issues: [{ severity: "error", code, path, message }] };
}
function safePath(path: string) {
  return !path.startsWith("/") && !path.includes("\\") && !path.split("/").includes("..") && !path.includes("\0");
}

class ArchiveProblem extends Error {
  constructor(readonly code: string, readonly path: string, message: string) { super(message); }
}

/**
 * Unpacks step by step and counts the bytes that really come out. The sizes written in an
 * archive are only claims, and a small file can unpack to gigabytes.
 */
function unpack(bytes: Uint8Array) {
  const files = new Map<string, Uint8Array>();
  let total = 0;
  let unfinished = 0;
  const reader = new Unzip((file) => {
    if (!safePath(file.name)) throw new ArchiveProblem("archive.path", file.name, "The archive contains an unsafe path.");
    if (files.has(file.name)) throw new ArchiveProblem("archive.duplicatePath", file.name, "Archive paths must be unique.");
    if (files.size >= PACK_LIMITS.fileCount) throw new ArchiveProblem("archive.fileCount", "archive", `The archive holds more than ${PACK_LIMITS.fileCount} files.`);
    files.set(file.name, new Uint8Array());
    unfinished += 1;
    const chunks: Uint8Array[] = [];
    file.ondata = (error, chunk, final) => {
      if (error) throw error;
      total += chunk.byteLength;
      if (total > PACK_LIMITS.uncompressedBytes) throw new ArchiveProblem("archive.expandedSize", "archive", "Expanded archive content exceeds 50 MiB.");
      chunks.push(chunk);
      if (!final) return;
      const content = new Uint8Array(chunks.reduce((sum, item) => sum + item.byteLength, 0));
      let offset = 0;
      for (const item of chunks) { content.set(item, offset); offset += item.byteLength; }
      files.set(file.name, content);
      unfinished -= 1;
    };
    file.start();
  });
  reader.register(UnzipInflate);
  const step = 16 * 1024;
  for (let offset = 0; offset < bytes.byteLength; offset += step) {
    reader.push(bytes.subarray(offset, offset + step), offset + step >= bytes.byteLength);
  }
  if (!files.size || unfinished) throw new Error("Incomplete archive");
  return files;
}

export function readTopicPackArchive(bytes: Uint8Array): TopicPackValidationResult {
  if (bytes.byteLength > PACK_LIMITS.archiveBytes) return failure("archive.size", "archive", "The archive exceeds 25 MiB.");
  let files: Map<string, Uint8Array>;
  try {
    files = unpack(bytes);
  } catch (error) {
    return error instanceof ArchiveProblem
      ? failure(error.code, error.path, error.message)
      : failure("archive.invalid", "archive", "The file is not a readable .lfpack ZIP archive.");
  }
  const paths = Array.from(files.keys());
  const manifestBytes = files.get("manifest.json");
  if (!manifestBytes) return failure("manifest.missing", "manifest.json", "manifest.json is required.");
  let manifest: TopicPackManifest;
  try { manifest = JSON.parse(strFromU8(manifestBytes)) as TopicPackManifest; }
  catch { return failure("manifest.json", "manifest.json", "manifest.json is not valid JSON."); }
  const topicPaths = paths.filter((path) => /^topics\/[A-Za-z0-9-]+\.json$/.test(path)).sort();
  const issues: ValidationIssue[] = [];
  const topics: PortableTopic[] = [];
  for (const path of topicPaths) {
    try { topics.push(JSON.parse(strFromU8(files.get(path)!)) as PortableTopic); }
    catch { issues.push({ severity: "error", code: "topic.json", path, message: "Topic file is not valid JSON." }); }
  }
  const licensePath = typeof manifest?.license?.file === "string" ? manifest.license.file : "LICENSE";
  const license = files.get(licensePath);
  const licenseText = license ? strFromU8(license) : "";
  const assets = new Map(Array.from(files).filter(([path]) => path.startsWith("assets/")));
  const result = validatePackDocument({ manifest, topics, assets, licenseText });
  return { ...result, issues: [...issues, ...result.issues], valid: issues.length === 0 && result.valid, pack: issues.length === 0 ? result.pack : undefined };
}

export function writeTopicPackArchive(pack: TopicPackDocument): Uint8Array {
  const files: Record<string, Uint8Array> = {
    "manifest.json": strToU8(`${JSON.stringify(pack.manifest, null, 2)}\n`),
    [pack.manifest.license.file]: strToU8(pack.licenseText),
  };
  for (const topic of pack.topics) files[`topics/${topic.id}.json`] = strToU8(`${JSON.stringify(topic, null, 2)}\n`);
  for (const [path, value] of pack.assets) files[path] = value;
  return zipSync(files, { level: 6 });
}
