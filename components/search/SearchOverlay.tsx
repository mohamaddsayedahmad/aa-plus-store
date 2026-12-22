"use client";

import { useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useSearchStore } from "@/lib/store/searchStore";
import { formatPrice } from "@/lib/formatPrice";
import { getEffectivePrice, isOnSale } from "@/lib/salePrice";
import { urlFor } from "@/sanity/lib/image";
import type { Product } from "@/types";

interface SearchOverlayProps {
  products: Product[];
  exchangeRate: number;
}

export default function SearchOverlay({ products, exchangeRate }: SearchOverlayProps) {
  const { isOpen, query, setQuery, closeSearch } = useSearchStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [isOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) closeSearch();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, closeSearch]);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand?.name?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [query, products]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search"
          className="fixed inset-0 z-50 bg-[var(--bg)] flex flex-col"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: prefersReduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Header */}
          <div className="flex items-center gap-4 px-6 md:px-10 h-16 border-b border-[var(--line)] shrink-0">
            <label htmlFor="search-input" className="sr-only">Search products</label>
            <input
              id="search-input"
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by brand, name, or category…"
              className="flex-1 bg-transparent text-base md:text-lg placeholder:text-[var(--ink-muted)] focus:outline-none"
              autoComplete="off"
            />
            <button
              onClick={closeSearch}
              aria-label="Close search"
              className="p-1 hover:opacity-60 transition-opacity shrink-0 focus-visible:outline-2"
            >
              <CloseIcon />
            </button>
          </div>

          {/* Results */}
          <div className="flex-1 overflow-y-auto px-6 md:px-10 py-8">
            {query.trim() === "" ? (
              <p className="text-sm text-[var(--ink-muted)]">Start typing to search the collection.</p>
            ) : results.length === 0 ? (
              <p className="text-sm text-[var(--ink-muted)]">
                No pieces found — try a brand or category.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {results.map((product) => {
                    const { primary, secondary } = formatPrice(getEffectivePrice(product), exchangeRate);
                    const origPrimary = isOnSale(product)
                      ? formatPrice(product.priceUSD, exchangeRate).primary
                      : null;
                    const imgSrc = product.images?.[0]
                      ? urlFor(product.images[0]).width(400).height(480).url()
                      : null;

                    return (
                      <Link
                        key={product._id}
                        href={`/product/${product.slug.current}`}
                        onClick={closeSearch}
                        className="group focus-visible:outline-2"
                      >
                        <div className="aspect-[4/5] bg-[var(--surface)] overflow-hidden mb-3">
                          {imgSrc ? (
                            <Image
                              src={imgSrc}
                              alt={product.name}
                              width={200}
                              height={240}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[600ms] ease-[var(--ease-luxury)]"
                            />
                          ) : (
                            <div className="w-full h-full bg-[var(--line)]" />
                          )}
                        </div>
                        <p className="label-sm text-[var(--ink-muted)]">{product.brand?.name}</p>
                        <p className="text-sm mt-0.5">{product.name}</p>
                        <div className="mt-1 flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
                          {origPrimary && (
                            <span className="text-xs text-[var(--ink-muted)] line-through">{origPrimary}</span>
                          )}
                          <span className="text-xs font-medium">{primary}</span>
                          <span className="text-xs text-[var(--ink-muted)]">{secondary}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {results.length >= 8 && (
                  <div className="mt-8">
                    <Link
                      href={`/shop?q=${encodeURIComponent(query)}`}
                      onClick={closeSearch}
                      className="label text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors focus-visible:outline-2"
                    >
                      View all results in Shop →
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <line x1="3" y1="3" x2="17" y2="17" strokeLinecap="round" />
      <line x1="17" y1="3" x2="3" y2="17" strokeLinecap="round" />
    </svg>
  );
}
