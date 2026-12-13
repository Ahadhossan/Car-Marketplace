import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import { usedCars as demoUsedCars } from "../../../data/usedCars";
import { newCars as demoNewCars } from "../../../data/newCars";

import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";

import { useUsedCarStore } from "../../../store/usedCarStore";
import { useNewCarStore } from "../../../store/newCarStore";

import type { UsedCar } from "../../../types/usedCar";
import type { NewCar } from "../../../types/newCar";

const categoryIcons: Record<string, string> = {
  sedan: "🚘",
  suv: "🚙",
  hatchback: "🚗",
  coupe: "🏎️",
  convertible: "🚗",
  pickup: "🛻",
  mpv: "🚐",
  crossover: "🚙",
};

const categoryDescriptions: Record<string, string> = {
  sedan: "Comfortable and stylish cars for everyday driving.",
  suv: "Spacious vehicles for family trips and adventures.",
  hatchback: "Compact and practical cars for city life.",
  coupe: "Sporty designs with a dynamic driving experience.",
  convertible: "Enjoy open-air driving with stylish designs.",
  pickup: "Versatile vehicles for work and everyday needs.",
  mpv: "Spacious vehicles designed for family comfort.",
  crossover: "A perfect balance of comfort and versatility.",
};

const normalizeCategory = (value?: string): string =>
  value?.trim().replace(/\s+/g, " ") ?? "";

const getCategoryKey = (value: string): string =>
  normalizeCategory(value).toLowerCase();

