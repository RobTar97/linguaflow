import type { Locale } from "../src/domain/types";

/**
 * Words for two kinds of public page: questions in one language with translations
 * into the reader's own, and the page for teachers. The texts say the same thing in
 * each language, but they are written for people who search in that language.
 */
/** {count} becomes the number of questions on the page. */
interface BilingualCopy {
  /** Names the page wherever something links to it. */
  link: string;
  title: string;
  description: string;
  heading: string;
  lede: string;
}

export const PHRASES_PER_LEVEL = 20;

export const bilingualCopy: Record<Locale, Partial<Record<Locale, BilingualCopy>>> = {
  EN: {
    PL: {
      link: "{count} Polish questions with English",
      title: "{count} Polish Conversation Questions with English (A1–C1)",
      description: "{count} questions for speaking Polish, each with an English translation. Sorted from A1 to C1, from “Do you like tea?” to real debate. Free, no sign-up.",
      heading: "{count} Polish conversation questions, with English",
      lede: "Ask one in Polish, answer it, then ask your partner back. The English is there for when you need it, and you can start at your own level.",
    },
    JA: {
      link: "{count} Japanese questions with romaji and English",
      title: "{count} Japanese Conversation Questions: Romaji & English",
      description: "{count} questions for speaking Japanese, each with romaji and an English translation. Polite です/ます style, sorted from A1 to C1. Free, no sign-up.",
      heading: "{count} Japanese conversation questions, with romaji and English",
      lede: "Ask one in Japanese, answer it, then ask your partner back. They all use the polite です and ます forms, so you can say them to anyone you meet.",
    },
  },
  PL: {
    EN: {
      link: "{count} pytań po angielsku z tłumaczeniem",
      title: "{count} pytań do konwersacji po angielsku z tłumaczeniem",
      description: "{count} pytań do rozmowy po angielsku, każde z polskim tłumaczeniem. Poziomy od A1 do C1, na lekcję, korepetycje i do nauki we dwoje. Za darmo, bez konta.",
      heading: "{count} pytań do konwersacji po angielsku",
      lede: "Zadaj pytanie po angielsku, odpowiedz na nie i zapytaj drugą osobę. Tłumaczenie czeka pod spodem, a zacząć możesz od swojego poziomu.",
    },
    JA: {
      link: "{count} pytań po japońsku z rōmaji i tłumaczeniem",
      title: "{count} pytań do rozmowy po japońsku: rōmaji i tłumaczenie",
      description: "{count} pytań do rozmowy po japońsku z zapisem rōmaji i polskim tłumaczeniem. Uprzejme formy です i ます, poziomy od A1 do C1. Za darmo, bez konta.",
      heading: "{count} pytań do rozmowy po japońsku",
      lede: "Zadaj pytanie po japońsku, odpowiedz na nie i zapytaj drugą osobę. Wszystkie pytania są w uprzejmej formie, więc możesz je zadać każdemu.",
    },
  },
  JA: {
    EN: {
      link: "日本語訳つきの英会話の質問{count}",
      title: "英会話の質問{count}選｜レベル別・日本語訳つき",
      description: "英会話ですぐ使える質問を{count}問、日本語訳つきで紹介。A1からC1までレベル別なので、オンライン英会話やペア練習にも使えます。無料・登録不要。",
      heading: "英会話の質問{count}選（日本語訳つき）",
      lede: "英語で質問して、自分も答えて、相手にも聞いてみましょう。訳はすぐ下にあります。自分のレベルから始められます。",
    },
    PL: {
      link: "日本語訳つきのポーランド語の質問{count}",
      title: "ポーランド語会話の質問{count}選｜日本語訳つき",
      description: "ポーランド語の会話で使える質問を{count}問、日本語訳つきで紹介。A1からC1までレベル別に並んでいます。友だちや先生との会話練習に。無料・登録不要。",
      heading: "ポーランド語会話の質問{count}選（日本語訳つき）",
      lede: "ポーランド語で質問して、自分も答えて、相手にも聞いてみましょう。訳はすぐ下にあります。自分のレベルから始められます。",
    },
  },
};

