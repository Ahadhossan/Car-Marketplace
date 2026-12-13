import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CarFront, Sparkles } from "lucide-react";

import { usedCars as demoUsedCars } from "../../../data/usedCars";
import { useUsedCarStore } from "../../../store/usedCarStore";

import type { UsedCar } from "../../../types/usedCar";
import CarCard from "./CarCard";

const MAX_FEATURED_CARS = 3;

function getCreatedAtTimestamp(date?: string): number {
  if (!date) return 0;

  const timestamp = new Date(date).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
}

function FeaturedCars() {
  const storeCars = useUsedCarStore((state) => state.cars);
  const deletedCars = useUsedCarStore((state) => state.deletedCars);

  const featuredCars = useMemo(() => {
    const carMap = new Map<string, UsedCar>();

    // Add static demo inventory.
    demoUsedCars.forEach((car) => {
      if (car.slug) {
        carMap.set(car.slug, car);
      }
    });

    // Store records override demo records with the same slug.
    storeCars.forEach((car) => {
      if (car.slug) {
        carMap.set(car.slug, car);
      }
    });

    // Exclude deleted IDs and slugs.
    const deletedCarIds = new Set(deletedCars.map((item) => item.car.id));

    const deletedCarSlugs = new Set(deletedCars.map((item) => item.car.slug));

    // Keep only publicly available, non-deleted cars.
    return Array.from(carMap.values())
      .filter(
        (car) =>
          car.status === "available" &&
          !deletedCarIds.has(car.id) &&
          !deletedCarSlugs.has(car.slug),
      )
      .sort(
        (a, b) =>
          getCreatedAtTimestamp(b.createdAt) -
          getCreatedAtTimestamp(a.createdAt),
      )
      .slice(0, MAX_FEATURED_CARS);
  }, [storeCars, deletedCars]);

  return (
    <section
      aria-labelledby="featured-used-cars-heading"
      className="relative isolate overflow-hidden px-5 py-20 lg:px-8"
    >
      {/* Background Decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-20 -z-10 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-[100px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-[100px]"
      />

      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            {/* Eyebrow */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-4 py-2">
              <Sparkles size={14} className="text-[var(--accent)]" />

              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                Pre-Owned Collection
              </span>
            </div>

            {/* Heading */}
            <h2
              id="featured-used-cars-heading"
              className="font-heading text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl"
            >
              Featured Used <span className="text-[var(--accent)]">Cars</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--muted)] sm:text-base">
              Discover quality pre-owned vehicles from trusted individual
              sellers and dealers across Bangladesh. Find your next car with
              confidence.
            </p>
          </div>

          {/* Header Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
              <CarFront size={17} className="text-[var(--accent)]" />

              <span className="text-sm font-semibold text-[var(--text)]">
                Showing {featuredCars.length}
              </span>
            </div>

            <Link
              to="/cars"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-black shadow-lg shadow-[var(--accent)]/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[var(--accent)]/20"
            >
              View All Cars
              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        {/* Used Cars Grid */}
        {featuredCars.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)]/70 px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent)]/10">
              <CarFront size={30} className="text-[var(--accent)]" />
            </div>

            <h3 className="mt-5 text-xl font-bold text-[var(--text)]">
              No Used Cars Available
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
              We are always looking for quality vehicles. New listings will
              appear here as soon as they become available.
            </p>

            <Link
              to="/cars"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)] transition hover:gap-3"
            >
              Explore Used Cars
              <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedCars;
