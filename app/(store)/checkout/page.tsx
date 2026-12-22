import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { sanityFetch } from "@/sanity/lib/fetch";
import { deliveryZonesQuery, siteSettingsQuery } from "@/sanity/lib/queries";
import type { DeliveryZone, SiteSettings } from "@/types";
import CheckoutForm from "@/components/checkout/CheckoutForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default async function CheckoutPage() {
  if ((process.env.NEXT_PUBLIC_CHECKOUT_MODE ?? "whatsapp") !== "full") {
    redirect("/shop");
  }

  const [zones, settings] = await Promise.all([
    sanityFetch<DeliveryZone[]>({ query: deliveryZonesQuery }).catch(() => []),
    sanityFetch<SiteSettings>({ query: siteSettingsQuery }).catch(() => null),
  ]);

  const exchangeRate = settings?.exchangeRate ?? 89500;
  const codFeeUSD = settings?.codFeeUSD ?? 0;
  const whishEnabled = process.env.WHISH_ENABLED === "true";

  return (
    <CheckoutForm
      deliveryZones={zones ?? []}
      exchangeRate={exchangeRate}
      codFeeUSD={codFeeUSD}
      whishEnabled={whishEnabled}
    />
  );
}
