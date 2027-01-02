import type { CSSProperties, SyntheticEvent } from "react";
import type { Category, Locale, Topic } from "../domain/types";
import { categoryTint, tints } from "./categoryTint";

function tint(category: Category) {
  return { "--tint": categoryTint(category) } as CSSProperties;
}

/** Offline, a picture nobody has seen yet leaves its flat color instead of a broken icon. */
function keepTint({ currentTarget }: SyntheticEvent<HTMLImageElement>) {
  currentTarget.onerror = null;
  currentTarget.src = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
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
      onError={keepTint}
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
      onError={keepTint}
    />
  );
}