export const bilingualUi = {
  EN: {
    use: "How to use them",
    tips: [
      "Read the question aloud before you look at the translation.",
      "Answer first yourself. It gives your partner something to copy.",
      "Ask one “why?” before you move on.",
    ],
    cta: "Practise these out loud",
    more: "More questions, without translations",
    others: "Learning another language?",
  },
  PL: {
    use: "Jak z nich korzystać",
    tips: [
      "Najpierw przeczytaj pytanie na głos, dopiero potem zerknij na tłumaczenie.",
      "Odpowiedz jako pierwszy albo pierwsza. Druga osoba będzie miała wzór.",
      "Zanim przejdziecie dalej, zapytaj jeszcze „dlaczego?”.",
    ],
    cta: "Przećwicz je na głos",
    more: "Więcej pytań, bez tłumaczeń",
    others: "Uczysz się innego języka?",
  },
  JA: {
    use: "使い方",
    tips: [
      "訳を見る前に、質問を声に出して読みましょう。",
      "まず自分が答えましょう。相手のお手本になります。",
      "次へ進む前に、「どうして？」と一つ聞いてみましょう。",
    ],
    cta: "声に出して練習する",
    more: "訳なしの質問をもっと見る",
    others: "ほかの言語を学んでいますか？",
  },
} as const;

interface TeacherCopy {
  title: string;
  description: string;
  heading: string;
  lede: string;
  cta: string;
  closing: string;
  imageAlt: string;
  /** Heading and text. The level links go where {levels} is. */
  sections: [string, string][];
}

