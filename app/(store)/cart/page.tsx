import { sanityFetch } from "@/sanity/lib/fetch";
import { siteSettingsQuery } from "@/sanity/lib/queries";
import type { SiteSettings } from "@/types";
import type { Metadata } from "next";
import CartPageClient from "@/components/cart/CartPageClient";

export const metadata: Metadata = { title: "Cart" };

export const revalidate = 3600;

export default async function CartPage() {
  const settings = await sanityFetch<SiteSettings>({ query: siteSettingsQuery, revalidate: 3600 }).catch(() => null);
  const exchangeRate = settings?.exchangeRate ?? 89500;
  const whatsAppNumber = settings?.storeWhatsAppNumber ?? "";
  const checkoutMode = process.env.NEXT_PUBLIC_CHECKOUT_MODE ?? "whatsapp";

  return (
    <CartPageClient
      exchangeRate={exchangeRate}
      whatsAppNumber={whatsAppNumber}
      checkoutMode={checkoutMode}
    />
  );
}
