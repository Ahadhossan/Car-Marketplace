import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  CreateSavedSearchData,
  NewCarSearchFilters,
  NewMotorcycleSearchFilters,
  NewBicycleSearchFilters,
  SavedSearch,
  SavedSearchFilters,
  SavedSearchMarketplace,
  UpdateSavedSearchData,
  UsedCarSearchFilters,
  UsedMotorcycleSearchFilters,
  UsedBicycleSearchFilters,
} from "../types/savedSearch";

interface SavedSearchState {
  savedSearches: SavedSearch[];

  addSavedSearch: (
    customerId: string,
    data: CreateSavedSearchData,
  ) => SavedSearch | null;

  updateSavedSearch: (
    customerId: string,
    savedSearchId: string,
    data: UpdateSavedSearchData,
  ) => boolean;

  removeSavedSearch: (customerId: string, savedSearchId: string) => boolean;

  getCustomerSavedSearches: (customerId: string) => SavedSearch[];

  clearCustomerSavedSearches: (customerId: string) => void;
}

// --------------------------------------------------
// Filter keys
// --------------------------------------------------

const NEW_CAR_FILTER_KEYS: (keyof NewCarSearchFilters)[] = [
  "search",
  "brand",
  "model",
  "bodyType",
  "fuel",
  "transmission",
  "district",
  "city",
  "area",
  "minPrice",
  "maxPrice",
  "sort",
  "availability",
  "priceMode",
];

const USED_CAR_FILTER_KEYS: (keyof UsedCarSearchFilters)[] = [
  "search",
  "brand",
  "district",
  "city",
  "area",
  "bodyType",
  "condition",
  "fuel",
  "transmission",
  "minPrice",
  "maxPrice",
  "maxMileage",
  "sort",
];

const NEW_MOTORCYCLE_FILTER_KEYS: (keyof NewMotorcycleSearchFilters)[] = [
  "search",
  "brand",
  "model",
  "fuel",
  "transmission",
  "district",
  "city",
  "area",
  "minPrice",
  "maxPrice",
  "minEngineCC",
  "maxEngineCC",
  "sort",
  "availability",
];

const USED_MOTORCYCLE_FILTER_KEYS: (keyof UsedMotorcycleSearchFilters)[] = [
  "search",
  "brand",
  "model",
  "fuel",
  "transmission",
  "condition",
  "district",
  "city",
  "area",
  "minPrice",
  "maxPrice",
  "minEngineCC",
  "maxEngineCC",
  "maxMileage",
  "sort",
  "availability",
];

const NEW_BICYCLE_FILTER_KEYS: (keyof NewBicycleSearchFilters)[] = [
  "search",
  "brand",
  "model",
  "bicycleType",
  "frameMaterial",
  "brakeType",
  "suspension",
  "wheelSize",
  "minGearCount",
  "maxGearCount",
  "isElectric",
  "district",
  "city",
  "area",
  "minPrice",
  "maxPrice",
  "sort",
  "availability",
];

const USED_BICYCLE_FILTER_KEYS: (keyof UsedBicycleSearchFilters)[] = [
  "search",
  "brand",
  "model",
  "bicycleType",
  "frameMaterial",
  "brakeType",
  "suspension",
  "wheelSize",
  "minGearCount",
  "maxGearCount",
  "isElectric",
  "condition",
  "district",
  "city",
  "area",
  "minPrice",
  "maxPrice",
  "sort",
  "availability",
];

// --------------------------------------------------
// Validation helpers
// --------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidMarketplace(value: unknown): value is SavedSearchMarketplace {
  return (
    value === "new" ||
    value === "used" ||
    value === "new-motorcycle" ||
    value === "used-motorcycle" ||
    value === "new-bicycle" ||
    value === "used-bicycle"
  );
}

function isValidDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    Number.isFinite(new Date(value).getTime())
  );
}

