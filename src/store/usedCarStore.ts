import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { UsedCar } from "../types/usedCar";
import { useCustomerAuthStore } from "./customerAuthStore";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "./dealerAuthStore";

interface DeletedUsedCar {
  car: UsedCar;
  deletedAt: string;
}

interface StoreActionResult {
  success: boolean;
  message: string;
}

interface UsedCarState {
  cars: UsedCar[];
  deletedCars: DeletedUsedCar[];

  addCar: (car: UsedCar) => StoreActionResult;
  updateCar: (id: string, updatedData: Partial<UsedCar>) => StoreActionResult;
  deleteCar: (id: string) => StoreActionResult;
  restoreCar: (id: string) => StoreActionResult;
  permanentlyDeleteCar: (id: string) => StoreActionResult;

  getCarById: (id: string) => UsedCar | undefined;
  getCarsBySellerId: (sellerId: string) => UsedCar[];
  getDeletedCarsBySellerId: (sellerId: string) => DeletedUsedCar[];
}

type ActiveSeller = {
  id: string;
  name: string;
  phone: string;
  sellerType: "individual" | "dealer";
  sellerVerified: boolean;
};

// --------------------------------------------------
// AUTHENTICATED SELLER
// --------------------------------------------------

function getActiveSeller(): ActiveSeller | null {
  const dealerAuth = useDealerAuthStore.getState();

  if (dealerAuth.currentDealer?.id) {
    if (!dealerAuth.isAuthenticated()) {
      return null;
    }

    const dealer = dealerAuth.dealers.find(
      (item) => item.id === dealerAuth.currentDealer?.id,
    );

    if (
      !dealer ||
      dealer.registrationCategory !== "authorized-dealer" ||
      !isDealerEligibleForPublicListings(dealer)
    ) {
      return null;
    }

    return {
      id: dealer.id,
      name: dealer.businessName,
      phone: dealer.phone,
      sellerType: "dealer",
      sellerVerified: true,
    };
  }

  const customerAuth = useCustomerAuthStore.getState();

  if (!customerAuth.isAuthenticated() || !customerAuth.currentCustomer) {
    return null;
  }

  const customer = customerAuth.customers.find(
    (item) => item.id === customerAuth.currentCustomer?.id,
  );

  if (!customer || customer.accountStatus !== "active") {
    return null;
  }

  return {
    id: customer.id,
    name: customer.fullName,
    phone: customer.phone,
    sellerType: "individual",
    sellerVerified: false,
  };
}

// --------------------------------------------------
// VALIDATION HELPERS
// --------------------------------------------------

