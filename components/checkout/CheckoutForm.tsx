"use client";

import { useState, useId } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCartStore } from "@/lib/store/cartStore";
import { formatPrice } from "@/lib/formatPrice";
import CartSyncNotice from "@/components/cart/CartSyncNotice";
import { confirmPricesBeforeOrder, useCartReadyToOrder, useCartSync } from "@/components/cart/useCartSync";
import type { DeliveryZone, Order } from "@/types";

interface CheckoutFormProps {
  deliveryZones: DeliveryZone[];
  exchangeRate: number;
  codFeeUSD: number;
  whishEnabled: boolean;
}

function generateOrderId() {
  const ts = Date.now().toString().slice(-6);
  return `AA${ts}`;
}

function generateIdempotencyKey() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function CheckoutForm({ deliveryZones, exchangeRate, codFeeUSD, whishEnabled }: CheckoutFormProps) {
  const router = useRouter();
  const { items, hydrated, subtotalUSD, clearCart } = useCartStore();
  const uid = useId();

  const [submitting, setSubmitting] = useState(false);
  // Confirm prices and stock with Sanity before an order can be placed
  useCartSync(true);
  const pricesConfirmed = useCartReadyToOrder();
  const [error, setError] = useState<string | null>(null);
  const [idempKey] = useState(generateIdempotencyKey);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    area: "",
    city: "",
    address: "",
    notes: "",
    paymentMethod: whishEnabled ? "whish" : "cod",
    honeypot: "",
  });

  const selectedZone = deliveryZones.find((z) => z.areaName === form.area);
  const deliveryFeeUSD = selectedZone?.feeUSD ?? 0;
  const isWhish = form.paymentMethod === "whish";
  const isCOD = form.paymentMethod === "cod";
  const codFee = isCOD ? codFeeUSD : 0;
  const totalUSD = subtotalUSD() + deliveryFeeUSD + codFee;
  const { primary: totalLBP, secondary: totalApprox } = formatPrice(totalUSD, exchangeRate);
  const { primary: subLBP } = formatPrice(subtotalUSD(), exchangeRate);
  const { primary: deliveryLBP } = formatPrice(deliveryFeeUSD, exchangeRate);
  const { primary: codFeeLBP } = formatPrice(codFee, exchangeRate);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    // Basic validation
    if (!form.name.trim() || !form.phone.trim() || !form.area || !form.city.trim() || !form.address.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (items.some((i) => i.inStock === false)) {
      setError("Some items are no longer available. Remove them from your cart to continue.");
      return;
    }
    if (!confirmPricesBeforeOrder()) {
      setError("Checking current prices — please try again in a moment.");
      return;
    }

    setSubmitting(true);

    const orderId = generateOrderId();
    const orderItems = items.map((i) => ({
      brand: i.brand,
      name: i.name,
      color: i.color,
      size: i.size,
      qty: i.qty,
      priceUSD: i.priceUSD,
      priceLBP: Math.round(i.priceUSD * exchangeRate),
    }));

    const order: Order & { idempotencyKey: string; honeypot: string } = {
      orderId,
      createdAt: new Date().toISOString(),
      customer: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
      },
      delivery: {
        area: form.area,
        city: form.city.trim(),
        address: form.address.trim(),
        notes: form.notes.trim() || undefined,
      },
      items: orderItems,
      subtotalUSD: subtotalUSD(),
      subtotalLBP: Math.round(subtotalUSD() * exchangeRate),
      deliveryFeeUSD,
      deliveryFeeLBP: Math.round(deliveryFeeUSD * exchangeRate),
      codFeeUSD: codFee,
      codFeeLBP: Math.round(codFee * exchangeRate),
      totalUSD,
      totalLBP: Math.round(totalUSD * exchangeRate),
      paymentMethod: form.paymentMethod as "whish" | "cod",
      paymentStatus: isWhish ? "paid" : "pending",
      idempotencyKey: idempKey,
      honeypot: form.honeypot,
    };

    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      clearCart();
      // Store order for confirmation page
      sessionStorage.setItem("aa-last-order", JSON.stringify(order));
      router.push("/order/confirmed");
    } catch {
      setError("Connection error. Check your network and try again.");
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return <div className="pt-28 pb-20" aria-busy="true" />;
  }

  if (items.length === 0) {
    return (
      <div className="pt-28 pb-20 text-center">
        <p className="text-[var(--ink-muted)] mb-6">Your cart is empty.</p>
        <Link href="/shop" className="btn btn-primary">Shop now</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-[1440px] mx-auto px-6 md:px-10 pt-28 pb-20" noValidate>
      <h1 className="font-display text-3xl md:text-4xl mb-12">Checkout</h1>

      {/* Honeypot */}
      <input
        name="honeypot"
        type="text"
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={form.honeypot}
        onChange={set("honeypot")}
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
        {/* Form — left */}
        <div className="lg:col-span-3 space-y-10">
          {/* 1. Contact */}
          <fieldset>
            <legend className="label text-[var(--ink-muted)] mb-6">CONTACT</legend>
            <div className="space-y-4">
              <FormField id={`${uid}-name`} label="Full name" required>
                <input
                  id={`${uid}-name`}
                  type="text"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={set("name")}
                  className="form-input"
                />
              </FormField>

              <FormField id={`${uid}-phone`} label="Phone" required hint="e.g. 03 123 456">
                <input
                  id={`${uid}-phone`}
                  type="tel"
                  required
                  autoComplete="tel"
                  value={form.phone}
                  onChange={set("phone")}
                  className="form-input"
                  placeholder="03 123 456"
                />
              </FormField>

              <FormField id={`${uid}-email`} label="Email" hint="For your order confirmation (optional)">
                <input
                  id={`${uid}-email`}
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={set("email")}
                  className="form-input"
                />
              </FormField>
            </div>
          </fieldset>

          {/* 2. Delivery */}
          <fieldset>
            <legend className="label text-[var(--ink-muted)] mb-6">DELIVERY</legend>
            <div className="space-y-4">
              <FormField id={`${uid}-area`} label="Area" required>
                <select
                  id={`${uid}-area`}
                  required
                  value={form.area}
                  onChange={set("area")}
                  className="form-input cursor-pointer"
                >
                  <option value="">Select your area</option>
                  {deliveryZones.map((z) => (
                    <option key={z._id} value={z.areaName}>
                      {z.areaName} — {formatPrice(z.feeUSD, exchangeRate).secondary}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField id={`${uid}-city`} label="City / Town" required>
                <input
                  id={`${uid}-city`}
                  type="text"
                  required
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={set("city")}
                  className="form-input"
                />
              </FormField>

              <FormField id={`${uid}-address`} label="Street / Building / Floor" required>
                <input
                  id={`${uid}-address`}
                  type="text"
                  required
                  autoComplete="street-address"
                  value={form.address}
                  onChange={set("address")}
                  className="form-input"
                />
              </FormField>

              <FormField id={`${uid}-notes`} label="Notes" hint="Landmark or delivery instructions (optional)">
                <textarea
                  id={`${uid}-notes`}
                  rows={3}
                  value={form.notes}
                  onChange={set("notes")}
                  className="form-input resize-none"
                />
              </FormField>
            </div>
          </fieldset>

          {/* 3. Payment */}
          <fieldset>
            <legend className="label text-[var(--ink-muted)] mb-6">PAYMENT</legend>
            <div className="space-y-3">
              {whishEnabled && (
                <PaymentOption
                  id={`${uid}-whish`}
                  value="whish"
                  selected={form.paymentMethod}
                  onChange={set("paymentMethod")}
                  title="Whish Money"
                  description="Pay the exact total from your Whish account."
                />
              )}
              <PaymentOption
                id={`${uid}-cod`}
                value="cod"
                selected={form.paymentMethod}
                onChange={set("paymentMethod")}
                title="Cash on Delivery"
                description={`Pay ${totalLBP} when your order arrives.`}
              />
            </div>
          </fieldset>

          {/* Error */}
          {error && (
            <p role="alert" className="text-sm text-red-600 border border-red-200 bg-red-50 px-4 py-3">
              {error}
            </p>
          )}

          <CartSyncNotice />

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || !pricesConfirmed}
            className="btn btn-primary w-full justify-center text-sm"
          >
            {submitting ? "Placing order…" : "Place order"}
          </button>
        </div>

        {/* Summary — right (sticky) */}
        <div className="lg:col-span-2 lg:sticky lg:top-24 lg:self-start">
          <div className="border border-[var(--line)] p-6">
            <h2 className="label mb-6">ORDER SUMMARY</h2>

            <div className="space-y-3 mb-6">
              {items.map((item) => {
                const { primary } = formatPrice(item.priceUSD * item.qty, exchangeRate);
                return (
                  <div key={`${item.productId}-${item.color}-${item.size}`} className="flex justify-between text-sm">
                    <span className="text-[var(--ink-muted)] truncate pr-4">
                      {item.qty}× {item.name} · {item.color} · {item.size}
                    </span>
                    <span className="shrink-0">{primary}</span>
                  </div>
                );
              })}
            </div>

            <hr className="border-[var(--line)] my-4" />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--ink-muted)]">Subtotal</span>
                <span>{subLBP}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-muted)]">Delivery</span>
                <span>{form.area ? deliveryLBP : "—"}</span>
              </div>
              {isCOD && codFeeUSD > 0 && (
                <div className="flex justify-between">
                  <span className="text-[var(--ink-muted)]">COD fee</span>
                  <span>{codFeeLBP}</span>
                </div>
              )}
            </div>

            <hr className="border-[var(--line)] my-4" />

            <div className="flex justify-between items-baseline">
              <span className="label">TOTAL</span>
              <div className="text-right">
                <p className="font-medium">{totalLBP}</p>
                <p className="text-xs text-[var(--ink-muted)]">{totalApprox}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}

function FormField({
  id, label, required, hint, children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm mb-1.5">
        {label}
        {required && <span className="text-[var(--ink-muted)] ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-[var(--ink-muted)] mt-1">{hint}</p>}
    </div>
  );
}

function PaymentOption({
  id, value, selected, onChange, title, description,
}: {
  id: string;
  value: string;
  selected: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  title: string;
  description: string;
}) {
  return (
    <label
      htmlFor={id}
      className={`flex items-start gap-4 p-4 border cursor-pointer transition-colors ${
        selected === value ? "border-[var(--ink)]" : "border-[var(--line)] hover:border-[var(--ink-muted)]"
      }`}
    >
      <input
        id={id}
        type="radio"
        name="paymentMethod"
        value={value}
        checked={selected === value}
        onChange={onChange}
        className="mt-0.5 accent-[var(--ink)] focus-visible:outline-2"
      />
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-[var(--ink-muted)] mt-0.5">{description}</p>
      </div>
    </label>
  );
}
