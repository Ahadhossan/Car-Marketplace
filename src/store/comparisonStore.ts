import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ComparisonItem } from "../types/comparison";
import { useCustomerAuthStore } from "./customerAuthStore";

const MAX_COMPARISON_ITEMS = 3;

interface ComparisonState {
  items: ComparisonItem[];

  addToComparison: (item: ComparisonItem) => boolean;
  removeFromComparison: (carId: string, type: ComparisonItem["type"]) => void;
  isInComparison: (carId: string, type: ComparisonItem["type"]) => boolean;
  clearComparison: () => void;
}

const getCurrentCustomerId = (): string | null => {
  const authState = useCustomerAuthStore.getState();

  if (!authState.isAuthenticated()) {
    return null;
  }

  return authState.currentCustomer?.id ?? null;
};

const isOwnedByCurrentUser = (
  item: ComparisonItem,
  customerId: string | null,
) => (item.customerId ?? null) === customerId;

export const useComparisonStore = create<ComparisonState>()(
  persist(
    (set, get) => ({
      items: [],

      addToComparison: (item) => {
        const customerId = getCurrentCustomerId();

        const currentItems = get().items.filter((existing) =>
          isOwnedByCurrentUser(existing, customerId),
        );

        const alreadyExists = currentItems.some(
          (existing) =>
            existing.carId === item.carId && existing.type === item.type,
        );

        if (alreadyExists) {
          return false;
        }

        if (currentItems.length >= MAX_COMPARISON_ITEMS) {
          return false;
        }

        const newItem: ComparisonItem = {
          ...item,
          customerId,
        };

        set((state) => ({
          items: [...state.items, newItem],
        }));

        return true;
      },

      removeFromComparison: (carId, type) => {
        const customerId = getCurrentCustomerId();

        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(
                isOwnedByCurrentUser(item, customerId) &&
                item.carId === carId &&
                item.type === type
              ),
          ),
        }));
      },

      isInComparison: (carId, type) => {
        const customerId = getCurrentCustomerId();

        return get().items.some(
          (item) =>
            isOwnedByCurrentUser(item, customerId) &&
            item.carId === carId &&
            item.type === type,
        );
      },

      clearComparison: () => {
        const customerId = getCurrentCustomerId();

        set((state) => ({
          items: state.items.filter(
            (item) => !isOwnedByCurrentUser(item, customerId),
          ),
        }));
      },
    }),
    {
      name: "autonest-comparison",
    },
  ),
);
