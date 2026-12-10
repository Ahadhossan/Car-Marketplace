import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { UsedCar } from "../types/usedCar";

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

export const useUsedCarStore = create<UsedCarState>()(
  persist(
    (set, get) => ({
      cars: [],
      deletedCars: [],

      // Add Car (Prevent Duplicate IDs)
      addCar: (car) =>
        set((state) => {
          if (!car.id.trim()) return state;

          const activeExists = state.cars.some(
            (existingCar) => existingCar.id === car.id,
          );

          const deletedExists = state.deletedCars.some(
            (item) => item.car.id === car.id,
          );

          if (activeExists || deletedExists) return state;

          return {
            cars: [car, ...state.cars],
          };
        }),

      // Update Car
      updateCar: (id, updatedData) =>
        set((state) => ({
          cars: state.cars.map((car) =>
            car.id === id
              ? {
                  ...car,
                  ...updatedData,
                  id: car.id,
                }
              : car,
          ),
        })),

      // Soft Delete Car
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

      // Restore Deleted Car
      restoreCar: (id) =>
        set((state) => {
          const deletedItem = state.deletedCars.find(
            (item) => item.car.id === id,
          );

          if (!deletedItem) return state;

          const alreadyExists = state.cars.some((car) => car.id === id);

          if (alreadyExists) return state;

          return {
            deletedCars: state.deletedCars.filter((item) => item.car.id !== id),
            cars: [deletedItem.car, ...state.cars],
          };
        }),

      // Permanently Delete Car
      permanentlyDeleteCar: (id) =>
        set((state) => ({
          deletedCars: state.deletedCars.filter((item) => item.car.id !== id),
        })),

      // Get Car By ID
      getCarById: (id) => get().cars.find((car) => car.id === id),

      // Get Cars By Seller ID
      getCarsBySellerId: (sellerId) =>
        get().cars.filter((car) => car.sellerId === sellerId),

      // Get Deleted Cars By Seller ID
      getDeletedCarsBySellerId: (sellerId) =>
        get().deletedCars.filter((item) => item.car.sellerId === sellerId),
    }),
    {
      name: "autonest-used-cars",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
