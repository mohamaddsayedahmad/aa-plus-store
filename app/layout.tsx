import type { Metadata, Viewport } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";

// Font variables are named after the typeface; globals.css maps them onto the
// --font-display / --font-body theme tokens that generate the font-display and
// font-body utilities.
const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["700", "800", "900"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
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

// Root layout is shared by the storefront and the embedded Sanity Studio, so it
// holds only the document shell. Storefront chrome lives in app/(store)/layout.tsx.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfairDisplay.variable} ${inter.variable}`}>
      <body className="bg-[var(--bg)] text-[var(--ink)] font-body antialiased">
        {children}
      </body>
    </html>
  );
}
