import type { Locale } from "../../domain/types";

const EN = {
  title: "Talk",
  surprise: "Surprise me",
  starters: "Kinds of question",
  back: "Back",
  next: "Next",
  empty: "Couldn’t load the questions. Retry",
};

export const talkLabels: Record<Locale, typeof EN> = {
  EN,
  PL: {
    title: "Rozmowa",
    surprise: "Wylosuj",
    starters: "Rodzaje pytań",
    back: "Wstecz",
    next: "Dalej",
    empty: "Nie udało się wczytać pytań. Spróbuj ponownie",
  },
  JA: {
    title: "話す",
    surprise: "おまかせ",
    starters: "質問の種類",
    back: "戻る",
    next: "次へ",
    empty: "質問を読み込めませんでした。もう一度試す",
  },
};
