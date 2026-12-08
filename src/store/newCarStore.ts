import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { NewCar } from "../types/newCar";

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

export const useNewCarStore = create<NewCarState>()(
  persist(
    (set, get) => ({
      cars: [],
      deletedCars: [],

      // Add new car
      addCar: (car) =>
        set((state) => ({
          cars: [car, ...state.cars],
        })),

      // Update existing car
      updateCar: (id, updatedData) =>
        set((state) => ({
          cars: state.cars.map((car) =>
            car.id === id ? { ...car, ...updatedData, id: car.id } : car,
          ),
        })),

      // Soft delete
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

      // Restore deleted car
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

      // Permanently delete
      permanentlyDeleteCar: (id) =>
        set((state) => ({
          deletedCars: state.deletedCars.filter((item) => item.car.id !== id),
        })),

      // Get car by ID
      getCarById: (id) => get().cars.find((car) => car.id === id),

      // Get dealer's active cars
      getCarsByDealerId: (dealerId) =>
        get().cars.filter((car) => car.dealerId === dealerId),

      // Get dealer's deleted cars
      getDeletedCarsByDealerId: (dealerId) =>
        get().deletedCars.filter((item) => item.car.dealerId === dealerId),
    }),
    {
      name: "autonest-new-cars",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
