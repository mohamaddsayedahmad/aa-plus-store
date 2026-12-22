import type { Metadata, Viewport } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { draftMode } from "next/headers";
import "./globals.css";
import LenisProvider from "@/components/providers/LenisProvider";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/cart/CartDrawer";
import SearchOverlay from "@/components/search/SearchOverlay";
import ConsentBanner from "@/components/ui/ConsentBanner";
import { VisualEditing } from "next-sanity/visual-editing";
import { SanityLive } from "@/sanity/lib/live";
import { sanityFetch } from "@/sanity/lib/fetch";
import { siteSettingsQuery, allProductsQuery } from "@/sanity/lib/queries";
import type { SiteSettings, Product } from "@/types";

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["700", "800", "900"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://aapluslb.com"),
  title: { default: "AA+ — Curated Luxury Menswear Lebanon", template: "%s — AA+" },
  description: "Curated luxury menswear. Nothing excess — only the pieces that matter. Shop Gucci, Dior, Balenciaga and more in Lebanon.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "AA+",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: "AA+ Luxury Menswear" }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#1A1A1A",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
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

  return (
    <html lang="en" className={`${playfairDisplay.variable} ${inter.variable}`}>
      <body className="bg-[var(--bg)] text-[var(--ink)] font-body antialiased">
        <LenisProvider>
          <Nav exchangeRate={exchangeRate} />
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
        {process.env.NEXT_PUBLIC_CONSENT_REQUIRED === "true" && (
          <ConsentBanner />
        )}
        {/* Visual Editing overlays — draft mode only, never rendered for public visitors */}
        {isDraftMode && (
          <>
            <VisualEditing />
            <SanityLive />
          </>
        )}
      </body>
    </html>
  );
}
