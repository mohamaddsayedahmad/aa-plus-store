"use client";

import { useState, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import ProductCard from "@/components/product/ProductCard";
import { getEffectivePrice } from "@/lib/salePrice";
import type { Product, Brand, ProductCategory, ProductSize } from "@/types";

interface ShopClientProps {
  products: Product[];
  brands: Brand[];
  exchangeRate: number;
}

type SortKey = "newest" | "price_asc" | "price_desc" | "brand_az";

const CATEGORIES: ProductCategory[] = ["Tops", "Bottoms", "Outerwear"];
const SIZES: ProductSize[] = ["S", "M", "L", "XL", "2XL"];

export default function ShopClient({ products, brands, exchangeRate }: ShopClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const prefersReduced = useReducedMotion();

  const [filterPanelOpen, setFilterPanelOpen] = useState(false);

  // URL is the single source of truth — no useState for filter state
  const selectedBrands = searchParams.get("brand")?.split(",").filter(Boolean) ?? [];
  const selectedCats   = searchParams.get("category")?.split(",").filter(Boolean) ?? [];
  const selectedSizes  = searchParams.get("size")?.split(",").filter(Boolean) ?? [];
  const sort           = (searchParams.get("sort") as SortKey) || "newest";
  const inStockOnly    = searchParams.get("inStock") === "1";

  // Push a partial update to the URL without triggering a navigation loop
  function updateParams(patch: Record<string, string[] | string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || (Array.isArray(v) && v.length === 0)) {
        next.delete(k);
      } else if (Array.isArray(v)) {
        next.set(k, v.join(","));
      } else {
        next.set(k, v);
      }
    }
    const qs = next.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  }

  function toggleBrand(slug: string) {
    const next = selectedBrands.includes(slug)
      ? selectedBrands.filter((s) => s !== slug)
      : [...selectedBrands, slug];
    updateParams({ brand: next });
  }

  function toggleCat(cat: string) {
    const next = selectedCats.includes(cat)
      ? selectedCats.filter((c) => c !== cat)
      : [...selectedCats, cat];
    updateParams({ category: next });
  }

  function toggleSize(sz: string) {
    const next = selectedSizes.includes(sz)
      ? selectedSizes.filter((s) => s !== sz)
      : [...selectedSizes, sz];
    updateParams({ size: next });
  }

  function handleSort(s: SortKey) {
    // Keep sort in URL even for "newest" so /shop?sort=newest can show "NEW IN" heading
    updateParams({ sort: s });
  }

  function handleInStockOnly(v: boolean) {
    updateParams({ inStock: v ? "1" : null });
  }

  function clearAll() {
    router.replace("/shop", { scroll: false });
  }

  const activeCount =
    selectedBrands.length + selectedCats.length + selectedSizes.length + (inStockOnly ? 1 : 0);

  const filtered = useMemo(() => {
    let result = products;
    if (selectedBrands.length) {
      result = result.filter((p) => selectedBrands.includes(p.brand?.slug?.current));
    }
    if (selectedCats.length) {
      result = result.filter((p) => selectedCats.includes(p.category));
    }
    if (selectedSizes.length) {
      result = result.filter((p) =>
        p.availability?.some((v) => selectedSizes.includes(v.size) && v.inStock)
      );
    }
    if (inStockOnly) {
      result = result.filter((p) => p.availability?.some((v) => v.inStock));
    }

    switch (sort) {
      case "price_asc":  return [...result].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      case "price_desc": return [...result].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
      case "brand_az":   return [...result].sort((a, b) => (a.brand?.name ?? "").localeCompare(b.brand?.name ?? ""));
      default:           return [...result].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  }, [products, selectedBrands, selectedCats, selectedSizes, inStockOnly, sort]);

  // "NEW IN" when ?sort=newest is explicit in the URL and no other filters are active
  const isNewIn =
    searchParams.has("sort") && sort === "newest" &&
    !selectedBrands.length && !selectedCats.length && !selectedSizes.length && !inStockOnly;

  const contextLabel =
    selectedBrands.length === 1
      ? brands.find((b) => b.slug.current === selectedBrands[0])?.name?.toUpperCase() ?? "SHOP ALL"
      : selectedCats.length === 1
      ? selectedCats[0].toUpperCase()
      : isNewIn
      ? "NEW IN"
      : "SHOP ALL";

  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-10">
      {/* Header */}
      <div className="pt-28 pb-8 flex items-baseline justify-between border-b border-[var(--line)]">
        <div>
          <h1 className="font-display text-3xl md:text-4xl">{contextLabel}</h1>
          <p className="label-sm text-[var(--ink-muted)] mt-2">{filtered.length} PIECE{filtered.length !== 1 ? "S" : ""}</p>
        </div>

        {/* Sort — desktop */}
        <div className="hidden md:flex items-center gap-3">
          <label htmlFor="sort-select" className="label-sm text-[var(--ink-muted)]">SORT</label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => handleSort(e.target.value as SortKey)}
            className="bg-transparent border-b border-[var(--line)] text-xs py-1 pr-6 pl-0 focus:outline-none cursor-pointer"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price ↑</option>
            <option value="price_desc">Price ↓</option>
            <option value="brand_az">Brand A–Z</option>
          </select>
        </div>
      </div>

      {/* Active filter chips */}
      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 py-4 border-b border-[var(--line)]">
          {selectedBrands.map((s) => (
            <FilterChip
              key={s}
              label={brands.find((b) => b.slug.current === s)?.name ?? s}
              onRemove={() => toggleBrand(s)}
            />
          ))}
          {selectedCats.map((c) => (
            <FilterChip key={c} label={c} onRemove={() => toggleCat(c)} />
          ))}
          {selectedSizes.map((sz) => (
            <FilterChip key={sz} label={sz} onRemove={() => toggleSize(sz)} />
          ))}
          {inStockOnly && <FilterChip label="In stock" onRemove={() => handleInStockOnly(false)} />}
          <button
            onClick={clearAll}
            className="label-sm text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors underline focus-visible:outline-2"
          >
            Clear all
          </button>
        </div>
      )}

      <div className="flex gap-12 mt-8">
        {/* Desktop filter rail */}
        <aside className="hidden md:block w-52 shrink-0" aria-label="Filters">
          <FilterPanel
            brands={brands}
            selectedBrands={selectedBrands}
            onToggleBrand={toggleBrand}
            selectedCats={selectedCats}
            onToggleCat={toggleCat}
            selectedSizes={selectedSizes}
            onToggleSize={toggleSize}
            inStockOnly={inStockOnly}
            onSetInStockOnly={handleInStockOnly}
          />
        </aside>

        {/* Mobile filter/sort bar */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--surface)] border-t border-[var(--line)] flex divide-x divide-[var(--line)]">
          <button
            className="flex-1 py-3 label text-center focus-visible:outline-2"
            onClick={() => setFilterPanelOpen(true)}
            aria-label={`Filters${activeCount > 0 ? ` (${activeCount})` : ""}`}
          >
            FILTERS{activeCount > 0 ? ` (${activeCount})` : ""}
          </button>
          <div className="flex-1 flex items-center justify-center py-3">
            <select
              value={sort}
              onChange={(e) => handleSort(e.target.value as SortKey)}
              className="bg-transparent label text-xs focus:outline-none cursor-pointer"
              aria-label="Sort products"
            >
              <option value="newest">SORT: NEWEST</option>
              <option value="price_asc">SORT: PRICE ↑</option>
              <option value="price_desc">SORT: PRICE ↓</option>
              <option value="brand_az">SORT: BRAND A–Z</option>
            </select>
          </div>
        </div>

        {/* Product grid */}
        <div className="flex-1 pb-20 md:pb-0">
          {filtered.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-[var(--ink-muted)] mb-6">No pieces match these filters.</p>
              <button onClick={clearAll} className="btn btn-outline">Clear filters</button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10"
            >
              <AnimatePresence mode="popLayout">
                {filtered.map((product, i) => (
                  <motion.div
                    key={product._id}
                    layout
                    initial={prefersReduced ? {} : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ delay: Math.min(i * 0.04, 0.3), duration: prefersReduced ? 0 : 0.4 }}
                  >
                    <ProductCard product={product} exchangeRate={exchangeRate} priority={i < 4} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>

      {/* Mobile filter panel */}
      <AnimatePresence>
        {filterPanelOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/30 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.2 }}
              onClick={() => setFilterPanelOpen(false)}
              aria-hidden
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              className="fixed inset-y-0 left-0 z-50 w-80 bg-[var(--surface)] overflow-y-auto p-6 md:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: prefersReduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between mb-6">
                <span className="label">FILTERS</span>
                <button
                  onClick={() => setFilterPanelOpen(false)}
                  aria-label="Close filters"
                  className="p-1 hover:opacity-60"
                >
                  <CloseIcon />
                </button>
              </div>
              <FilterPanel
                brands={brands}
                selectedBrands={selectedBrands}
                onToggleBrand={toggleBrand}
                selectedCats={selectedCats}
                onToggleCat={toggleCat}
                selectedSizes={selectedSizes}
                onToggleSize={toggleSize}
                inStockOnly={inStockOnly}
                onSetInStockOnly={handleInStockOnly}
              />
              <button
                onClick={() => setFilterPanelOpen(false)}
                className="btn btn-primary w-full mt-8"
              >
                Show {filtered.length} results
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterPanel({
  brands,
  selectedBrands, onToggleBrand,
  selectedCats, onToggleCat,
  selectedSizes, onToggleSize,
  inStockOnly, onSetInStockOnly,
}: {
  brands: Brand[];
  selectedBrands: string[];
  onToggleBrand: (slug: string) => void;
  selectedCats: string[];
  onToggleCat: (cat: string) => void;
  selectedSizes: string[];
  onToggleSize: (sz: string) => void;
  inStockOnly: boolean;
  onSetInStockOnly: (v: boolean) => void;
}) {
  return (
    <div className="space-y-8">
      {/* Brand */}
      <fieldset>
        <legend className="label text-[var(--ink-muted)] mb-3">BRAND</legend>
        <div className="space-y-2">
          {brands.map((b) => (
            <label key={b._id} className="flex items-center gap-3 text-sm cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedBrands.includes(b.slug.current)}
                onChange={() => onToggleBrand(b.slug.current)}
                className="w-3.5 h-3.5 border border-[var(--line)] rounded-none accent-[var(--ink)] cursor-pointer focus-visible:outline-2"
              />
              <span className="group-hover:underline">{b.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Category */}
      <fieldset>
        <legend className="label text-[var(--ink-muted)] mb-3">CATEGORY</legend>
        <div className="space-y-2">
          {CATEGORIES.map((cat) => (
            <label key={cat} className="flex items-center gap-3 text-sm cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedCats.includes(cat)}
                onChange={() => onToggleCat(cat)}
                className="w-3.5 h-3.5 border border-[var(--line)] rounded-none accent-[var(--ink)] cursor-pointer focus-visible:outline-2"
              />
              <span className="group-hover:underline">{cat}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Size */}
      <fieldset>
        <legend className="label text-[var(--ink-muted)] mb-3">SIZE</legend>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((sz) => (
            <button
              key={sz}
              onClick={() => onToggleSize(sz)}
              aria-pressed={selectedSizes.includes(sz)}
              className={`w-10 h-10 border text-xs focus-visible:outline-2 transition-colors ${
                selectedSizes.includes(sz)
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                  : "border-[var(--line)] hover:border-[var(--ink)]"
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </fieldset>

      {/* In stock only */}
      <div>
        <label className="flex items-center gap-3 text-sm cursor-pointer group">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onSetInStockOnly(e.target.checked)}
            className="w-3.5 h-3.5 border border-[var(--line)] rounded-none accent-[var(--ink)] cursor-pointer focus-visible:outline-2"
          />
          <span className="group-hover:underline">In stock only</span>
        </label>
      </div>
    </div>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      onClick={onRemove}
      className="flex items-center gap-1.5 px-3 py-1 border border-[var(--line)] text-xs hover:border-[var(--ink)] transition-colors focus-visible:outline-2"
      aria-label={`Remove filter: ${label}`}
    >
      {label} <span aria-hidden>×</span>
    </button>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <line x1="2" y1="2" x2="16" y2="16" strokeLinecap="round" />
      <line x1="16" y1="2" x2="2" y2="16" strokeLinecap="round" />
    </svg>
  );
}
