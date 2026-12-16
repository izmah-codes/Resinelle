import {
  AvailabilityFilter,
  BadgeFilter,
  FilterState,
  Product,
  SortOption,
} from "./types";
import { normalizeCategoryParam } from "./categories";
import { toSafeNumber } from "./pricing";

export const DEFAULT_MIN_PRICE = 1000;
export const DEFAULT_MAX_PRICE = 10000;

export const DEFAULT_FILTERS: FilterState = {
  searchQuery: "",
  category: "all",
  minPrice: DEFAULT_MIN_PRICE,
  maxPrice: DEFAULT_MAX_PRICE,
  selectedColors: [],
  selectedBadges: [],
  selectedAvailability: [],
  selectedOccasion: null,
  sortBy: "popular",
};

function parseList(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseFiltersFromSearchParams(params: URLSearchParams): FilterState {
  const minRaw = toSafeNumber(params.get("minPrice"), DEFAULT_MIN_PRICE);
  const maxRaw = toSafeNumber(params.get("maxPrice"), DEFAULT_MAX_PRICE);
  const minPrice = Math.max(DEFAULT_MIN_PRICE, Math.min(DEFAULT_MAX_PRICE, minRaw));
  const maxPrice = Math.max(minPrice, Math.min(DEFAULT_MAX_PRICE, maxRaw));

  const rawColors = parseList(params.get("colors")).map((c) => c.toLowerCase());
  const rawBadges = parseList(params.get("badges"))
    .map((b) => b.toLowerCase())
    .filter((b): b is BadgeFilter => b === "new" || b === "bestseller");
  const rawAvailability = parseList(params.get("type"))
    .map((t) => t.toLowerCase())
    .filter((t): t is AvailabilityFilter => t === "ready-made" || t === "customizable");

  const rawSort = (params.get("sort") || "popular").toLowerCase();
  const sortBy: SortOption =
    rawSort === "price-asc" ||
    rawSort === "price-desc" ||
    rawSort === "newest" ||
    rawSort === "popular"
      ? rawSort
      : "popular";

  const occasionRaw = params.get("occasion");

  return {
    searchQuery: params.get("q") || "",
    category: normalizeCategoryParam(params.get("category")),
    minPrice,
    maxPrice,
    selectedColors: rawColors,
    selectedBadges: rawBadges,
    selectedAvailability: rawAvailability,
    selectedOccasion:
      occasionRaw && occasionRaw !== "All Occasions" ? occasionRaw : null,
    sortBy,
  };
}

export function buildSearchParamsFromFilters(filters: FilterState): URLSearchParams {
  const next = new URLSearchParams();
  if (filters.searchQuery.trim()) next.set("q", filters.searchQuery.trim());
  if (filters.category !== "all") next.set("category", filters.category);
  if (filters.minPrice > DEFAULT_MIN_PRICE) next.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice < DEFAULT_MAX_PRICE) next.set("maxPrice", String(filters.maxPrice));
  if (filters.selectedColors.length > 0) {
    next.set("colors", filters.selectedColors.join(","));
  }
  if (filters.selectedBadges.length > 0) {
    next.set("badges", filters.selectedBadges.join(","));
  }
  if (filters.selectedAvailability.length > 0) {
    next.set("type", filters.selectedAvailability.join(","));
  }
  if (filters.selectedOccasion && filters.selectedOccasion !== "All Occasions") {
    next.set("occasion", filters.selectedOccasion);
  }
  if (filters.sortBy !== "popular") {
    next.set("sort", filters.sortBy);
  }
  return next;
}

export function filterAndSortProducts(
  products: Product[],
  filters: FilterState
): Product[] {
  const query = filters.searchQuery.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (query) {
      const matchesText =
        p.name.toLowerCase().includes(query) ||
        p.tagline.toLowerCase().includes(query) ||
        p.subcategory.toLowerCase().includes(query) ||
        p.colorName.toLowerCase().includes(query) ||
        p.tags.some((t) => t.toLowerCase().includes(query));
      if (!matchesText) return false;
    }

    // Category slug exact match (AND)
    if (filters.category !== "all" && p.category !== filters.category) {
      return false;
    }

    // Numeric price range (AND)
    const numericPrice = toSafeNumber(p.price, 0);
    if (numericPrice < filters.minPrice || numericPrice > filters.maxPrice) {
      return false;
    }

    // Multi-select colour (OR within group)
    if (filters.selectedColors.length > 0) {
      const productHex = p.colorHex.toLowerCase();
      if (!filters.selectedColors.includes(productHex)) {
        return false;
      }
    }

    // Multi-select badge (OR within group)
    if (filters.selectedBadges.length > 0) {
      const matchesBadge =
        (filters.selectedBadges.includes("new") && Boolean(p.isNewArrival)) ||
        (filters.selectedBadges.includes("bestseller") && Boolean(p.isBestseller));
      if (!matchesBadge) return false;
    }

    // Multi-select ready-made vs customizable (OR within group)
    if (filters.selectedAvailability.length > 0) {
      const isReadyMade = p.stockStatus === "In Stock";
      const isCustomizable = p.stockStatus === "Made to Order" || Boolean(p.isCustomizable);
      const matchesAvailability =
        (filters.selectedAvailability.includes("ready-made") && isReadyMade) ||
        (filters.selectedAvailability.includes("customizable") && isCustomizable);
      if (!matchesAvailability) return false;
    }

    // Occasion (AND)
    if (filters.selectedOccasion && filters.selectedOccasion !== "All Occasions") {
      if (p.occasion.toLowerCase() !== filters.selectedOccasion.toLowerCase()) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case "price-asc":
      sorted.sort((a, b) => toSafeNumber(a.price) - toSafeNumber(b.price));
      break;
    case "price-desc":
      sorted.sort((a, b) => toSafeNumber(b.price) - toSafeNumber(a.price));
      break;
    case "newest":
      sorted.sort((a, b) => {
        const aNew = a.isNewArrival ? 1 : 0;
        const bNew = b.isNewArrival ? 1 : 0;
        if (bNew !== aNew) return bNew - aNew;
        return b.id.localeCompare(a.id);
      });
      break;
    case "popular":
    default:
      sorted.sort((a, b) => {
        const aBest = a.isBestseller ? 1 : 0;
        const bBest = b.isBestseller ? 1 : 0;
        if (bBest !== aBest) return bBest - aBest;
        if (b.reviewsCount !== a.reviewsCount) return b.reviewsCount - a.reviewsCount;
        return b.rating - a.rating;
      });
      break;
  }

  return sorted;
}
