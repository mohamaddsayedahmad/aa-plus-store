import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem, ProductSize } from "@/types";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  /** False until the saved cart has been read from localStorage (after mount). */
  hydrated: boolean;
  addItem: (item: CartItem) => void;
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
          return { items: [...state.items, item], isOpen: true };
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

      clearCart: () => set({ items: [] }),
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
