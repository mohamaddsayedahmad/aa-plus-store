"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { urlFor } from "@/sanity/lib/image";
import { formatPrice } from "@/lib/formatPrice";
import { getEffectivePrice, isOnSale } from "@/lib/salePrice";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  exchangeRate: number;
  priority?: boolean;
}

export default function ProductCard({ product, exchangeRate, priority = false }: ProductCardProps) {
  const [hovered, setHovered] = useState(false);

  const onSale = isOnSale(product);
  const { primary, secondary } = formatPrice(getEffectivePrice(product), exchangeRate);
  const { primary: origPrimary } = onSale
    ? formatPrice(product.priceUSD, exchangeRate)
    : { primary: null };

  const img1 = product.images?.[0]
    ? urlFor(product.images[0]).width(600).height(720).url()
    : null;
  const img2 = product.images?.[1]
    ? urlFor(product.images[1]).width(600).height(720).url()
    : null;

  const allSoldOut =
    product.availability?.length > 0 &&
    product.availability.every((v) => !v.inStock);

  return (
    <Link
      href={`/product/${product.slug.current}`}
      className="group block focus-visible:outline-2"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-label={`${product.brand?.name} ${product.name} — ${primary}${allSoldOut ? " — sold out" : ""}`}
    >
      {/* Image area */}
      <div className="relative aspect-[4/5] bg-[var(--surface)] overflow-hidden mb-3">
        {/* Sold out: dim only the imagery; text below keeps full contrast */}
        <div className={`absolute inset-0 ${allSoldOut ? "opacity-50 grayscale" : ""}`}>
        {img1 ? (
          <>
            <Image
              src={img1}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={`object-cover transition-opacity duration-[600ms] ease-[var(--ease-luxury)] ${
                hovered && img2 ? "opacity-0" : "opacity-100"
              }`}
              priority={priority}
            />
            {img2 && (
              <Image
                src={img2}
                alt={`${product.name} — alternate view`}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={`object-cover transition-opacity duration-[600ms] ease-[var(--ease-luxury)] ${
                  hovered ? "opacity-100" : "opacity-0"
                }`}
              />
            )}
            {!img2 && (
              <div
                className={`absolute inset-0 bg-black/5 transition-opacity duration-[600ms] ${
                  hovered ? "opacity-100" : "opacity-0"
                }`}
              />
            )}
          </>
        ) : (
          <div className="w-full h-full bg-[var(--line)]" />
        )}
        </div>

        {onSale && !allSoldOut && (
          <div className="absolute top-3 left-3">
            <span className="label-sm bg-[var(--bg)] px-2 py-1">SALE</span>
          </div>
        )}
        {allSoldOut && (
          <div className="absolute bottom-3 left-3">
            <span className="label-sm bg-[var(--bg)] px-2 py-1">SOLD OUT</span>
          </div>
        )}
      </div>

      {/* Info */}
      <p className="label-sm text-[var(--ink-muted)]">{product.brand?.name}</p>
      <p className="text-sm mt-0.5 leading-snug">{product.name}</p>
      <div className="mt-1.5 flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
        {onSale && (
          <span className="text-xs text-[var(--ink-muted)] line-through">{origPrimary}</span>
        )}
        <span className="text-xs font-medium">{primary}</span>
        <span className="text-xs text-[var(--ink-muted)]">{secondary}</span>
      </div>
    </Link>
  );
}
