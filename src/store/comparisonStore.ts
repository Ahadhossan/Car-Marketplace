import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  ComparisonCategory,
  ComparisonItem,
  ComparisonItemType,
} from "../types/comparison";
import { useCustomerAuthStore } from "./customerAuthStore";
import { useDealerAuthStore } from "./dealerAuthStore";

const MAX_COMPARISON_ITEMS = 3;

interface ComparisonState {
  items: ComparisonItem[];

  addToComparison: (item: ComparisonItem) => boolean;
  removeFromComparison: (itemId: string, type: ComparisonItemType) => void;
  isInComparison: (itemId: string, type: ComparisonItemType) => boolean;
  clearComparison: () => void;
}

const getItemCategory = (item: ComparisonItem): ComparisonCategory => {
  if (item.category) {
    return item.category;
  }

  return item.type === "new-motorcycle" || item.type === "used-motorcycle"
    ? "motorcycle"
    : "car";
};

const getItemId = (item: ComparisonItem): string => {
  return getItemCategory(item) === "motorcycle"
    ? (item.motorcycleId ?? "")
    : (item.carId ?? "");
};

const getCurrentCustomerId = (): string | null => {
  const authState = useCustomerAuthStore.getState();
  const dealerState = useDealerAuthStore.getState();

  if (dealerState.currentDealer && dealerState.isAuthenticated()) {
    return null;
  }

  if (!authState.isAuthenticated()) {
    return null;
  }

  const customer = authState.currentCustomer;

  if (!customer?.id || customer.accountStatus !== "active") {
    return null;
  }

  return customer.id;
};

const isOwnedByCurrentUser = (
  item: ComparisonItem,
  customerId: string | null,
): boolean => {
  return Boolean(customerId) && item.customerId === customerId;
};

const normalizeComparisonItem = (
  item: ComparisonItem,
): ComparisonItem | null => {
  const category = getItemCategory(item);
  const itemId = getItemId(item);

  if (!itemId || !item.type) {
    return null;
  }

  if (category === "car" && item.type !== "new" && item.type !== "used") {
    return null;
  }

  if (
    category === "motorcycle" &&
    item.type !== "new-motorcycle" &&
    item.type !== "used-motorcycle"
  ) {
    return null;
  }

  if (
    !Number.isFinite(item.price) ||
    item.price < 0 ||
    !Number.isFinite(item.manufacturingYear)
  ) {
    return null;
  }

  return {
    ...item,
    category,
    customerId: item.customerId ?? null,
  };
};

const normalizeComparisonItems = (
  items: ComparisonItem[],
): ComparisonItem[] => {
  const seen = new Set<string>();
  const normalized: ComparisonItem[] = [];

  for (const rawItem of items) {
    const item = normalizeComparisonItem(rawItem);

    if (!item) continue;

    const itemId = getItemId(item);
    const key = `${item.customerId ?? "guest"}:${item.category}:${item.type}:${itemId}`;

    if (seen.has(key)) continue;

    seen.add(key);
    normalized.push(item);
  }

  return normalized;
};

export const useComparisonStore = create<ComparisonState>()(
  persist(
    (set, get) => ({
      items: [],

      addToComparison: (rawItem) => {
        const customerId = getCurrentCustomerId();

        if (!customerId) {
          return false;
        }

        const item = normalizeComparisonItem(rawItem);

        if (!item) {
          return false;
        }

        const currentItems = get().items.filter((existing) =>
          isOwnedByCurrentUser(existing, customerId),
        );

        const itemId = getItemId(item);
        const category = getItemCategory(item);

        const alreadyExists = currentItems.some(
          (existing) =>
            getItemCategory(existing) === category &&
            getItemId(existing) === itemId &&
            existing.type === item.type,
        );

        if (alreadyExists) {
          return false;
        }

        if (currentItems.length >= MAX_COMPARISON_ITEMS) {
          return false;
        }

        const newItem: ComparisonItem = {
          ...item,
          category,
          customerId,
        };

        set((state) => ({
          items: [...state.items, newItem],
        }));

        return true;
      },

      removeFromComparison: (itemId, type) => {
        const customerId = getCurrentCustomerId();

        if (!customerId) return;

        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(
                isOwnedByCurrentUser(item, customerId) &&
                getItemId(item) === itemId &&
                item.type === type
              ),
          ),
        }));
      },

      isInComparison: (itemId, type) => {
        const customerId = getCurrentCustomerId();

        if (!customerId) return false;

        return get().items.some(
          (item) =>
            isOwnedByCurrentUser(item, customerId) &&
            getItemId(item) === itemId &&
            item.type === type,
        );
      },

      clearComparison: () => {
        const customerId = getCurrentCustomerId();

        if (!customerId) return;

        set((state) => ({
          items: state.items.filter(
            (item) => !isOwnedByCurrentUser(item, customerId),
          ),
        }));
      },
    }),
    {
      name: "autonest-comparison",
      version: 2,

      migrate: (persistedState) => {
        const state = persistedState as
          | { items?: ComparisonItem[] }
          | undefined;

        return {
          items: normalizeComparisonItems(
            Array.isArray(state?.items) ? state.items : [],
          ),
        };
      },

      merge: (persistedState, currentState) => {
        const persisted = persistedState as
          | { items?: ComparisonItem[] }
          | undefined;

        return {
          ...currentState,
          items: normalizeComparisonItems(
            Array.isArray(persisted?.items) ? persisted.items : [],
          ),
        };
      },
    },
  ),
);
