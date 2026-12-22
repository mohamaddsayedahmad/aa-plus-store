"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/store/cartStore";

/**
 * Loads the saved cart from localStorage once the page has hydrated.
 * The cart store uses skipHydration so server HTML and the first client render
 * agree (both empty); the saved items appear one effect later.
 */
export default function CartHydration() {
  useEffect(() => {
    // persist is undefined when localStorage is unavailable (site data blocked,
    // some sandboxed iframes) — the cart then works in memory for the session.
    if (useCartStore.persist) void useCartStore.persist.rehydrate();
    else useCartStore.setState({ hydrated: true });
  }, []);
  return null;
}
