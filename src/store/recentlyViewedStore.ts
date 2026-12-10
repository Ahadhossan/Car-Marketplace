import { create } from "zustand";
import { persist } from "zustand/middleware";

export type RecentlyViewedCarType = "new" | "used";

export interface RecentlyViewedCar {
  slug: string;
  type: RecentlyViewedCarType;
  viewedAt: string;
}

interface RecentlyViewedState {
  recentlyViewed: RecentlyViewedCar[];
  addRecentlyViewed: (slug: string, type: RecentlyViewedCarType) => void;
}

const MAX_RECENTLY_VIEWED = 3;

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      recentlyViewed: [],

      addRecentlyViewed: (slug, type) => {
        if (!slug?.trim()) return;

        set((state) => {
          const updatedCar: RecentlyViewedCar = {
            slug,
            type,
            viewedAt: new Date().toISOString(),
          };

          const filteredCars = state.recentlyViewed.filter(
            (car) => !(car.slug === slug && car.type === type),
          );

          return {
            recentlyViewed: [updatedCar, ...filteredCars].slice(
              0,
              MAX_RECENTLY_VIEWED,
            ),
          };
        });
      },
    }),
    {
      name: "autonest-recently-viewed",
      merge: (persistedState, currentState) => {
        const persisted = persistedState as
          | Partial<RecentlyViewedState>
          | undefined;

        return {
          ...currentState,
          ...persisted,
          recentlyViewed: (persisted?.recentlyViewed ?? []).slice(
            0,
            MAX_RECENTLY_VIEWED,
          ),
        };
      },
    },
  ),
);
