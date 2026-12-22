import type { Metadata } from "next";
import { PortableText } from "@portabletext/react";
import { sanityFetch } from "@/sanity/lib/fetch";
import { siteSettingsQuery } from "@/sanity/lib/queries";
import type { SiteSettings } from "@/types";
import FadeUp from "@/components/ui/FadeUp";
import ContentPending from "@/components/ui/ContentPending";
import { hasContent } from "@/lib/hasContent";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description: "AA+ shipping and returns policy.",
};

export default async function ReturnsPage() {
  const settings = await sanityFetch<SiteSettings>({ query: siteSettingsQuery }).catch(() => null);

  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 pt-28 pb-20">
      <FadeUp>
        <h1 className="font-display text-4xl md:text-5xl mb-12">Shipping & Returns</h1>
      </FadeUp>

      <FadeUp delay={0.1} className="prose text-[var(--ink-muted)] leading-relaxed">
        {hasContent(settings?.returnsPolicy) ? (
          <PortableText value={settings.returnsPolicy as never} />
        ) : (
          <ContentPending
            settings={settings}
            message="We deliver across Lebanon. For delivery times, fees, and exchanges, please message us before you order."
          />
        )}

        {hasContent(settings?.shippingInfo) && (
          <div className="mt-8">
            <PortableText value={settings.shippingInfo as never} />
          </div>
        )}
      </FadeUp>
    </div>
  );
}
