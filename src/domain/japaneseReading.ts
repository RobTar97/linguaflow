export interface JapaneseReadingEntry {
  segments: Array<{ text: string; reading?: string }>;
  romaji: string;
}

/** As saved in src/content/japaneseReadings.json: the rōmaji, then plain text and [kanji, reading] pairs. */
export type StoredReading = [romaji: string, ...parts: Array<string | [text: string, reading: string]>];

export function readingEntry([romaji, ...parts]: StoredReading): JapaneseReadingEntry {
  return { romaji, segments: parts.map((part) => (typeof part === "string" ? { text: part } : { text: part[0], reading: part[1] })) };
}
