import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { createTopicCatalog } from "../catalog/createTopicCatalog";
import { topicsFromInstalledPack } from "./normalize";
import { topicPackRepository } from "./repository";
import type { InstalledPackRecord } from "./types";
import { TopicLibraryContext, type TopicLibraryValue } from "./libraryContext";

/** A pack that can't be read is left out of the topics. "Your data" still lists it for removal. */
function readableTopics(pack: InstalledPackRecord) {
  try {
    const topics = topicsFromInstalledPack(pack);
    createTopicCatalog(topics);
    return topics;
  } catch {
    return [];
  }
}

export function TopicLibraryProvider({ children }: { children: ReactNode }) {
  const [packs, setPacks] = useState<InstalledPackRecord[]>([]);
  const [bundledPacks, setBundledPacks] = useState<InstalledPackRecord[]>([]);
  const [coreTopics, setCoreTopics] = useState<readonly import("../domain/types").Topic[]>([]);
  const [ready, setReady] = useState(false);

  const [failure, setFailure] = useState<unknown>(null);

  const refresh = useCallback(async () => {
    setPacks(await topicPackRepository.all());
    setReady(true);
  }, []);

  // Talk, pairs and joining a room work without topics, so nothing downloads until asked.
  const started = useRef(false);
  const load = useCallback(() => {
    if (started.current) return;
    started.current = true;
    void Promise.all([
      topicPackRepository.all().catch(() => []),
      import("../catalog/topicCatalog"),
      import("./bundled"),
    ]).then(async ([records, core, bundled]) => {
      const approved = await Promise.all(bundled.bundledPackUrls.map(async (url) => {
        // The archive reader only loads when there is an archive to read.
        const [response, { inspectTopicPackArchive }] = await Promise.all([fetch(url), import("./intake")]);
        const result = response.ok
          ? inspectTopicPackArchive(new Uint8Array(await response.arrayBuffer()))
          : null;
        return result?.accepted?.record ?? null;
      }).map((pack) => pack.catch(() => null)));
      setPacks(records);
      setBundledPacks(approved.filter((pack): pack is InstalledPackRecord => Boolean(pack)));
      setCoreTopics(core.topicCatalog.all());
      setReady(true);
    }).catch(setFailure);
  }, []);

  // Without the built-in topics there is nothing to show. The error screen offers a reload.
  if (failure) throw failure;

  const activeBundledPacks = useMemo(
    () => bundledPacks.filter(
      (bundled) => !packs.some(
        (installed) => installed.manifest.id === bundled.manifest.id,
      ),
    ),
    [bundledPacks, packs],
  );

  const catalog = useMemo(() => createTopicCatalog([
    ...coreTopics,
    ...activeBundledPacks.flatMap(readableTopics),
    ...packs.flatMap(readableTopics),
  ]), [activeBundledPacks, coreTopics, packs]);

  const value = useMemo<TopicLibraryValue>(() => ({
    catalog,
    packs: [...activeBundledPacks, ...packs],
    bundledPackKeys: new Set(activeBundledPacks.map((pack) => pack.key)),
    ready,
    load,
    async install(pack) { await topicPackRepository.replace(pack.record); await refresh(); },
    async remove(key) { await topicPackRepository.remove(key); await refresh(); },
  }), [activeBundledPacks, catalog, load, packs, ready, refresh]);

  return <TopicLibraryContext.Provider value={value}>{children}</TopicLibraryContext.Provider>;
}
