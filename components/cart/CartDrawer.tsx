"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useCartStore } from "@/lib/store/cartStore";
import { formatPrice } from "@/lib/formatPrice";
import { urlFor } from "@/sanity/lib/image";
import { buildWhatsAppCartUrl } from "@/lib/whatsapp";
import { useAnalyticsEvent } from "@/components/analytics/Analytics";
import { useFocusTrap } from "@/lib/useFocusTrap";
import CartSyncNotice from "@/components/cart/CartSyncNotice";
import { confirmPricesBeforeOrder, useCartReadyToOrder, useCartSync } from "@/components/cart/useCartSync";
import type { ProductSize } from "@/types";

interface CartDrawerProps {
  exchangeRate: number;
  whatsAppNumber: string;
  checkoutMode: string;
}

export default function CartDrawer({ exchangeRate, whatsAppNumber, checkoutMode }: CartDrawerProps) {
  const { items, isOpen, closeCart, removeItem, updateQty } = useCartStore();
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  // Focus starts on the close button, Tab stays in the drawer, Esc closes, focus returns
  useFocusTrap(drawerRef, isOpen, { onEscape: closeCart, initialFocus: closeRef });

  // Confirm prices and stock with Sanity whenever the drawer is open
  useCartSync(isOpen);
  const pricesConfirmed = useCartReadyToOrder();
  // "Checking prices…" only while a check is pending; after a failure the notice offers a retry
  const checkingPrices = useCartStore((s) => s.syncStatus === "idle" || s.syncStatus === "syncing");

  // Lock scroll
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const track = useAnalyticsEvent();
  const hasUnavailable = items.some((i) => i.inStock === false);

  const subtotalUSD = items.reduce((acc, i) => acc + i.priceUSD * i.qty, 0);
  const { primary: subtotalLBP, secondary: subtotalApprox } = formatPrice(subtotalUSD, exchangeRate);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50 bg-black/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.3 }}
            onClick={closeCart}
            aria-hidden
          />

          {/* Drawer */}
          <motion.div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm bg-[var(--surface)] flex flex-col"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: prefersReduced ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 h-14 border-b border-[var(--line)] shrink-0">
              <span className="label">CART ({items.length})</span>
              <button
                ref={closeRef}
                onClick={closeCart}
                aria-label="Close cart"
                className="p-1 hover:opacity-60 transition-opacity focus-visible:outline-2"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                  <p className="text-[var(--ink-muted)] text-sm">Your cart is empty.</p>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="btn btn-outline text-xs"
                  >
                    Shop now
                  </Link>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((item) => {
                    const { primary, secondary } = formatPrice(item.priceUSD, exchangeRate);
                    const isUnavailable = item.inStock === false;

                    return (
                      <motion.div
                        key={`${item.productId}-${item.color}-${item.size}`}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40, height: 0, marginBottom: 0 }}
                        transition={{ duration: prefersReduced ? 0 : 0.3 }}
                        className="flex gap-4 pb-6 mb-6 border-b border-[var(--line)] last:border-0 last:mb-0"
                      >
                        {/* Thumbnail */}
                        {item.image && (
                          <div className="w-20 h-24 bg-[var(--bg)] shrink-0 overflow-hidden">
                            <Image
                              src={urlFor(item.image).width(160).height(192).url()}
                              alt={item.name}
                              width={80}
                              height={96}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <p className="label-sm text-[var(--ink-muted)]">{item.brand}</p>
                          <p className="text-sm font-medium mt-0.5 truncate">{item.name}</p>
                          <p className="text-xs text-[var(--ink-muted)] mt-1">
                            {item.color} · {item.size}
                          </p>

                          {isUnavailable && (
                            <p className="text-xs text-red-600 mt-1">No longer available</p>
                          )}

                          <div className="flex items-center justify-between mt-3">
                            {/* Qty stepper */}
                            <div className="flex items-center border border-[var(--line)] h-7">
                              <button
                                onClick={() => updateQty(item.productId, item.color, item.size as ProductSize, item.qty - 1)}
                                aria-label="Decrease quantity"
                                className="w-7 h-7 flex items-center justify-center hover:bg-[var(--bg)] transition-colors text-sm"
                              >
                                −
                              </button>
                              <span className="w-7 text-center text-xs">{item.qty}</span>
                              <button
                                onClick={() => updateQty(item.productId, item.color, item.size as ProductSize, item.qty + 1)}
                                aria-label="Increase quantity"
                                className="w-7 h-7 flex items-center justify-center hover:bg-[var(--bg)] transition-colors text-sm"
                              >
                                +
                              </button>
                            </div>

                            {/* Price */}
                            <div className="text-right">
                              <p className="text-xs font-medium">{primary}</p>
                              <p className="text-xs text-[var(--ink-muted)]">{secondary}</p>
                            </div>
                          </div>

                          {/* Remove */}
                          <button
                            onClick={() => removeItem(item.productId, item.color, item.size as ProductSize)}
                            className="label-sm text-[var(--ink-muted)] hover:text-[var(--ink)] mt-2 transition-colors focus-visible:outline-2"
                          >
                            REMOVE
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="shrink-0 px-6 py-6 border-t border-[var(--line)]">
                {hasUnavailable && (
                  <p className="text-xs text-red-600 mb-4">
                    Remove unavailable items before checking out.
                  </p>
                )}

                {/* Subtotal */}
                <div className="flex justify-between items-baseline mb-1">
                  <span className="label text-[var(--ink-muted)]">SUBTOTAL</span>
                  <div className="text-right">
                    <p className="text-sm font-medium">{subtotalLBP}</p>
                    <p className="text-xs text-[var(--ink-muted)]">{subtotalApprox}</p>
                  </div>
                </div>
                <p className="text-xs text-[var(--ink-muted)] mb-6">
                  {checkoutMode === "whatsapp"
                    ? "Delivery & payment details confirmed via WhatsApp."
                    : "Delivery calculated at checkout."}
                </p>

                <CartSyncNotice />

                {/* Primary CTA — only once prices and stock are confirmed with Sanity */}
                {checkoutMode === "whatsapp" ? (
                  <button
                    onClick={() => {
                      if (!confirmPricesBeforeOrder()) return;
                      // Read the store at click time so the message uses the just-confirmed prices
                      const url = buildWhatsAppCartUrl(useCartStore.getState().items, exchangeRate, whatsAppNumber);
                      track("Contact");
                      window.open(url, "_blank", "noopener,noreferrer");
                    }}
                    disabled={hasUnavailable || !pricesConfirmed}
                    className={`btn btn-primary w-full justify-center mb-3 ${hasUnavailable || !pricesConfirmed ? "opacity-40 pointer-events-none" : ""}`}
                    aria-disabled={hasUnavailable || !pricesConfirmed}
                  >
                    {checkingPrices && !hasUnavailable ? "Checking prices…" : "Order on WhatsApp"}
                  </button>
                ) : (
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className={`btn btn-primary w-full justify-center mb-3 ${hasUnavailable ? "opacity-40 pointer-events-none" : ""}`}
                    aria-disabled={hasUnavailable}
                  >
                    Checkout
                  </Link>
                )}

                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="btn btn-outline w-full justify-center mb-4 text-xs"
                >
                  View full cart
                </Link>
                <button
                  onClick={closeCart}
                  className="label-sm w-full text-center text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors focus-visible:outline-2"
                >
                  CONTINUE SHOPPING
                </button>

                <p className="text-xs text-[var(--ink-muted)] text-center mt-4">
                  {checkoutMode === "whatsapp"
                    ? "Message us on WhatsApp to complete your order."
                    : "Whish & Cash on Delivery accepted."}
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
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
