import type { Metadata } from "next";
import Link from "next/link";
import { PortableText } from "@portabletext/react";
import { sanityFetch } from "@/sanity/lib/fetch";
import { siteSettingsQuery } from "@/sanity/lib/queries";
import type { SiteSettings } from "@/types";
import FadeUp from "@/components/ui/FadeUp";
import { hasContent } from "@/lib/hasContent";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "About",
  description: "The story behind AA+ — curated luxury menswear in Lebanon.",
  openGraph: { images: [{ url: "/og-default.jpg" }] },
};

const defaultAbout = [
  "AA+ is a luxury multi-brand menswear boutique in Lebanon, founded on the belief that great style is a matter of curation, not excess. We source selectively from the world's leading fashion houses — every piece in the store is here because it deserves to be.",
  "We don't follow trends. We follow standards. Our edit is tight by design: a disciplined selection of tops, bottoms, and outerwear from the houses that have defined contemporary luxury menswear. If it's here, it's exceptional.",
  "Visit us in store, or shop online with delivery across Lebanon. Questions? We're always on WhatsApp.",
];

export default async function AboutPage() {
  const settings = await sanityFetch<SiteSettings>({ query: siteSettingsQuery }).catch(() => null);

  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-10 pt-28 pb-20">
      {/* Header */}
      <FadeUp>
        <h1 className="font-display text-5xl md:text-7xl mb-20 max-w-3xl leading-tight">
          Nothing excess — only the pieces that matter.
        </h1>
      </FadeUp>

      {/* Content */}
      <div className="max-w-2xl">
        <FadeUp>
          <div className="prose text-[var(--ink-muted)] leading-relaxed space-y-6 text-[1rem]">
            {hasContent(settings?.aboutContent) ? (
              <PortableText value={settings.aboutContent as never} />
            ) : (
              defaultAbout.map((p, i) => <p key={i}>{p}</p>)
            )}
          </div>

          <Link
            href="/shop"
            className="btn btn-primary mt-12 inline-flex"
          >
            Explore the collection
          </Link>
        </FadeUp>
      </div>
    </div>
  );
}
