import { ArrowLeft, CheckCircle2, Download, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTopicLibrary } from "../../packs/libraryContext";
import { LEARNER_DATA_MAX_BYTES, parseLearnerData, type LearnerDataExport } from "../../learnerData/format";
import { createLearnerDataExport } from "../../learnerData/library";
import { eraseBrowserStorage } from "../../platform/storage";
import { useLearningWorkspace } from "../../workspace/context";

const allCopy = {
  EN: {
    back: "Back to practice",
    title: "Take your learning with you",
    intro: "Save your settings, saved topics, notes and words to a file, or add them from another device. Rooms and their keys are never included.",
    exportTitle: "Export from this device",
    exportHint: "You get one readable JSON file.",
    exportAction: "Download my data",
    importTitle: "Import from a file",
    importHint: "You see what is inside before anything changes.",
    importAction: "Choose a file",
    unusable: "This file can’t be used.",
    preview: "What is in the file",
    topics: "Saved topics",
    notes: "Notes",
    words: "Words",
    packs: "Topic packs",
    missing: "Topic packs this device doesn’t have:",
    useNotes: "When both have a note for the same topic, use the one from the file",
    useProfile: "Use the name and languages from the file",
    merge: "Add to this device",
    merged: "Added to this device.",
    packTitle: "Your topic packs",
    packHint: "Removing a pack keeps your saved topics and notes.",
    builtIn: "Built in",
    installed: "Added by you",
    remove: "Remove",
    removeFailed: "The pack could not be removed.",
    eraseTitle: "Delete everything from this device",
    eraseHint: "Useful on a shared or school computer. Your name, settings, notes, saved topics, topic packs and room keys are deleted from this browser. You can’t undo it. If you lead a class, end the room first.",
    eraseAction: "Delete my data",
    eraseSure: "Delete all Ask and Talk data from this browser?",
  },
  PL: {
    back: "Wróć do ćwiczeń",
    title: "Zabierz swoją naukę ze sobą",
    intro: "Zapisz w pliku ustawienia, zapisane tematy, notatki i słowa albo dodaj je z innego urządzenia. Plik nigdy nie zawiera pokojów ani ich kluczy.",
    exportTitle: "Eksport z tego urządzenia",
    exportHint: "Jeden czytelny plik JSON.",
    exportAction: "Pobierz moje dane",
    importTitle: "Import z pliku",
    importHint: "Zanim coś się zmieni, zobaczysz zawartość pliku.",
    importAction: "Wybierz plik",
    unusable: "Nie można użyć tego pliku.",
    preview: "Zawartość pliku",
    topics: "Zapisane tematy",
    notes: "Notatki",
    words: "Słowa",
    packs: "Zestawy tematów",
    missing: "Zestawy, których nie ma na tym urządzeniu:",
    useNotes: "Jeśli do tematu są dwie notatki, użyj tej z pliku",
    useProfile: "Użyj imienia i języków z pliku",
    merge: "Dodaj do tego urządzenia",
    merged: "Dodano do tego urządzenia.",
    packTitle: "Twoje zestawy tematów",
    packHint: "Usunięcie zestawu nie usuwa zapisanych tematów ani notatek.",
    builtIn: "Wbudowany",
    installed: "Dodany przez Ciebie",
    remove: "Usuń",
    removeFailed: "Nie udało się usunąć zestawu.",
    eraseTitle: "Usuń wszystko z tego urządzenia",
    eraseHint: "Przydatne na wspólnym albo szkolnym komputerze. Z tej przeglądarki znikną: imię, ustawienia, notatki, zapisane tematy, zestawy tematów i klucze do pokojów. Nie da się tego cofnąć. Jeśli prowadzisz zajęcia, najpierw zakończ pokój.",
    eraseAction: "Usuń moje dane",
    eraseSure: "Usunąć wszystkie dane Ask and Talk z tej przeglądarki?",
  },
  JA: {
    back: "練習に戻る",
    title: "学習データを持ち運ぶ",
    intro: "設定、保存したトピック、メモ、単語をファイルに保存したり、別の端末から追加したりできます。ルームの情報は含まれません。",
    exportTitle: "この端末から書き出す",
    exportHint: "JSONファイルが1つ保存されます。",
    exportAction: "データをダウンロード",
    importTitle: "ファイルから読み込む",
    importHint: "変更する前に、ファイルの中身を確認できます。",
    importAction: "ファイルを選ぶ",
    unusable: "このファイルは使えません。",
    preview: "ファイルの中身",
    topics: "保存したトピック",
    notes: "メモ",
    words: "単語",
    packs: "トピックパック",
    missing: "この端末にないトピックパック：",
    useNotes: "同じトピックのメモが両方にある場合は、ファイルのメモを使う",
    useProfile: "ファイルの名前と言語の設定を使う",
    merge: "この端末に追加",
    merged: "この端末に追加しました。",
    packTitle: "トピックパック",
    packHint: "パックを削除しても、保存したトピックとメモは残ります。",
    builtIn: "標準",
    installed: "自分で追加",
    remove: "削除",
    removeFailed: "パックを削除できませんでした。",
    eraseTitle: "この端末のデータをすべて削除",
    eraseHint: "共用や学校のパソコンで便利です。名前、設定、メモ、保存したトピック、トピックパック、ルームのキーがこのブラウザから削除されます。元に戻すことはできません。授業中の先生は、先にルームを終了してください。",
    eraseAction: "データを削除する",
    eraseSure: "このブラウザにあるAsk and Talkのデータをすべて削除しますか？",
  },
};

