import { draftMode } from "next/headers";
import LenisProvider from "@/components/providers/LenisProvider";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/cart/CartDrawer";
import CartHydration from "@/components/cart/CartHydration";
import SearchOverlay from "@/components/search/SearchOverlay";
import ConsentBanner from "@/components/ui/ConsentBanner";
import ConsentedAnalytics from "@/components/analytics/ConsentedAnalytics";
import { VisualEditing } from "next-sanity/visual-editing";
import { SanityLive } from "@/sanity/lib/live";
import { sanityFetch } from "@/sanity/lib/fetch";
import { isConsentRequired } from "@/lib/consent";
import { siteSettingsQuery, allProductsQuery } from "@/sanity/lib/queries";
import type { SiteSettings, Product } from "@/types";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled: isDraftMode } = await draftMode();

  const sanityConfigured =
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID &&
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID !== "placeholder";

  const [settings, products] = sanityConfigured
    ? await Promise.all([
        sanityFetch<SiteSettings>({ query: siteSettingsQuery, revalidate: 3600 }).catch(() => null),
        sanityFetch<Product[]>({ query: allProductsQuery, revalidate: 60 }).catch(() => []),
      ])
    : [null, []];

  const exchangeRate = settings?.exchangeRate ?? 89500;
  const whatsAppNumber = settings?.storeWhatsAppNumber ?? "";
  const consentRequired = isConsentRequired();

  return (
    <>
      <CartHydration />
      <LenisProvider>
        <Nav />
        <main id="main-content" className="min-h-screen">
          {children}
        </main>
        <Footer settings={settings} />
        <CartDrawer
          exchangeRate={exchangeRate}
          whatsAppNumber={whatsAppNumber}
          checkoutMode={process.env.NEXT_PUBLIC_CHECKOUT_MODE ?? "whatsapp"}
        />
        <SearchOverlay products={products ?? []} exchangeRate={exchangeRate} />
      </LenisProvider>
      {consentRequired && <ConsentBanner />}
      {/* Meta Pixel + GA4 — mounted only once the visitor has accepted cookies */}
      <ConsentedAnalytics />
      {/* Visual Editing overlays — draft mode only, never rendered for public visitors */}
      {isDraftMode && (
        <>
          <VisualEditing />
          <SanityLive />
        </>
      )}
    </>
  );
}
