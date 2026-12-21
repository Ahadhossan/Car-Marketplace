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

  removeFromWishlist: (
    itemId: string,
    type: WishlistItemType,
    category?: WishlistCategory,
  ) => void;

  isInWishlist: (
    itemId: string,
    type: WishlistItemType,
    category?: WishlistCategory,
  ) => boolean;

  getCustomerWishlist: () => WishlistItem[];

  getCustomerWishlistByCategory: (category: WishlistCategory) => WishlistItem[];

  clearWishlist: () => void;
}

const WISHLIST_VERSION = 4;

const getCurrentCustomerId = (): string | null => {
  const authState = useCustomerAuthStore.getState();
  const currentCustomer = authState.currentCustomer;

  if (!currentCustomer || !authState.isAuthenticated()) {
    return null;
  }

  const customer = authState.customers.find(
    (item) => item.id === currentCustomer.id,
  );

  return customer?.accountStatus === "active" ? customer.id : null;
};

// --------------------------------------------------
// Category and identity helpers
// --------------------------------------------------

const getCategoryFromType = (type: WishlistItemType): WishlistCategory => {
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
      return "parts";

    case "service":
      return "service";

    default:
      return "car";
  }
};

const getItemCategory = (item: WishlistItem): WishlistCategory => {
  return item.category ?? getCategoryFromType(item.type);
};

const getItemId = (item: WishlistItem): string => {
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

    case "parts":
      return item.partId?.trim() ?? "";

    case "service":
      return item.serviceId?.trim() ?? "";

    default:
      return "";
  }
};

const getItemSlug = (item: WishlistItem): string => {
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

    case "parts":
      return item.partSlug?.trim() ?? "";

    case "service":
      return item.serviceSlug?.trim() ?? "";

    default:
      return "";
  }
};

const getItemTitle = (item: WishlistItem): string => {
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

    case "parts":
      return item.partTitle?.trim() ?? "";

    case "service":
      return item.serviceTitle?.trim() ?? "";

    default:
      return "";
  }
};

const isValidTypeForCategory = (
  category: WishlistCategory,
  type: WishlistItemType,
): boolean => {
  switch (category) {
    case "car":
      return type === "new" || type === "used";

    case "motorcycle":
      return type === "new-motorcycle" || type === "used-motorcycle";

    case "bicycle":
      return type === "new-bicycle" || type === "used-bicycle";

    case "parts":
      return type === "part";

    case "service":
      return type === "service";

    default:
      return false;
  }
};

// --------------------------------------------------
// Validation and normalization
// --------------------------------------------------

const isValidWishlistItem = (item: WishlistItem): boolean => {
  if (!item || typeof item !== "object") {
    return false;
  }

  const category = getItemCategory(item);

  const itemId = getItemId(item);
  const itemSlug = getItemSlug(item);
  const itemTitle = getItemTitle(item);

  if (
    !isValidTypeForCategory(category, item.type) ||
    !itemId ||
    !itemSlug ||
    !itemTitle
  ) {
    return false;
  }

  if (
    item.price !== undefined &&
    (!Number.isFinite(item.price) || item.price < 0)
  ) {
    return false;
  }

  if (
    item.estimatedPrice !== undefined &&
    (!Number.isFinite(item.estimatedPrice) || item.estimatedPrice < 0)
  ) {
    return false;
  }

  if (
    item.stock !== undefined &&
    (!Number.isInteger(item.stock) || item.stock < 0)
  ) {
    return false;
  }

  if (
    item.customerId !== undefined &&
    item.customerId !== null &&
    typeof item.customerId !== "string"
  ) {
    return false;
  }

  return true;
};

const normalizeWishlistItem = (item: WishlistItem): WishlistItem => {
  const category = getItemCategory(item);
  const itemId = getItemId(item);
  const itemSlug = getItemSlug(item);
  const itemTitle = getItemTitle(item);

  const image = item.image ?? item.carImage ?? "";

  return {
    ...item,

    category,

    itemId,
    itemSlug,
    itemTitle,

    image,

    // Preserve legacy image field for existing UI.
    carImage: item.carImage ?? image,

    // Legacy records without customer ownership remain unassigned.
    // Never assign another customer's saved item automatically.
    customerId: item.customerId ?? null,

    addedAt:
      typeof item.addedAt === "string" && item.addedAt
        ? item.addedAt
        : new Date().toISOString(),
  };
};

const getIdentityKey = (item: WishlistItem): string => {
  return [
    item.customerId ?? "guest",
    getItemCategory(item),
    item.type,
    getItemId(item),
  ].join("::");
};

const normalizeWishlistItems = (items: WishlistItem[]): WishlistItem[] => {
  const uniqueItems = new Map<string, WishlistItem>();

  items.forEach((item) => {
    if (!item || typeof item !== "object") {
      return;
    }

    const normalizedItem = normalizeWishlistItem(item);

    if (!isValidWishlistItem(normalizedItem)) {
      return;
    }

    const identity = getIdentityKey(normalizedItem);

    if (!uniqueItems.has(identity)) {
      uniqueItems.set(identity, normalizedItem);
    }
  });

  return Array.from(uniqueItems.values());
};

// --------------------------------------------------
// Store
// --------------------------------------------------

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addToWishlist: (item) => {
        const customerId = getCurrentCustomerId();

        if (!customerId || !item || !isValidWishlistItem(item)) {
          return false;
        }

        const normalizedItem = normalizeWishlistItem(item);

        const newItem: WishlistItem = {
          ...normalizedItem,
          customerId,
          addedAt: new Date().toISOString(),
        };

        const identity = getIdentityKey(newItem);

        const alreadyExists = get().items.some(
          (existing) => getIdentityKey(existing) === identity,
        );

        if (alreadyExists) {
          return false;
        }

        set((state) => ({
          items: [newItem, ...state.items],
        }));

        return true;
      },

      removeFromWishlist: (itemId, type, category) => {
        const customerId = getCurrentCustomerId();

        if (!customerId || !itemId?.trim()) {
          return;
        }

        const resolvedCategory = category ?? getCategoryFromType(type);

        set((state) => ({
          items: state.items.filter((item) => {
            const matchesIdentity =
              item.customerId === customerId &&
              item.type === type &&
              getItemId(item) === itemId &&
              getItemCategory(item) === resolvedCategory;

            return !matchesIdentity;
          }),
        }));
      },

      isInWishlist: (itemId, type, category) => {
        const customerId = getCurrentCustomerId();

        if (!customerId || !itemId?.trim()) {
          return false;
        }

        const resolvedCategory = category ?? getCategoryFromType(type);

        return get().items.some(
          (item) =>
            item.customerId === customerId &&
            item.type === type &&
            getItemId(item) === itemId &&
            getItemCategory(item) === resolvedCategory,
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
      version: WISHLIST_VERSION,

      migrate: (persistedState) => {
        const state = persistedState as Partial<WishlistState> | undefined;

        return {
          ...state,
          items: normalizeWishlistItems(state?.items ?? []),
        };
      },

      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<WishlistState> | undefined;

        const normalizedItems = normalizeWishlistItems(persisted?.items ?? []);

        return {
          ...currentState,
          ...persisted,
          items: normalizedItems,
        };
      },
    },
  ),
);
