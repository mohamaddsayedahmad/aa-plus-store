/** Cookie-consent state shared by the banner, the analytics loader and event tracking. */

export const CONSENT_STORAGE_KEY = "aa-consent";
export const CONSENT_ACCEPTED_EVENT = "consent-accepted";

/** Consent is required unless the owner explicitly sets NEXT_PUBLIC_CONSENT_REQUIRED=false. */
export function isConsentRequired(): boolean {
  return process.env.NEXT_PUBLIC_CONSENT_REQUIRED !== "false";
}

/** True when analytics may run: the visitor accepted, or consent is switched off. */
export function hasAnalyticsConsent(): boolean {
  if (!isConsentRequired()) return true;
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY) === "accepted";
  } catch {
    return false;
  }
}
