import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  WishlistCategory,
  WishlistItem,
  WishlistItemType,
} from "../types/wishlist";

import { useCustomerAuthStore } from "./customerAuthStore";

interface WishlistState {
  items: WishlistItem[];

  addToWishlist: (item: WishlistItem) => boolean;

  removeFromWishlist: (itemId: string, type: WishlistItemType) => void;

  isInWishlist: (itemId: string, type: WishlistItemType) => boolean;

  getCustomerWishlist: () => WishlistItem[];

  getCustomerWishlistByCategory: (category: WishlistCategory) => WishlistItem[];

  clearWishlist: () => void;
}

const CAR_TYPES = ["new", "used"];

const MOTORCYCLE_TYPES = ["new-motorcycle", "used-motorcycle"];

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

const getItemCategory = (item: WishlistItem): WishlistCategory => {
  if (item.category) {
    return item.category;
  }

  return MOTORCYCLE_TYPES.includes(item.type) ? "motorcycle" : "car";
};

const getItemId = (item: WishlistItem): string => {
  const category = getItemCategory(item);

  return category === "motorcycle"
    ? (item.motorcycleId ?? "")
    : (item.carId ?? "");
};

const isValidWishlistItem = (item: WishlistItem): boolean => {
  if (
    !item ||
    !Number.isFinite(item.price) ||
    item.price < 0 ||
    !item.brand?.trim() ||
    !item.model?.trim() ||
    !item.location?.trim()
  ) {
    return false;
  }

  const category = getItemCategory(item);

  if (category === "car") {
    return (
      CAR_TYPES.includes(item.type) &&
      Boolean(item.carId?.trim()) &&
      Boolean(item.carSlug?.trim()) &&
      Boolean(item.carTitle?.trim())
    );
  }

  return (
    MOTORCYCLE_TYPES.includes(item.type) &&
    Boolean(item.motorcycleId?.trim()) &&
    Boolean(item.motorcycleSlug?.trim()) &&
    Boolean(item.motorcycleTitle?.trim())
  );
};

const normalizeWishlistItem = (item: WishlistItem): WishlistItem => {
  const category = getItemCategory(item);

  return {
    ...item,
    category,
    customerId: item.customerId ?? null,
  };
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addToWishlist: (item) => {
        const customerId = getCurrentCustomerId();

        if (!customerId || !isValidWishlistItem(item)) {
          return false;
        }

        const normalizedItem = normalizeWishlistItem(item);
        const itemId = getItemId(normalizedItem);

        const alreadyExists = get().items.some(
          (existing) =>
            existing.customerId === customerId &&
            getItemCategory(existing) === normalizedItem.category &&
            getItemId(existing) === itemId &&
            existing.type === normalizedItem.type,
        );

        if (alreadyExists) {
          return false;
        }

        const newItem: WishlistItem = {
          ...normalizedItem,
          customerId,
          addedAt: new Date().toISOString(),
        };

        set((state) => ({
          items: [newItem, ...state.items],
        }));

        return true;
      },

      removeFromWishlist: (itemId, type) => {
        const customerId = getCurrentCustomerId();

        if (!customerId || !itemId.trim()) {
          return;
        }

        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(
                item.customerId === customerId &&
                item.type === type &&
                getItemId(item) === itemId
              ),
          ),
        }));
      },

      isInWishlist: (itemId, type) => {
        const customerId = getCurrentCustomerId();

        if (!customerId || !itemId.trim()) {
          return false;
        }

        return get().items.some(
          (item) =>
            item.customerId === customerId &&
            item.type === type &&
            getItemId(item) === itemId,
        );
      },

      getCustomerWishlist: () => {
        const customerId = getCurrentCustomerId();

        if (!customerId) {
          return [];
        }

        return get().items.filter((item) => item.customerId === customerId);
      },

      getCustomerWishlistByCategory: (category) => {
        const customerId = getCurrentCustomerId();

        if (!customerId) {
          return [];
        }

        return get().items.filter(
          (item) =>
            item.customerId === customerId &&
            getItemCategory(item) === category,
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
      version: 3,

      migrate: (persistedState) => {
        const state = persistedState as Partial<WishlistState> | undefined;

        return {
          ...state,
          items: (state?.items ?? []).map((item) =>
            normalizeWishlistItem(item),
          ),
        };
      },

      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<WishlistState> | undefined;

        const normalizedItems = (persisted?.items ?? [])
          .map(normalizeWishlistItem)
          .filter(isValidWishlistItem);

        return {
          ...currentState,
          ...persisted,
          items: normalizedItems,
        };
      },
    },
  ),
);
