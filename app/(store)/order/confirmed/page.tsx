"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";
import type { Order } from "@/types";

const ORDER_KEY = "aa-last-order";
const noSubscribe = () => () => {};
function readStoredOrder(): string | null {
  try {
    return sessionStorage.getItem(ORDER_KEY);
  } catch {
    return null;
  }
}

export default function OrderConfirmedPage() {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  // "unknown" during server render / hydration; sessionStorage is read on the client.
  const stored = useSyncExternalStore(noSubscribe, readStoredOrder, () => "unknown");
  const order = useMemo<Order | null>(() => {
    if (!stored || stored === "unknown") return null;
    try {
      return JSON.parse(stored) as Order;
    } catch {
      return null;
    }
  }, [stored]);
  // No fake fallback number: until settings load, wa.me opens without a recipient.
  const [whatsAppNumber, setWhatsAppNumber] = useState("");

  useEffect(() => {
    if (stored === "unknown") return;
    if (!order) {
      router.replace("/shop");
      return;
    }
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => { if (d.storeWhatsAppNumber) setWhatsAppNumber(d.storeWhatsAppNumber); })
      .catch(() => {});
  }, [stored, order, router]);

  if (!order) return null;

  const waUrl = buildWhatsAppOrderUrl(order, whatsAppNumber);

  return (
    <div className="max-w-2xl mx-auto px-6 py-28 text-center">
      {/* Check mark */}
      <motion.div
        className="w-16 h-16 rounded-full border-2 border-[var(--ink)] flex items-center justify-center mx-auto mb-8"
        initial={prefersReduced ? {} : { scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.svg
          width="28" height="28"
          viewBox="0 0 28 28"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          initial={prefersReduced ? {} : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <path d="M5 14L11 20L23 8" />
        </motion.svg>
      </motion.div>

      <motion.div
        initial={prefersReduced ? {} : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <p className="label text-[var(--ink-muted)] mb-2">ORDER CONFIRMED</p>
        <h1 className="font-display text-4xl md:text-5xl mb-2">Thank you.</h1>
        <p className="text-[var(--ink-muted)] mb-8">Order #{order.orderId}</p>

        {/* Items recap */}
        <div className="text-left border border-[var(--line)] p-6 mb-8">
          <h2 className="label text-[var(--ink-muted)] mb-4">YOUR ORDER</h2>
          <div className="space-y-3">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-[var(--ink-muted)]">
                  {item.qty}× {item.brand} {item.name} · {item.color} · {item.size}
                </span>
                <span>{item.priceLBP.toLocaleString()} L.L.</span>
              </div>
            ))}
          </div>

          <hr className="border-[var(--line)] my-4" />

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Subtotal</span>
              <span>{order.subtotalLBP.toLocaleString()} L.L.</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ink-muted)]">Delivery</span>
              <span>{order.deliveryFeeLBP.toLocaleString()} L.L.</span>
            </div>
            {order.codFeeUSD > 0 && (
              <div className="flex justify-between">
                <span className="text-[var(--ink-muted)]">COD fee</span>
                <span>{order.codFeeLBP.toLocaleString()} L.L.</span>
              </div>
            )}
            <hr className="border-[var(--line)] my-2" />
            <div className="flex justify-between font-medium">
              <span>Total</span>
              <span>{order.totalLBP.toLocaleString()} L.L.</span>
            </div>
          </div>
        </div>

        {/* Delivery details */}
        <div className="text-left border border-[var(--line)] p-6 mb-8">
          <h2 className="label text-[var(--ink-muted)] mb-4">DELIVERY TO</h2>
          <p className="text-sm">{order.customer.name}</p>
          <p className="text-sm text-[var(--ink-muted)]">{order.delivery.area}, {order.delivery.city}</p>
          <p className="text-sm text-[var(--ink-muted)]">{order.delivery.address}</p>
          {order.delivery.notes && <p className="text-sm text-[var(--ink-muted)] mt-1">{order.delivery.notes}</p>}
        </div>

        {/* Payment status */}
        <div className="border border-[var(--line)] p-4 mb-8 text-sm">
          {order.paymentMethod === "whish" ? (
            <p className="text-green-700">✓ Paid via Whish Money</p>
          ) : (
            <p className="text-[var(--ink-muted)]">
              Pay on delivery — <strong>{order.totalLBP.toLocaleString()} L.L.</strong>
            </p>
          )}
        </div>

        <p className="text-sm text-[var(--ink-muted)] mb-10">
          We&apos;ll contact you on <strong>{order.customer.phone}</strong> to arrange delivery.
        </p>

        {/* Primary CTA — WhatsApp */}
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary w-full justify-center mb-4"
        >
          Send order on WhatsApp
        </a>

        <Link href="/shop" className="btn btn-outline w-full justify-center mb-8">
          Continue shopping
        </Link>

        <p className="text-xs text-[var(--ink-muted)]">
          Need help?{" "}
          <a href={`https://wa.me/${whatsAppNumber.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="underline">
            WhatsApp us
          </a>
        </p>
      </motion.div>
    </div>
  );
}
