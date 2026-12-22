import type { CartItem, Order } from "@/types";

/** Build a WhatsApp wa.me URL from the current cart, for the WhatsApp-order flow. */
export function buildWhatsAppCartUrl(
  items: CartItem[],
  exchangeRate: number,
  whatsAppNumber: string
): string {
  const totalUSD = items.reduce((acc, i) => acc + i.priceUSD * i.qty, 0);
  const totalLBP = Math.round(totalUSD * exchangeRate);

  const parts = [
    "Hi AA+, I'd like to order:",
    ...items.map((i) => {
      const itemLBP = Math.round(i.priceUSD * i.qty * exchangeRate);
      return `• ${i.qty}× ${i.brand} ${i.name} — ${i.color} · ${i.size} — ${itemLBP.toLocaleString("en-US")} L.L.`;
    }),
    `Total: ${totalLBP.toLocaleString("en-US")} L.L.`,
    "My name: ___ | Area: ___ | Payment: Whish or Cash on Delivery",
  ];

  const number = whatsAppNumber.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(parts.join("\n"))}`;
}

/** Build a WhatsApp wa.me URL with URL-encoded order summary. */
export function buildWhatsAppOrderUrl(order: Order, whatsAppNumber: string): string {
  const parts = [
    `*New Order — ${order.orderId}*`,
    "",
    `*Customer:* ${order.customer.name}`,
    `*Phone:* ${order.customer.phone}`,
    `*Delivery:* ${order.delivery.area}, ${order.delivery.city}`,
    order.delivery.address,
    order.delivery.notes ? `Notes: ${order.delivery.notes}` : "",
    "",
    "*Items:*",
    ...order.items.map(
      (i) =>
        `${i.qty}× ${i.brand} — ${i.name} · ${i.color} · ${i.size} — ${i.priceLBP.toLocaleString()} L.L.`
    ),
    "",
    `*Subtotal:* ${order.subtotalLBP.toLocaleString()} L.L.`,
    `*Delivery:* ${order.deliveryFeeLBP.toLocaleString()} L.L.`,
    order.codFeeUSD > 0
      ? `*COD fee:* ${order.codFeeLBP.toLocaleString()} L.L.`
      : "",
    `*Total:* ${order.totalLBP.toLocaleString()} L.L. (≈ $${order.totalUSD})`,
    "",
    `*Payment:* ${order.paymentMethod === "whish" ? "Paid via Whish ✓" : "Cash on Delivery"}`,
  ].filter(Boolean);

  const lines = parts.join("\n");

  const number = whatsAppNumber.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(lines)}`;
}
