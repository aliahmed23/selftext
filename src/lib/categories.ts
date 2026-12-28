type Categorized = { category: string | null };

export interface CategoryOption {
  key: string;
  label: string;
  count: number;
}

export const ALL_CATEGORIES = "";
const NO_CATEGORY = "none";

/** Ignores case and stray spaces, so "AI agents" and "ai agents" are one category. */
function categoryKey(category: string | null): string {
  const name = category?.trim().toLowerCase();
  return name ? `category:${name}` : NO_CATEGORY;
}

export function categoryOptions(items: Categorized[]): CategoryOption[] {
  const options = new Map<string, CategoryOption>();
  for (const { category } of items) {
    const key = categoryKey(category);
    const existing = options.get(key);
    if (existing) existing.count++;
    else options.set(key, { key, label: category?.trim() || "No category", count: 1 });
  }
  return [...options.values()].sort((a, b) => {
    if (a.key === NO_CATEGORY) return 1;
    if (b.key === NO_CATEGORY) return -1;
    return a.label.localeCompare(b.label, undefined, { sensitivity: "base" });
  });
}

export function inCategory(item: Categorized, selected: string): boolean {
  return selected === ALL_CATEGORIES || categoryKey(item.category) === selected;
}
