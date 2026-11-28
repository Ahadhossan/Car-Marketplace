import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WishlistItem } from "../types/wishlist";

interface WishlistState {
  items: WishlistItem[];

  addToWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (carId: string, type: WishlistItem["type"]) => void;
  isInWishlist: (carId: string, type: WishlistItem["type"]) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addToWishlist: (item) =>
        set((state) => {
          const alreadyExists = state.items.some(
            (existing) =>
              existing.carId === item.carId && existing.type === item.type,
          );

          if (alreadyExists) return state;

          return {
            items: [item, ...state.items],
          };
        }),

      removeFromWishlist: (carId, type) =>
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.carId === carId && item.type === type),
          ),
        })),

      isInWishlist: (carId, type) =>
        get().items.some((item) => item.carId === carId && item.type === type),

      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: "autonest-wishlist",
    },
  ),
);
