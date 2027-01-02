import type { Level, Locale } from "../src/domain/types";

/**
 * Words for the lesson page of each level. The descriptions follow the CEFR
 * scales for spoken interaction, in our own words:
 * https://rm.coe.int/chapter-3-communicative-language-activities-and-strategies/1680a084b4
 * The last step repeats the first one on purpose. See docs/CONTENT_GUIDE.md.
 */
interface LevelGuide {
  /** What someone at this level can do in a conversation. */
  can: string;
  tips: [string, string, string];
}

export const levelGuides: Record<Locale, Record<Level, LevelGuide>> = {
  EN: {
    A1: {
      can: "You can ask and answer simple questions about yourself and everyday things, if the other person speaks slowly and is happy to repeat.",
      tips: [
        "Let people answer with one word first, then add one more thing.",
        "Point, draw and use names. Nobody has to speak in full sentences yet.",
        "Read the question twice, then wait. Five quiet seconds are normal.",
      ],
    },
    A2: {
      can: "You can manage short chats about familiar things. Keeping the conversation going is the hard part, so that is what you practise here.",
      tips: [
        "Ask for two sentences instead of one: the answer, and a small detail.",
        "Teach “And you?” and “Why?” early. They keep most talks alive.",
        "Use the past in every lesson: last weekend, yesterday, this morning.",
      ],
    },
    B1: {
      can: "You can join a conversation about familiar topics without preparing, tell a story and say what you think, with some searching for words.",
      tips: [
        "Ask for a reason and an example every time.",
        "When a word is missing, describe it. Don’t stop to look it up.",
        "Let people finish. Write down two mistakes and talk about them at the end.",
      ],
    },
    B2: {
      can: "You can speak fairly easily, explain a view and defend it. The next step is to react to what your partner says, not only to the question.",
      tips: [
        "Give one person the opposite opinion and let them argue for it.",
        "Ask people to repeat the other view fairly before they disagree.",
        "Swap “good” and “bad” for more exact words as you go.",
      ],
    },
    C1: {
      can: "You can talk fluently about almost anything. What’s left is nuance: tone, doubt, humour and saying exactly as much as you mean.",
      tips: [
        "Look for the question behind the question before you answer.",
        "Ask for the strongest case against your own opinion.",
        "Say the same thing to a friend, a child and a minister. Compare the words.",
      ],
    },
  },
  PL: {
    A1: {
      can: "Umiesz zadawać proste pytania o siebie i codzienne sprawy oraz na nie odpowiadać, jeśli druga osoba mówi powoli i chętnie powtarza.",
      tips: [
        "Na początek wystarczy jedno słowo. Potem dodajcie jeszcze jedną rzecz.",
        "Pokazujcie, rysujcie i używajcie imion. Pełne zdania przyjdą później.",
        "Przeczytaj pytanie dwa razy i poczekaj. Pięć sekund ciszy to nic złego.",
      ],
    },
    A2: {
      can: "Poradzisz sobie w krótkiej rozmowie na znane tematy. Najtrudniej ją podtrzymać, dlatego tutaj ćwiczysz właśnie to.",
      tips: [
        "Proś o dwa zdania zamiast jednego: odpowiedź i mały szczegół.",
        "Wprowadź wcześnie „A ty?” i „Dlaczego?”. To one podtrzymują rozmowę.",
        "Na każdej lekcji używajcie czasu przeszłego: wczoraj, w weekend, dziś rano.",
      ],
    },
    B1: {
      can: "Bez przygotowania włączysz się w rozmowę na znane tematy, opowiesz historię i powiesz, co myślisz, choć czasem szukasz słów.",
      tips: [
        "Za każdym razem pytaj o powód i przykład.",
        "Gdy brakuje słowa, opiszcie je. Nie przerywajcie, żeby je sprawdzić.",
        "Nie przerywaj. Zapisz dwa błędy i wróćcie do nich na końcu.",
      ],
    },
    B2: {
      can: "Mówisz dość swobodnie, wyjaśniasz swoje zdanie i go bronisz. Następny krok to reagować na rozmówcę, a nie tylko na pytanie.",
      tips: [
        "Daj jednej osobie przeciwną opinię i niech jej broni.",
        "Zanim ktoś się nie zgodzi, niech uczciwie powtórzy zdanie drugiej strony.",
        "Zamieniajcie „dobry” i „zły” na dokładniejsze słowa.",
      ],
    },
    C1: {
      can: "Rozmawiasz płynnie niemal o wszystkim. Zostają niuanse: ton, wątpliwość, humor i mówienie dokładnie tyle, ile chcesz powiedzieć.",
      tips: [
        "Zanim odpowiesz, poszukaj pytania ukrytego za pytaniem.",
        "Poproś o najmocniejszy argument przeciwko własnemu zdaniu.",
        "Powiedzcie to samo przyjacielowi, dziecku i ministrowi. Porównajcie słowa.",
      ],
    },
  },
  JA: {
    A1: {
      can: "相手がゆっくり話し、くり返してくれれば、自分のことや身近なことについて、簡単な質問をしたり答えたりできます。",
      tips: [
        "まず一言で答え、そのあとで一つだけ付け足しましょう。",
        "指さす、絵をかく、名前を使う。まだ文にならなくても大丈夫です。",
        "質問は二回読んで、待ちましょう。五秒くらいの沈黙はふつうです。",
      ],
    },
    A2: {
      can: "よく知っている話題なら、短いやりとりができます。難しいのは会話を続けること。ここでは、それを練習します。",
      tips: [
        "答えを一文、くわしい情報をもう一文。二文で話してもらいましょう。",
        "「あなたは？」と「どうして？」を早めに教えると、会話が続きます。",
        "昨日、週末、今朝のことなど、毎回、過去の話を入れましょう。",
      ],
    },
    B1: {
      can: "言葉を探しながらでも、よく知っている話題なら準備なしで会話に加わり、できごとや自分の考えを話せます。",
      tips: [
        "毎回、理由と例を聞きましょう。",
        "言葉が出てこないときは、調べずに別の言い方で説明しましょう。",
        "話は最後まで聞き、気になった間違いを二つだけ、終わってから取り上げましょう。",
      ],
    },
    B2: {
      can: "かなり自然に話し、自分の意見を説明して守ることができます。次の目標は、質問だけでなく相手の話に反応することです。",
      tips: [
        "一人に反対の立場を渡して、その意見を守ってもらいましょう。",
        "反論の前に、相手の意見を公平に言い直しましょう。",
        "「いい」「悪い」を、もっと正確な言葉に置きかえてみましょう。",
      ],
    },
    C1: {
      can: "ほとんどの話題について、すらすら話せます。残るのは細かな表現。調子、迷い、ユーモア、そして言いたいことをちょうどよく伝える力です。",
      tips: [
        "答える前に、その質問の奥にある問いを探しましょう。",
        "自分の意見に対する、一番強い反論を出してもらいましょう。",
        "同じ内容を友だち、子ども、大臣に話すつもりで言い、言葉を比べましょう。",
      ],
    },
  },
};

