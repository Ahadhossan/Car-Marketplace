import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CarFront, Clock3, MapPin } from "lucide-react";

import { newCars as demoNewCars } from "../../../data/newCars";
import { usedCars as demoUsedCars } from "../../../data/usedCars";

import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useRecentlyViewedStore } from "../../../store/recentlyViewedStore";

import type { NewCar } from "../../../types/newCar";
import type { UsedCar } from "../../../types/usedCar";

type RecentlyViewedItem = {
  slug: string;
  type: "new" | "used";
  viewedAt: string;
  car: NewCar | UsedCar;
};

const MAX_RECENTLY_VIEWED = 3;

const formatPrice = (price: number) =>
  `৳ ${new Intl.NumberFormat("en-IN").format(price)}`;

function RecentlyViewedCars() {
  const recentlyViewed = useRecentlyViewedStore(
    (state) => state.recentlyViewed,
  );

  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const storeUsedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const visibleCars = useMemo(() => {
    // Collect permanently or temporarily deleted car IDs.
    const deletedNewCarIds = new Set(deletedNewCars.map((item) => item.car.id));

    const deletedUsedCarIds = new Set(
      deletedUsedCars.map((item) => item.car.id),
    );

    // Merge demo and store cars. Store data takes priority.
    const newCarMap = new Map<string, NewCar>();

    [...demoNewCars, ...storeNewCars].forEach((car) => {
      newCarMap.set(car.slug, car);
    });

    const usedCarMap = new Map<string, UsedCar>();

    [...demoUsedCars, ...storeUsedCars].forEach((car) => {
      usedCarMap.set(car.slug, car);
    });

    return recentlyViewed
      .map((item): RecentlyViewedItem | null => {
        if (item.type === "new") {
          const car = newCarMap.get(item.slug);

          if (
            !car ||
            deletedNewCarIds.has(car.id) ||
            car.status !== "available" ||
            car.stock <= 0
          ) {
            return null;
          }

          return {
            ...item,
            car,
          };
        }

        const car = usedCarMap.get(item.slug);

        if (
          !car ||
          deletedUsedCarIds.has(car.id) ||
          car.status !== "available"
        ) {
          return null;
        }

        return {
          ...item,
          car,
        };
      })
      .filter((item): item is RecentlyViewedItem => item !== null)
      .sort(
        (a, b) =>
          new Date(b.viewedAt).getTime() - new Date(a.viewedAt).getTime(),
      )
      .slice(0, MAX_RECENTLY_VIEWED);
  }, [
    recentlyViewed,
    storeNewCars,
    deletedNewCars,
    storeUsedCars,
    deletedUsedCars,
  ]);

  if (visibleCars.length === 0) return null;

  return (
    <section className="px-5 py-16 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">
            <Clock3 size={17} />
            <span>Your Browsing History</span>
          </div>

          <h2 className="text-2xl font-bold text-[var(--text)] sm:text-3xl">
            Recently Viewed Cars
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">
            Pick up where you left off and revisit cars you recently explored.
          </p>
        </div>

        {/* Recently Viewed Cars */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCars.map(({ slug, type, car }) => {
            const isNewCar = type === "new";

            const detailLink = isNewCar ? `/new-cars/${slug}` : `/cars/${slug}`;

            const year = isNewCar
              ? (car as NewCar).modelYear
              : (car as UsedCar).registrationYear;

            return (
              <article
                key={`${type}-${slug}`}
                className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <Link
                  to={detailLink}
                  className="relative block h-48 overflow-hidden bg-[var(--background)]"
                >
                  {car.images?.[0] ? (
                    <img
                      src={car.images[0]}
                      alt={car.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <CarFront size={42} className="text-[var(--muted)]" />
                    </div>
                  )}

                  <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                    {isNewCar ? "New Car" : "Used Car"}
                  </span>
                </Link>

                <div className="p-4">
                  <h3 className="truncate text-base font-bold text-[var(--text)]">
                    {car.title}
                  </h3>

                  <p className="mt-2 text-lg font-bold text-[var(--accent)]">
                    {formatPrice(car.price)}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                    <div className="flex min-w-0 items-center gap-2 text-xs text-[var(--muted)]">
                      <MapPin size={14} className="shrink-0" />
                      <span className="truncate">{car.location}</span>
                    </div>

                    <span className="shrink-0 text-xs text-[var(--muted)]">
                      {year}
                    </span>
                  </div>

                  <Link
                    to={detailLink}
                    className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    View Details
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default RecentlyViewedCars;
