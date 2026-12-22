"use client";

import { MetaPixel, GA4 } from "@/components/analytics/Analytics";
import { useConsent } from "@/components/analytics/useConsent";
import { isConsentRequired } from "@/lib/consent";

/**
 * Mounts Meta Pixel and GA4 only after the visitor accepts cookies.
 * Nothing renders on the server or before consent, so no tracking script or
 * cookie is loaded for visitors who decline or ignore the banner.
 */
export default function ConsentedAnalytics() {
  const consent = useConsent();
  if (consent === "unknown") return null; // server render / hydration
  if (isConsentRequired() && consent !== "accepted") return null;

  return (
    <>
      <MetaPixel />
      <GA4 />
    </>
  );
}
