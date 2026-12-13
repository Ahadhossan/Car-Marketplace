import { useMemo } from "react";
import { ArrowRight, CarFront, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import { newCars as demoNewCars } from "../../../data/newCars";
import { usedCars as demoUsedCars } from "../../../data/usedCars";

import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";

import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";

import type { NewCar } from "../../../types/newCar";
import type { UsedCar } from "../../../types/usedCar";

interface BrandSummary {
  name: string;
  newCount: number;
  usedCount: number;
  totalCount: number;
  logo: string;
}

function PopularBrands() {
  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const storeUsedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const dealers = useDealerAuthStore((state) => state.dealers);

  const popularBrands = useMemo<BrandSummary[]>(() => {
    // Deleted New Car IDs and slugs.
    const deletedNewCarIds = new Set(deletedNewCars.map((item) => item.car.id));

    const deletedNewCarSlugs = new Set(
      deletedNewCars.map((item) => item.car.slug),
    );

    // Deleted Used Car IDs and slugs.
    const deletedUsedCarIds = new Set(
      deletedUsedCars.map((item) => item.car.id),
    );

    const deletedUsedCarSlugs = new Set(
      deletedUsedCars.map((item) => item.car.slug),
    );

    // Merge New Cars: Store overrides demo data by slug.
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

    // Merge Used Cars: Store overrides demo data by slug.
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

    // Identify registered New Car inventory.
    const registeredNewCarIds = new Set(storeNewCars.map((car) => car.id));

    const registeredNewCarSlugs = new Set(storeNewCars.map((car) => car.slug));

    // Aggregate available brands.
    const brandMap = new Map<
      string,
      {
        name: string;
        newCount: number;
        usedCount: number;
      }
    >();

    const addBrand = (brand: string, type: "new" | "used") => {
      const name = brand.trim();

      if (!name) return;

      const key = name.toLowerCase();
      const existing = brandMap.get(key);

      if (existing) {
        if (type === "new") {
          existing.newCount += 1;
        } else {
          existing.usedCount += 1;
        }

        return;
      }

      brandMap.set(key, {
        name,
        newCount: type === "new" ? 1 : 0,
        usedCount: type === "used" ? 1 : 0,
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

      // Registered inventory must belong to an eligible dealer.
      const isRegisteredInventory =
        registeredNewCarIds.has(car.id) || registeredNewCarSlugs.has(car.slug);

      if (isRegisteredInventory) {
        if (!car.dealerId) return;

        const dealer = dealers.find((item) => item.id === car.dealerId);

        if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
          return;
        }
      }

      addBrand(car.brand, "new");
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

      addBrand(car.brand, "used");
    });

    // Sort by total inventory and return top 6.
    return Array.from(brandMap.values())
      .map((brand): BrandSummary => {
        const totalCount = brand.newCount + brand.usedCount;

        return {
          ...brand,
          totalCount,
          logo: brand.name.charAt(0).toUpperCase(),
        };
      })
      .sort(
        (a, b) => b.totalCount - a.totalCount || a.name.localeCompare(b.name),
      )
      .slice(0, 6);
  }, [storeNewCars, deletedNewCars, storeUsedCars, deletedUsedCars, dealers]);

  return (
    <section className="relative isolate overflow-hidden border-y border-[var(--border)] bg-[var(--surface)] px-5 py-20 lg:px-8">
      {/* Background Decorations */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-10 -z-10 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-[110px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-[110px]"
      />

      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-12 flex flex-col items-center text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-4 py-2">
            <Sparkles size={14} className="text-[var(--accent)]" />

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
              Explore by Manufacturer
            </span>
          </div>

          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl">
            Popular Car <span className="text-[var(--accent)]">Brands</span>
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--muted)] sm:text-base">
            Explore available new and used vehicles from leading automotive
            brands. Find the right car from manufacturers you know and trust.
          </p>
        </div>

        {/* Brand Grid */}
        {popularBrands.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {popularBrands.map((brand) => (
              <div
                key={brand.name.toLowerCase()}
                className="group relative flex flex-col items-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 py-7 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/50 hover:shadow-xl hover:shadow-black/5"
              >
                {/* Hover Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[var(--accent)]/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />

                {/* Brand Icon */}
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-all duration-300 group-hover:border-[var(--accent)]/30 group-hover:bg-[var(--accent)]">
                  <span className="font-heading text-3xl font-extrabold text-[var(--text)] transition-colors group-hover:text-[var(--accent-foreground)]">
                    {brand.logo}
                  </span>
                </div>

                {/* Brand Name */}
                <h3 className="relative mt-5 text-base font-extrabold text-[var(--text)] transition-colors group-hover:text-[var(--accent)]">
                  {brand.name}
                </h3>

                {/* Marketplace Counts */}
                <div className="relative mt-4 flex w-full flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
                    <span className="text-xs font-medium text-[var(--muted)]">
                      New Cars
                    </span>

                    <span className="text-xs font-bold text-[var(--text)]">
                      {brand.newCount}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
                    <span className="text-xs font-medium text-[var(--muted)]">
                      Used Cars
                    </span>

                    <span className="text-xs font-bold text-[var(--text)]">
                      {brand.usedCount}
                    </span>
                  </div>
                </div>

                {/* Marketplace Links */}
                <div className="relative mt-5 flex w-full flex-col gap-2">
                  {brand.newCount > 0 && (
                    <Link
                      to={`/new-cars?brand=${encodeURIComponent(brand.name)}`}
                      aria-label={`Explore ${brand.name} new cars`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2.5 text-xs font-bold text-[var(--accent-foreground)] transition-all hover:brightness-95"
                    >
                      Explore New
                      <ArrowRight size={13} />
                    </Link>
                  )}

                  {brand.usedCount > 0 && (
                    <Link
                      to={`/cars?brand=${encodeURIComponent(brand.name)}`}
                      aria-label={`Explore ${brand.name} used cars`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2.5 text-xs font-bold text-[var(--text)] transition-all hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      Explore Used
                      <ArrowRight size={13} />
                    </Link>
                  )}
                </div>

                <p className="relative mt-3 text-[11px] font-medium text-[var(--muted)]">
                  {brand.totalCount}{" "}
                  {brand.totalCount === 1 ? "Vehicle" : "Vehicles"} Available
                </p>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--background)] px-6 py-14 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent)]/10">
              <CarFront size={30} className="text-[var(--accent)]" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-[var(--text)]">
              No Car Brands Available
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Popular brands will appear here when vehicles become available.
            </p>

            <Link
              to="/new-cars"
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)] transition hover:gap-3"
            >
              Explore New Cars
              <ArrowRight size={16} />
            </Link>
          </div>
        )}

        {/* Bottom Note */}
        {popularBrands.length > 0 && (
          <div className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-[var(--muted)]">
            <CarFront size={15} className="text-[var(--accent)]" />
            Discover available new and used cars from popular manufacturers.
          </div>
        )}
      </div>
    </section>
  );
}

export default PopularBrands;
