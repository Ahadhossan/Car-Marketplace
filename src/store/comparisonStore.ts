import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  ComparisonCategory,
  ComparisonItem,
  ComparisonItemType,
} from "../types/comparison";

import { useCustomerAuthStore } from "./customerAuthStore";
import { useDealerAuthStore } from "./dealerAuthStore";

const MAX_COMPARISON_ITEMS_PER_CATEGORY = 3;

const COMPARISON_VERSION = 3;

interface ComparisonState {
  items: ComparisonItem[];

  addToComparison: (item: ComparisonItem) => boolean;

  removeFromComparison: (
    itemId: string,
    type: ComparisonItemType,
    category?: ComparisonCategory,
  ) => void;

  isInComparison: (
    itemId: string,
    type: ComparisonItemType,
    category?: ComparisonCategory,
  ) => boolean;

  getCustomerComparison: () => ComparisonItem[];

  getCustomerComparisonByCategory: (
    category: ComparisonCategory,
  ) => ComparisonItem[];

  clearComparison: (category?: ComparisonCategory) => void;
}

// --------------------------------------------------
// Customer authentication
// --------------------------------------------------

const getCurrentCustomerId = (): string | null => {
  const customerState = useCustomerAuthStore.getState();
  const dealerState = useDealerAuthStore.getState();

  if (dealerState.currentDealer && dealerState.isAuthenticated()) {
    return null;
  }

  if (!customerState.isAuthenticated()) {
    return null;
  }

  const currentCustomer = customerState.currentCustomer;

  if (!currentCustomer?.id) {
    return null;
  }

  const latestCustomer = customerState.customers.find(
    (customer) => customer.id === currentCustomer.id,
  );

  if (!latestCustomer || latestCustomer.accountStatus !== "active") {
    return null;
  }

  return latestCustomer.id;
};

const isOwnedByCustomer = (
  item: ComparisonItem,
  customerId: string,
): boolean => {
  return item.customerId === customerId;
};

// --------------------------------------------------
// Category and identity helpers
// --------------------------------------------------

const getCategoryFromType = (type: ComparisonItemType): ComparisonCategory => {
  switch (type) {
    case "new":
    case "used":
      return "car";

    case "new-motorcycle":
    case "used-motorcycle":
      return "motorcycle";

    case "new-bicycle":
    case "used-bicycle":
      return "bicycle";

    case "part":
      return "part";

    case "service":
      return "service";

    default:
      return "car";
  }
};

const getItemCategory = (item: ComparisonItem): ComparisonCategory => {
  return item.category ?? getCategoryFromType(item.type);
};

const getItemId = (item: ComparisonItem): string => {
  if (item.itemId?.trim()) {
    return item.itemId.trim();
  }

  switch (getItemCategory(item)) {
    case "car":
      return item.carId?.trim() ?? "";

    case "motorcycle":
      return item.motorcycleId?.trim() ?? "";

    case "bicycle":
      return item.bicycleId?.trim() ?? "";

    case "part":
      return item.partId?.trim() ?? "";

    case "service":
      return item.serviceId?.trim() ?? "";

    default:
      return "";
  }
};

const getItemSlug = (item: ComparisonItem): string => {
  if (item.itemSlug?.trim()) {
    return item.itemSlug.trim();
  }

  switch (getItemCategory(item)) {
    case "car":
      return item.carSlug?.trim() ?? "";

    case "motorcycle":
      return item.motorcycleSlug?.trim() ?? "";

    case "bicycle":
      return item.bicycleSlug?.trim() ?? "";

    case "part":
      return item.partSlug?.trim() ?? "";

    case "service":
      return item.serviceSlug?.trim() ?? "";

    default:
      return "";
  }
};

const getItemTitle = (item: ComparisonItem): string => {
  if (item.itemTitle?.trim()) {
    return item.itemTitle.trim();
  }

  switch (getItemCategory(item)) {
    case "car":
      return item.carTitle?.trim() ?? "";

    case "motorcycle":
      return item.motorcycleTitle?.trim() ?? "";

    case "bicycle":
      return item.bicycleTitle?.trim() ?? "";

    case "part":
      return item.partTitle?.trim() ?? "";

    case "service":
      return item.serviceTitle?.trim() ?? "";

    default:
      return "";
  }
};

const isValidTypeForCategory = (
  category: ComparisonCategory,
  type: ComparisonItemType,
): boolean => {
  switch (category) {
    case "car":
      return type === "new" || type === "used";

    case "motorcycle":
      return type === "new-motorcycle" || type === "used-motorcycle";

    case "bicycle":
      return type === "new-bicycle" || type === "used-bicycle";

    case "part":
      return type === "part";

    case "service":
      return type === "service";

    default:
      return false;
  }
};

const getIdentityKey = (item: ComparisonItem): string => {
  return [
    item.customerId ?? "guest",
    getItemCategory(item),
    item.type,
    getItemId(item),
  ].join("::");
};

// --------------------------------------------------
// Validation and normalization
// --------------------------------------------------

const isValidOptionalNumber = (
  value: number | undefined,
  minimum = 0,
): boolean => {
  return value === undefined || (Number.isFinite(value) && value >= minimum);
};

