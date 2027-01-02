import { Component, type ReactNode } from "react";

const copy = {
  en: ["This screen didn’t load", "Check your connection and reload. What you saved is still here.", "Reload"],
  pl: ["Nie udało się wczytać ekranu", "Sprawdź połączenie i odśwież stronę. Zapisane rzeczy są bezpieczne.", "Odśwież"],
  ja: ["画面を読み込めませんでした", "接続を確認して、もう一度読み込んでください。保存した内容は残っています。", "再読み込み"],
};

/** Without this, one file that fails to download leaves an empty page. */
export class ErrorScreen extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const [title, hint, reload] = copy[document.documentElement.lang as keyof typeof copy] ?? copy.en;
    return (
      <main className="empty-state" role="alert">
        <h1>{title}</h1>
        <p>{hint}</p>
        <button className="primary-button" type="button" onClick={() => window.location.reload()}>{reload}</button>
      </main>
    );
  }
}
