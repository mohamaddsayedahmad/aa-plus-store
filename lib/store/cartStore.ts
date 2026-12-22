import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getEffectivePrice } from "@/lib/salePrice";
import type { CartItem, ProductSize, ProductVariant } from "@/types";

/**
 * Price check against Sanity before ordering:
 * idle → syncing → synced (prices/stock confirmed) | error (could not confirm).
 */
export type CartSyncStatus = "idle" | "syncing" | "synced" | "error";

interface CatalogEntry {
  _id: string;
  priceUSD: number;
  salePriceUSD?: number | null;
  availability?: ProductVariant[] | null;
}

// Each sync gets a number; a response is applied only if it is still the latest.
let syncSeq = 0;

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  /** False until the saved cart has been read from localStorage (after mount). */
  hydrated: boolean;
  syncStatus: CartSyncStatus;
  /** When prices were last confirmed (ms since epoch); 0 = never. */
  lastSyncedAt: number;
  /** How many cart lines changed price or stock in the last sync. */
  lastSyncChanges: number;
  /** Refresh every item's price, sale price and stock from Sanity. */
  syncWithCatalog: () => Promise<void>;  addItem: (item: CartItem) => void;
  removeItem: (productId: string, color: string, size: ProductSize) => void;
  updateQty: (productId: string, color: string, size: ProductSize, qty: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  totalItems: () => number;
  subtotalUSD: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      hydrated: false,
      syncStatus: "idle",
      lastSyncedAt: 0,
      lastSyncChanges: 0,

      addItem: (item) =>
        set((state) => {
          const existing = state.items.find(
            (i) =>
              i.productId === item.productId &&
              i.color === item.color &&
              i.size === item.size
          );
          if (existing) {
            return {
              syncStatus: "idle",
              items: state.items.map((i) =>
                i.productId === item.productId &&
                i.color === item.color &&
                i.size === item.size
                  ? { ...i, qty: i.qty + item.qty }
                  : i
              ),
              isOpen: true,
            };
          }
          return { items: [...state.items, item], isOpen: true, syncStatus: "idle" };
        }),

      removeItem: (productId, color, size) =>
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(
                i.productId === productId &&
                i.color === color &&
                i.size === size
              )
          ),
        })),

      updateQty: (productId, color, size, qty) =>
        set((state) => {
          if (qty <= 0) {
            return {
              items: state.items.filter(
                (i) =>
                  !(
                    i.productId === productId &&
                    i.color === color &&
                    i.size === size
                  )
              ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.productId === productId &&
              i.color === color &&
              i.size === size
                ? { ...i, qty }
                : i
            ),
          };
        }),

      clearCart: () => set({ items: [], syncStatus: "idle", lastSyncChanges: 0 }),

      syncWithCatalog: async () => {
        const ids = [...new Set(get().items.map((i) => i.productId))];
        if (ids.length === 0) {
          set({ syncStatus: "synced", lastSyncedAt: Date.now(), lastSyncChanges: 0 });
          return;
        }
        const seq = ++syncSeq;
        set({ syncStatus: "syncing" });
        try {
          const res = await fetch("/api/cart/prices", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ids }),
            cache: "no-store",
            // A stalled request must end in "error" (with a retry button), never hang in "syncing"
            signal: AbortSignal.timeout(10_000),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const { products } = (await res.json()) as { products: CatalogEntry[] };
          if (seq !== syncSeq) return; // a newer sync superseded this one

          const byId = new Map(products.map((p) => [p._id, p]));
          const checked = new Set(ids);
          let changes = 0;
          const items = get().items.map((item) => {
            // Lines added while the request was in flight are checked by the next sync
            if (!checked.has(item.productId)) return item;
            const product = byId.get(item.productId);
            const priceUSD = product ? getEffectivePrice({ priceUSD: product.priceUSD, salePriceUSD: product.salePriceUSD ?? undefined }) : item.priceUSD;
            const inStock = product
              ? Boolean(product.availability?.find((v) => v.colorName === item.color && v.size === item.size)?.inStock)
              : false; // deleted or unpublished
            if (priceUSD !== item.priceUSD || inStock !== (item.inStock !== false)) changes++;
            return { ...item, priceUSD, inStock };
          });
          const allChecked = items.every((i) => checked.has(i.productId));
          set({
            items,
            syncStatus: allChecked ? "synced" : "idle",
            lastSyncedAt: Date.now(),
            lastSyncChanges: changes,
          });
        } catch {
          if (seq === syncSeq) set({ syncStatus: "error" });
        }
      },
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      totalItems: () => get().items.reduce((acc, i) => acc + i.qty, 0),
      subtotalUSD: () =>
        get().items.reduce((acc, i) => acc + i.priceUSD * i.qty, 0),
    }),
    {
      name: "aa-plus-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      // The server always renders an empty cart. Reading localStorage while the
      // store is created would make the first client render differ from that
      // HTML (React hydration error #418), so rehydration is deferred until
      // <CartHydration /> calls persist.rehydrate() after mount.
      skipHydration: true,
      onRehydrateStorage: () => () => {
        useCartStore.setState({ hydrated: true });
      },
    }
  )
);
