import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CarFront, MapPin, Tag } from "lucide-react";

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

type MarketplaceCar = NewCar | UsedCar;

interface SearchItem {
  label: string;
  count: number;
  href: string;
}

interface MarketplaceSearches {
  brands: SearchItem[];
  locations: SearchItem[];
}

interface SearchFilters {
  brand?: string;
  district?: string;
}

const MAX_BRANDS = 4;
const MAX_LOCATIONS = 3;

function normalize(value: string | undefined): string {
  return value?.trim().toLowerCase() ?? "";
}

function getDistrict(car: MarketplaceCar): string {
  return car.locationDetails?.district?.trim() || car.location?.trim() || "";
}

function buildSearchUrl(
  marketplace: "new" | "used",
  filters: SearchFilters,
): string {
  const params = new URLSearchParams();

  if (filters.brand) {
    params.set("brand", filters.brand);
  }

  if (filters.district) {
    params.set("district", filters.district);

    if (marketplace === "new") {
      params.set("location", filters.district);
    }
  }

  const basePath = marketplace === "new" ? "/new-cars" : "/cars";
  const query = params.toString();

  return query ? `${basePath}?${query}` : basePath;
}

function buildSearchItems(
  cars: MarketplaceCar[],
  marketplace: "new" | "used",
  type: "brand" | "district",
  limit: number,
): SearchItem[] {
  const counts = new Map<string, { label: string; count: number }>();

  cars.forEach((car) => {
    const label =
      type === "brand" ? (car.brand?.trim() ?? "") : getDistrict(car);

    const key = normalize(label);

    if (!key || !label) return;

    const existing = counts.get(key);

    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { label, count: 1 });
    }
  });

  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit)
    .map(({ label, count }) => ({
      label,
      count,
      href: buildSearchUrl(
        marketplace,
        type === "brand" ? { brand: label } : { district: label },
      ),
    }));
}

function buildMarketplaceSearches(
  cars: MarketplaceCar[],
  marketplace: "new" | "used",
): MarketplaceSearches {
  return {
    brands: buildSearchItems(cars, marketplace, "brand", MAX_BRANDS),
    locations: buildSearchItems(cars, marketplace, "district", MAX_LOCATIONS),
  };
}

function isAvailableNewCar(car: NewCar): boolean {
  return car.status === "available" && Number(car.stock) > 0;
}

function isAvailableUsedCar(car: UsedCar): boolean {
  return car.status === "available";
}

function PopularSearches() {
  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const storeUsedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const dealers = useDealerAuthStore((state) => state.dealers);

  const searches = useMemo(() => {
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

    // Store records take priority over demo records.
    const newCarMap = new Map<string, NewCar>();

    [...demoNewCars, ...storeNewCars].forEach((car) => {
      if (car.slug) {
        newCarMap.set(car.slug, car);
      }
    });

    const usedCarMap = new Map<string, UsedCar>();

    [...demoUsedCars, ...storeUsedCars].forEach((car) => {
      if (car.slug) {
        usedCarMap.set(car.slug, car);
      }
    });

    const availableNewCars = Array.from(newCarMap.values()).filter((car) => {
      if (
        deletedNewCarIds.has(car.id) ||
        deletedNewCarSlugs.has(car.slug) ||
        !isAvailableNewCar(car)
      ) {
        return false;
      }

      // Demo inventory is public. Registered dealer inventory
      // must belong to an eligible dealer.
      const dealerId = car.dealerId;

      if (!dealerId) return true;

      const dealer = dealers.find((item) => item.id === dealerId);

      return Boolean(dealer && isDealerEligibleForPublicListings(dealer));
    });

    const availableUsedCars = Array.from(usedCarMap.values()).filter(
      (car) =>
        !deletedUsedCarIds.has(car.id) &&
        !deletedUsedCarSlugs.has(car.slug) &&
        isAvailableUsedCar(car),
    );

    return {
      newCars: buildMarketplaceSearches(availableNewCars, "new"),
      usedCars: buildMarketplaceSearches(availableUsedCars, "used"),
    };
  }, [storeNewCars, deletedNewCars, storeUsedCars, deletedUsedCars, dealers]);

  const hasNewSearches =
    searches.newCars.brands.length > 0 || searches.newCars.locations.length > 0;

  const hasUsedSearches =
    searches.usedCars.brands.length > 0 ||
    searches.usedCars.locations.length > 0;

  if (!hasNewSearches && !hasUsedSearches) {
    return null;
  }

  const renderSearchGroup = (
    title: string,
    icon: "brand" | "location",
    items: SearchItem[],
  ) => {
    if (items.length === 0) return null;

    const Icon = icon === "brand" ? Tag : MapPin;

    return (
      <div>
        <div className="mb-3 flex items-center gap-2">
          <Icon size={16} className="text-[var(--accent)]" />

          <h4 className="text-sm font-bold text-[var(--text)]">{title}</h4>
        </div>

        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <Link
              key={`${title}-${item.label}`}
              to={item.href}
              className="group inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span className="font-medium">{item.label}</span>

              <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs tabular-nums">
                {item.count}
              </span>

              <ArrowUpRight
                size={14}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          ))}
        </div>
      </div>
    );
  };

  const renderMarketplace = (
    title: string,
    description: string,
    marketplaceSearches: MarketplaceSearches,
    link: string,
  ) => {
    const hasSearches =
      marketplaceSearches.brands.length > 0 ||
      marketplaceSearches.locations.length > 0;

    if (!hasSearches) return null;

    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                <CarFront size={19} />
              </span>

              <h3 className="text-lg font-bold text-[var(--text)]">{title}</h3>
            </div>

            <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
              {description}
            </p>
          </div>

          <Link
            to={link}
            aria-label={`Explore ${title}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ArrowUpRight size={18} />
          </Link>
        </div>

        <div className="space-y-6">
          {renderSearchGroup(
            "Popular Brands",
            "brand",
            marketplaceSearches.brands,
          )}

          {renderSearchGroup(
            "Popular Locations",
            "location",
            marketplaceSearches.locations,
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="px-5 py-14 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--accent)]">
            Explore Marketplace
          </span>

          <h2 className="mt-2 text-2xl font-bold text-[var(--text)] sm:text-3xl">
            Popular Searches
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">
            Explore available cars by brand and location across Bangladesh.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {renderMarketplace(
            "Used Cars",
            "Explore available pre-owned cars by brand and district.",
            searches.usedCars,
            "/cars",
          )}

          {renderMarketplace(
            "New Cars",
            "Discover available new cars from eligible dealers and showrooms.",
            searches.newCars,
            "/new-cars",
          )}
        </div>
      </div>
    </section>
  );
}

export default PopularSearches;
