import { CategorySlug, CategoryFilter } from "./types";

export interface CategoryDefinition {
  slug: CategorySlug;
  label: string;
  defaultFolder: string;
  subcategories: string[];
}

export const CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  {
    slug: "trays",
    label: "Trays",
    defaultFolder: "trays",
    subcategories: ["Vanity Platters", "Vanity Trays", "Vanity Sets", "Bath & Vanity Sets"],
  },
  {
    slug: "coasters",
    label: "Coasters",
    defaultFolder: "coasters",
    subcategories: ["Geode Coasters", "Botanical Coasters"],
  },
  {
    slug: "botanicals",
    label: "Botanicals",
    defaultFolder: "bookmarks",
    subcategories: ["Bookmarks", "Keychains", "Candle Holders", "Evening Clutches"],
  },
  {
    slug: "clocks-art",
    label: "Clocks & Art",
    defaultFolder: "clocks",
    subcategories: ["Wall Clocks", "Wall Mirrors & Art"],
  },
  {
    slug: "jewelry",
    label: "Jewelry",
    defaultFolder: "jewellery",
    subcategories: ["Earrings", "Bangles & Cuffs", "Necklaces", "Ring Cones & Dishes"],
  },
];

export const CATEGORY_CHIPS: { slug: CategoryFilter; label: string }[] = [
  { slug: "all", label: "All" },
  ...CATEGORY_DEFINITIONS.map((c) => ({ slug: c.slug, label: c.label })),
];

export const PICTURE_FOLDERS = [
  "trays",
  "coasters",
  "bookmarks",
  "keychain",
  "candles",
  "bags",
  "clocks",
  "mirrors",
  "jewellery",
  "dish",
  "botanicals",
  "clocks-art",
  "jewelry",
] as const;

export function getCategoryLabel(slug: CategoryFilter): string {
  if (slug === "all") return "All";
  return CATEGORY_DEFINITIONS.find((c) => c.slug === slug)?.label ?? slug;
}

export function normalizeCategoryParam(raw: string | null): CategoryFilter {
  if (!raw) return "all";
  const lower = raw.trim().toLowerCase();
  if (!lower || lower === "all") return "all";
  const exact = CATEGORY_DEFINITIONS.find((c) => c.slug === lower);
  if (exact) return exact.slug;

  // Map legacy category query strings gracefully
  if (lower.includes("tray")) return "trays";
  if (lower.includes("coaster")) return "coasters";
  if (lower.includes("clock") || lower.includes("art") || lower.includes("mirror")) return "clocks-art";
  if (lower.includes("jewel") || lower.includes("dish") || lower.includes("ring")) return "jewelry";
  if (lower.includes("botanical") || lower.includes("bookmark") || lower.includes("keychain")) return "botanicals";

  // Allow newly created database category slugs directly
  return lower;
}
