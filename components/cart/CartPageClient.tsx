"use client";

import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/lib/store/cartStore";
import { formatPrice } from "@/lib/formatPrice";
import { urlFor } from "@/sanity/lib/image";
import { buildWhatsAppCartUrl } from "@/lib/whatsapp";
import { useAnalyticsEvent } from "@/components/analytics/Analytics";
import CartSyncNotice from "@/components/cart/CartSyncNotice";
import { confirmPricesBeforeOrder, useCartReadyToOrder, useCartSync } from "@/components/cart/useCartSync";
import type { ProductSize } from "@/types";

interface CartPageClientProps {
  exchangeRate: number;
  whatsAppNumber: string;
  checkoutMode: string;
}

export default function CartPageClient({ exchangeRate, whatsAppNumber, checkoutMode }: CartPageClientProps) {
  const { items, hydrated, removeItem, updateQty } = useCartStore();
  const track = useAnalyticsEvent();
  // Confirm prices and stock with Sanity while the cart page is open
  useCartSync(true);
  const pricesConfirmed = useCartReadyToOrder();
  // "Checking prices…" only while a check is pending; after a failure the notice offers a retry
  const checkingPrices = useCartStore((s) => s.syncStatus === "idle" || s.syncStatus === "syncing");

  const subtotalUSD = items.reduce((acc, i) => acc + i.priceUSD * i.qty, 0);
  const { primary: subtotalLBP, secondary: subtotalApprox } = formatPrice(subtotalUSD, exchangeRate);
  const hasUnavailable = items.some((i) => i.inStock === false);

  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-10 pt-28 pb-20">
      <h1 className="font-display text-3xl md:text-4xl mb-12">Cart</h1>

      {!hydrated ? (
        // Saved cart is read after mount — avoid flashing "empty" in the meantime
        <div className="py-20" aria-busy="true" />
      ) : items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-[var(--ink-muted)] mb-6">Your cart is empty.</p>
          <Link href="/shop" className="btn btn-primary">Shop now</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Items */}
          <div className="lg:col-span-2 space-y-8">
            {items.map((item) => {
              const { primary, secondary } = formatPrice(item.priceUSD, exchangeRate);
              const isUnavailable = item.inStock === false;

              return (
                <div
                  key={`${item.productId}-${item.color}-${item.size}`}
                  className="flex gap-6 pb-8 border-b border-[var(--line)]"
                >
                  {item.image && (
                    <div className="w-28 h-36 bg-[var(--surface)] shrink-0 relative overflow-hidden">
                      <Image
                        src={urlFor(item.image).width(224).height(288).url()}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="label-sm text-[var(--ink-muted)]">{item.brand}</p>
                    <Link href={`/product/${item.slug}`} className="text-base font-medium hover:underline mt-0.5 block">
                      {item.name}
                    </Link>
                    <p className="text-sm text-[var(--ink-muted)] mt-1">{item.color} · {item.size}</p>

                    {isUnavailable && (
                      <p className="text-xs text-red-600 mt-1">No longer available</p>
                    )}

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center border border-[var(--line)] h-9">
                        <button
                          onClick={() => updateQty(item.productId, item.color, item.size as ProductSize, item.qty - 1)}
                          aria-label="Decrease quantity"
                          className="w-9 h-9 flex items-center justify-center hover:bg-[var(--bg)] transition-colors"
                        >
                          −
                        </button>
                        <span className="w-9 text-center text-sm">{item.qty}</span>
                        <button
                          onClick={() => updateQty(item.productId, item.color, item.size as ProductSize, item.qty + 1)}
                          aria-label="Increase quantity"
                          className="w-9 h-9 flex items-center justify-center hover:bg-[var(--bg)] transition-colors"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-medium">{primary}</p>
                        <p className="text-xs text-[var(--ink-muted)]">{secondary}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => removeItem(item.productId, item.color, item.size as ProductSize)}
                      className="label-sm text-[var(--ink-muted)] hover:text-[var(--ink)] mt-3 transition-colors focus-visible:outline-2"
                    >
                      REMOVE
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="border border-[var(--line)] p-6">
              <h2 className="label mb-6">ORDER SUMMARY</h2>

              <div className="flex justify-between items-baseline mb-1">
                <span className="text-sm text-[var(--ink-muted)]">Subtotal</span>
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

              {hasUnavailable && (
                <p className="text-xs text-red-600 mb-4">Remove unavailable items before checking out.</p>
              )}

              <CartSyncNotice />

              {checkoutMode === "whatsapp" ? (
                <button
                  onClick={() => {
                    if (!confirmPricesBeforeOrder()) return;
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
                  className={`btn btn-primary w-full justify-center mb-3 ${hasUnavailable ? "opacity-40 pointer-events-none" : ""}`}
                  aria-disabled={hasUnavailable}
                >
                  Checkout
                </Link>
              )}

              <Link href="/shop" className="label-sm block text-center text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors mt-4 focus-visible:outline-2">
                CONTINUE SHOPPING
              </Link>

              <p className="text-xs text-[var(--ink-muted)] text-center mt-4">
                {checkoutMode === "whatsapp"
                  ? "Message us on WhatsApp to complete your order."
                  : "Whish & Cash on Delivery accepted."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
