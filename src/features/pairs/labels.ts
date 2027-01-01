import type { Locale } from "../../domain/types";
import type { Group } from "../../content/pairs";

export const groupNames: Record<Locale, Record<Group, string>> = {
  EN: { everyday: "Everyday plans", play: "Imagine & play", feelings: "Feelings & friends", travel: "Travel & services", food: "Food & home", culture: "Music, film & books", work: "Work & study", civic: "Community decisions" },
  PL: { everyday: "Codzienne plany", play: "Wyobraźnia i zabawa", feelings: "Uczucia i przyjaźń", travel: "Podróże i usługi", food: "Jedzenie i dom", culture: "Muzyka, film i książki", work: "Praca i nauka", civic: "Wspólne decyzje" },
  JA: { everyday: "日々の予定", play: "想像と遊び", feelings: "気持ちと友だち", travel: "旅行とサービス", food: "料理と家", culture: "音楽・映画・本", work: "仕事と勉強", civic: "地域の話し合い" },
};

/** The same flat backdrops the public pages use. */
export const groupTints: Record<Group, number> = { everyday: 1, play: 2, feelings: 3, travel: 4, food: 2, culture: 5, work: 4, civic: 6 };

const EN = {
  title: "Pair practice", activity: "Activity", category: "Category", level: "Level",
  choose: "Choose an activity", change: "Change", surprise: "Surprise us", close: "Close", all: "All levels",
  none: "Nothing at this level yet. Try another category.", done: "Done",
  back: "Back", turn: "Next turn", finish: "Finish",
  swap: "Swap roles", next: "Next",
  recap: "Tell your partner one thing you remember from their answers.",
  retry: "Couldn’t load activities. Retry",
};
export type PairLabels = typeof EN;

export const labels: Record<Locale, PairLabels> = {
  EN,
  PL: {
    title: "Ćwiczenia w parach", activity: "Zadanie", category: "Kategoria", level: "Poziom",
    choose: "Wybierzcie zadanie", change: "Zmień", surprise: "Wylosuj zadanie", close: "Zamknij", all: "Każdy poziom",
    none: "Na tym poziomie nie ma jeszcze zadań. Wybierzcie inną kategorię.", done: "Gotowe",
    back: "Wstecz", turn: "Dalej", finish: "Zakończ",
    swap: "Zamieńcie się rolami", next: "Następne",
    recap: "Przypomnij jedną rzecz z odpowiedzi drugiej osoby.",
    retry: "Nie udało się wczytać zadań. Spróbuj ponownie",
  },
  JA: {
    title: "ペア練習", activity: "テーマ", category: "カテゴリー", level: "レベル",
    choose: "テーマを選ぶ", change: "変更", surprise: "おまかせで選ぶ", close: "閉じる", all: "すべてのレベル",
    none: "このレベルのテーマはまだありません。別のカテゴリーを選んでください。", done: "完了",
    back: "戻る", turn: "次の質問", finish: "終了",
    swap: "役割を交代", next: "次のテーマ",
    recap: "相手の答えで覚えていることを一つ伝えよう。",
    retry: "読み込みに失敗しました。再試行",
  },
};
