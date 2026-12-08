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

      addCar: (car) =>
        set((state) => ({
          cars: [car, ...state.cars],
        })),

      updateCar: (id, updatedData) =>
        set((state) => ({
          cars: state.cars.map((car) =>
            car.id === id ? { ...car, ...updatedData, id: car.id } : car,
          ),
        })),

      deleteCar: (id) =>
        set((state) => {
          const car = state.cars.find((item) => item.id === id);

          if (!car) return state;

          return {
            cars: state.cars.filter((item) => item.id !== id),
            deletedCars: [
              { car, deletedAt: new Date().toISOString() },
              ...state.deletedCars,
            ],
          };
        }),

      restoreCar: (id) =>
        set((state) => {
          const deletedItem = state.deletedCars.find(
            (item) => item.car.id === id,
          );

          if (!deletedItem) return state;

          return {
            deletedCars: state.deletedCars.filter((item) => item.car.id !== id),
            cars: [deletedItem.car, ...state.cars],
          };
        }),

      permanentlyDeleteCar: (id) =>
        set((state) => ({
          deletedCars: state.deletedCars.filter((item) => item.car.id !== id),
        })),

      getCarById: (id) => get().cars.find((car) => car.id === id),

      getCarsBySellerId: (sellerId) =>
        get().cars.filter((car) => car.sellerId === sellerId),

      getDeletedCarsBySellerId: (sellerId) =>
        get().deletedCars.filter((item) => item.car.sellerId === sellerId),
    }),
    {
      name: "autonest-used-cars",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
