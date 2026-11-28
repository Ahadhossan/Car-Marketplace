import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ComparisonItem } from "../types/comparison";

interface ComparisonState {
  items: ComparisonItem[];
  addToComparison: (item: ComparisonItem) => void;
  removeFromComparison: (carId: string, type: ComparisonItem["type"]) => void;
  isInComparison: (carId: string, type: ComparisonItem["type"]) => boolean;
  clearComparison: () => void;
}

export const useComparisonStore = create<ComparisonState>()(
  persist(
    (set, get) => ({
      items: [],

      addToComparison: (item) =>
        set((state) => {
          const alreadyExists = state.items.some(
            (existing) =>
              existing.carId === item.carId && existing.type === item.type,
          );

          if (alreadyExists) return state;

          if (state.items.length >= 3) {
            return state;
          }

          return {
            items: [...state.items, item],
          };
        }),

      removeFromComparison: (carId, type) =>
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.carId === carId && item.type === type),
          ),
        })),

      isInComparison: (carId, type) =>
        get().items.some((item) => item.carId === carId && item.type === type),

      clearComparison: () => set({ items: [] }),
    }),
    {
      name: "autonest-comparison",
    },
  ),
);
