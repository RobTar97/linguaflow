import type { Category } from "../domain/types";

/** One flat backdrop per category, in the app and on the public pages. */
export const tints: Record<Category, number> = {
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

export function categoryTint(category: Category) {
  return `var(--tint-${tints[category] ?? 5})`;
}
