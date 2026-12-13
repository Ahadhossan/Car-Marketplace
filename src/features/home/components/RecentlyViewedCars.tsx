import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CarFront, Clock3, MapPin } from "lucide-react";

import { newCars as demoNewCars } from "../../../data/newCars";
import { usedCars as demoUsedCars } from "../../../data/usedCars";

import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";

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

const getViewedTimestamp = (value: string): number => {
  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
};

function RecentlyViewedCars() {
  const recentlyViewed = useRecentlyViewedStore(
    (state) => state.recentlyViewed,
  );

  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const storeUsedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const dealers = useDealerAuthStore((state) => state.dealers);

  const visibleCars = useMemo(() => {
    // --------------------------------------------------
    // 1. Deleted vehicle lookup.
    // --------------------------------------------------

    const deletedNewCarIds = new Set(deletedNewCars.map((item) => item.car.id));

    const deletedNewCarSlugs = new Set(
      deletedNewCars.map((item) => item.car.slug),
    );

    const deletedUsedCarIds = new Set(
      deletedUsedCars.map((item) => item.car.id),
    );

    const deletedUsedCarSlugs = new Set(
      deletedUsedCars.map((item) => item.car.slug),
    );

    // --------------------------------------------------
    // 2. Merge demo and store New Cars.
    // Store data takes priority by slug.
    // --------------------------------------------------

    const newCarMap = new Map<string, NewCar>();

    demoNewCars.forEach((car) => {
      if (car.slug) {
        newCarMap.set(car.slug, car);
      }
    });

    storeNewCars.forEach((car) => {
      if (car.slug) {
        newCarMap.set(car.slug, car);
      }
    });

    // --------------------------------------------------
    // 3. Merge demo and store Used Cars.
    // Store data takes priority by slug.
    // --------------------------------------------------

    const usedCarMap = new Map<string, UsedCar>();

    demoUsedCars.forEach((car) => {
      if (car.slug) {
        usedCarMap.set(car.slug, car);
      }
    });

    storeUsedCars.forEach((car) => {
      if (car.slug) {
        usedCarMap.set(car.slug, car);
      }
    });

    // --------------------------------------------------
    // 4. Identify registered New Car inventory.
    // --------------------------------------------------

    const registeredNewCarIds = new Set(storeNewCars.map((car) => car.id));

    const registeredNewCarSlugs = new Set(storeNewCars.map((car) => car.slug));

    // --------------------------------------------------
    // 5. Resolve and validate recently viewed vehicles.
    // --------------------------------------------------

    const resolvedCars: RecentlyViewedItem[] = [];

    recentlyViewed.forEach((item) => {
      if (!item.slug) return;

      if (item.type === "new") {
        const car = newCarMap.get(item.slug);

        if (!car) return;

        // Exclude deleted inventory.
        if (deletedNewCarIds.has(car.id) || deletedNewCarSlugs.has(car.slug)) {
          return;
        }

        // Only available vehicles with valid stock.
        if (
          car.status !== "available" ||
          !Number.isFinite(car.stock) ||
          car.stock <= 0
        ) {
          return;
        }

        // Registered inventory requires an eligible dealer.
        const isRegisteredInventory =
          registeredNewCarIds.has(car.id) ||
          registeredNewCarSlugs.has(car.slug);

        if (isRegisteredInventory) {
          if (!car.dealerId) return;

          const dealer = dealers.find((item) => item.id === car.dealerId);

          if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
            return;
          }
        }

        // Exclude invalid prices.
        if (!Number.isFinite(car.price) || car.price <= 0) {
          return;
        }

        resolvedCars.push({
          ...item,
          car,
        });

        return;
      }

      if (item.type === "used") {
        const car = usedCarMap.get(item.slug);

        if (!car) return;

        // Exclude deleted inventory.
        if (
          deletedUsedCarIds.has(car.id) ||
          deletedUsedCarSlugs.has(car.slug)
        ) {
          return;
        }

        // Only publicly available vehicles.
        if (car.status !== "available") {
          return;
        }

        // Exclude invalid prices.
        if (!Number.isFinite(car.price) || car.price <= 0) {
          return;
        }

        resolvedCars.push({
          ...item,
          car,
        });
      }
    });

    // --------------------------------------------------
    // 6. Sort by latest viewed date.
    // Invalid dates are placed at the end.
    // --------------------------------------------------

    return resolvedCars
      .sort(
        (a, b) =>
          getViewedTimestamp(b.viewedAt) - getViewedTimestamp(a.viewedAt),
      )
      .slice(0, MAX_RECENTLY_VIEWED);
  }, [
    recentlyViewed,
    storeNewCars,
    deletedNewCars,
    storeUsedCars,
    deletedUsedCars,
    dealers,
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
                {/* Vehicle Image */}
                <Link
                  to={detailLink}
                  aria-label={`View ${car.title}`}
                  className="relative block h-48 overflow-hidden bg-[var(--background)]"
                >
                  {car.images?.[0] ? (
                    <img
                      src={car.images[0]}
                      alt={car.title}
                      loading="lazy"
                      decoding="async"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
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

                {/* Vehicle Information */}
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

                      <span className="truncate">
                        {car.location || "Bangladesh"}
                      </span>
                    </div>

                    <span className="shrink-0 text-xs text-[var(--muted)]">
                      {year}
                    </span>
                  </div>

                  {/* Details Link */}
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
