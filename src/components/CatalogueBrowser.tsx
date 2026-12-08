"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PRICE_TIERS, SAREE_FABRICS, type Saree } from "@/lib/types";
import { SareeCard } from "@/components/SareeCard";
import { SareeGarmentRail } from "@/components/SareeGarmentRail";

interface CatalogueBrowserProps {
  sarees: Saree[];
  initialFabric?: string;
  initialColour?: string;
  initialPriceTier?: string;
  initialQuery?: string;
}

type SortOption = "featured" | "price-asc" | "price-desc";

export function CatalogueBrowser({
  sarees,
  initialFabric = "all",
  initialColour = "all",
  initialPriceTier = "all",
  initialQuery = "",
}: CatalogueBrowserProps) {
  const router = useRouter();
  const filterDialogRef = useRef<HTMLDialogElement>(null);

  const [fabric, setFabric] = useState(initialFabric || "all");
  const [colour, setColour] = useState(initialColour || "all");
  const [priceTier, setPriceTier] = useState(initialPriceTier || "all");
  const [query, setQuery] = useState(initialQuery || "");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [hideSoldOut, setHideSoldOut] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "rail">("grid");

  // Extract unique colour options from variants
  const availableColours = useMemo(() => {
    const map = new Map<string, string>();
    for (const saree of sarees) {
      for (const variant of saree.saree_variants ?? []) {
        if (!map.has(variant.colour_name)) {
          map.set(variant.colour_name, variant.colour_hex);
        }
      }
    }
    return Array.from(map.entries())
      .map(([name, hex]) => ({ name, hex }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [sarees]);

  const syncUrl = (next: {
    fabric?: string;
    colour?: string;
    price?: string;
    q?: string;
  }) => {
    const params = new URLSearchParams();
    const f = next.fabric ?? fabric;
    const c = next.colour ?? colour;
    const p = next.price ?? priceTier;
    const qVal = next.q ?? query;

    if (f && f !== "all") params.set("fabric", f);
    if (c && c !== "all") params.set("colour", c);
    if (p && p !== "all") params.set("price", p);
    if (qVal.trim()) params.set("q", qVal.trim());

    const qs = params.toString();
    router.replace(qs ? `/catalogue?${qs}` : "/catalogue", { scroll: false });
  };

  const filteredSarees = useMemo(() => {
    const tier =
      PRICE_TIERS.find((t) => t.id === priceTier) ?? PRICE_TIERS[0];
    const qLower = query.trim().toLowerCase();

    const list = sarees.filter((saree) => {
      if (fabric !== "all" && saree.fabric !== fabric) return false;

      if (
        colour !== "all" &&
        !(saree.saree_variants ?? []).some(
          (v) => v.colour_name.toLowerCase() === colour.toLowerCase()
        )
      ) {
        return false;
      }

      if (saree.price_inr < tier.min || saree.price_inr > tier.max) {
        return false;
      }

      if (hideSoldOut) {
        const allVariantsOut =
          saree.saree_variants.length > 0 &&
          saree.saree_variants.every((v) => v.is_sold_out);
        if (saree.is_sold_out || allVariantsOut) return false;
      }

      if (qLower) {
        const haystack = [
          saree.name,
          saree.fabric,
          saree.description,
          ...saree.saree_variants.map((v) => v.colour_name),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(qLower)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.price_inr - b.price_inr;
      if (sortBy === "price-desc") return b.price_inr - a.price_inr;
      if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
      return 0;
    });
  }, [sarees, fabric, colour, priceTier, hideSoldOut, query, sortBy]);

  const activeFilterCount =
    (fabric !== "all" ? 1 : 0) +
    (colour !== "all" ? 1 : 0) +
    (priceTier !== "all" ? 1 : 0) +
    (hideSoldOut ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const resetFilters = () => {
    setFabric("all");
    setColour("all");
    setPriceTier("all");
    setQuery("");
    setHideSoldOut(false);
    setSortBy("featured");
    router.replace("/catalogue", { scroll: false });
  };

  const renderFilterControls = (idPrefix: string) => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label
          htmlFor={`${idPrefix}-search`}
          className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#5f544d] mb-2"
        >
          Search Weave or Shade
        </label>
        <input
          id={`${idPrefix}-search`}
          type="search"
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            syncUrl({ q: val });
          }}
          placeholder="e.g. Kanjeevaram, Crimson, Zari..."
          className="w-full min-h-[44px] rounded-xl border border-[#d6c7b2] bg-[#fffdf9] px-3.5 py-2 text-sm text-[#1f1916] placeholder:text-[#8c7e73]"
        />
      </div>

      {/* Fabric */}
      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5f544d] mb-2.5">
          Fabric
        </legend>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setFabric("all");
              syncUrl({ fabric: "all" });
            }}
            aria-pressed={fabric === "all"}
            className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
              fabric === "all"
                ? "bg-[#8e1b2b] text-[#faf6f0] border-[#8e1b2b]"
                : "bg-[#fffdf9] text-[#1f1916] border-[#d6c7b2] hover:bg-[#f2eadf]"
            }`}
          >
            All Fabrics
          </button>
          {SAREE_FABRICS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setFabric(item);
                syncUrl({ fabric: item });
              }}
              aria-pressed={fabric === item}
              className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                fabric === item
                  ? "bg-[#8e1b2b] text-[#faf6f0] border-[#8e1b2b]"
                  : "bg-[#fffdf9] text-[#1f1916] border-[#d6c7b2] hover:bg-[#f2eadf]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Colour */}
      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5f544d] mb-2.5">
          Colour
        </legend>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setColour("all");
              syncUrl({ colour: "all" });
            }}
            aria-pressed={colour === "all"}
            className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
              colour === "all"
                ? "bg-[#1f1916] text-[#faf6f0] border-[#1f1916]"
                : "bg-[#fffdf9] text-[#1f1916] border-[#d6c7b2] hover:bg-[#f2eadf]"
            }`}
          >
            All Colours
          </button>
          {availableColours.map((c) => {
            const active = colour.toLowerCase() === c.name.toLowerCase();
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  setColour(c.name);
                  syncUrl({ colour: c.name });
                }}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 min-h-[38px] rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                  active
                    ? "bg-[#1f1916] text-[#faf6f0] border-[#1f1916]"
                    : "bg-[#fffdf9] text-[#1f1916] border-[#d6c7b2] hover:bg-[#f2eadf]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: c.hex }}
                />
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Price */}
      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5f544d] mb-2.5">
          Price Range
        </legend>
        <div className="flex flex-wrap gap-2">
          {PRICE_TIERS.map((tier) => {
            const active = priceTier === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => {
                  setPriceTier(tier.id);
                  syncUrl({ price: tier.id });
                }}
                aria-pressed={active}
                className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                  active
                    ? "bg-[#b68938] text-[#1f1916] font-semibold border-[#b68938]"
                    : "bg-[#fffdf9] text-[#1f1916] border-[#d6c7b2] hover:bg-[#f2eadf]"
                }`}
              >
                {tier.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Availability */}
      <div className="flex items-center gap-2.5 pt-1">
        <input
          id={`${idPrefix}-hide-sold`}
          type="checkbox"
          checked={hideSoldOut}
          onChange={(e) => setHideSoldOut(e.target.checked)}
          className="h-5 w-5 accent-[#8e1b2b] rounded"
        />
        <label
          htmlFor={`${idPrefix}-hide-sold`}
          className="text-sm font-medium text-[#1f1916]"
        >
          In-stock sarees only
        </label>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Mobile Quick Bar + Sort */}
      <search className="flex flex-col gap-3 rounded-2xl border border-[#e5dac9] bg-[#f2eadf]/60 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => filterDialogRef.current?.showModal()}
              className="lg:hidden inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1f1916]/20 bg-[#fffdf9] px-4 py-2 text-sm font-semibold text-[#1f1916] shadow-2xs"
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M4 6h16M7 12h10M10 18h4" />
              </svg>
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#8e1b2b] px-1.5 text-[11px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <p
              aria-live="polite"
              className="text-sm font-medium text-[#5f544d]"
            >
              Showing{" "}
              <strong className="text-[#1f1916]">
                {filteredSarees.length}
              </strong>{" "}
              {filteredSarees.length === 1 ? "saree" : "sarees"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div
              role="group"
              aria-label="Catalogue display mode"
              className="inline-flex rounded-full border border-[#d6c7b2] bg-[#fffdf9] p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  viewMode === "grid"
                    ? "bg-[#8e1b2b] text-white"
                    : "text-[#1f1916] hover:bg-[#f2eadf]"
                }`}
              >
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode("rail")}
                aria-pressed={viewMode === "rail"}
                className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  viewMode === "rail"
                    ? "bg-[#8e1b2b] text-white"
                    : "text-[#1f1916] hover:bg-[#f2eadf]"
                }`}
              >
                Rail View
              </button>
            </div>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[40px] rounded-full px-3 text-xs font-semibold text-[#8e1b2b] hover:bg-[#fffdf9] transition-colors"
              >
                Clear all
              </button>
            )}
            <label htmlFor="catalogue-sort" className="sr-only">
              Sort sarees
            </label>
            <select
              id="catalogue-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-h-[44px] rounded-full border border-[#d6c7b2] bg-[#fffdf9] px-4 py-2 text-sm font-medium text-[#1f1916]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Mobile horizontal fabric quick-pills */}
        <div className="lg:hidden flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setFabric("all");
              syncUrl({ fabric: "all" });
            }}
            aria-pressed={fabric === "all"}
            className={`shrink-0 min-h-[36px] rounded-full px-3.5 py-1 text-xs font-medium border ${
              fabric === "all"
                ? "bg-[#8e1b2b] text-white border-[#8e1b2b]"
                : "bg-[#fffdf9] text-[#1f1916] border-[#d6c7b2]"
            }`}
          >
            All
          </button>
          {SAREE_FABRICS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setFabric(item);
                syncUrl({ fabric: item });
              }}
              aria-pressed={fabric === item}
              className={`shrink-0 min-h-[36px] rounded-full px-3.5 py-1 text-xs font-medium border ${
                fabric === item
                  ? "bg-[#8e1b2b] text-white border-[#8e1b2b]"
                  : "bg-[#fffdf9] text-[#1f1916] border-[#d6c7b2]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </search>

      {/* Mobile Native Filter Dialog */}
      <dialog
        ref={filterDialogRef}
        aria-labelledby="mobile-filter-title"
        className="m-auto w-[min(94dvw,28rem)] max-h-[88dvh] rounded-3xl border border-[#e5dac9] bg-[#faf6f0] p-0 shadow-2xl backdrop:bg-black/45"
      >
        <div className="flex items-center justify-between border-b border-[#e5dac9] px-5 py-4">
          <h2
            id="mobile-filter-title"
            className="font-serif text-2xl font-semibold text-[#1f1916]"
          >
            Filter Collection
          </h2>
          <button
            type="button"
            onClick={() => filterDialogRef.current?.close()}
            aria-label="Close filters"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d6c7b2] bg-[#fffdf9] text-[#1f1916]"
          >
            ✕
          </button>
        </div>
        <div className="overflow-y-auto p-5 max-h-[65dvh]">
          {renderFilterControls("mobile")}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#e5dac9] bg-[#f2eadf]/70 px-5 py-3.5">
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[44px] px-4 text-sm font-semibold text-[#8e1b2b]"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => filterDialogRef.current?.close()}
            className="min-h-[44px] flex-1 rounded-full bg-[#8e1b2b] px-5 py-2.5 text-sm font-semibold text-white"
          >
            View {filteredSarees.length} Sarees
          </button>
        </div>
      </dialog>

      {/* Desktop Sidebar + Grid */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <aside
          aria-label="Catalogue filters"
          className="hidden lg:block lg:col-span-3 rounded-2xl border border-[#e5dac9] bg-[#fffdf9] p-5 sticky top-24"
        >
          {renderFilterControls("desktop")}
        </aside>

        <div className="lg:col-span-9">
          {filteredSarees.length > 0 ? (
            viewMode === "rail" ? (
              <SareeGarmentRail sarees={filteredSarees} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredSarees.map((saree, idx) => (
                  <SareeCard
                    key={saree.id}
                    saree={saree}
                    priority={idx < 2}
                    initialColour={colour !== "all" ? colour : undefined}
                  />
                ))}
              </div>
            )
          ) : (
            <div className="rounded-3xl border border-[#e5dac9] bg-[#fffdf9] p-10 text-center space-y-3">
              <p className="font-serif text-2xl font-semibold text-[#1f1916]">
                No sarees match these filters
              </p>
              <p className="text-sm text-[#5f544d] max-w-md mx-auto">
                Try clearing your colour or price range selection to see more
                handwoven sarees from our collection.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#8e1b2b] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#6d1320]"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
