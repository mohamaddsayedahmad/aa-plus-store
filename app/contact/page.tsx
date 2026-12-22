import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { siteSettingsQuery } from "@/sanity/lib/queries";
import type { SiteSettings } from "@/types";
import FadeUp from "@/components/ui/FadeUp";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with AA+ — WhatsApp, Instagram, or visit us in store.",
};

/** "https://instagram.com/name/" → "@name"; falls back to "Instagram" for anything else. */
function instagramLabel(url: string): string {
  const handle = url.match(/instagram\.com\/([\w.]+)\/?(?:[?#]|$)/i)?.[1];
  return handle ? `@${handle}` : "Instagram";
}

export default async function ContactPage() {
  const settings = await sanityFetch<SiteSettings>({ query: siteSettingsQuery }).catch(() => null);

  const waNumber = settings?.storeWhatsAppNumber?.replace(/\D/g, "") ?? "";
  const coords = settings?.mapCoordinates;
  const hasMap = typeof coords?.lat === "number" && typeof coords?.lng === "number";
  const hasStoreDetails = Boolean(settings?.storeAddress || settings?.openingHours || hasMap);

  return (
    <div className="max-w-[1440px] mx-auto px-6 md:px-10 pt-28 pb-20">
      <FadeUp>
        <h1 className="font-display text-5xl md:text-7xl mb-20">Get in touch.</h1>
      </FadeUp>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
        {/* Contact methods */}
        <FadeUp>
          <div className="space-y-8">
            {waNumber && (
              <div>
                <p className="label text-[var(--ink-muted)] mb-3">WHATSAPP</p>
                <a
                  href={`https://wa.me/${waNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary inline-flex focus-visible:outline-2"
                >
                  Message us on WhatsApp
                </a>
              </div>
            )}

            {settings?.instagramUrl && (
              <div>
                <p className="label text-[var(--ink-muted)] mb-3">INSTAGRAM</p>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm hover:underline transition-colors focus-visible:outline-2"
                >
                  {instagramLabel(settings.instagramUrl)}
                </a>
              </div>
            )}

            {settings?.phone && (
              <div>
                <p className="label text-[var(--ink-muted)] mb-3">PHONE</p>
                <a href={`tel:${settings.phone}`} className="text-sm hover:underline focus-visible:outline-2">
                  {settings.phone}
                </a>
              </div>
            )}

            {settings?.email && (
              <div>
                <p className="label text-[var(--ink-muted)] mb-3">EMAIL</p>
                <a href={`mailto:${settings.email}`} className="text-sm hover:underline focus-visible:outline-2">
                  {settings.email}
                </a>
              </div>
            )}
          </div>
        </FadeUp>

        {/* Visit us — only once the owner has added store details in Studio */}
        {hasStoreDetails && (
          <FadeUp delay={0.1}>
            <div>
              <p className="label text-[var(--ink-muted)] mb-6">VISIT US</p>

              {settings?.storeAddress && (
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed whitespace-pre-line mb-4">
                  {settings.storeAddress}
                </p>
              )}

              {settings?.openingHours && (
                <div className="mb-8">
                  <p className="label-sm text-[var(--ink-muted)] mb-2">HOURS</p>
                  <p className="text-sm text-[var(--ink-muted)] whitespace-pre-line">{settings.openingHours}</p>
                </div>
              )}

              {hasMap && (
                <div className="aspect-video bg-[var(--line)] relative overflow-hidden">
                  <iframe
                    src={`https://maps.google.com/maps?q=${coords?.lat},${coords?.lng}&output=embed`}
                    className="w-full h-full border-0"
                    loading="lazy"
                    title="Store location"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </div>
          </FadeUp>
        )}
      </div>
    </div>
  );
}