function CarCategories() {
  const storeUsedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const dealers = useDealerAuthStore((state) => state.dealers);

  const carCategories = useMemo(() => {
    // Deleted Used Car IDs and slugs.
    const deletedUsedCarIds = new Set(
      deletedUsedCars.map((item) => item.car.id),
    );

    const deletedUsedCarSlugs = new Set(
      deletedUsedCars.map((item) => item.car.slug),
    );

    // Deleted New Car IDs and slugs.
    const deletedNewCarIds = new Set(deletedNewCars.map((item) => item.car.id));

    const deletedNewCarSlugs = new Set(
      deletedNewCars.map((item) => item.car.slug),
    );

    // Merge demo and store Used Cars.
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

    // Merge demo and store New Cars.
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

    // Identify registered New Car inventory.
    const registeredNewCarIds = new Set(storeNewCars.map((car) => car.id));

    const registeredNewCarSlugs = new Set(storeNewCars.map((car) => car.slug));

    // Aggregate category counts.
    const categoryMap = new Map<
      string,
      {
        name: string;
        newCount: number;
        usedCount: number;
      }
    >();

    const addCategory = (bodyType: string, marketplace: "new" | "used") => {
      const name = normalizeCategory(bodyType);

      if (!name) return;

      const key = getCategoryKey(name);
      const existing = categoryMap.get(key);

      if (existing) {
        if (marketplace === "new") {
          existing.newCount += 1;
        } else {
          existing.usedCount += 1;
        }

        return;
      }

      categoryMap.set(key, {
        name,
        newCount: marketplace === "new" ? 1 : 0,
        usedCount: marketplace === "used" ? 1 : 0,
      });
    };

    // Count publicly eligible New Cars.
    newCarMap.forEach((car) => {
      if (
        deletedNewCarIds.has(car.id) ||
        deletedNewCarSlugs.has(car.slug) ||
        car.status !== "available" ||
        !Number.isFinite(car.stock) ||
        car.stock <= 0
      ) {
        return;
      }

      // Registered inventory requires an eligible dealer.
      const isRegisteredInventory =
        registeredNewCarIds.has(car.id) || registeredNewCarSlugs.has(car.slug);

      if (isRegisteredInventory) {
        if (!car.dealerId) return;

        const dealer = dealers.find((item) => item.id === car.dealerId);

        if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
          return;
        }
      }

      addCategory(car.bodyType, "new");
    });

    // Count publicly available Used Cars.
    usedCarMap.forEach((car) => {
      if (
        deletedUsedCarIds.has(car.id) ||
        deletedUsedCarSlugs.has(car.slug) ||
        car.status !== "available"
      ) {
        return;
      }

      addCategory(car.bodyType, "used");
    });

    // Prepare and sort categories.
    return Array.from(categoryMap.values())
      .map((category) => {
        const key = getCategoryKey(category.name);
        const totalCount = category.newCount + category.usedCount;

        return {
          ...category,
          totalCount,
          icon: categoryIcons[key] || "🚘",
          description:
            categoryDescriptions[key] ||
            `Explore available ${category.name} vehicles.`,
        };
      })
      .sort(
        (a, b) => b.totalCount - a.totalCount || a.name.localeCompare(b.name),
      );
  }, [storeUsedCars, deletedUsedCars, storeNewCars, deletedNewCars, dealers]);

  return (
    <section className="px-5 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
            Find your perfect match
          </span>

          <h2 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text)] md:text-4xl">
            Explore by Body Type
          </h2>

          <p className="mt-3 text-sm text-[var(--muted)]">
            Explore new and used vehicles by choosing your preferred body type.
          </p>
        </div>

        {/* Categories Grid */}
        {carCategories.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {carCategories.map((category) => (
              <div
                key={getCategoryKey(category.name)}
                className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]"
              >
                {/* Category Header */}
                <div className="flex items-center justify-between">
                  <span aria-hidden="true" className="text-4xl">
                    {category.icon}
                  </span>

                  <ArrowUpRight
                    size={21}
                    className="text-[var(--muted)] transition group-hover:text-[var(--accent)]"
                  />
                </div>

                <h3 className="mt-6 font-heading text-xl font-bold text-[var(--text)]">
                  {category.name}
                </h3>

                <p className="mt-2 min-h-10 text-sm text-[var(--muted)]">
                  {category.description}
                </p>

                {/* Total Count */}
                <div className="mt-5 border-t border-[var(--border)] pt-4">
                  <p className="text-xs font-medium text-[var(--muted)]">
                    Total available vehicles
                  </p>

                  <p className="mt-1 font-heading text-2xl font-extrabold text-[var(--text)]">
                    {category.totalCount}
                  </p>
                </div>

                {/* New and Used Links */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Link
                    to={`/new-cars?bodyType=${encodeURIComponent(category.name)}`}
                    aria-label={`Explore ${category.name} new cars`}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 transition hover:border-[var(--accent)] hover:bg-[var(--accent)]/5"
                  >
                    <span className="block text-xs font-semibold text-[var(--muted)]">
                      New Cars
                    </span>

                    <span className="mt-1 flex items-center justify-between font-heading text-lg font-bold text-[var(--text)]">
                      {category.newCount}

                      <ArrowUpRight
                        size={16}
                        className="text-[var(--accent)]"
                      />
                    </span>
                  </Link>

                  <Link
                    to={`/cars?bodyType=${encodeURIComponent(category.name)}`}
                    aria-label={`Explore ${category.name} used cars`}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 transition hover:border-[var(--accent)] hover:bg-[var(--accent)]/5"
                  >
                    <span className="block text-xs font-semibold text-[var(--muted)]">
                      Used Cars
                    </span>

                    <span className="mt-1 flex items-center justify-between font-heading text-lg font-bold text-[var(--text)]">
                      {category.usedCount}

                      <ArrowUpRight
                        size={16}
                        className="text-[var(--accent)]"
                      />
                    </span>
                  </Link>
                </div>

                {/* Background Decoration */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -right-8 h-28 w-28 rounded-full bg-[var(--accent)]/5 blur-2xl transition group-hover:bg-[var(--accent)]/15"
                />
              </div>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-[var(--muted)]">
            No vehicle categories available yet.
          </p>
        )}
      </div>
    </section>
  );
}

export default CarCategories;
