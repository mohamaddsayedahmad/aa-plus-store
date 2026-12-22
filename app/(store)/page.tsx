import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { sanityFetch } from "@/sanity/lib/fetch";
import {
  allBrandsQuery,
  featuredProductsQuery,
  allProductsQuery,
  siteSettingsQuery,
} from "@/sanity/lib/queries";
import type { Brand, Product, SiteSettings } from "@/types";
import Hero from "@/components/home/Hero";
import ProductCard from "@/components/product/ProductCard";
import FadeUp from "@/components/ui/FadeUp";
import { urlFor } from "@/sanity/lib/image";

export const revalidate = 60;

export const metadata: Metadata = {
  // absolute: the root layout template would otherwise append a second "— AA+"
  title: { absolute: "AA+ — Curated Luxury Menswear Lebanon" },
  description: "Curated luxury menswear. Nothing excess — only the pieces that matter. Shop in Lebanon.",
};

export default async function HomePage() {
  const [brands, featuredProducts, allProducts, settings] = await Promise.all([
    sanityFetch<Brand[]>({ query: allBrandsQuery }).catch(() => []),
    sanityFetch<Product[]>({ query: featuredProductsQuery }).catch(() => []),
    sanityFetch<Product[]>({ query: allProductsQuery }).catch(() => []),
    sanityFetch<SiteSettings>({ query: siteSettingsQuery }).catch(() => null),
  ]);

  const exchangeRate = settings?.exchangeRate ?? 89500;
  const heroStatement = settings?.heroStatement ?? "Curated luxury menswear. Nothing excess — only the pieces that matter.";

  const categories = [
    { label: "Tops", image: allProducts.find((p) => p.category === "Tops")?.images?.[0], href: "/shop?category=Tops" },
    { label: "Bottoms", image: allProducts.find((p) => p.category === "Bottoms")?.images?.[0], href: "/shop?category=Bottoms" },
    { label: "Outerwear", image: allProducts.find((p) => p.category === "Outerwear")?.images?.[0], href: "/shop?category=Outerwear" },
  ];

  return (
    <>
      {/* The page's single h1 — the hero's wordmark and headline are visual elements */}
      <h1 className="sr-only">AA+ — Curated luxury menswear in Lebanon</h1>

      {/* Hero */}
      <Hero
        brands={brands}
        featuredProducts={featuredProducts}
        heroStatement={heroStatement}
        exchangeRate={exchangeRate}
      />

      {/* Shop by Brand */}
      <section className="section-pad max-w-[1440px] mx-auto px-6 md:px-10" aria-labelledby="brands-heading">
        <FadeUp>
          <h2 id="brands-heading" className="label text-[var(--ink-muted)] mb-10">SHOP BY BRAND</h2>
        </FadeUp>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {brands.map((brand, i) => {
            const imgSrc = brand.featuredImage
              ? urlFor(brand.featuredImage).width(480).height(600).url()
              : null;

            return (
              <FadeUp key={brand._id} delay={i * 0.05}>
                <Link
                  href={`/shop?brand=${brand.slug.current}`}
                  className="group block focus-visible:outline-2"
                  aria-label={`Shop ${brand.name}`}
                >
                  <div className="aspect-[4/5] bg-[var(--surface)] overflow-hidden mb-3 relative">
                    {imgSrc ? (
                      <Image
                        src={imgSrc}
                        alt={brand.name}
                        fill
                        className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-[800ms] ease-[var(--ease-luxury)]"
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-[var(--line)] flex items-center justify-center">
                        <span className="font-display text-2xl text-[var(--ink-muted)]">{brand.name[0]}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 flex items-end p-4">
                      <span className="label bg-[var(--bg)] text-[var(--ink)] px-2 py-1">{brand.name.toUpperCase()}</span>
                    </div>
                  </div>
                </Link>
              </FadeUp>
            );
          })}
        </div>
      </section>

      {/* New In / Featured */}
      {featuredProducts.length > 0 && (
        <section className="section-pad bg-[var(--surface)] border-t border-b border-[var(--line)]" aria-labelledby="newin-heading">
          <div className="max-w-[1440px] mx-auto px-6 md:px-10">
            <FadeUp className="flex items-baseline justify-between mb-10">
              <h2 id="newin-heading" className="label text-[var(--ink-muted)]">NEW IN</h2>
              <Link href="/shop?sort=newest" className="label-sm text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors focus-visible:outline-2">
                VIEW ALL →
              </Link>
            </FadeUp>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
              {featuredProducts.slice(0, 4).map((product, i) => (
                <FadeUp key={product._id} delay={i * 0.07}>
                  <ProductCard product={product} exchangeRate={exchangeRate} priority={i < 2} />
                </FadeUp>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Shop by Category — three large blocks */}
      <section className="section-pad" aria-labelledby="categories-heading">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10">
          <FadeUp>
            <h2 id="categories-heading" className="label text-[var(--ink-muted)] mb-10">SHOP BY CATEGORY</h2>
          </FadeUp>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {categories.map(({ label, image, href }, i) => {
              const imgSrc = image ? urlFor(image).width(800).height(960).url() : null;
              return (
                <FadeUp key={label} delay={i * 0.1}>
                  <Link
                    href={href}
                    className="group block relative aspect-[3/4] overflow-hidden focus-visible:outline-2"
                    aria-label={`Shop ${label}`}
                  >
                    {imgSrc ? (
                      <Image
                        src={imgSrc}
                        alt={label}
                        fill
                        className="object-cover group-hover:scale-103 transition-transform duration-[1000ms] ease-[var(--ease-luxury)]"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-[var(--line)]" />
                    )}
                    {/* Scrim dark enough for white text to meet 4.5:1 even over a white photo */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                      <h3 className="font-display text-3xl md:text-4xl text-white">{label}</h3>
                      <span className="label-sm text-white mt-2 block">SHOP NOW →</span>
                    </div>
                  </Link>
                </FadeUp>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial band */}
      <FadeUp>
        <section className="py-20 md:py-28 bg-[var(--ink)] text-[var(--bg)] text-center px-6">
          <p className="font-display text-3xl md:text-5xl max-w-2xl mx-auto leading-tight">
            Nothing excess — only the pieces that matter.
          </p>
          <Link
            href="/shop"
            className="btn btn-outline-light mt-10 inline-flex focus-visible:outline-white"
          >
            Explore the collection
          </Link>
        </section>
      </FadeUp>

      {/* Service strip */}
      <section className="section-pad border-t border-[var(--line)]" aria-label="Service highlights">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { icon: "◈", label: "Authentic curated pieces" },
              { icon: "⟳", label: "Delivery across Lebanon" },
              { icon: "◑", label: "Whish & Cash on Delivery" },
              { icon: "◎", label: "WhatsApp support" },
            ].map((item) => (
              <FadeUp key={item.label}>
                <div className="flex flex-col items-center gap-3">
                  <span className="text-2xl text-[var(--ink-muted)]">{item.icon}</span>
                  <p className="label text-[var(--ink-muted)]">{item.label.toUpperCase()}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
