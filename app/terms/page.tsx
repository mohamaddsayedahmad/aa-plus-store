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
  title: "Terms & Conditions",
  robots: { index: false },
};

export default async function TermsPage() {
  const settings = await sanityFetch<SiteSettings>({ query: siteSettingsQuery }).catch(() => null);

  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 pt-28 pb-20">
      <FadeUp>
        <h1 className="font-display text-4xl md:text-5xl mb-12">Terms & Conditions</h1>
      </FadeUp>
      <FadeUp delay={0.1} className="prose text-[var(--ink-muted)] leading-relaxed text-sm">
        {hasContent(settings?.termsConditions) ? (
          <PortableText value={settings.termsConditions as never} />
        ) : (
          <ContentPending
            settings={settings}
            message="Our terms and conditions are being finalised. If you have a question about an order, please get in touch."
          />
        )}
      </FadeUp>
    </div>
  );
}
