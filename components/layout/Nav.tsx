"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useCartStore } from "@/lib/store/cartStore";
import { useSearchStore } from "@/lib/store/searchStore";

const navLinks = [
  { label: "Shop", href: "/shop" },
  { label: "Brands", href: "/brands" },
  { label: "New In", href: "/shop?sort=newest" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

interface NavProps {
  exchangeRate: number;
}

export default function Nav({ exchangeRate: _ }: NavProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const openCart = useCartStore((s) => s.openCart);
  const totalItems = useCartStore((s) => s.totalItems);
  const openSearch = useSearchStore((s) => s.openSearch);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  // Close on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const count = totalItems();

  return (
    <>
      <header
        role="banner"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-[600ms] ease-[var(--ease-luxury)] ${
          scrolled
            ? "bg-[var(--surface)] border-b border-[var(--line)]"
            : "bg-transparent"
        }`}
        style={{ willChange: "background-color, border-color" }}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 flex items-center h-14 md:h-16 gap-8">
          {/* Wordmark */}
          <Link
            href="/"
            className="font-display text-lg font-bold tracking-tight shrink-0 focus-visible:outline-2"
            aria-label="AA Store — Home"
          >
            <span className="inline-flex items-center gap-1.5">
              <SparkleIcon />
              AA Store
              <SparkleIcon />
            </span>
          </Link>

          {/* Center nav — desktop */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-8 mx-auto"
          >
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="label text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors duration-[300ms] focus-visible:outline-2"
              >
                {l.label.toUpperCase()}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-4 ml-auto md:ml-0">
            {/* Search */}
            <button
              onClick={openSearch}
              aria-label="Open search"
              className="p-1 hover:opacity-60 transition-opacity focus-visible:outline-2"
            >
              <SearchIcon />
            </button>

            {/* Cart */}
            <button
              onClick={openCart}
              aria-label={`Open cart — ${count} item${count !== 1 ? "s" : ""}`}
              className="relative p-1 hover:opacity-60 transition-opacity focus-visible:outline-2"
            >
              <CartIcon />
              {count > 0 && (
                <span
                  aria-hidden
                  className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--ink)] text-[var(--bg)] rounded-full flex items-center justify-center"
                  style={{ fontSize: "9px", fontWeight: 600 }}
                >
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </button>

            {/* Hamburger — mobile */}
            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="md:hidden p-1 hover:opacity-60 transition-opacity focus-visible:outline-2"
            >
              <HamburgerIcon open={menuOpen} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-in menu */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/30 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.3 }}
              onClick={() => setMenuOpen(false)}
              aria-hidden
            />
            <motion.div
              id="mobile-menu"
              ref={menuRef}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              className="fixed top-0 right-0 bottom-0 z-50 w-72 bg-[var(--surface)] border-l border-[var(--line)] flex flex-col md:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: prefersReduced ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between px-6 h-14 border-b border-[var(--line)]">
                <span className="font-display text-lg">Menu</span>
                <button
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1 hover:opacity-60 transition-opacity focus-visible:outline-2"
                >
                  <CloseIcon />
                </button>
              </div>
              <nav aria-label="Mobile navigation" className="flex flex-col gap-0 pt-4 px-6">
                {navLinks.map((l, i) => (
                  <motion.div
                    key={l.href}
                    initial={prefersReduced ? {} : { opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                  >
                    <Link
                      href={l.href}
                      onClick={() => setMenuOpen(false)}
                      className="label block py-4 border-b border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors focus-visible:outline-2"
                    >
                      {l.label.toUpperCase()}
                    </Link>
                  </motion.div>
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function SparkleIcon() {
  return (
    <svg width="7" height="7" viewBox="0 0 8 8" fill="currentColor" aria-hidden className="opacity-50 shrink-0">
      <path d="M4 0L4.9 3.1L8 4L4.9 4.9L4 8L3.1 4.9L0 4L3.1 3.1Z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <circle cx="7.5" cy="7.5" r="5.5" />
      <line x1="11.5" y1="11.5" x2="16" y2="16" strokeLinecap="round" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M2 2h2l1.5 8.5h9L16 5H5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8" cy="15" r="1" fill="currentColor" stroke="none" />
      <circle cx="13" cy="15" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      {open ? (
        <>
          <line x1="2" y1="2" x2="16" y2="16" strokeLinecap="round" />
          <line x1="16" y1="2" x2="2" y2="16" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1="2" y1="5" x2="16" y2="5" strokeLinecap="round" />
          <line x1="2" y1="9" x2="16" y2="9" strokeLinecap="round" />
          <line x1="2" y1="13" x2="16" y2="13" strokeLinecap="round" />
        </>
      )}
    </svg>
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
