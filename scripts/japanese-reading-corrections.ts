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
  // Clock times and minutes.
  { text: "四時", reading: "よじ", after: /^(?!間)/u },
  { text: "七時", reading: "しちじ" },
  { text: "九時", reading: "くじ" },
  { text: "二十分", reading: "にじゅっぷん" },
  { text: "十分", reading: "じゅっぷん", after: /^(だけ|後|くらい|ほど|間)/u },
  { text: "六分", reading: "ろっぷん" },
  { text: "分", reading: "ぷん", before: /[134680]$/u, after: /^(?!の)/u },
  // Readings that depend on context.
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
