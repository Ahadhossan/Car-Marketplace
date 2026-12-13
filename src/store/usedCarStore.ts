import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { UsedCar } from "../types/usedCar";
import { useCustomerAuthStore } from "./customerAuthStore";

interface DeletedUsedCar {
  car: UsedCar;
  deletedAt: string;
}

interface UsedCarState {
  cars: UsedCar[];
  deletedCars: DeletedUsedCar[];

  addCar: (car: UsedCar) => void;
  updateCar: (id: string, updatedData: Partial<UsedCar>) => void;
  deleteCar: (id: string) => void;
  restoreCar: (id: string) => void;
  permanentlyDeleteCar: (id: string) => void;

  getCarById: (id: string) => UsedCar | undefined;
  getCarsBySellerId: (sellerId: string) => UsedCar[];
  getDeletedCarsBySellerId: (sellerId: string) => DeletedUsedCar[];
}

// --------------------------------------------------
// Authentication Helpers
// --------------------------------------------------

function getActiveCustomer() {
  const auth = useCustomerAuthStore.getState();

  if (!auth.isAuthenticated() || !auth.currentCustomer) {
    return null;
  }

  const customer = auth.customers.find(
    (item) => item.id === auth.currentCustomer?.id,
  );

  if (!customer || customer.accountStatus !== "active") {
    return null;
  }

  return auth.currentCustomer;
}

// --------------------------------------------------
// Validation Helpers
// --------------------------------------------------

function isValidString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidPrice(value: number) {
  return Number.isFinite(value) && value > 0;
}

function isValidMileage(value: number) {
  return Number.isFinite(value) && value >= 0;
}

function isValidYear(value: number) {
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
    !isValidString(car.description)
  ) {
    return false;
  }

  if (
    !isValidPrice(car.price) ||
    !isValidMileage(car.mileage) ||
    !isValidYear(car.manufacturingYear) ||
    !isValidYear(car.registrationYear) ||
    car.registrationYear < car.manufacturingYear ||
    !Number.isFinite(car.engineCC) ||
    car.engineCC < 0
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
    !Array.isArray(car.images) ||
    !Array.isArray(car.features) ||
    !Number.isInteger(car.ownership) ||
    car.ownership < 1
  ) {
    return false;
  }

  return true;
}

// --------------------------------------------------
// Duplicate Helpers
// --------------------------------------------------

function isDuplicateCarId(
  id: string,
  cars: UsedCar[],
  deletedCars: DeletedUsedCar[],
  excludedId?: string,
) {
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
) {
  return (
    cars.some((car) => car.id !== excludedId && car.slug === slug) ||
    deletedCars.some(
      (item) => item.car.id !== excludedId && item.car.slug === slug,
    )
  );
}

// --------------------------------------------------
// Store
// --------------------------------------------------

