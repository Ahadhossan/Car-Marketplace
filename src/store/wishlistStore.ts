import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { WishlistItem } from "../types/wishlist";
import { useCustomerAuthStore } from "./customerAuthStore";

interface WishlistState {
  items: WishlistItem[];

  addToWishlist: (item: WishlistItem) => boolean;

  removeFromWishlist: (carId: string, type: WishlistItem["type"]) => void;

  isInWishlist: (carId: string, type: WishlistItem["type"]) => boolean;

  clearWishlist: () => void;
}

/**
 * Return the active authenticated customer's ID.
 * Guest, dealer, showroom and inactive sessions are not eligible.
 */
const getCurrentCustomerId = (): string | null => {
  const authState = useCustomerAuthStore.getState();
  const currentCustomer = authState.currentCustomer;

  if (!currentCustomer) {
    return null;
  }

  const customer = authState.customers.find(
    (item) => item.id === currentCustomer.id,
  );

  if (!customer || customer.accountStatus !== "active") {
    return null;
  }

  return customer.id;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addToWishlist: (item) => {
        const customerId = getCurrentCustomerId();

        // Wishlist is available only to active customers.
        if (!customerId) {
          return false;
        }

        if (
          !item.carId?.trim() ||
          !item.carSlug?.trim() ||
          !item.carTitle?.trim() ||
          !["new", "used"].includes(item.type) ||
          !Number.isFinite(item.price) ||
          item.price < 0
        ) {
          return false;
        }

        const alreadyExists = get().items.some(
          (existing) =>
            existing.carId === item.carId &&
            existing.type === item.type &&
            existing.customerId === customerId,
        );

        if (alreadyExists) {
          return false;
        }

        const newItem: WishlistItem = {
          ...item,
          customerId,
          addedAt: new Date().toISOString(),
        };

        set((state) => ({
          items: [newItem, ...state.items],
        }));

        return true;
      },

      removeFromWishlist: (carId, type) => {
        const customerId = getCurrentCustomerId();

        if (!customerId) {
          return;
        }

        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(
                item.carId === carId &&
                item.type === type &&
                item.customerId === customerId
              ),
          ),
        }));
      },

      isInWishlist: (carId, type) => {
        const customerId = getCurrentCustomerId();

        if (!customerId) {
          return false;
        }

        return get().items.some(
          (item) =>
            item.carId === carId &&
            item.type === type &&
            item.customerId === customerId,
        );
      },

      clearWishlist: () => {
        const customerId = getCurrentCustomerId();

        if (!customerId) {
          return;
        }

        set((state) => ({
          items: state.items.filter((item) => item.customerId !== customerId),
        }));
      },
    }),
    {
      name: "autonest-wishlist",
      version: 2,

      migrate: (persistedState) => {
        const state = persistedState as WishlistState;

        return {
          ...state,
          // Keep legacy guest items separate from customer wishlists.
          items: (state.items ?? []).map((item) => ({
            ...item,
            customerId: item.customerId ?? null,
          })),
        };
      },
    },
  ),
);
