"use client";
import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { COLOR_SWATCHES, OCCASIONS } from "@/lib/catalog-filters";
import {
  AvailabilityFilter,
  BadgeFilter,
  CategoryFilter,
  CategoryItem,
  FilterState,
  Product,
  SortOption,
} from "@/lib/types";
import {
  DEFAULT_FILTERS,
  DEFAULT_MAX_PRICE,
  DEFAULT_MIN_PRICE,
  buildSearchParamsFromFilters,
  filterAndSortProducts,
  parseFiltersFromSearchParams,
} from "@/lib/filters";
import { formatPKR } from "@/lib/pricing";
import ProductCard from "@/components/store/ProductCard";
import Modal from "@/components/ui/Modal";
import {
  HiAdjustments,
  HiSearch,
  HiX,
  HiSortDescending,
  HiCheck,
} from "react-icons/hi";
import { motion, AnimatePresence } from "framer-motion";
import CheckoutModal from "@/components/store/CheckoutModal";

export default function ProductListingClient({
  products,
  categories,
}: {
  products: Product[];
  categories: CategoryItem[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const filters = useMemo(
    () => parseFiltersFromSearchParams(new URLSearchParams(searchParams.toString())),
    [searchParams]
  );

  const categoryChips = useMemo(
    () => [
      { slug: "all", label: "All" },
      ...categories.map((c) => ({ slug: c.slug, label: c.name })),
    ],
    [categories]
  );

  const [showDesktopFilters, setShowDesktopFilters] = useState(false);
  const [showMobileSheet, setShowMobileSheet] = useState(false);
  const [draftFilters, setDraftFilters] = useState<FilterState>(filters);
  const [searchOverride, setSearchOverride] = useState<string | null>(null);

  const searchDraft = searchOverride ?? filters.searchQuery;

  const commitFilters = (next: FilterState) => {
    const query = buildSearchParamsFromFilters(next).toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  // Debounce text search into URL params
  useEffect(() => {
    if (searchOverride === null || searchOverride === filters.searchQuery) return;
    const timer = setTimeout(() => {
      commitFilters({ ...filters, searchQuery: searchOverride });
      setSearchOverride(null);
    }, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchOverride]);

  const filtered = useMemo(
    () => filterAndSortProducts(products, filters),
    [products, filters]
  );

  const toggleMulti = <T extends string>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

  const clearAllFilters = () => {
    setSearchOverride(null);
    commitFilters(DEFAULT_FILTERS);
  };

  const activeChips = useMemo(() => {
    const chips: { id: string; label: string; onRemove: () => void }[] = [];

    if (filters.searchQuery.trim()) {
      chips.push({
        id: "q",
        label: `Search: "${filters.searchQuery.trim()}"`,
        onRemove: () => {
          setSearchOverride(null);
          commitFilters({ ...filters, searchQuery: "" });
        },
      });
    }
    if (filters.category !== "all") {
      const catLabel =
        categoryChips.find((c) => c.slug === filters.category)?.label || filters.category;
      chips.push({
        id: `cat-${filters.category}`,
        label: `Category: ${catLabel}`,
        onRemove: () => commitFilters({ ...filters, category: "all" }),
      });
    }
    if (filters.minPrice > DEFAULT_MIN_PRICE || filters.maxPrice < DEFAULT_MAX_PRICE) {
      chips.push({
        id: "price",
        label: `${formatPKR(filters.minPrice)} – ${formatPKR(filters.maxPrice)}`,
        onRemove: () =>
          commitFilters({
            ...filters,
            minPrice: DEFAULT_MIN_PRICE,
            maxPrice: DEFAULT_MAX_PRICE,
          }),
      });
    }
    for (const hex of filters.selectedColors) {
      const swatch = COLOR_SWATCHES.find((s) => s.hex.toLowerCase() === hex);
      chips.push({
        id: `color-${hex}`,
        label: `Colour: ${swatch?.name || hex}`,
        onRemove: () =>
          commitFilters({
            ...filters,
            selectedColors: filters.selectedColors.filter((c) => c !== hex),
          }),
      });
    }
    for (const badge of filters.selectedBadges) {
      chips.push({
        id: `badge-${badge}`,
        label: badge === "new" ? "New Arrival" : "Bestseller",
        onRemove: () =>
          commitFilters({
            ...filters,
            selectedBadges: filters.selectedBadges.filter((b) => b !== badge),
          }),
      });
    }
    for (const avail of filters.selectedAvailability) {
      chips.push({
        id: `avail-${avail}`,
        label: avail === "ready-made" ? "Ready-Made" : "Customizable",
        onRemove: () =>
          commitFilters({
            ...filters,
            selectedAvailability: filters.selectedAvailability.filter((a) => a !== avail),
          }),
      });
    }
    if (filters.selectedOccasion) {
      chips.push({
        id: `occ-${filters.selectedOccasion}`,
        label: `Occasion: ${filters.selectedOccasion}`,
        onRemove: () => commitFilters({ ...filters, selectedOccasion: null }),
      });
    }

    return chips;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, categoryChips]);

  const activeFilterCount = activeChips.length;

  const renderAdvancedFilterGroups = (
    state: FilterState,
    onChange: (updater: (prev: FilterState) => FilterState) => void
  ) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
      {/* Price Range */}
      <div>
        <h4 className="text-xs font-semibold text-[#1d4b47] uppercase tracking-wider mb-3">
          Price Range
        </h4>
        <p className="text-xs font-medium text-[#232220] mb-2">
          {formatPKR(state.minPrice)} – {formatPKR(state.maxPrice)}
        </p>
        <div className="flex flex-col gap-2">
          <label htmlFor="filter-min-price" className="text-[11px] text-[#736d65]">
            Min ({formatPKR(state.minPrice)})
          </label>
          <input
            id="filter-min-price"
            type="range"
            min={DEFAULT_MIN_PRICE}
            max={DEFAULT_MAX_PRICE}
            step={250}
            value={state.minPrice}
            onChange={(e) => {
              const val = Number(e.target.value);
              onChange((prev) => ({
                ...prev,
                minPrice: Math.min(val, prev.maxPrice),
              }));
            }}
            className="w-full accent-[#1d4b47] cursor-pointer"
          />
          <label htmlFor="filter-max-price" className="text-[11px] text-[#736d65]">
            Max ({formatPKR(state.maxPrice)})
          </label>
          <input
            id="filter-max-price"
            type="range"
            min={DEFAULT_MIN_PRICE}
            max={DEFAULT_MAX_PRICE}
            step={250}
            value={state.maxPrice}
            onChange={(e) => {
              const val = Number(e.target.value);
              onChange((prev) => ({
                ...prev,
                maxPrice: Math.max(val, prev.minPrice),
              }));
            }}
            className="w-full accent-[#1d4b47] cursor-pointer"
          />
        </div>
      </div>

      {/* Colors (Multi-select) */}
      <div>
        <h4 className="text-xs font-semibold text-[#1d4b47] uppercase tracking-wider mb-3">
          Colour Palette
        </h4>
        <div className="flex flex-wrap gap-2">
          {COLOR_SWATCHES.map((swatch) => {
            const hexLower = swatch.hex.toLowerCase();
            const isSelected = state.selectedColors.includes(hexLower);
            return (
              <button
                key={swatch.hex}
                type="button"
                aria-label={swatch.name}
                aria-pressed={isSelected}
                title={swatch.name}
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    selectedColors: toggleMulti(prev.selectedColors, hexLower),
                  }))
                }
                className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#a97f43] scale-110 shadow-md ring-2 ring-[#a97f43]/30"
                    : "border-[#c98f86]/30 hover:border-[#a97f43] hover:scale-105"
                }`}
                style={{ backgroundColor: swatch.hex }}
              >
                {isSelected && (
                  <HiCheck
                    className={`w-4 h-4 ${
                      hexLower === "#f6efe4" || hexLower === "#dfbf83"
                        ? "text-[#1d4b47]"
                        : "text-white"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Badges (Multi-select) */}
      <div>
        <h4 className="text-xs font-semibold text-[#1d4b47] uppercase tracking-wider mb-3">
          Highlights
        </h4>
        <div className="flex flex-col gap-2">
          {(
            [
              { id: "new", label: "New" },
              { id: "bestseller", label: "Bestseller" },
            ] as { id: BadgeFilter; label: string }[]
          ).map((b) => {
            const active = state.selectedBadges.includes(b.id);
            return (
              <button
                key={b.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    selectedBadges: toggleMulti(prev.selectedBadges, b.id),
                  }))
                }
                className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1d4b47] text-[#f6efe4] border-[#1d4b47] font-semibold"
                    : "bg-[#fdfaf6] text-[#736d65] border-[#c98f86]/20 hover:bg-[#f6efe4]"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded border flex items-center justify-center ${
                    active ? "bg-[#dfbf83] border-[#dfbf83] text-[#1d4b47]" : "border-[#c98f86]/50"
                  }`}
                >
                  {active && <HiCheck className="w-3 h-3" />}
                </span>
                {b.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ready-made vs Customizable (Multi-select) */}
      <div>
        <h4 className="text-xs font-semibold text-[#1d4b47] uppercase tracking-wider mb-3">
          Availability
        </h4>
        <div className="flex flex-col gap-2">
          {(
            [
              { id: "ready-made", label: "Ready-Made" },
              { id: "customizable", label: "Customizable" },
            ] as { id: AvailabilityFilter; label: string }[]
          ).map((item) => {
            const active = state.selectedAvailability.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    selectedAvailability: toggleMulti(prev.selectedAvailability, item.id),
                  }))
                }
                className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1d4b47] text-[#f6efe4] border-[#1d4b47] font-semibold"
                    : "bg-[#fdfaf6] text-[#736d65] border-[#c98f86]/20 hover:bg-[#f6efe4]"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded border flex items-center justify-center ${
                    active ? "bg-[#dfbf83] border-[#dfbf83] text-[#1d4b47]" : "border-[#c98f86]/50"
                  }`}
                >
                  {active && <HiCheck className="w-3 h-3" />}
                </span>
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Occasion */}
      <div>
        <h4 className="text-xs font-semibold text-[#1d4b47] uppercase tracking-wider mb-3">
          Occasion
        </h4>
        <div className="flex flex-col gap-1.5">
          {OCCASIONS.map((occ) => {
            const isAll = occ === "All Occasions";
            const active =
              (isAll && !state.selectedOccasion) || state.selectedOccasion === occ;
            return (
              <button
                key={occ}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    selectedOccasion: isAll ? null : occ,
                  }))
                }
                className={`text-left text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1d4b47] text-[#f6efe4] font-semibold"
                    : "text-[#736d65] hover:bg-[#f6efe4]"
                }`}
              >
                {occ}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="min-h-screen bg-[#fdfaf6]">
        {/* Page Header */}
        <div className="bg-gradient-to-b from-[#f6efe4] to-[#fdfaf6] py-14 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <span className="text-xs uppercase tracking-[0.25em] text-[#87622c] font-semibold">
              Handcrafted Collection
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#1d4b47] mt-2 mb-3">
              Shop the Full Collection
            </h1>
            <p className="text-[#736d65] max-w-xl mx-auto text-sm">
              {products.length} artisan-poured pieces — each unique, each made with intention.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
          {/* Toolbar */}
          <search className="flex flex-wrap gap-3 items-center justify-between py-5 border-b border-[#c98f86]/15 mb-5">
            <div className="relative flex-1 min-w-48 max-w-xs">
              <label htmlFor="collection-search" className="sr-only">
                Search pieces
              </label>
              <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a97f43]" />
              <input
                id="collection-search"
                type="search"
                value={searchDraft}
                onChange={(e) => setSearchOverride(e.target.value)}
                placeholder="Search pieces..."
                className="w-full pl-9 pr-8 py-2.5 bg-white border border-[#c98f86]/25 rounded-xl text-sm text-[#232220] placeholder-[#736d65]/60"
              />
              {searchDraft && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchOverride(null);
                    commitFilters({ ...filters, searchQuery: "" });
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#736d65] hover:text-[#1d4b47] cursor-pointer"
                >
                  <HiX className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                type="button"
                aria-expanded={showDesktopFilters}
                onClick={() => setShowDesktopFilters((v) => !v)}
                className={`hidden md:flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                  showDesktopFilters || activeFilterCount > 0
                    ? "bg-[#1d4b47] text-[#f6efe4] border-[#1d4b47]"
                    : "bg-white text-[#736d65] border-[#c98f86]/25 hover:bg-[#f6efe4]"
                }`}
              >
                <HiAdjustments className="w-4 h-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-[#dfbf83] text-[#1d4b47] text-[10px] font-bold flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setDraftFilters(filters);
                  setShowMobileSheet(true);
                }}
                className={`flex md:hidden items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                  activeFilterCount > 0
                    ? "bg-[#1d4b47] text-[#f6efe4] border-[#1d4b47]"
                    : "bg-white text-[#736d65] border-[#c98f86]/25 hover:bg-[#f6efe4]"
                }`}
              >
                <HiAdjustments className="w-4 h-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-[#dfbf83] text-[#1d4b47] text-[10px] font-bold flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-2">
                <HiSortDescending className="w-4 h-4 text-[#a97f43]" />
                <label htmlFor="collection-sort" className="sr-only">
                  Sort pieces
                </label>
                <select
                  id="collection-sort"
                  value={filters.sortBy}
                  onChange={(e) =>
                    commitFilters({
                      ...filters,
                      sortBy: e.target.value as SortOption,
                    })
                  }
                  className="text-sm border border-[#c98f86]/25 rounded-xl px-3 py-2.5 bg-white text-[#232220] cursor-pointer"
                >
                  <option value="popular">Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>
          </search>

          {/* Desktop Filter Panel */}
          <AnimatePresence>
            {showDesktopFilters && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="hidden md:block mb-6"
              >
                <div className="bg-white rounded-2xl border border-[#c98f86]/20 p-6">
                  {renderAdvancedFilterGroups(filters, (updater) =>
                    commitFilters(updater(filters))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Dynamic Category Chips Row */}
          <div
            className="flex gap-2 overflow-x-auto pb-2 mb-4 sm:flex-wrap"
            role="group"
            aria-label="Filter by category"
          >
            {categoryChips.map((cat) => {
              const isSelected = filters.category === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    commitFilters({
                      ...filters,
                      category: cat.slug as CategoryFilter,
                    })
                  }
                  className={`px-4 py-2 rounded-full text-xs font-semibold border whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-[#1d4b47] text-[#f6efe4] border-[#1d4b47] shadow-sm"
                      : "bg-white text-[#736d65] border-[#c98f86]/25 hover:bg-[#f6efe4] hover:border-[#c98f86]/40"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Count + Active Filter Chips + Clear All */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <p className="text-sm font-medium text-[#736d65]" aria-live="polite">
              Showing {filtered.length} piece{filtered.length === 1 ? "" : "s"}
            </p>

            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f6efe4] border border-[#c98f86]/30 text-xs font-medium text-[#1d4b47] hover:bg-[#eee4d4] transition-colors cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <HiX className="w-3.5 h-3.5 text-[#a97f43]" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-semibold text-[#a86c63] hover:text-[#1d4b47] underline underline-offset-2 px-2 py-1 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Products Grid */}
          {filtered.length === 0 ? (
            <div className="text-center py-20 px-4 bg-white rounded-3xl border border-[#c98f86]/15">
              <div className="w-16 h-16 rounded-full bg-[#f6efe4] flex items-center justify-center mx-auto mb-4">
                <HiSearch className="w-7 h-7 text-[#a97f43]" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#1d4b47] mb-2">
                No pieces match these filters
              </h2>
              <p className="text-sm text-[#736d65] mb-6">
                Try clearing one or more filters to explore the rest of our collection.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-2 bg-[#1d4b47] text-[#f6efe4] px-6 py-3 rounded-full text-sm font-semibold hover:bg-[#123330] transition-colors cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                {filtered.map((product) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Sheet via shared Modal */}
      <Modal
        isOpen={showMobileSheet}
        onClose={() => setShowMobileSheet(false)}
        variant="bottom-sheet"
        title="Filter Collection"
      >
        <div className="px-6 py-5">
          {renderAdvancedFilterGroups(draftFilters, setDraftFilters)}
        </div>
        <div className="sticky bottom-0 px-6 py-4 border-t border-[#c98f86]/20 bg-white flex gap-3">
          <button
            type="button"
            onClick={() => setDraftFilters(DEFAULT_FILTERS)}
            className="flex-1 py-3 rounded-xl border border-[#c98f86]/30 text-sm font-semibold text-[#736d65] hover:bg-[#f6efe4] cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              commitFilters(draftFilters);
              setShowMobileSheet(false);
            }}
            className="flex-1 py-3 rounded-xl bg-[#1d4b47] text-[#f6efe4] text-sm font-bold hover:bg-[#123330] cursor-pointer"
          >
            Apply Filters
          </button>
        </div>
      </Modal>

      <CheckoutModal />
    </>
  );
}
