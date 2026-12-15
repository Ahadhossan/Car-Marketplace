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

const getCurrentCustomerId = (): string | null => {
  const authState = useCustomerAuthStore.getState();

  if (!authState.isAuthenticated()) {
    return null;
  }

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

  return currentCustomer.id;
};

const isCurrentOwner = (item: WishlistItem): boolean => {
  return (item.customerId ?? null) === getCurrentCustomerId();
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addToWishlist: (item) => {
        const customerId = getCurrentCustomerId();

        const alreadyExists = get().items.some(
          (existing) =>
            existing.carId === item.carId &&
            existing.type === item.type &&
            (existing.customerId ?? null) === customerId,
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

        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(
                item.carId === carId &&
                item.type === type &&
                (item.customerId ?? null) === customerId
              ),
          ),
        }));
      },

      isInWishlist: (carId, type) => {
        const customerId = getCurrentCustomerId();

        return get().items.some(
          (item) =>
            item.carId === carId &&
            item.type === type &&
            (item.customerId ?? null) === customerId,
        );
      },

      clearWishlist: () => {
        const customerId = getCurrentCustomerId();

        set((state) => ({
          items: state.items.filter(
            (item) => (item.customerId ?? null) !== customerId,
          ),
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
          // Legacy wishlist items remain in the guest wishlist.
          items: (state.items ?? []).map((item) => ({
            ...item,
            customerId: item.customerId ?? null,
          })),
        };
      },
    },
  ),
);
