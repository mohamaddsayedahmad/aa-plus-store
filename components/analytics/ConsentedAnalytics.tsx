"use client";

import { useEffect, useState } from "react";
import { MetaPixel, GA4 } from "@/components/analytics/Analytics";
import { CONSENT_ACCEPTED_EVENT, hasAnalyticsConsent } from "@/lib/consent";

/**
 * Mounts Meta Pixel and GA4 only after the visitor accepts cookies.
 * Nothing renders on the server or before consent, so no tracking script or
 * cookie is loaded for visitors who decline or ignore the banner.
 */
export default function ConsentedAnalytics() {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (hasAnalyticsConsent()) {
      setAllowed(true);
      return;
    }
    const onAccept = () => setAllowed(true);
    window.addEventListener(CONSENT_ACCEPTED_EVENT, onAccept);
    return () => window.removeEventListener(CONSENT_ACCEPTED_EVENT, onAccept);
  }, []);

  if (!allowed) return null;

  return (
    <>
      <MetaPixel />
      <GA4 />
    </>
  );
}
