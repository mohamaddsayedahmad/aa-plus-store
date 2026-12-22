import type { Metadata } from "next";
import { Suspense } from "react";
import { sanityFetch } from "@/sanity/lib/fetch";
import { allProductsQuery, allBrandsQuery, siteSettingsQuery } from "@/sanity/lib/queries";
import type { Product, Brand, SiteSettings } from "@/types";
import ShopClient from "@/components/shop/ShopClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse our full collection of curated luxury menswear — Tops, Bottoms, Outerwear.",
  openGraph: { images: [{ url: "/og-default.jpg", width: 1200, height: 630 }] },
};

export default async function ShopPage() {
  const [products, brands, settings] = await Promise.all([
    sanityFetch<Product[]>({ query: allProductsQuery }).catch(() => []),
    sanityFetch<Brand[]>({ query: allBrandsQuery }).catch(() => []),
    sanityFetch<SiteSettings>({ query: siteSettingsQuery }).catch(() => null),
  ]);

  const exchangeRate = settings?.exchangeRate ?? 89500;

  return (
    <Suspense>
      <ShopClient products={products} brands={brands} exchangeRate={exchangeRate} />
    </Suspense>
  );
}
