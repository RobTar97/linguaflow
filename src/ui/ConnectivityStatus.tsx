import { RefreshCcw, WifiOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { registerSW } from "virtual:pwa-register";
import { useLearningWorkspace } from "../workspace/context";

const copy = {
  EN: ["A new version is ready.", "You’re offline. Practice still works. Live rooms need a connection.", "Update"],
  PL: ["Nowa wersja jest gotowa.", "Brak połączenia. Ćwiczenia działają dalej, ale pokoje na żywo wymagają internetu.", "Zaktualizuj"],
  JA: ["新しいバージョンがあります。", "オフラインです。練習は続けられますが、ライブルームには接続が必要です。", "更新"],
};

export function ConnectivityStatus() {
  const { profile } = useLearningWorkspace();
  const [newVersion, offline, updateNow] = copy[profile?.goal.interfaceLocale ?? "EN"];
  const [online, setOnline] = useState(() => navigator.onLine);
  const [updateReady, setUpdateReady] = useState(false);
  const update = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    // The offline copy downloads after the first screen, never next to it.
    const offlineCopy = window.setTimeout(() => {
      update.current = registerSW({
        immediate: true,
        onNeedRefresh() { setUpdateReady(true); },
        onRegisteredSW(_url, registration) { if (registration) void registration.update(); },
      });
    }, 3000);
    return () => {
      window.clearTimeout(offlineCopy);
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  if (online && !updateReady) return null;
  return <div className={`connectivity-banner ${online ? "has-update" : "is-offline"}`} role="status">
    {online ? <RefreshCcw size={16} /> : <WifiOff size={16} />}
    <span>{online ? newVersion : offline}</span>
    {updateReady ? <button type="button" onClick={() => void update.current?.(true)}>{updateNow}</button> : null}
  </div>;
}
