/**
 * Reviewed readings that override the dictionary in generate-japanese-readings.ts.
 *
 * The analyzer reads each token on its own, so it misses counters (二人 is
 * ふたり, not に・にん) and words whose reading depends on the sentence. The
 * first match wins: keep longer or more specific entries above shorter ones.
 * `before` and `after` test the text on either side of the match.
 */
export const corrections: Array<{ text: string; reading: string; before?: RegExp; after?: RegExp }> = [
  // People, days and objects with irregular counters.
  { text: "二人", reading: "ふたり", before: /(^|[^十])$/u },
  { text: "一人", reading: "ひとり", before: /(^|[^十])$/u },
  { text: "二日間", reading: "ふつかかん", before: /(^|[^十])$/u },
  { text: "二日", reading: "ふつか", before: /(^|[^十])$/u },
  { text: "一か月", reading: "いっかげつ" },
  { text: "一箱", reading: "ひとはこ" },
  { text: "一行", reading: "いちぎょう" },
  { text: "一回", reading: "いっかい" },
  { text: "一本", reading: "いっぽん" },
  { text: "六本", reading: "ろっぽん" },
  { text: "何本", reading: "なんぼん" },
  { text: "何色", reading: "なにいろ" },
  { text: "一杯", reading: "いっぱい" },
  { text: "十歳", reading: "じゅっさい" },
  // Clock times and minutes.
  { text: "四時", reading: "よじ", after: /^(?!間)/u },
  { text: "七時", reading: "しちじ" },
  { text: "九時", reading: "くじ" },
  { text: "二十分", reading: "にじゅっぷん" },
  { text: "十分間", reading: "じゅっぷんかん" },
  { text: "十分", reading: "じゅっぷん", after: /^(だけ|後|くらい|ほど|間|遅)/u },
  { text: "六分", reading: "ろっぷん" },
  { text: "分", reading: "ぷん", before: /[134680]$/u, after: /^(?!の)/u },
  // Readings that depend on context.
  { text: "何", reading: "なん", after: /^(です|だ|でも|曜日|人|度|年|日|回|分|時|枚|と|て|の)/u },
  { text: "何で", reading: "なにで", after: /^(代わり|分かる)/u },
  { text: "開ける", reading: "ひらける", before: /道が$/u },
  { text: "間", reading: "あいだ", before: /棚の$/u },
  { text: "紙", reading: "がみ", before: /はり$/u },
  { text: "食感", reading: "しょっかん" },
  { text: "話", reading: "はなし", before: /あと$/u },
  { text: "弾ける", reading: "ひける" },
  { text: "辛い", reading: "からい" },
  { text: "料理人", reading: "りょうりにん" },
  { text: "木の下", reading: "きのした" },
  { text: "下", reading: "した", before: /(の|^)$/u },
  { text: "後", reading: "あと", before: /(の|た)$/u },
  { text: "手", reading: "て", after: /^を/u },
  { text: "方", reading: "かた", before: /宿泊の$/u },
  { text: "角", reading: "かど", after: /^を/u },
  { text: "市場", reading: "いちば", after: /^(を通|から地域)/u },
  { text: "来ら", reading: "こら", after: /^れ/u },
  { text: "描い", reading: "かい" },
  { text: "日かげ", reading: "ひかげ" },
  { text: "入り口", reading: "いりぐち" },
  { text: "預け", reading: "あずけ" },
];