function createId(existingIds: Set<string>): string {
  let id = "";

  do {
    id = `saved-search-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  } while (existingIds.has(id));

  return id;
}

// --------------------------------------------------
// Filter normalization
// --------------------------------------------------

function normalizeFilters(
  marketplace: SavedSearchMarketplace,
  filters: SavedSearchFilters,
): SavedSearchFilters | null {
  if (!isValidMarketplace(marketplace) || !isRecord(filters)) {
    return null;
  }

  let keys: string[];

  switch (marketplace) {
    case "new":
      keys = NEW_CAR_FILTER_KEYS;
      break;

    case "used":
      keys = USED_CAR_FILTER_KEYS;
      break;

    case "new-motorcycle":
      keys = NEW_MOTORCYCLE_FILTER_KEYS;
      break;

    case "used-motorcycle":
      keys = USED_MOTORCYCLE_FILTER_KEYS;
      break;

    case "new-bicycle":
      keys = NEW_BICYCLE_FILTER_KEYS;
      break;

    case "used-bicycle":
      keys = USED_BICYCLE_FILTER_KEYS;
      break;

    default:
      return null;
  }

  const source = filters as unknown as Record<string, unknown>;
  const normalized: Record<string, string> = {};

  for (const key of keys) {
    const value = source[key];

    if (value !== undefined && typeof value !== "string") {
      return null;
    }

    normalized[key] = (value ?? "").trim();
  }

  return normalized as unknown as SavedSearchFilters;
}

function areSameFilters(
  first: SavedSearchFilters,
  second: SavedSearchFilters,
): boolean {
  return JSON.stringify(first) === JSON.stringify(second);
}

// --------------------------------------------------
// Persisted data normalization
// --------------------------------------------------

function normalizePersistedSearches(value: unknown): SavedSearch[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const normalizedSearches: SavedSearch[] = [];
  const existingIds = new Set<string>();

  for (const item of value) {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      typeof item.customerId !== "string" ||
      typeof item.name !== "string" ||
      !isValidMarketplace(item.marketplace)
    ) {
      continue;
    }

    const id = item.id.trim();
    const customerId = item.customerId.trim();
    const name = item.name.trim().slice(0, 80);

    if (!id || !customerId || !name || existingIds.has(id)) {
      continue;
    }

    const marketplace = item.marketplace;

    const filters = normalizeFilters(
      marketplace,
      item.filters as SavedSearchFilters,
    );

    if (!filters) {
      continue;
    }

    const now = new Date().toISOString();

    const createdAt = isValidDate(item.createdAt) ? item.createdAt : now;

    const updatedAt = isValidDate(item.updatedAt) ? item.updatedAt : createdAt;

    normalizedSearches.push({
      id,
      customerId,
      name,
      marketplace,
      filters,
      createdAt,
      updatedAt,
    });

    existingIds.add(id);
  }

  return normalizedSearches;
}

// --------------------------------------------------
// Store
// --------------------------------------------------

export const useSavedSearchStore = create<SavedSearchState>()(
  persist(
    (set, get) => ({
      savedSearches: [],

      // ----------------------------------------------
      // Add saved search
      // ----------------------------------------------

      addSavedSearch: (customerId, data) => {
        if (typeof customerId !== "string" || !isRecord(data)) {
          return null;
        }

        const normalizedCustomerId = customerId.trim();

        if (
          !normalizedCustomerId ||
          typeof data.name !== "string" ||
          !isValidMarketplace(data.marketplace)
        ) {
          return null;
        }

        const name = data.name.trim();

        if (!name || name.length > 80) {
          return null;
        }

        const marketplace = data.marketplace;

        const filters = normalizeFilters(
          marketplace,
          data.filters as SavedSearchFilters,
        );

        if (!filters) {
          return null;
        }

        const existing = get().savedSearches.find(
          (item) =>
            item.customerId === normalizedCustomerId &&
            item.marketplace === marketplace &&
            areSameFilters(item.filters, filters),
        );

        if (existing) {
          return existing;
        }

        const now = new Date().toISOString();

        const existingIds = new Set(get().savedSearches.map((item) => item.id));

        const newSearch: SavedSearch = {
          id: createId(existingIds),
          customerId: normalizedCustomerId,
          name,
          marketplace,
          filters,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          savedSearches: [...state.savedSearches, newSearch],
        }));

        return newSearch;
      },

      // ----------------------------------------------
      // Update saved search
      // ----------------------------------------------

      updateSavedSearch: (customerId, savedSearchId, data) => {
        if (
          typeof customerId !== "string" ||
          typeof savedSearchId !== "string" ||
          !isRecord(data)
        ) {
          return false;
        }

        const normalizedCustomerId = customerId.trim();
        const normalizedSearchId = savedSearchId.trim();

        if (!normalizedCustomerId || !normalizedSearchId) {
          return false;
        }

        const existing = get().savedSearches.find(
          (item) =>
            item.id === normalizedSearchId &&
            item.customerId === normalizedCustomerId,
        );

        if (!existing) {
          return false;
        }

        let nextName = existing.name;

        if (data.name !== undefined) {
          if (typeof data.name !== "string") {
            return false;
          }

          nextName = data.name.trim();

          if (!nextName || nextName.length > 80) {
            return false;
          }
        }

        const nextFilters =
          data.filters !== undefined
            ? normalizeFilters(
                existing.marketplace,
                data.filters as SavedSearchFilters,
              )
            : existing.filters;

        if (!nextFilters) {
          return false;
        }

        const duplicate = get().savedSearches.some(
          (item) =>
            item.id !== normalizedSearchId &&
            item.customerId === normalizedCustomerId &&
            item.marketplace === existing.marketplace &&
            areSameFilters(item.filters, nextFilters),
        );

        if (duplicate) {
          return false;
        }

        set((state) => ({
          savedSearches: state.savedSearches.map((item) =>
            item.id === normalizedSearchId &&
            item.customerId === normalizedCustomerId
              ? {
                  ...item,
                  name: nextName,
                  filters: nextFilters,
                  updatedAt: new Date().toISOString(),
                }
              : item,
          ),
        }));

        return true;
      },

      // ----------------------------------------------
      // Remove saved search
      // ----------------------------------------------

      removeSavedSearch: (customerId, savedSearchId) => {
        if (
          typeof customerId !== "string" ||
          typeof savedSearchId !== "string"
        ) {
          return false;
        }

        const normalizedCustomerId = customerId.trim();
        const normalizedSearchId = savedSearchId.trim();

        if (!normalizedCustomerId || !normalizedSearchId) {
          return false;
        }

        const existing = get().savedSearches.some(
          (item) =>
            item.id === normalizedSearchId &&
            item.customerId === normalizedCustomerId,
        );

        if (!existing) {
          return false;
        }

        set((state) => ({
          savedSearches: state.savedSearches.filter(
            (item) =>
              !(
                item.id === normalizedSearchId &&
                item.customerId === normalizedCustomerId
              ),
          ),
        }));

        return true;
      },

      // ----------------------------------------------
      // Get customer saved searches
      // ----------------------------------------------

      getCustomerSavedSearches: (customerId) => {
        if (typeof customerId !== "string" || !customerId.trim()) {
          return [];
        }

        const normalizedCustomerId = customerId.trim();

        return get()
          .savedSearches.filter(
            (item) => item.customerId === normalizedCustomerId,
          )
          .sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
          );
      },

      // ----------------------------------------------
      // Clear customer saved searches
      // ----------------------------------------------

      clearCustomerSavedSearches: (customerId) => {
        if (typeof customerId !== "string") {
          return;
        }

        const normalizedCustomerId = customerId.trim();

        if (!normalizedCustomerId) {
          return;
        }

        set((state) => ({
          savedSearches: state.savedSearches.filter(
            (item) => item.customerId !== normalizedCustomerId,
          ),
        }));
      },
    }),
    {
      name: "autonest-saved-searches",
      storage: createJSONStorage(() => localStorage),
      version: 1,

      partialize: (state) => ({
        savedSearches: state.savedSearches,
      }),

      merge: (persistedState, currentState) => {
        const persisted = isRecord(persistedState) ? persistedState : {};

        return {
          ...currentState,
          savedSearches: normalizePersistedSearches(persisted.savedSearches),
        };
      },
    },
  ),
);
