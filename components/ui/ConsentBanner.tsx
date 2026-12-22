"use client";

import Link from "next/link";
import { setConsent } from "@/lib/consent";
import { useConsent } from "@/components/analytics/useConsent";

export default function ConsentBanner() {
  // "unknown" until hydrated, so the banner never flashes for returning visitors.
  const consent = useConsent();
  const visible = consent === null;

  const accept = () => setConsent("accepted"); // <ConsentedAnalytics /> re-renders and loads tags
  const decline = () => setConsent("declined");

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Cookie consent"
      className="fixed bottom-0 left-0 right-0 z-50 bg-[var(--surface)] border-t border-[var(--line)] px-6 py-4"
    >
      <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-start md:items-center gap-4 justify-between">
        <p className="text-xs text-[var(--ink-muted)] max-w-lg leading-relaxed">
          We use cookies for analytics and personalised advertising.{" "}
          <Link href="/privacy" className="underline hover:text-[var(--ink)] transition-colors">
            Privacy Policy
          </Link>
        </p>
        <div className="flex gap-3 shrink-0">
          <button
            onClick={decline}
            className="btn btn-outline text-xs px-4 py-2"
          >
            Decline
          </button>
          <button
            onClick={accept}
            className="btn btn-primary text-xs px-4 py-2"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
