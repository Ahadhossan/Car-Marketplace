import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { UsedCar } from "../types/usedCar";

interface UsedCarState {
  cars: UsedCar[];

  addCar: (car: UsedCar) => void;
  updateCar: (id: string, updatedData: Partial<UsedCar>) => void;
  deleteCar: (id: string) => void;

  getCarById: (id: string) => UsedCar | undefined;
  getCarsBySellerId: (sellerId: string) => UsedCar[];
}

export const useUsedCarStore = create<UsedCarState>()(
  persist(
    (set, get) => ({
      cars: [],

      // Add New Car
      addCar: (car) =>
        set((state) => ({
          cars: [car, ...state.cars],
        })),

      // Update Existing Car
      updateCar: (id, updatedData) =>
        set((state) => ({
          cars: state.cars.map((car) =>
            car.id === id ? { ...car, ...updatedData, id: car.id } : car,
          ),
        })),

      // Delete Car
      deleteCar: (id) =>
        set((state) => ({
          cars: state.cars.filter((car) => car.id !== id),
        })),

      // Get Car By ID
      getCarById: (id) => get().cars.find((car) => car.id === id),

      // Get Cars By Seller ID
      getCarsBySellerId: (sellerId) =>
        get().cars.filter((car) => car.sellerId === sellerId),
    }),
    {
      name: "autonest-used-cars",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
