/** Cookie-consent state shared by the banner, the analytics loader and event tracking. */

export const CONSENT_STORAGE_KEY = "aa-consent";

export type ConsentChoice = "accepted" | "declined";

/** Consent is required unless the owner explicitly sets NEXT_PUBLIC_CONSENT_REQUIRED=false. */
export function isConsentRequired(): boolean {
  return process.env.NEXT_PUBLIC_CONSENT_REQUIRED !== "false";
}

// Fallback when localStorage is blocked: the choice lasts for this page session.
let memoryChoice: ConsentChoice | null = null;
const listeners = new Set<() => void>();

/** The visitor's saved choice, or null if they have not chosen yet. Client-only. */
export function getConsent(): ConsentChoice | null {
  try {
    const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (stored === "accepted" || stored === "declined") return stored;
  } catch {}
  return memoryChoice;
}

export function setConsent(choice: ConsentChoice): void {
  memoryChoice = choice;
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {}
  listeners.forEach((notify) => notify());
}

/** Subscribe to consent changes in this tab and in other tabs (storage event). */
export function subscribeConsent(notify: () => void): () => void {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

/** True when analytics may run: the visitor accepted, or consent is switched off. */
export function hasAnalyticsConsent(): boolean {
  return !isConsentRequired() || getConsent() === "accepted";
}
