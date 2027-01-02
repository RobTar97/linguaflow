export interface JapaneseReadingEntry {
  segments: Array<{ text: string; reading?: string }>;
  romaji: string;
}

/** As saved in src/content/japaneseReadings.json: the rōmaji, then plain text and [kanji, reading] pairs. */
export type StoredReading = [romaji: string, ...parts: Array<string | [text: string, reading: string]>];

/**
 * Groups each kanji word with the kana after it, so a line breaks between phrases
 * and never leaves “か？” alone. Browsers stop doing this themselves around furigana.
 */
export function readingPhrases(segments: JapaneseReadingEntry["segments"]) {
  const phrases: JapaneseReadingEntry["segments"][] = [];
  segments.forEach((segment, index) => {
    if (index === 0 || (segment.reading && !segments[index - 1].reading)) phrases.push([segment]);
    else phrases[phrases.length - 1].push(segment);
  });
  return phrases.map((parts) => ({ parts, whole: parts.reduce((length, part) => length + part.text.length, 0) <= 12 }));
}

export function readingEntry([romaji, ...parts]: StoredReading): JapaneseReadingEntry {
  return { romaji, segments: parts.map((part) => (typeof part === "string" ? { text: part } : { text: part[0], reading: part[1] })) };
}
