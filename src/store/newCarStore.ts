import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { NewCar, NewCarListingStatus } from "../types/newCar";

interface DeletedNewCar {
  car: NewCar;
  deletedAt: string;
}

interface NewCarState {
  cars: NewCar[];
  deletedCars: DeletedNewCar[];

  addCar: (car: NewCar) => void;
  updateCar: (id: string, updatedData: Partial<NewCar>) => void;
  deleteCar: (id: string) => void;
  restoreCar: (id: string) => void;
  permanentlyDeleteCar: (id: string) => void;

  getCarById: (id: string) => NewCar | undefined;
  getCarsByDealerId: (dealerId: string) => NewCar[];
  getDeletedCarsByDealerId: (dealerId: string) => DeletedNewCar[];
}

interface PersistedNewCarState {
  cars?: NewCar[];
  deletedCars?: DeletedNewCar[];
}

const validListingStatuses: NewCarListingStatus[] = [
  "pending",
  "active",
  "inactive",
  "suspended",
];

/**
 * Inventory stock must always be a non-negative integer.
 */
function isValidStock(stock: number): boolean {
  return (
    typeof stock === "number" &&
    Number.isFinite(stock) &&
    Number.isInteger(stock) &&
    stock >= 0
  );
}

/**
 * Validate listing lifecycle status.
 */
function isValidListingStatus(status: unknown): status is NewCarListingStatus {
  return (
    typeof status === "string" &&
    validListingStatuses.includes(status as NewCarListingStatus)
  );
}

/**
 * Normalize car data.
 *
 * Stock is the source of truth for availability.
 * Listing status is independent of stock.
 *
 * Legacy listings without listingStatus default to active.
 */
function normalizeCar(car: NewCar): NewCar | null {
  if (
    !car ||
    typeof car !== "object" ||
    typeof car.id !== "string" ||
    !car.id.trim() ||
    typeof car.slug !== "string" ||
    !car.slug.trim() ||
    !isValidStock(car.stock)
  ) {
    return null;
  }

  const listingStatus = car.listingStatus ?? "active";

  if (!isValidListingStatus(listingStatus)) {
    return null;
  }

  return {
    ...car,
    id: car.id.trim(),
    slug: car.slug.trim(),
    listingStatus,
    status: car.stock > 0 ? "available" : "out-of-stock",
  };
}

/**
 * Normalize slugs before comparing them.
 */
function normalizeSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

/**
 * Check duplicate IDs across active and deleted inventory.
 */
function hasDuplicateId(
  cars: NewCar[],
  deletedCars: DeletedNewCar[],
  id: string,
): boolean {
  return (
    cars.some((car) => car.id === id) ||
    deletedCars.some((item) => item.car.id === id)
  );
}

/**
 * Check duplicate slugs across active and deleted inventory.
 */
function hasDuplicateSlug(
  cars: NewCar[],
  deletedCars: DeletedNewCar[],
  slug: string,
  excludeId?: string,
): boolean {
  const normalizedSlug = normalizeSlug(slug);

  return (
    cars.some(
      (car) =>
        car.id !== excludeId && normalizeSlug(car.slug) === normalizedSlug,
    ) ||
    deletedCars.some(
      (item) =>
        item.car.id !== excludeId &&
        normalizeSlug(item.car.slug) === normalizedSlug,
    )
  );
}

/**
 * Normalize persisted inventory.
 *
 * This keeps older localStorage records compatible with the
 * listingStatus field introduced after the original store version.
 */
function normalizePersistedState(
  persistedState: unknown,
  currentState: NewCarState,
): NewCarState {
  const persisted = persistedState as PersistedNewCarState | null;

  if (!persisted || typeof persisted !== "object") {
    return currentState;
  }

  const cars = Array.isArray(persisted.cars)
    ? persisted.cars
        .map((car) => normalizeCar(car))
        .filter((car): car is NewCar => car !== null)
    : currentState.cars;

  const deletedCars = Array.isArray(persisted.deletedCars)
    ? persisted.deletedCars
        .filter(
          (item) => item && typeof item.deletedAt === "string" && item.car,
        )
        .map((item) => ({
          ...item,
          car: normalizeCar(item.car),
        }))
        .filter((item): item is DeletedNewCar => item.car !== null)
    : currentState.deletedCars;

  return {
    ...currentState,
    cars,
    deletedCars,
  };
}

