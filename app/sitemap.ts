import type { MetadataRoute } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { allProductSlugsQuery, allBrandSlugsQuery } from "@/sanity/lib/queries";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://aapluslb.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const configured =
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID &&
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID !== "placeholder";

  const [productSlugs, brandSlugs] = configured
    ? await Promise.all([
        sanityFetch<{ slug: string }[]>({ query: allProductSlugsQuery, revalidate: 3600 }).catch(() => []),
        sanityFetch<{ slug: string }[]>({ query: allBrandSlugsQuery, revalidate: 3600 }).catch(() => []),
      ])
    : [[], []];

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: new Date(), priority: 1.0 },
    { url: `${BASE}/shop`, lastModified: new Date(), priority: 0.9 },
    { url: `${BASE}/about`, lastModified: new Date(), priority: 0.6 },
    { url: `${BASE}/contact`, lastModified: new Date(), priority: 0.6 },
    { url: `${BASE}/returns`, lastModified: new Date(), priority: 0.5 },
  ];

  const productRoutes: MetadataRoute.Sitemap = productSlugs.map(({ slug }) => ({
    url: `${BASE}/product/${slug}`,
    lastModified: new Date(),
    priority: 0.8,
  }));

  const brandRoutes: MetadataRoute.Sitemap = brandSlugs.map(({ slug }) => ({
    url: `${BASE}/shop?brand=${slug}`,
    lastModified: new Date(),
    priority: 0.7,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = ["Tops", "Bottoms", "Outerwear"].map((cat) => ({
    url: `${BASE}/shop?category=${cat}`,
    lastModified: new Date(),
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes, ...brandRoutes, ...categoryRoutes];
}
