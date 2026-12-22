"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/store/cartStore";

/**
 * Loads the saved cart from localStorage once the page has hydrated, then
 * refreshes its prices and stock from Sanity.
 * The cart store uses skipHydration so server HTML and the first client render
 * agree (both empty); the saved items appear one effect later.
 */
export default function CartHydration() {
  useEffect(() => {
    // persist is undefined when localStorage is unavailable (site data blocked,
    // some sandboxed iframes) — the cart then works in memory for the session.
    const loaded = useCartStore.persist
      ? Promise.resolve(useCartStore.persist.rehydrate())
      : Promise.resolve(useCartStore.setState({ hydrated: true }));
    // Then refresh every saved item's price, sale price and stock from Sanity
    void loaded.then(() => {
      const { items, syncStatus, syncWithCatalog } = useCartStore.getState();
      if (items.length > 0 && syncStatus === "idle") void syncWithCatalog();
    });
  }, []);
  return null;
}
