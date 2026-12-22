"use client";

import { useSyncExternalStore } from "react";
import { getConsent, subscribeConsent, type ConsentChoice } from "@/lib/consent";

/**
 * The visitor's cookie choice. "unknown" during server render and hydration
 * (storage is not readable there), then null (no choice yet) or the choice.
 */
export function useConsent(): ConsentChoice | null | "unknown" {
  return useSyncExternalStore(subscribeConsent, getConsent, () => "unknown");
}
