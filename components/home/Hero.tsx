"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { urlFor } from "@/sanity/lib/image";
import { formatPrice } from "@/lib/formatPrice";
import { getEffectivePrice, isOnSale } from "@/lib/salePrice";
import type { Brand, Product } from "@/types";

interface HeroProps {
  brands: Brand[];
  featuredProducts: Product[];
  heroStatement: string;
  exchangeRate: number;
}

const AUTO_ADVANCE_MS = 5000;

export default function Hero({
  brands,
  featuredProducts,
  heroStatement,
  exchangeRate,
}: HeroProps) {
  const prefersReduced = useReducedMotion();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [paused, setPaused] = useState(false); // hover / keyboard focus inside the hero
  // Pause button: null = no choice yet (hover/focus pause applies), true = paused,
  // false = explicitly playing (overrides hover/focus so Play works by keyboard and touch)
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const running = userPaused === false || (userPaused === null && !paused);
  const pieceRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<gsap.core.Tween | null>(null);

  const activeBrands = brands.slice(0, 5);
  const currentBrand = activeBrands[currentIdx];

  const featuredPiece =
    featuredProducts.find(
      (p) =>
        p.brand?._id === currentBrand?._id ||
        p.brand?.slug?.current === currentBrand?.slug?.current
    ) ?? featuredProducts[currentIdx % Math.max(featuredProducts.length, 1)];

  const goTo = useCallback(
    (idx: number) =>
      setCurrentIdx(
        ((idx % activeBrands.length) + activeBrands.length) % activeBrands.length
      ),
    [activeBrands.length]
  );

  // Auto-advance
  useEffect(() => {
    if (!running || prefersReduced || activeBrands.length <= 1) return;
    const id = setInterval(() => goTo(currentIdx + 1), AUTO_ADVANCE_MS);
    return () => clearInterval(id);
  }, [currentIdx, running, prefersReduced, activeBrands.length, goTo]);

  // Gentle float — desktop only, respects reduced-motion
  useEffect(() => {
    if (prefersReduced || !pieceRef.current) return;
    floatRef.current = gsap.to(pieceRef.current, {
      y: -14,
      duration: 3.4,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });
    return () => {
      floatRef.current?.kill();
    };
  }, [prefersReduced]);

  if (!currentBrand) return null;

  const pieceThumb = featuredPiece?.images?.[0]
    ? urlFor(featuredPiece.images[0]).width(240).height(320).url()
    : null;

  const { primary: pieceLBP, secondary: pieceUSD } = featuredPiece
    ? formatPrice(getEffectivePrice(featuredPiece), exchangeRate)
    : { primary: "", secondary: "" };
  const pieceOrigLBP =
    featuredPiece && isOnSale(featuredPiece)
      ? formatPrice(featuredPiece.priceUSD, exchangeRate).primary
      : null;

  // Split heroStatement: first sentence → headline, rest → sub-copy
  const dotIdx = heroStatement.indexOf(". ");
  const headline = dotIdx !== -1 ? heroStatement.slice(0, dotIdx + 1) : heroStatement;
  const subCopy = dotIdx !== -1 ? heroStatement.slice(dotIdx + 2) : "";

  const cardBrandSlug =
    featuredPiece?.brand?.slug?.current ?? currentBrand.slug.current;

  return (
    <section
      className="relative w-full min-h-dvh bg-[var(--bg)] overflow-hidden"
      aria-label="Featured brand showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
      }}
    >
      {/* ─── DESKTOP ─────────────────────────────────────────────── */}

      {/* [z-0] Split display wordmark — "AA" left · large "+" right, model in the center */}
      <div
        aria-hidden
        className="hidden md:grid grid-cols-2 absolute inset-0 items-center pointer-events-none select-none z-0"
      >
        {/* Left half: AA — centered in its half so it mirrors the + */}
        <div className="flex items-center justify-center">
          <span
            className="font-display font-black leading-[0.85] text-[var(--ink)] whitespace-nowrap bg-[var(--bg)] px-[0.12em]"
            style={{ fontSize: "clamp(80px, 10.5vw, 165px)" }}
          >
            AA
          </span>
        </div>

        {/* Right half: large + — drawn as a cross because Playfair's "+" glyph is a
            hairline at every weight; bar thickness matches the AA's thick stems */}
        <div className="flex items-center justify-center">
          <span
            className="inline-flex text-[var(--ink)] bg-[var(--bg)] px-[0.12em]"
            style={{ fontSize: "clamp(80px, 10.5vw, 165px)" }}
          >
            <svg viewBox="0 0 100 100" width="0.9em" height="0.9em" fill="currentColor">
              <rect x="0" y="41" width="100" height="18" />
              <rect x="41" y="0" width="18" height="100" />
            </svg>
          </span>
        </div>
      </div>

      {/* [z-10] Model cutout — floats in front of wordmark */}
      <div className="hidden md:flex absolute inset-0 items-center justify-center z-10 pointer-events-none">
        <div
          ref={pieceRef}
          className="relative w-[26vw] max-w-[400px] min-w-[200px] aspect-[2/3]"
          style={{ willChange: "transform" }}
        >
          <Image
            src="/hero/model.png"
            alt="Male model in charcoal wool overcoat — AA+ luxury menswear"
            fill
            className="object-contain"
            priority
            sizes="(max-width: 1280px) 26vw, 400px"
          />
        </div>
      </div>

      {/* [z-20] Bottom-left editorial copy */}
      <div className="hidden md:block absolute bottom-14 left-14 z-20 max-w-[260px]">
        <motion.div
          key={`copy-${currentIdx}`}
          initial={prefersReduced ? {} : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="font-display font-bold text-[1.35rem] leading-snug">{headline}</p>
          {subCopy && (
            <p className="text-xs text-[var(--ink-muted)] mt-3 leading-relaxed">
              {subCopy}
            </p>
          )}
        </motion.div>
      </div>

      {/* [z-20] Bottom-right product card */}
      {featuredPiece && (
        <div className="hidden md:block absolute bottom-14 right-14 z-20 w-48">
          <AnimatePresence mode="wait">
            <motion.div
              key={`card-${currentIdx}`}
              initial={prefersReduced ? {} : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="border border-[var(--line)] rounded-xl p-3 bg-[var(--bg)]">
                {pieceThumb && (
                  <div className="aspect-[3/4] relative overflow-hidden mb-3">
                    <Image
                      src={pieceThumb}
                      alt={featuredPiece.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <p className="label-sm text-[var(--ink-muted)]">
                  {featuredPiece.brand?.name?.toUpperCase()}
                </p>
                <p className="text-xs font-medium mt-0.5 leading-snug line-clamp-2">
                  {featuredPiece.name}
                </p>
                {pieceOrigLBP && (
                  <p className="text-xs mt-1.5 text-[var(--ink-muted)] line-through">{pieceOrigLBP}</p>
                )}
                <p className={`text-xs ${pieceOrigLBP ? "mt-0.5" : "mt-1.5"}`}>{pieceLBP}</p>
                <p className="text-xs text-[var(--ink-muted)]">{pieceUSD}</p>
                <Link
                  href={`/shop?brand=${cardBrandSlug}`}
                  className="mt-4 flex items-center justify-center gap-1.5 rounded-full border border-[var(--ink)] text-[var(--ink)] px-3 py-2 text-[0.6rem] tracking-widest uppercase hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors duration-300 focus-visible:outline-2"
                >
                  Shop the collection{" "}
                  <span aria-hidden className="text-[0.7rem]">
                    →
                  </span>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* [z-30] Brand controls — desktop, bottom-center */}
      <BrandControls
        className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-30"
        brands={activeBrands}
        currentIdx={currentIdx}
        onSelect={goTo}
        showPause={activeBrands.length > 1 && !prefersReduced}
        paused={userPaused === true}
        onTogglePause={() => setUserPaused((v) => v !== true)}
      />

      {/* ─── MOBILE ──────────────────────────────────────────────── */}
      <div className="md:hidden flex flex-col items-center pt-24 pb-20 px-6 min-h-dvh">
        {/* Brand label */}
        <div className="w-full text-center mb-6">
          <AnimatePresence mode="wait">
            <motion.p
              key={`mb-${currentBrand._id}`}
              className="label text-[var(--ink-muted)]"
              initial={prefersReduced ? {} : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {currentBrand.name}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Model image */}
        <div className="relative w-[62vw] max-w-[270px] aspect-[2/3] mx-auto">
          <Image
            src="/hero/model.png"
            alt="Male model in charcoal wool overcoat — AA+ luxury menswear"
            fill
            className="object-contain"
            priority
            sizes="62vw"
          />
        </div>

        {/* Copy */}
        <div className="w-full mt-8 text-center max-w-xs mx-auto">
          <p className="font-display text-xl leading-snug">{headline}</p>
          {subCopy && (
            <p className="text-xs text-[var(--ink-muted)] mt-2 leading-relaxed">
              {subCopy}
            </p>
          )}
        </div>

        {/* Card */}
        {featuredPiece && pieceThumb && (
          <div className="mt-6 w-full max-w-[200px] border border-[var(--line)] rounded-xl p-3 bg-[var(--bg)]">
            <div className="aspect-[3/4] relative overflow-hidden mb-3">
              <Image
                src={pieceThumb}
                alt={featuredPiece.name}
                fill
                className="object-cover"
              />
            </div>
            <p className="label-sm text-[var(--ink-muted)]">
              {featuredPiece.brand?.name?.toUpperCase()}
            </p>
            <p className="text-xs font-medium mt-0.5 leading-snug line-clamp-2">
              {featuredPiece.name}
            </p>
            {pieceOrigLBP && (
              <p className="text-xs mt-1.5 text-[var(--ink-muted)] line-through">{pieceOrigLBP}</p>
            )}
            <p className={`text-xs ${pieceOrigLBP ? "mt-0.5" : "mt-1.5"}`}>{pieceLBP}</p>
            <Link
              href={`/shop?brand=${cardBrandSlug}`}
              className="mt-3 flex items-center justify-center gap-1.5 rounded-full border border-[var(--ink)] text-[var(--ink)] px-3 py-2 text-[0.6rem] tracking-widest uppercase hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors duration-300 focus-visible:outline-2"
            >
              Shop the collection{" "}
              <span aria-hidden className="text-[0.7rem]">
                →
              </span>
            </Link>
          </div>
        )}

        {/* Mobile brand controls */}
        <BrandControls
          className="flex mt-6"
          brands={activeBrands}
          currentIdx={currentIdx}
          onSelect={goTo}
          showPause={activeBrands.length > 1 && !prefersReduced}
          paused={userPaused === true}
          onTogglePause={() => setUserPaused((v) => v !== true)}
        />
      </div>
    </section>
  );
}

interface BrandControlsProps {
  className: string;
  brands: Brand[];
  currentIdx: number;
  onSelect: (idx: number) => void;
  showPause: boolean;
  paused: boolean;
  onTogglePause: () => void;
}

/**
 * Brand dots plus a pause/play button for the auto-advancing showcase (WCAG 2.2.2).
 * Each dot is a 24×24px+ target around a thin visual line (WCAG 2.5.8); inactive
 * lines use --ink-muted so they meet 3:1 against the background.
 */
function BrandControls({ className, brands, currentIdx, onSelect, showPause, paused, onTogglePause }: BrandControlsProps) {
  if (brands.length <= 1) return null;
  return (
    <div className={`${className} items-center gap-1`} role="group" aria-label="Brand navigation">
      {brands.map((brand, i) => (
        <button
          key={brand._id}
          type="button"
          onClick={() => onSelect(i)}
          aria-label={`Go to ${brand.name}`}
          aria-current={i === currentIdx ? "true" : undefined}
          className="group h-8 min-w-8 px-1.5 flex items-center justify-center focus-visible:outline-2"
        >
          <span
            aria-hidden
            className={`block h-0.5 transition-all duration-[400ms] ${
              i === currentIdx ? "w-8 bg-[var(--ink)]" : "w-4 bg-[var(--ink-muted)] group-hover:bg-[var(--ink)]"
            }`}
          />
        </button>
      ))}
      {showPause && (
        <button
          type="button"
          onClick={onTogglePause}
          aria-label={paused ? "Play brand slideshow" : "Pause brand slideshow"}
          className="ml-2 h-8 w-8 flex items-center justify-center rounded-full border border-[var(--ink-muted)] text-[var(--ink)] hover:border-[var(--ink)] transition-colors focus-visible:outline-2"
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
      )}
    </div>
  );
}

function PauseIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden>
      <rect x="1.5" y="1" width="2.5" height="8" />
      <rect x="6" y="1" width="2.5" height="8" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden>
      <path d="M2 1l7 4-7 4z" />
    </svg>
  );
}
