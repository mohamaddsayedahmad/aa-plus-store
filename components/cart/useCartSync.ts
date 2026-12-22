"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/store/cartStore";

/** Prices older than this are re-checked before the visitor can order again. */
const MAX_AGE_MS = 60_000;
/** While a cart view stays open, re-check before the confirmation can expire. */
const REFRESH_EVERY_MS = 45_000;

/**
 * Confirms cart prices and stock with Sanity while `active` (drawer open, cart page,
 * checkout). Runs after the saved cart loads, after an item is added (status goes
 * back to "idle") and when the last check is over a minute old. A failed check is
 * not retried automatically; the UI offers a retry button instead.
 */
export function useCartSync(active: boolean) {
  const hydrated = useCartStore((s) => s.hydrated);
  const status = useCartStore((s) => s.syncStatus);
  const itemCount = useCartStore((s) => s.items.length);

  useEffect(() => {
    if (!active || !hydrated || itemCount === 0) return;
    const { syncStatus, lastSyncedAt, syncWithCatalog } = useCartStore.getState();
    const stale = syncStatus === "synced" && Date.now() - lastSyncedAt > MAX_AGE_MS;
    if (syncStatus === "idle" || stale) void syncWithCatalog();
  }, [active, hydrated, status, itemCount]);

  // Long visits (e.g. filling in the checkout form) keep a fresh confirmation, so the
  // order click is never the thing that discovers prices have gone stale.
  useEffect(() => {
    if (!active || !hydrated || itemCount === 0) return;
    const refreshIfStale = () => {
      const { syncStatus, lastSyncedAt, syncWithCatalog } = useCartStore.getState();
      if (syncStatus === "synced" && Date.now() - lastSyncedAt > REFRESH_EVERY_MS) void syncWithCatalog();
    };
    const id = setInterval(refreshIfStale, 15_000);
    const onVisible = () => { if (document.visibilityState === "visible") refreshIfStale(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [active, hydrated, itemCount]);
}

/** True when the cart's prices are confirmed and an order may be sent. */
export function useCartReadyToOrder(): boolean {
  return useCartStore((s) => s.syncStatus === "synced");
}

/**
 * Call at the moment of ordering. Returns true if prices were confirmed within the
 * last minute; otherwise starts a fresh check and returns false (the button shows
 * "Checking prices…" and the visitor clicks again once it is confirmed).
 */
export function confirmPricesBeforeOrder(): boolean {
  const { syncStatus, lastSyncedAt, syncWithCatalog } = useCartStore.getState();
  if (syncStatus === "synced" && Date.now() - lastSyncedAt <= MAX_AGE_MS) return true;
  if (syncStatus !== "syncing") void syncWithCatalog();
  return false;
}
