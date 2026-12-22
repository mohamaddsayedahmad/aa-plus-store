import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { sanityFetch } from "@/sanity/lib/fetch";
import { allBrandsQuery, allProductsQuery } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { Brand, Product } from "@/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Brands",
  description: "Shop by brand. Discover each label in the AA+ edit.",
  openGraph: { images: [{ url: "/og-default.jpg", width: 1200, height: 630 }] },
};

export default async function BrandsPage() {
  const [brands, products] = await Promise.all([
    sanityFetch<Brand[]>({ query: allBrandsQuery }).catch(() => [] as Brand[]),
    sanityFetch<Product[]>({ query: allProductsQuery }).catch(() => [] as Product[]),
  ]);

  // Count pieces per brand for the label
  const countByBrand = products.reduce<Record<string, number>>((acc, p) => {
    const slug = p.brand?.slug?.current;
    if (slug) acc[slug] = (acc[slug] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-10">
      <div className="pt-28 pb-12 border-b border-[var(--line)]">
        <h1 className="font-display text-3xl md:text-4xl">BRANDS</h1>
        <p className="label-sm text-[var(--ink-muted)] mt-2">{brands.length} LABEL{brands.length !== 1 ? "S" : ""}</p>
      </div>

      {brands.length === 0 ? (
        <div className="py-20 text-center text-[var(--ink-muted)]">
          No brands yet. Seed your Sanity dataset to get started.
        </div>
      ) : (
        <ul
          role="list"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--line)] mt-0"
        >
          {brands.map((brand) => {
            const count = countByBrand[brand.slug.current] ?? 0;
            const imgSrc = brand.featuredImage
              ? urlFor(brand.featuredImage).width(800).height(600).url()
              : brand.logo
              ? urlFor(brand.logo).width(400).height(300).url()
              : null;

            return (
              <li key={brand._id} className="bg-[var(--bg)]">
                <Link
                  href={`/shop?brand=${brand.slug.current}`}
                  className="group block relative aspect-[4/3] overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-0"
                  aria-label={`Shop ${brand.name} — ${count} piece${count !== 1 ? "s" : ""}`}
                >
                  {/* Background image or solid fallback */}
                  {imgSrc ? (
                    <Image
                      src={imgSrc}
                      alt={brand.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-[var(--ease-luxury)] group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[var(--surface)]" />
                  )}

                  {/* Scrim + label */}
                  {/* Scrim dark enough for white text to meet 4.5:1 even over a white photo */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                    <p className="font-display text-2xl leading-none">{brand.name}</p>
                    <p className="label-sm mt-1 text-white">
                      {count > 0 ? `${count} PIECE${count !== 1 ? "S" : ""}` : "COMING SOON"}
                    </p>
                  </div>

                  {/* Hover arrow */}
                  <div
                    aria-hidden
                    className="absolute top-4 right-4 w-8 h-8 rounded-full border border-white/60 flex items-center justify-center text-white opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0"
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M2 6h8M6 2l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