export const levelPageCopy = {
  EN: {
    byLevel: "Lessons by level",
    heading: (level: Level) => `${level} speaking lesson`,
    title: (level: Level, name: string) => `${level} English Speaking Lesson: ${name} | Ask and Talk`,
    description: (level: Level, questions: number, activities: number) =>
      `A 30-minute ${level} English speaking lesson with ${questions} questions, ${activities} pair activities and tips for teachers. Free, no account.`,
    cta: (level: Level) => `Start with ${level} questions`,
    plan: "A 30-minute lesson",
    minutes: (n: number) => `${n} min`,
    steps: [
      "Ask each other three questions from this page. Short answers are fine.",
      "Do one pair activity. Follow the A and B cues, then swap roles.",
      "Open a topic and stay with it. Use the follow-up questions when the talk slows down.",
      "Find a new partner and answer your first three questions again. Notice how much easier it is.",
    ],
    tips: "For whoever leads the lesson",
    questions: (level: Level) => `${level} questions`,
    activities: "Pair activities",
    topics: "Topics",
    others: "Other levels",
  },
  PL: {
    byLevel: "Lekcje według poziomu",
    heading: (level: Level) => `Lekcja mówienia ${level}`,
    title: (level: Level, name: string) => `Polski ${level}, lekcja mówienia: ${name} | Ask and Talk`,
    description: (level: Level, questions: number, activities: number) =>
      `Trzydziestominutowa lekcja mówienia po polsku na poziomie ${level}. Pytania: ${questions}, ćwiczenia w parach: ${activities}, do tego wskazówki. Za darmo.`,
    cta: (level: Level) => `Zacznij od pytań ${level}`,
    plan: "Lekcja na 30 minut",
    minutes: (n: number) => `${n} min`,
    steps: [
      "Zadajcie sobie po trzy pytania z tej strony. Krótkie odpowiedzi wystarczą.",
      "Zróbcie jedno ćwiczenie w parach. Trzymajcie się ról A i B, a potem się zamieńcie.",
      "Otwórzcie temat i zostańcie przy nim. Gdy rozmowa zwalnia, sięgnijcie po pytania dodatkowe.",
      "Zmieńcie partnera i odpowiedzcie jeszcze raz na pierwsze trzy pytania. Zobaczcie, o ile jest łatwiej.",
    ],
    tips: "Dla osoby prowadzącej",
    questions: (level: Level) => `Pytania ${level}`,
    activities: "Ćwiczenia w parach",
    topics: "Tematy",
    others: "Inne poziomy",
  },
  JA: {
    byLevel: "レベル別のレッスン",
    heading: (level: Level) => `${level}の会話レッスン`,
    title: (level: Level, name: string) => `日本語会話 ${level}（${name}）30分レッスン | Ask and Talk`,
    description: (level: Level, questions: number, activities: number) =>
      `${level}レベルの日本語会話を30分で練習。質問${questions}問、ペア練習${activities}種類、進め方のヒントつき。無料、登録なしで使えます。`,
    cta: (level: Level) => `${level}の質問で始める`,
    plan: "30分のレッスン",
    minutes: (n: number) => `${n}分`,
    steps: [
      "このページの質問を三つずつ聞き合いましょう。短い答えで大丈夫です。",
      "ペア練習を一つ選び、AとBの順番どおりに進めます。終わったら役を交代しましょう。",
      "トピックを一つ開いて、じっくり話しましょう。話が止まったら追加質問を使います。",
      "相手を替えて、最初の三つの質問にもう一度答えましょう。前より楽に話せるはずです。",
    ],
    tips: "進行役の方へ",
    questions: (level: Level) => `${level}の質問`,
    activities: "ペア練習",
    topics: "トピック",
    others: "ほかのレベル",
  },
} as const;

/** Minutes for each step above. */
export const lessonMinutes = [5, 10, 10, 5] as const;