const normalizeComparisonItem = (
  rawItem: ComparisonItem,
): ComparisonItem | null => {
  if (!rawItem || typeof rawItem !== "object") {
    return null;
  }

  const category = getItemCategory(rawItem);

  const itemId = getItemId(rawItem);
  const itemSlug = getItemSlug(rawItem);
  const itemTitle = getItemTitle(rawItem);

  if (
    !itemId ||
    !rawItem.type ||
    !isValidTypeForCategory(category, rawItem.type)
  ) {
    return null;
  }

  if (
    !isValidOptionalNumber(rawItem.price) ||
    !isValidOptionalNumber(rawItem.estimatedPrice) ||
    !isValidOptionalNumber(rawItem.manufacturingYear, 0) ||
    !isValidOptionalNumber(rawItem.registrationYear, 0) ||
    !isValidOptionalNumber(rawItem.engineCC) ||
    !isValidOptionalNumber(rawItem.motorPowerKW) ||
    !isValidOptionalNumber(rawItem.batteryCapacityKWh) ||
    !isValidOptionalNumber(rawItem.rangeKm) ||
    !isValidOptionalNumber(rawItem.mileage) ||
    !isValidOptionalNumber(rawItem.gearCount)
  ) {
    return null;
  }

  if (
    rawItem.customerId !== undefined &&
    rawItem.customerId !== null &&
    typeof rawItem.customerId !== "string"
  ) {
    return null;
  }

  return {
    ...rawItem,

    category,

    itemId,
    itemSlug,
    itemTitle,

    image: rawItem.image ?? rawItem.carImage ?? "",
    carImage: rawItem.carImage ?? rawItem.image ?? "",

    customerId: rawItem.customerId ?? null,
  };
};

const normalizeComparisonItems = (
  rawItems: ComparisonItem[],
): ComparisonItem[] => {
  const uniqueItems = new Map<string, ComparisonItem>();

  for (const rawItem of rawItems) {
    const item = normalizeComparisonItem(rawItem);

    if (!item) {
      continue;
    }

    const identity = getIdentityKey(item);

    if (!uniqueItems.has(identity)) {
      uniqueItems.set(identity, item);
    }
  }

  return Array.from(uniqueItems.values());
};

// --------------------------------------------------
// Store
// --------------------------------------------------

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

        const category = getItemCategory(item);

        const newItem: ComparisonItem = {
          ...item,
          category,
          customerId,
        };

        const currentItems = get().items.filter((existing) =>
          isOwnedByCustomer(existing, customerId),
        );

        const identity = getIdentityKey(newItem);

        const alreadyExists = currentItems.some(
          (existing) => getIdentityKey(existing) === identity,
        );

        if (alreadyExists) {
          return false;
        }

        // Maximum 3 items within the same category.
        const categoryItems = currentItems.filter(
          (existing) => getItemCategory(existing) === category,
        );

        if (categoryItems.length >= MAX_COMPARISON_ITEMS_PER_CATEGORY) {
          return false;
        }

        set((state) => ({
          items: [...state.items, newItem],
        }));

        return true;
      },

      removeFromComparison: (itemId, type, category) => {
        const customerId = getCurrentCustomerId();

        if (!customerId || !itemId?.trim()) {
          return;
        }

        const resolvedCategory = category ?? getCategoryFromType(type);

        set((state) => ({
          items: state.items.filter((item) => {
            const matchesItem =
              isOwnedByCustomer(item, customerId) &&
              getItemId(item) === itemId &&
              item.type === type &&
              getItemCategory(item) === resolvedCategory;

            return !matchesItem;
          }),
        }));
      },

      isInComparison: (itemId, type, category) => {
        const customerId = getCurrentCustomerId();

        if (!customerId || !itemId?.trim()) {
          return false;
        }

        const resolvedCategory = category ?? getCategoryFromType(type);

        return get().items.some(
          (item) =>
            isOwnedByCustomer(item, customerId) &&
            getItemId(item) === itemId &&
            item.type === type &&
            getItemCategory(item) === resolvedCategory,
        );
      },

      getCustomerComparison: () => {
        const customerId = getCurrentCustomerId();

        if (!customerId) {
          return [];
        }

        return get().items.filter((item) =>
          isOwnedByCustomer(item, customerId),
        );
      },

      getCustomerComparisonByCategory: (category) => {
        const customerId = getCurrentCustomerId();

        if (!customerId) {
          return [];
        }

        return get().items.filter(
          (item) =>
            isOwnedByCustomer(item, customerId) &&
            getItemCategory(item) === category,
        );
      },

      clearComparison: (category) => {
        const customerId = getCurrentCustomerId();

        if (!customerId) {
          return;
        }

        set((state) => ({
          items: state.items.filter((item) => {
            if (!isOwnedByCustomer(item, customerId)) {
              return true;
            }

            if (!category) {
              return false;
            }

            return getItemCategory(item) !== category;
          }),
        }));
      },
    }),
    {
      name: "autonest-comparison",
      version: COMPARISON_VERSION,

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
