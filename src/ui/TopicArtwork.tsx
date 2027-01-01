import type { CSSProperties } from "react";
import type { Category, Locale, Topic } from "../domain/types";

const tints: Record<Category, number> = {
  "Daily Life": 1,
  "Work & Career": 5,
  "Travel & Culture": 4,
  "People & Relationships": 3,
  Technology: 5,
  "Health & Wellness": 6,
  Education: 2,
  Environment: 6,
  "Food & Cooking": 1,
  "Arts & Media": 3,
  "Science & Nature": 4,
  "Society & Ideas": 2,
};

function tint(category: Category) {
  return { "--tint": `var(--tint-${tints[category] ?? 5})` } as CSSProperties;
}

export function TopicArtwork({ topic, locale, large = false }: { topic: Topic; locale: Locale; large?: boolean }) {
  const artwork = topic.artwork;
  const pack = artwork?.kind === "asset" && artwork.objectUrl;
  const index = artwork?.kind === "atlas" ? artwork.index : topic.artIndex;
  const atlas = (artwork?.kind === "atlas" ? artwork.atlas : topic.atlas) ?? 1;
  return (
    <img
      className={`topic-art${pack ? " pack-topic-art" : ""}${large ? " is-large" : ""}`}
      src={pack || `/images/topics/art-${atlas}-${index}.webp`}
      alt={topic.title[locale]}
      style={tint(topic.category)}
      loading="lazy"
      decoding="async"
    />
  );
}

export function CategoryArtwork({ category }: { category: Category }) {
  const index = Object.keys(tints).indexOf(category);
  return (
    <img
      className="category-art"
      src={`/images/topics/category-${index}.webp`}
      alt=""
      style={tint(category)}
      loading="lazy"
      decoding="async"
    />
  );
}