export const teacherCopy: Record<Locale, TeacherCopy> = {
  EN: {
    title: "Free Speaking Lessons for Language Teachers | Ask and Talk",
    description: "Ready speaking lessons in English, Polish and Japanese, from A1 to C1. Open a live class room in a minute. Free, and students don’t need an account.",
    heading: "Your next speaking lesson is ready",
    lede: "Pick a level, open a room and give the class something worth talking about. It’s free, and neither you nor your students need an account.",
    cta: "Open a class room",
    closing: "Try it before the next lesson.",
    imageAlt: "A blue speech-bubble teacher shows three learners the steps of a lesson on a board",
    sections: [
      ["Start with a plan", "Each level has a 30-minute lesson with four steps, tips for whoever leads it and every question, activity and topic that fits: {levels}."],
      ["Put everyone on the same question", "Open a room and share its code or link. Students join on their phones with a name, up to 50 in one room. When you move on, every screen moves with you."],
      ["Send practice home", "A practice link opens the topic in the languages and at the level you chose. Everyone goes at their own pace, and nobody is graded."],
      ["Print it, or teach without internet", "Topics come with a warm-up, vocabulary, and easier and harder versions. You can print the notes. Practice you have opened before keeps working offline. Live rooms need a connection."],
      ["What happens to students’ data?", "A room holds their names and the current question. It disappears after eight hours, or when you end it. Nothing is recorded and there are no ads or trackers. Nicknames work fine. More in the <a href=\"/privacy/\">privacy page</a>."],
      ["What does it cost?", "Nothing. Ask and Talk is open source under the MIT License, so a school can also change it and run its own copy."],
    ],
  },
  PL: {
    title: "Darmowe lekcje konwersacji dla nauczycieli | Ask and Talk",
    description: "Gotowe lekcje mówienia po angielsku, polsku i japońsku, od A1 do C1. Pokój dla klasy otworzysz w minutę. Za darmo, a uczniowie nie potrzebują konta.",
    heading: "Następna lekcja konwersacji jest gotowa",
    lede: "Wybierz poziom, otwórz pokój i daj klasie temat, o którym chce się rozmawiać. To nic nie kosztuje i nikt nie musi zakładać konta.",
    cta: "Otwórz pokój dla klasy",
    closing: "Wypróbuj przed następną lekcją.",
    imageAlt: "Niebieski nauczyciel w kształcie dymka pokazuje trojgu uczniom kroki lekcji na tablicy",
    sections: [
      ["Zacznij od planu", "Każdy poziom ma 30-minutową lekcję: cztery kroki, wskazówki dla prowadzącej osoby oraz wszystkie pasujące pytania, ćwiczenia i tematy: {levels}."],
      ["Jedno pytanie dla całej klasy", "Otwórz pokój i podaj kod albo link. Uczniowie dołączają na telefonach, wpisując imię. W jednym pokoju zmieści się 50 osób. Kiedy przechodzisz dalej, zmieniają się wszystkie ekrany."],
      ["Ćwiczenie do domu", "Link do ćwiczenia otwiera temat w wybranych językach i na wybranym poziomie. Każdy pracuje we własnym tempie i nikt nie dostaje ocen."],
      ["Wydrukuj albo ucz bez internetu", "Tematy mają rozgrzewkę, słownictwo oraz łatwiejszy i trudniejszy wariant. Notatki można wydrukować. Otwarte wcześniej ćwiczenia działają bez połączenia. Pokoje na żywo wymagają internetu."],
      ["Co z danymi uczniów?", "Pokój przechowuje imiona i bieżące pytanie. Znika po ośmiu godzinach albo wtedy, gdy go zakończysz. Niczego nie nagrywamy, nie ma reklam ani śledzenia. Wystarczy pseudonim. Więcej na <a href=\"/privacy/\" hreflang=\"en\">stronie o prywatności</a> (po angielsku)."],
      ["Ile to kosztuje?", "Nic. Ask and Talk to otwarty projekt na licencji MIT, więc szkoła może go też zmienić i uruchomić własną kopię."],
    ],
  },
  JA: {
    title: "会話の授業にそのまま使える無料教材｜先生向け Ask and Talk",
    description: "英語・ポーランド語・日本語の会話レッスンを、A1からC1まで無料で使えます。クラス用のルームは1分で作れて、生徒のアカウントは不要です。",
    heading: "次の会話の授業、もう準備できています",
    lede: "レベルを選んでルームを作るだけで、クラスに話したくなる質問を出せます。無料で、先生も生徒もアカウントは要りません。",
    cta: "クラスのルームを作る",
    closing: "次の授業の前に、試してみませんか。",
    imageAlt: "吹き出しの形をした青い先生が、三人の生徒にボードで授業の流れを見せている",
    sections: [
      ["まずは授業プランから", "レベルごとに30分のレッスンがあります。四つのステップと進め方のヒント、そのレベルに合う質問・ペア練習・トピックがそろっています。{levels}"],
      ["クラス全員で同じ質問を", "ルームを作り、コードかリンクを伝えます。生徒はスマホで名前を入れるだけで、1ルームに50人まで参加できます。先生が次へ進むと、全員の画面も進みます。"],
      ["宿題として送る", "練習リンクを送ると、選んだ言語とレベルでトピックが開きます。それぞれのペースで進められ、採点はありません。"],
      ["印刷しても、オフラインでも", "トピックにはウォームアップ、語彙、やさしくする方法と難しくする方法がついています。授業メモは印刷できます。一度開いた練習はオフラインでも使えます。ライブルームには接続が必要です。"],
      ["生徒の情報はどうなりますか？", "ルームに残るのは名前と今の質問だけです。8時間後、または先生が終了したときに消えます。録音も広告も追跡もありません。ニックネームでも大丈夫です。詳しくは<a href=\"/privacy/\" hreflang=\"en\">プライバシーのページ</a>（英語）をご覧ください。"],
      ["料金はかかりますか？", "かかりません。Ask and TalkはMITライセンスのオープンソースなので、学校で内容を変えて独自に運用することもできます。"],
    ],
  },
};
