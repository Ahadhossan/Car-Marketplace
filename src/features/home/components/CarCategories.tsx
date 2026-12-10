import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import { usedCars as demoUsedCars } from "../../../data/usedCars";
import { newCars as demoNewCars } from "../../../data/newCars";

import { useUsedCarStore } from "../../../store/usedCarStore";
import { useNewCarStore } from "../../../store/newCarStore";

import type { UsedCar } from "../../../types/usedCar";
import type { NewCar } from "../../../types/newCar";

const categoryIcons: Record<string, string> = {
  Sedan: "🚘",
  SUV: "🚙",
  Hatchback: "🚗",
  Coupe: "🏎️",
  Convertible: "🚗",
  Pickup: "🛻",
  MPV: "🚐",
  Crossover: "🚙",
};

const categoryDescriptions: Record<string, string> = {
  Sedan: "Comfortable and stylish cars for everyday driving.",
  SUV: "Spacious vehicles for family trips and adventures.",
  Hatchback: "Compact and practical cars for city life.",
  Coupe: "Sporty designs with a dynamic driving experience.",
  Convertible: "Enjoy open-air driving with stylish designs.",
  Pickup: "Versatile vehicles for work and everyday needs.",
  MPV: "Spacious vehicles designed for family comfort.",
  Crossover: "A perfect balance of comfort and versatility.",
};

function CarCategories() {
  const storeUsedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const carCategories = useMemo(() => {
    // Collect deleted vehicle IDs.
    const deletedUsedCarIds = new Set(
      deletedUsedCars.map((item) => item.car.id),
    );

    const deletedNewCarIds = new Set(deletedNewCars.map((item) => item.car.id));

    // Merge demo and store Used Cars.
    const usedCarMap = new Map<string, UsedCar>();

    demoUsedCars.forEach((car) => {
      usedCarMap.set(car.slug, car);
    });

    storeUsedCars.forEach((car) => {
      usedCarMap.set(car.slug, car);
    });

    // Filter available, non-deleted Used Cars.
    const availableUsedCars = Array.from(usedCarMap.values()).filter(
      (car) => car.status === "available" && !deletedUsedCarIds.has(car.id),
    );

    // Merge demo and store New Cars.
    const newCarMap = new Map<string, NewCar>();

    demoNewCars.forEach((car) => {
      newCarMap.set(car.slug, car);
    });

    storeNewCars.forEach((car) => {
      newCarMap.set(car.slug, car);
    });

    // Filter available, in-stock, non-deleted New Cars.
    const availableNewCars = Array.from(newCarMap.values()).filter(
      (car) =>
        car.status === "available" &&
        car.stock > 0 &&
        !deletedNewCarIds.has(car.id),
    );

    // Aggregate categories from both marketplaces.
    const categoryMap = new Map<
      string,
      {
        name: string;
        usedCount: number;
        newCount: number;
      }
    >();

    const addCategory = (bodyType: string, marketplace: "new" | "used") => {
      const name = bodyType?.trim();

      if (!name) return;

      const key = name.toLowerCase();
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

    availableNewCars.forEach((car) => {
      addCategory(car.bodyType, "new");
    });

    availableUsedCars.forEach((car) => {
      addCategory(car.bodyType, "used");
    });

    // Prepare and sort categories.
    return Array.from(categoryMap.values())
      .map((category) => ({
        ...category,
        totalCount: category.newCount + category.usedCount,
        icon: categoryIcons[category.name] || "🚘",
        description:
          categoryDescriptions[category.name] ||
          `Explore available ${category.name} vehicles.`,
      }))
      .sort(
        (a, b) => b.totalCount - a.totalCount || a.name.localeCompare(b.name),
      );
  }, [storeUsedCars, deletedUsedCars, storeNewCars, deletedNewCars]);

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
                key={category.name}
                className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]"
              >
                {/* Category Header */}
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{category.icon}</span>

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
                <div className="pointer-events-none absolute -bottom-10 -right-8 h-28 w-28 rounded-full bg-[var(--accent)]/5 blur-2xl transition group-hover:bg-[var(--accent)]/15" />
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