export const useNewCarStore = create<NewCarState>()(
  persist(
    (set, get) => ({
      cars: [],
      deletedCars: [],

      /**
       * Add a new car to active inventory.
       */
      addCar: (car) =>
        set((state) => {
          const normalizedCar = normalizeCar(car);

          if (!normalizedCar) return state;

          const duplicateId = hasDuplicateId(
            state.cars,
            state.deletedCars,
            normalizedCar.id,
          );

          const duplicateSlug = hasDuplicateSlug(
            state.cars,
            state.deletedCars,
            normalizedCar.slug,
          );

          if (duplicateId || duplicateSlug) {
            return state;
          }

          return {
            cars: [normalizedCar, ...state.cars],
          };
        }),

      /**
       * Update an existing active car.
       *
       * ID and slug cannot be changed.
       * Stock controls availability.
       * Listing status remains independently manageable.
       */
      updateCar: (id, updatedData) =>
        set((state) => {
          const existingCar = state.cars.find((car) => car.id === id);

          if (!existingCar) return state;

          const candidateCar: NewCar = {
            ...existingCar,
            ...updatedData,
            id: existingCar.id,
            slug: existingCar.slug,
          };

          const normalizedCar = normalizeCar(candidateCar);

          if (!normalizedCar) return state;

          return {
            cars: state.cars.map((car) =>
              car.id === id ? normalizedCar : car,
            ),
          };
        }),

      /**
       * Move an active car into deleted inventory.
       */
      deleteCar: (id) =>
        set((state) => {
          const car = state.cars.find((item) => item.id === id);

          if (!car) return state;

          return {
            cars: state.cars.filter((item) => item.id !== id),
            deletedCars: [
              {
                car,
                deletedAt: new Date().toISOString(),
              },
              ...state.deletedCars,
            ],
          };
        }),

      /**
       * Restore a deleted car.
       *
       * Preserves listing status and re-derives availability
       * from the restored stock value.
       */
      restoreCar: (id) =>
        set((state) => {
          const deletedItem = state.deletedCars.find(
            (item) => item.car.id === id,
          );

          if (!deletedItem) return state;

          const restoredCar = normalizeCar(deletedItem.car);

          if (!restoredCar) return state;

          const remainingDeletedCars = state.deletedCars.filter(
            (item) => item.car.id !== id,
          );

          const duplicateId = hasDuplicateId(
            state.cars,
            remainingDeletedCars,
            restoredCar.id,
          );

          const duplicateSlug = hasDuplicateSlug(
            state.cars,
            remainingDeletedCars,
            restoredCar.slug,
          );

          if (duplicateId || duplicateSlug) {
            return state;
          }

          return {
            deletedCars: remainingDeletedCars,
            cars: [restoredCar, ...state.cars],
          };
        }),

      /**
       * Permanently remove a car from deleted inventory.
       */
      permanentlyDeleteCar: (id) =>
        set((state) => ({
          deletedCars: state.deletedCars.filter((item) => item.car.id !== id),
        })),

      /**
       * Get an active car by ID.
       */
      getCarById: (id) => get().cars.find((car) => car.id === id),

      /**
       * Get all active cars belonging to a dealer.
       */
      getCarsByDealerId: (dealerId) =>
        get().cars.filter((car) => car.dealerId === dealerId),

      /**
       * Get all deleted cars belonging to a dealer.
       */
      getDeletedCarsByDealerId: (dealerId) =>
        get().deletedCars.filter((item) => item.car.dealerId === dealerId),
    }),
    {
      name: "autonest-new-cars",
      storage: createJSONStorage(() => localStorage),

      // Normalize old persisted records during hydration.
      merge: (persistedState, currentState) =>
        normalizePersistedState(persistedState, currentState),
    },
  ),
);
