import Link from "next/link";
import type { SiteSettings } from "@/types";
import NewsletterForm from "@/components/ui/NewsletterForm";

interface FooterProps {
  settings: SiteSettings | null;
}

export default function Footer({ settings }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--line)] bg-[var(--bg)]" role="contentinfo">
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="font-display text-2xl focus-visible:outline-2">
              AA<span className="text-[0.85em] align-super">+</span>
            </Link>
            <p className="mt-3 text-sm text-[var(--ink-muted)] leading-relaxed max-w-[200px]">
              Curated luxury menswear.<br />Nothing excess — only the pieces that matter.
            </p>
          </div>

          {/* Shop */}
          <div>
            <p className="label text-[var(--ink-muted)] mb-4">Shop</p>
            <ul className="space-y-3 text-sm">
              <li><Link href="/shop" className="hover:underline text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">All Products</Link></li>
              <li><Link href="/shop?category=Tops" className="hover:underline text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">Tops</Link></li>
              <li><Link href="/shop?category=Bottoms" className="hover:underline text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">Bottoms</Link></li>
              <li><Link href="/shop?category=Outerwear" className="hover:underline text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">Outerwear</Link></li>
              <li><Link href="/shop?sort=newest" className="hover:underline text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">New In</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <p className="label text-[var(--ink-muted)] mb-4">Info</p>
            <ul className="space-y-3 text-sm">
              <li><Link href="/about" className="hover:underline text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">About</Link></li>
              <li><Link href="/contact" className="hover:underline text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">Contact</Link></li>
              <li><Link href="/returns" className="hover:underline text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">Shipping & Returns</Link></li>
              <li><Link href="/privacy" className="hover:underline text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:underline text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">Terms</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="label text-[var(--ink-muted)] mb-4">Contact</p>
            <ul className="space-y-3 text-sm text-[var(--ink-muted)]">
              {settings?.storeWhatsAppNumber && (
                <li>
                  <a
                    href={`https://wa.me/${settings.storeWhatsAppNumber.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline hover:text-[var(--ink)] transition-colors"
                  >
                    WhatsApp
                  </a>
                </li>
              )}
              {settings?.instagramUrl && (
                <li>
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline hover:text-[var(--ink)] transition-colors"
                  >
                    Instagram
                  </a>
                </li>
              )}
              {settings?.phone && (
                <li>
                  <a href={`tel:${settings.phone}`} className="hover:underline hover:text-[var(--ink)] transition-colors">
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings?.email && (
                <li>
                  <a href={`mailto:${settings.email}`} className="hover:underline hover:text-[var(--ink)] transition-colors">
                    {settings.email}
                  </a>
                </li>
              )}
              {settings?.storeAddress && (
                <li className="leading-relaxed whitespace-pre-line">{settings.storeAddress}</li>
              )}
              {settings?.openingHours && (
                <li className="leading-relaxed whitespace-pre-line">{settings.openingHours}</li>
              )}
            </ul>

            {/* Newsletter signup — hidden until there is somewhere to send addresses */}
            {process.env.N8N_NEWSLETTER_WEBHOOK_URL && (
              <div className="mt-8">
                <p className="text-sm text-[var(--ink-muted)] mb-3">New arrivals and restocks. No noise.</p>
                <NewsletterForm />
              </div>
            )}

          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-8 border-t border-[var(--line)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="text-xs text-[var(--ink-muted)]">
            © {year} AA+. All rights reserved.
          </p>
          <p className="text-xs text-[var(--ink-muted)]">
            Whish Money & Cash on Delivery accepted.
          </p>
        </div>
      </div>
    </footer>
  );
}