export const useUsedCarStore = create<UsedCarState>()(
  persist(
    (set, get) => ({
      cars: [],
      deletedCars: [],

      // --------------------------------------------------
      // Add Car
      // --------------------------------------------------

      addCar: (car) => {
        const customer = getActiveCustomer();

        if (!customer) return;

        const newCar: UsedCar = {
          ...car,

          // Seller identity always comes from authenticated account.
          sellerId: customer.id,
          sellerName: customer.fullName,
          sellerType: "individual",
          sellerVerified: false,
          phone: customer.phone,

          id: car.id?.trim() ?? "",
          slug: car.slug?.trim() ?? "",
          title: car.title?.trim() ?? "",
          brand: car.brand?.trim() ?? "",
          model: car.model?.trim() ?? "",
          location: car.location?.trim() ?? "",
          address: car.address?.trim() ?? "",
          description: car.description?.trim() ?? "",
          status: "available",
        };

        if (!isValidUsedCar(newCar)) return;

        set((state) => {
          const duplicateId = isDuplicateCarId(
            newCar.id,
            state.cars,
            state.deletedCars,
          );

          const duplicateSlug = isDuplicateCarSlug(
            newCar.slug,
            state.cars,
            state.deletedCars,
          );

          if (duplicateId || duplicateSlug) return state;

          return {
            cars: [newCar, ...state.cars],
          };
        });
      },

      // --------------------------------------------------
      // Update Car
      // --------------------------------------------------

      updateCar: (id, updatedData) => {
        const customer = getActiveCustomer();

        if (!customer || !id) return;

        set((state) => {
          const existingCar = state.cars.find(
            (car) => car.id === id && car.sellerId === customer.id,
          );

          if (!existingCar) return state;

          // Never accept changes to seller identity or listing identity.
          const updatedCar: UsedCar = {
            ...existingCar,
            ...updatedData,

            id: existingCar.id,
            sellerId: existingCar.sellerId,
            sellerName: existingCar.sellerName,
            sellerType: existingCar.sellerType,
            sellerVerified: existingCar.sellerVerified,
            phone: existingCar.phone,
          };

          updatedCar.slug = updatedCar.slug.trim();
          updatedCar.title = updatedCar.title.trim();
          updatedCar.brand = updatedCar.brand.trim();
          updatedCar.model = updatedCar.model.trim();
          updatedCar.location = updatedCar.location.trim();
          updatedCar.address = updatedCar.address.trim();
          updatedCar.description = updatedCar.description.trim();

          if (!isValidUsedCar(updatedCar)) return state;

          const duplicateSlug = isDuplicateCarSlug(
            updatedCar.slug,
            state.cars,
            state.deletedCars,
            existingCar.id,
          );

          if (duplicateSlug) return state;

          return {
            cars: state.cars.map((car) => (car.id === id ? updatedCar : car)),
          };
        });
      },

      // --------------------------------------------------
      // Soft Delete Car
      // --------------------------------------------------

      deleteCar: (id) => {
        const customer = getActiveCustomer();

        if (!customer || !id) return;

        set((state) => {
          const car = state.cars.find(
            (item) => item.id === id && item.sellerId === customer.id,
          );

          if (!car) return state;

          const alreadyDeleted = state.deletedCars.some(
            (item) => item.car.id === id,
          );

          if (alreadyDeleted) return state;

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
        });
      },

      // --------------------------------------------------
      // Restore Deleted Car
      // --------------------------------------------------

      restoreCar: (id) => {
        const customer = getActiveCustomer();

        if (!customer || !id) return;

        set((state) => {
          const deletedItem = state.deletedCars.find(
            (item) => item.car.id === id && item.car.sellerId === customer.id,
          );

          if (!deletedItem) return state;

          const duplicateId = isDuplicateCarId(
            deletedItem.car.id,
            state.cars,
            state.deletedCars,
            deletedItem.car.id,
          );

          const duplicateSlug = isDuplicateCarSlug(
            deletedItem.car.slug,
            state.cars,
            state.deletedCars,
            deletedItem.car.id,
          );

          if (duplicateId || duplicateSlug) return state;

          const restoredCar: UsedCar = {
            ...deletedItem.car,
            status: "available",
          };

          return {
            deletedCars: state.deletedCars.filter((item) => item.car.id !== id),
            cars: [restoredCar, ...state.cars],
          };
        });
      },

      // --------------------------------------------------
      // Permanently Delete Car
      // --------------------------------------------------

      permanentlyDeleteCar: (id) => {
        const customer = getActiveCustomer();

        if (!customer || !id) return;

        set((state) => {
          const ownsDeletedCar = state.deletedCars.some(
            (item) => item.car.id === id && item.car.sellerId === customer.id,
          );

          if (!ownsDeletedCar) return state;

          return {
            deletedCars: state.deletedCars.filter((item) => item.car.id !== id),
          };
        });
      },

      // --------------------------------------------------
      // Get Car By ID
      // --------------------------------------------------

      getCarById: (id) => {
        if (!id) return undefined;

        return get().cars.find((car) => car.id === id);
      },

      // --------------------------------------------------
      // Get Cars By Seller ID
      // --------------------------------------------------

      getCarsBySellerId: (sellerId) => {
        const customer = getActiveCustomer();

        if (!customer || sellerId !== customer.id) return [];

        return get().cars.filter((car) => car.sellerId === customer.id);
      },

      // --------------------------------------------------
      // Get Deleted Cars By Seller ID
      // --------------------------------------------------

      getDeletedCarsBySellerId: (sellerId) => {
        const customer = getActiveCustomer();

        if (!customer || sellerId !== customer.id) return [];

        return get().deletedCars.filter(
          (item) => item.car.sellerId === customer.id,
        );
      },
    }),
    {
      name: "autonest-used-cars",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
