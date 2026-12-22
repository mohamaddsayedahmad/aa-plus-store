"use client";

import { useCartStore } from "@/lib/store/cartStore";

/** Live status of the cart's price check, shown above the order button. */
export default function CartSyncNotice() {
  const status = useCartStore((s) => s.syncStatus);
  const changes = useCartStore((s) => s.lastSyncChanges);
  const retry = useCartStore((s) => s.syncWithCatalog);

  return (
    <div role="status" aria-live="polite" className="text-xs mb-3 min-h-4">
      {status === "syncing" && <p className="text-[var(--ink-muted)]">Checking current prices…</p>}
      {status === "error" && (
        <p className="text-red-700">
          Couldn&apos;t confirm current prices.{" "}
          <button type="button" onClick={() => void retry()} className="underline focus-visible:outline-2">
            Try again
          </button>
        </p>
      )}
      {status === "synced" && changes > 0 && (
        <p className="text-[var(--ink)]">Prices or availability were updated to the latest.</p>
      )}
    </div>
  );
}