function isValidString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidPrice(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function isValidMileage(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}

function isValidYear(value: number): boolean {
  const currentYear = new Date().getFullYear();

  return Number.isInteger(value) && value >= 1950 && value <= currentYear + 1;
}

function isValidUsedCar(car: UsedCar): boolean {
  if (
    !isValidString(car.id) ||
    !isValidString(car.slug) ||
    !isValidString(car.brand) ||
    !isValidString(car.model) ||
    !isValidString(car.title) ||
    !isValidString(car.location) ||
    !isValidString(car.address) ||
    !isValidString(car.sellerId) ||
    !isValidString(car.sellerName) ||
    !isValidString(car.phone)
  ) {
    return false;
  }

  if (typeof car.description !== "string" || car.description.length > 3000) {
    return false;
  }

  if (
    !isValidString(car.createdAt) ||
    !Number.isFinite(Date.parse(car.createdAt)) ||
    typeof car.negotiable !== "boolean"
  ) {
    return false;
  }

  if (
    !isValidPrice(car.price) ||
    !isValidMileage(car.mileage) ||
    !isValidYear(car.manufacturingYear) ||
    !isValidYear(car.registrationYear) ||
    car.registrationYear < car.manufacturingYear ||
    !Number.isInteger(car.engineCC) ||
    car.engineCC <= 0
  ) {
    return false;
  }

  if (
    !["Excellent", "Good", "Fair"].includes(car.condition) ||
    !["Petrol", "Diesel", "Hybrid", "Electric", "CNG"].includes(car.fuel) ||
    !["Automatic", "Manual"].includes(car.transmission) ||
    !["available", "sold", "pending"].includes(car.status)
  ) {
    return false;
  }

  if (
    !["individual", "dealer"].includes(car.sellerType) ||
    typeof car.sellerVerified !== "boolean" ||
    !Array.isArray(car.images) ||
    !Array.isArray(car.features) ||
    !Number.isInteger(car.ownership) ||
    car.ownership < 1 ||
    !car.images.every(isValidString) ||
    !car.features.every(isValidString)
  ) {
    return false;
  }

  return true;
}

// --------------------------------------------------
// NORMALIZATION
// --------------------------------------------------

function normalizeCar(car: UsedCar): UsedCar {
  return {
    ...car,
    id: car.id.trim(),
    slug: car.slug.trim(),
    title: car.title.trim(),
    brand: car.brand.trim(),
    model: car.model.trim(),
    description: car.description.trim(),
    location: car.location.trim(),
    address: car.address.trim(),
    sellerId: car.sellerId.trim(),
    sellerName: car.sellerName.trim(),
    phone: car.phone.trim(),
    images: car.images.map((image) => image.trim()),
    features: car.features.map((feature) => feature.trim()),
  };
}

function normalizeSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

function normalizeCars(value: unknown): UsedCar[] {
  if (!Array.isArray(value)) return [];

  const result: UsedCar[] = [];
  const usedIds = new Set<string>();
  const usedSlugs = new Set<string>();

  for (const item of value) {
    if (!item || typeof item !== "object") continue;

    try {
      const normalized = normalizeCar(item as UsedCar);

      if (!isValidUsedCar(normalized)) continue;

      const id = normalized.id;
      const slug = normalizeSlug(normalized.slug);

      if (usedIds.has(id) || usedSlugs.has(slug)) continue;

      usedIds.add(id);
      usedSlugs.add(slug);
      result.push(normalized);
    } catch {
      continue;
    }
  }

  return result;
}

function normalizeDeletedCars(value: unknown): DeletedUsedCar[] {
  if (!Array.isArray(value)) return [];

  const result: DeletedUsedCar[] = [];

  for (const item of value) {
    if (!item || typeof item !== "object") continue;

    const deletedItem = item as DeletedUsedCar;

    if (
      !deletedItem.car ||
      typeof deletedItem.deletedAt !== "string" ||
      !Number.isFinite(Date.parse(deletedItem.deletedAt))
    ) {
      continue;
    }

    try {
      const car = normalizeCar(deletedItem.car);

      if (!isValidUsedCar(car)) continue;

      result.push({
        car,
        deletedAt: deletedItem.deletedAt,
      });
    } catch {
      continue;
    }
  }

  return result;
}

// --------------------------------------------------
// DUPLICATE HELPERS
// --------------------------------------------------

function isDuplicateCarId(
  id: string,
  cars: UsedCar[],
  deletedCars: DeletedUsedCar[],
  excludedId?: string,
): boolean {
  return (
    cars.some((car) => car.id !== excludedId && car.id === id) ||
    deletedCars.some((item) => item.car.id !== excludedId && item.car.id === id)
  );
}

function isDuplicateCarSlug(
  slug: string,
  cars: UsedCar[],
  deletedCars: DeletedUsedCar[],
  excludedId?: string,
): boolean {
  const normalizedSlug = normalizeSlug(slug);

  return (
    cars.some(
      (car) =>
        car.id !== excludedId && normalizeSlug(car.slug) === normalizedSlug,
    ) ||
    deletedCars.some(
      (item) =>
        item.car.id !== excludedId &&
        normalizeSlug(item.car.slug) === normalizedSlug,
    )
  );
}

// --------------------------------------------------
// SELLER OWNERSHIP
// --------------------------------------------------

function ownsCar(car: UsedCar, seller: ActiveSeller): boolean {
  return car.sellerId === seller.id && car.sellerType === seller.sellerType;
}

// --------------------------------------------------
// STORE
// --------------------------------------------------

export const useUsedCarStore = create<UsedCarState>()(
  persist(
    (set, get) => ({
      cars: [],
      deletedCars: [],

      // ----------------------------------------------
      // ADD USED CAR
      // ----------------------------------------------

      addCar: (car) => {
        const seller = getActiveSeller();

        if (!seller) {
          return {
            success: false,
            message:
              "Your account is not eligible to publish used car listings.",
          };
        }

        const newCar = normalizeCar({
          ...car,
          sellerId: seller.id,
          sellerName: seller.name,
          sellerType: seller.sellerType,
          sellerVerified: seller.sellerVerified,
          phone: seller.phone,
          status: "available",
        });

        if (!isValidUsedCar(newCar)) {
          return {
            success: false,
            message:
              "Some car information is invalid. Please check the required fields.",
          };
        }

        const currentState = get();

        if (
          isDuplicateCarId(
            newCar.id,
            currentState.cars,
            currentState.deletedCars,
          )
        ) {
          return {
            success: false,
            message: "A listing with this ID already exists.",
          };
        }

        if (
          isDuplicateCarSlug(
            newCar.slug,
            currentState.cars,
            currentState.deletedCars,
          )
        ) {
          return {
            success: false,
            message: "A listing with this URL already exists.",
          };
        }

        set((state) => ({
          cars: [newCar, ...state.cars],
        }));

        const savedCar = get().cars.find((item) => item.id === newCar.id);

        if (!savedCar) {
          return {
            success: false,
            message: "Unable to save your listing.",
          };
        }

        return {
          success: true,
          message: "Your used car listing has been created successfully.",
        };
      },

      // ----------------------------------------------
      // UPDATE USED CAR
      // ----------------------------------------------

      updateCar: (id, updatedData) => {
        const seller = getActiveSeller();

        if (!seller || !id) {
          return {
            success: false,
            message: "Unable to verify the seller account.",
          };
        }

        const existingCar = get().cars.find(
          (car) => car.id === id && ownsCar(car, seller),
        );

        if (!existingCar) {
          return {
            success: false,
            message: "Listing not found or access denied.",
          };
        }

        // Only explicitly permitted fields can be updated.
        const updatedCar = normalizeCar({
          ...existingCar,
          price: updatedData.price ?? existingCar.price,
          mileage: updatedData.mileage ?? existingCar.mileage,
          condition: updatedData.condition ?? existingCar.condition,
          description: updatedData.description ?? existingCar.description,
          negotiable: updatedData.negotiable ?? existingCar.negotiable,
          status: updatedData.status ?? existingCar.status,
        });

        if (!isValidUsedCar(updatedCar)) {
          return {
            success: false,
            message: "Invalid car information.",
          };
        }

        const state = get();

        if (
          isDuplicateCarSlug(
            updatedCar.slug,
            state.cars,
            state.deletedCars,
            existingCar.id,
          )
        ) {
          return {
            success: false,
            message: "Another listing already uses this URL.",
          };
        }

        set((current) => ({
          cars: current.cars.map((car) => (car.id === id ? updatedCar : car)),
        }));

        return {
          success: true,
          message: "Your listing has been updated successfully.",
        };
      },

      // ----------------------------------------------
      // SOFT DELETE
      // ----------------------------------------------

      deleteCar: (id) => {
        const seller = getActiveSeller();

        if (!seller || !id) {
          return {
            success: false,
            message: "Unable to verify the seller account.",
          };
        }

        const car = get().cars.find(
          (item) => item.id === id && ownsCar(item, seller),
        );

        if (!car) {
          return {
            success: false,
            message: "Listing not found or access denied.",
          };
        }

        set((state) => ({
          cars: state.cars.filter((item) => item.id !== id),
          deletedCars: [
            {
              car,
              deletedAt: new Date().toISOString(),
            },
            ...state.deletedCars,
          ],
        }));

        return {
          success: true,
          message: "Listing moved to deleted items.",
        };
      },

      // ----------------------------------------------
      // RESTORE DELETED CAR
      // ----------------------------------------------

      restoreCar: (id) => {
        const seller = getActiveSeller();

        if (!seller || !id) {
          return {
            success: false,
            message: "Unable to verify the seller account.",
          };
        }

        const state = get();

        const deletedItem = state.deletedCars.find(
          (item) => item.car.id === id && ownsCar(item.car, seller),
        );

        if (!deletedItem) {
          return {
            success: false,
            message: "Deleted listing not found or access denied.",
          };
        }

        const remainingDeletedCars = state.deletedCars.filter(
          (item) => item.car.id !== id,
        );

        if (
          isDuplicateCarId(
            deletedItem.car.id,
            state.cars,
            remainingDeletedCars,
          ) ||
          isDuplicateCarSlug(
            deletedItem.car.slug,
            state.cars,
            remainingDeletedCars,
          )
        ) {
          return {
            success: false,
            message: "This listing conflicts with an existing listing.",
          };
        }

        // Preserve the original listing status.
        const restoredCar: UsedCar = {
          ...deletedItem.car,
        };

        set((current) => ({
          deletedCars: current.deletedCars.filter((item) => item.car.id !== id),
          cars: [restoredCar, ...current.cars],
        }));

        return {
          success: true,
          message: "Your listing has been restored.",
        };
      },

      // ----------------------------------------------
      // PERMANENTLY DELETE
      // ----------------------------------------------

      permanentlyDeleteCar: (id) => {
        const seller = getActiveSeller();

        if (!seller || !id) {
          return {
            success: false,
            message: "Unable to verify the seller account.",
          };
        }

        const ownsDeletedCar = get().deletedCars.some(
          (item) => item.car.id === id && ownsCar(item.car, seller),
        );

        if (!ownsDeletedCar) {
          return {
            success: false,
            message: "Deleted listing not found or access denied.",
          };
        }

        set((state) => ({
          deletedCars: state.deletedCars.filter((item) => item.car.id !== id),
        }));

        return {
          success: true,
          message: "Listing permanently deleted.",
        };
      },

      // ----------------------------------------------
      // GET CAR BY ID
      // ----------------------------------------------

      getCarById: (id) => {
        if (!id) return undefined;

        return get().cars.find((car) => car.id === id);
      },

      // ----------------------------------------------
      // GET CARS BY SELLER
      // ----------------------------------------------

      getCarsBySellerId: (sellerId) => {
        const seller = getActiveSeller();

        if (!seller || sellerId !== seller.id) return [];

        return get().cars.filter((car) => ownsCar(car, seller));
      },

      // ----------------------------------------------
      // GET DELETED CARS BY SELLER
      // ----------------------------------------------

      getDeletedCarsBySellerId: (sellerId) => {
        const seller = getActiveSeller();

        if (!seller || sellerId !== seller.id) return [];

        return get().deletedCars.filter((item) => ownsCar(item.car, seller));
      },
    }),
    {
      name: "autonest-used-cars",
      storage: createJSONStorage(() => localStorage),

      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<UsedCarState> | undefined;

        const cars = normalizeCars(persisted?.cars);
        const deletedCars = normalizeDeletedCars(persisted?.deletedCars);

        // Avoid duplicate IDs/slugs across active and deleted records.
        const activeIds = new Set(cars.map((car) => car.id));
        const activeSlugs = new Set(cars.map((car) => normalizeSlug(car.slug)));

        const safeDeletedCars = deletedCars.filter((item) => {
          const id = item.car.id;
          const slug = normalizeSlug(item.car.slug);

          if (activeIds.has(id) || activeSlugs.has(slug)) {
            return false;
          }

          activeIds.add(id);
          activeSlugs.add(slug);

          return true;
        });

        return {
          ...currentState,
          cars,
          deletedCars: safeDeletedCars,
        };
      },
    },
  ),
);
