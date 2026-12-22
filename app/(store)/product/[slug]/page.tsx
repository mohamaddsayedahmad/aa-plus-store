import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sanityFetch } from "@/sanity/lib/fetch";
import {
  productBySlugQuery,
  allProductSlugsQuery,
  relatedProductsQuery,
  siteSettingsQuery,
} from "@/sanity/lib/queries";
import type { Product, SiteSettings } from "@/types";
import ProductPageClient from "@/components/product/ProductPageClient";
import ProductCard from "@/components/product/ProductCard";
import ProductJsonLd from "@/components/product/ProductJsonLd";
import FadeUp from "@/components/ui/FadeUp";
import { urlFor } from "@/sanity/lib/image";

export const revalidate = 60;

interface Params {
  slug: string;
}

export async function generateStaticParams(): Promise<Params[]> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID === "placeholder") {
    return [];
  }
  try {
    const slugs = await sanityFetch<{ slug: string }[]>({
      query: allProductSlugsQuery,
      revalidate: false,
    });
    return slugs.map(({ slug }) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await sanityFetch<Product>({
    query: productBySlugQuery,
    params: { slug },
  });

  if (!product) return { title: "Product not found" };

  const img = product.images?.[0] ? urlFor(product.images[0]).width(1200).height(630).url() : "/og-default.jpg";

  return {
    title: `${product.brand?.name} ${product.name}`,
    description: `Shop ${product.brand?.name} ${product.name} at AA+. Authentic luxury menswear in Lebanon.`,
    openGraph: {
      images: [{ url: img, width: 1200, height: 630 }],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;

  const [product, settings] = await Promise.all([
    sanityFetch<Product>({ query: productBySlugQuery, params: { slug } }),
    sanityFetch<SiteSettings>({ query: siteSettingsQuery }),
  ]);

  if (!product) notFound();

  const relatedProducts = await sanityFetch<Product[]>({
    query: relatedProductsQuery,
    params: { slug, brandId: product.brand?._id ?? "", category: product.category },
  });

  const exchangeRate = settings?.exchangeRate ?? 89500;
  const whatsAppNumber = settings?.storeWhatsAppNumber ?? "";

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://aapluslb.com";

  return (
    <>
      <ProductJsonLd product={product} exchangeRate={exchangeRate} siteUrl={siteUrl} />
      <ProductPageClient
        product={product}
        exchangeRate={exchangeRate}
        whatsAppNumber={whatsAppNumber}
        sizeGuide={settings?.sizeGuide ?? null}
      />

      {/* You may also like */}
      {relatedProducts?.length > 0 && (
        <section className="section-pad border-t border-[var(--line)]" aria-labelledby="related-heading">
          <div className="max-w-[1440px] mx-auto px-6 md:px-10">
            <FadeUp>
              <h2 id="related-heading" className="label text-[var(--ink-muted)] mb-8">YOU MAY ALSO LIKE</h2>
            </FadeUp>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map((p, i) => (
                <FadeUp key={p._id} delay={i * 0.06}>
                  <ProductCard product={p} exchangeRate={exchangeRate} />
                </FadeUp>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