export default function LearnerDataManager() {
  const workspace = useLearningWorkspace();
  const copy = allCopy[workspace.profile?.goal.interfaceLocale ?? "EN"];
  const { packs, bundledPackKeys, remove } = useTopicLibrary();
  const [pending, setPending] = useState<LearnerDataExport | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [replaceProfile, setReplaceProfile] = useState(false);
  const [replaceConflicts, setReplaceConflicts] = useState(false);
  const [complete, setComplete] = useState(false);
  const [packError, setPackError] = useState("");
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => { mainRef.current?.focus(); }, []);

  function downloadExport() {
    const data = createLearnerDataExport({
      appVersion: __APP_VERSION__,
      ...(workspace.profile?.setupComplete ? { profile: workspace.profile } : {}),
      library: {
        savedIds: workspace.savedIds,
        topicNotes: workspace.topicNotes,
        vocabularyBookmarks: workspace.vocabularyBookmarks,
      },
      installedPacks: packs.map(({ manifest }) => ({ id: manifest.id, version: manifest.version })),
    });
    const url = URL.createObjectURL(new Blob([`${JSON.stringify(data, null, 2)}\n`], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `ask-and-talk-data-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function inspect(file: File) {
    setComplete(false);
    if (file.size > LEARNER_DATA_MAX_BYTES) {
      setErrors(["> 1 MiB"]);
      setPending(null);
      return;
    }
    try {
      const parsed = parseLearnerData(JSON.parse(await file.text()));
      setErrors(parsed.errors);
      setPending(parsed.data ?? null);
    } catch {
      setErrors(["JSON"]);
      setPending(null);
    }
  }

  const installedPackKeys = new Set(packs.map(({ manifest }) => `${manifest.id}@${manifest.version}`));
  const missingPackRefs = pending?.installedPacks.filter(({ id, version }) => !installedPackKeys.has(`${id}@${version}`)) ?? [];

  function merge() {
    if (!pending) return;
    workspace.importLearnerLibrary({
      savedIds: pending.library.savedTopicIds,
      topicNotes: pending.library.topicNotes,
      vocabularyBookmarks: pending.library.vocabularyBookmarks,
      profile: pending.profile,
      replaceProfile,
      replaceConflicts,
    });
    setPending(null);
    setComplete(true);
  }

  async function erase() {
    if (!window.confirm(copy.eraseSure)) return;
    await Promise.all(packs.filter(({ key }) => !bundledPackKeys.has(key)).map(({ key }) => remove(key).catch(() => undefined)));
    eraseBrowserStorage();
    window.location.assign("/");
  }

  return <div className="workspace-page">
    <main className="data-manager compact-workspace" ref={mainRef} tabIndex={-1}>
      <button className="text-button" type="button" onClick={() => workspace.navigate("talk")}><ArrowLeft size={17} /> {copy.back}</button>
      <header><h1>{copy.title}</h1><p>{copy.intro}</p></header>
      <div className="data-action-grid">
        <section><Download size={24} /><h2>{copy.exportTitle}</h2><p>{copy.exportHint}</p><button className="primary-button" type="button" onClick={downloadExport}>{copy.exportAction}</button></section>
        <section><Upload size={24} /><h2>{copy.importTitle}</h2><p>{copy.importHint}</p><label className="secondary-button file-button">{copy.importAction}<input type="file" accept="application/json,.json" onChange={(event) => event.target.files?.[0] && void inspect(event.target.files[0])} /></label></section>
      </div>
      {errors.length ? <div className="validation-errors" role="alert"><p>{copy.unusable}</p>{errors.map((error) => <p key={error}>{error}</p>)}</div> : null}
      {pending ? <section className="import-preview"><h2>{copy.preview}</h2><dl><div><dt>{copy.topics}</dt><dd>{pending.library.savedTopicIds.length}</dd></div><div><dt>{copy.notes}</dt><dd>{Object.keys(pending.library.topicNotes).length}</dd></div><div><dt>{copy.words}</dt><dd>{pending.library.vocabularyBookmarks.length}</dd></div><div><dt>{copy.packs}</dt><dd>{pending.installedPacks.length}</dd></div></dl>{missingPackRefs.length ? <p className="import-warning" role="status">{copy.missing} {missingPackRefs.map(({ id }) => id).join(", ")}</p> : null}<label><input type="checkbox" checked={replaceConflicts} onChange={(event) => setReplaceConflicts(event.target.checked)} /> {copy.useNotes}</label>{pending.profile ? <label><input type="checkbox" checked={replaceProfile} onChange={(event) => setReplaceProfile(event.target.checked)} /> {copy.useProfile}</label> : null}<button className="primary-button" type="button" onClick={merge}>{copy.merge}</button></section> : null}
      {packs.length ? <section className="installed-pack-manager"><h2>{copy.packTitle}</h2><p>{copy.packHint}</p><ul>{packs.map((pack) => <li key={pack.key}><span><strong>{pack.manifest.title[workspace.profile?.goal.interfaceLocale ?? pack.manifest.defaultLocale] ?? pack.manifest.title[pack.manifest.defaultLocale]}</strong><small>{pack.manifest.id}@{pack.manifest.version} · {bundledPackKeys.has(pack.key) ? copy.builtIn : copy.installed}</small></span>{bundledPackKeys.has(pack.key) ? null : <button className="secondary-button" type="button" onClick={async () => { try { setPackError(""); await remove(pack.key); } catch { setPackError(copy.removeFailed); } }}>{copy.remove}</button>}</li>)}</ul>{packError ? <p className="validation-errors" role="alert">{packError}</p> : null}</section> : null}
      {complete ? <p className="success-message" role="status"><CheckCircle2 size={18} /> {copy.merged}</p> : null}
      <section className="installed-pack-manager"><h2>{copy.eraseTitle}</h2><p>{copy.eraseHint}</p><button className="secondary-button" type="button" onClick={() => void erase()}>{copy.eraseAction}</button></section>
    </main>
  </div>;
}
