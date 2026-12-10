import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowUpDown,
  CarFront,
  AlertCircle,
} from "lucide-react";

import { usedCars } from "../../../data/usedCars";
import { useUsedCarStore } from "../../../store/usedCarStore";
import CarCard from "../../home/components/CarCard";

import type { ReactNode } from "react";
import type { UsedCar } from "../../../types/usedCar";

type SortOption = "latest" | "price-low" | "price-high" | "mileage";

// Backward-compatible Bangladesh location helpers.
function getCarDistrict(car: UsedCar) {
  return car.locationDetails?.district || car.location;
}

function getCarCity(car: UsedCar) {
  return (
    car.locationDetails?.city || car.locationDetails?.district || car.location
  );
}

function getCarArea(car: UsedCar) {
  return car.locationDetails?.area || "";
}

// Collect location fields for marketplace search.
function getCarSearchLocation(car: UsedCar) {
  return [
    car.locationDetails?.division,
    car.locationDetails?.district,
    car.locationDetails?.city,
    car.locationDetails?.area,
    car.location,
    car.address,
  ]
    .filter(Boolean)
    .join(" ");
}

function isInvalidNumericValue(value: string) {
  if (!value.trim()) return false;

  const number = Number(value);

  return !Number.isFinite(number) || number < 0;
}

function UsedCarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const customerCars = useUsedCarStore((state) => state.cars);

  const [showFilters, setShowFilters] = useState(false);

  // URL is the source of truth for marketplace filters.
  const search = searchParams.get("search") ?? "";
  const brand = searchParams.get("brand") ?? "";

  // Support the previous "location" query parameter.
  const legacyLocation = searchParams.get("location") ?? "";
  const district = searchParams.get("district") || legacyLocation;
  const city = searchParams.get("city") ?? "";
  const area = searchParams.get("area") ?? "";

  const bodyType = searchParams.get("bodyType") ?? "";
  const condition = searchParams.get("condition") ?? "";
  const fuel = searchParams.get("fuel") ?? "";
  const transmission = searchParams.get("transmission") ?? "";

  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const maxMileage = searchParams.get("maxMileage") ?? "";

  const sortValue = searchParams.get("sort") ?? "latest";

  const sortBy: SortOption = [
    "latest",
    "price-low",
    "price-high",
    "mileage",
  ].includes(sortValue)
    ? (sortValue as SortOption)
    : "latest";

  // Update one URL filter while preserving the others.
  const updateFilter = (key: string, value: string) => {
    const nextParams = new URLSearchParams(searchParams);

    if (value.trim()) {
      nextParams.set(key, value.trim());
    } else {
      nextParams.delete(key);
    }

    setSearchParams(nextParams, { replace: true });
  };

  // District selection resets dependent location filters.
  const updateDistrict = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);

    nextParams.delete("location");
    nextParams.delete("city");
    nextParams.delete("area");

    if (value) {
      nextParams.set("district", value);
    } else {
      nextParams.delete("district");
    }

    setSearchParams(nextParams, { replace: true });
  };

  // City selection resets the dependent area filter.
  const updateCity = (value: string) => {
    const nextParams = new URLSearchParams(searchParams);

    nextParams.delete("area");

    if (value) {
      nextParams.set("city", value);
    } else {
      nextParams.delete("city");
    }

    setSearchParams(nextParams, { replace: true });
  };

  // Combine demo cars and customer listings.
  // Customer listings take priority when the same slug exists.
  const availableCars = useMemo(() => {
    const carMap = new Map<string, UsedCar>();

    usedCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    customerCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    return Array.from(carMap.values()).filter(
      (car) => car.status === "available",
    );
  }, [customerCars]);

  // Dynamic filter options based on available listings.
  const brands = useMemo(
    () => [...new Set(availableCars.map((car) => car.brand))].sort(),
    [availableCars],
  );

  const districts = useMemo(
    () =>
      [...new Set(availableCars.map(getCarDistrict))].filter(Boolean).sort(),
    [availableCars],
  );

  const cities = useMemo(
    () =>
      [
        ...new Set(
          availableCars
            .filter((car) => getCarDistrict(car) === district)
            .map(getCarCity),
        ),
      ]
        .filter(Boolean)
        .sort(),
    [availableCars, district],
  );

  const areas = useMemo(
    () =>
      [
        ...new Set(
          availableCars
            .filter(
              (car) =>
                getCarDistrict(car) === district && getCarCity(car) === city,
            )
            .map(getCarArea),
        ),
      ]
        .filter(Boolean)
        .sort(),
    [availableCars, district, city],
  );

  const bodyTypes = useMemo(
    () => [...new Set(availableCars.map((car) => car.bodyType))].sort(),
    [availableCars],
  );

  // Validate numeric filters.
  const invalidMinPrice = isInvalidNumericValue(minPrice);
  const invalidMaxPrice = isInvalidNumericValue(maxPrice);
  const invalidMaxMileage = isInvalidNumericValue(maxMileage);

  const priceRangeInvalid =
    !invalidMinPrice &&
    !invalidMaxPrice &&
    minPrice !== "" &&
    maxPrice !== "" &&
    Number(minPrice) > Number(maxPrice);

  const invalidNumericFilter =
    invalidMinPrice || invalidMaxPrice || invalidMaxMileage;

  // Search, filter and sort.
  const filteredCars = useMemo(() => {
    if (priceRangeInvalid || invalidNumericFilter) {
      return [];
    }

    const normalizedSearch = search.trim().toLowerCase();

    const result = availableCars.filter((car) => {
      const searchText = [
        car.title,
        car.brand,
        car.model,
        car.variant,
        car.sellerName,
        getCarSearchLocation(car),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchText.includes(normalizedSearch);

      const matchesBrand = !brand || car.brand === brand;

      const matchesDistrict = !district || getCarDistrict(car) === district;

      const matchesCity = !city || getCarCity(car) === city;

      const matchesArea = !area || getCarArea(car) === area;

      const matchesBodyType = !bodyType || car.bodyType === bodyType;

      const matchesCondition =
        !condition || car.condition.toLowerCase() === condition.toLowerCase();

      const matchesFuel =
        !fuel || car.fuel.toLowerCase() === fuel.toLowerCase();

      const matchesTransmission =
        !transmission ||
        car.transmission.toLowerCase() === transmission.toLowerCase();

      const matchesMinPrice = !minPrice || car.price >= Number(minPrice);

      const matchesMaxPrice = !maxPrice || car.price <= Number(maxPrice);

      const matchesMileage = !maxMileage || car.mileage <= Number(maxMileage);

      return (
        matchesSearch &&
        matchesBrand &&
        matchesDistrict &&
        matchesCity &&
        matchesArea &&
        matchesBodyType &&
        matchesCondition &&
        matchesFuel &&
        matchesTransmission &&
        matchesMinPrice &&
        matchesMaxPrice &&
        matchesMileage
      );
    });

    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "mileage":
        result.sort((a, b) => a.mileage - b.mileage);
        break;

      case "latest":
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
    }

    return result;
  }, [
    availableCars,
    search,
    brand,
    district,
    city,
    area,
    bodyType,
    condition,
    fuel,
    transmission,
    minPrice,
    maxPrice,
    maxMileage,
    sortBy,
    priceRangeInvalid,
    invalidNumericFilter,
  ]);

  const clearFilters = () => {
    setSearchParams({});
    setShowFilters(false);
  };

  const activeFilterCount = [
    search,
    brand,
    district,
    city,
    area,
    bodyType,
    condition,
    fuel,
    transmission,
    minPrice,
    maxPrice,
    maxMileage,
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Page Header */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)] px-5 py-12 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
            AutoNest Marketplace
          </span>

          <h1 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text)] md:text-5xl">
            Find Your Perfect Used Car
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)]">
            Explore quality pre-owned vehicles from individual sellers and
            registered dealers across Bangladesh.
          </p>

          <div className="mt-6 flex items-center gap-2 text-sm text-[var(--muted)]">
            <CarFront size={18} className="text-[var(--accent)]" />
            {availableCars.length.toLocaleString("en-BD")} vehicles currently
            available
          </div>
        </div>
      </section>

      {/* Marketplace */}
      <section className="px-5 py-10 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Search and Sorting */}
          <div className="mb-7 flex flex-col gap-4 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => updateFilter("search", event.target.value)}
                placeholder="Search brand, model, seller, district or area..."
                aria-label="Search used cars"
                className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-12 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                aria-expanded={showFilters}
                aria-label="Toggle marketplace filters"
                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] lg:hidden"
              >
                <SlidersHorizontal size={17} />
                Filters
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs text-[var(--accent-foreground)]">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <div className="relative flex h-12 flex-1 items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 lg:w-56 lg:flex-none">
                <ArrowUpDown
                  size={16}
                  className="mr-2 shrink-0 text-[var(--muted)]"
                />

                <select
                  value={sortBy}
                  onChange={(event) => updateFilter("sort", event.target.value)}
                  aria-label="Sort used cars"
                  className="h-full w-full bg-transparent text-sm text-[var(--text)] outline-none"
                >
                  <option value="latest">Latest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="mileage">Lowest Mileage</option>
                </select>
              </div>
            </div>
          </div>

          {/* Content Layout */}
          <div className="grid gap-7 lg:grid-cols-[260px_1fr]">
            {/* Filters */}
            <aside
              className={`${
                showFilters ? "block" : "hidden"
              } h-fit rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 lg:sticky lg:top-24 lg:block`}
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-heading text-lg font-bold text-[var(--text)]">
                  Filters
                </h2>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  Clear All
                </button>
              </div>

              <FilterGroup label="Brand">
                <FilterSelect
                  value={brand}
                  onChange={(value) => updateFilter("brand", value)}
                  placeholder="All Brands"
                  options={brands}
                />
              </FilterGroup>

              {/* Bangladesh Location Filters */}
              <FilterGroup label="District">
                <FilterSelect
                  value={district}
                  onChange={updateDistrict}
                  placeholder="All Districts"
                  options={districts}
                />
              </FilterGroup>

              <FilterGroup label="City">
                <FilterSelect
                  value={city}
                  onChange={updateCity}
                  placeholder="All Cities"
                  options={cities}
                  disabled={!district || cities.length === 0}
                />
              </FilterGroup>

              <FilterGroup label="Area">
                <FilterSelect
                  value={area}
                  onChange={(value) => updateFilter("area", value)}
                  placeholder="All Areas"
                  options={areas}
                  disabled={!city || areas.length === 0}
                />
              </FilterGroup>

              <FilterGroup label="Body Type">
                <FilterSelect
                  value={bodyType}
                  onChange={(value) => updateFilter("bodyType", value)}
                  placeholder="All Body Types"
                  options={bodyTypes}
                />
              </FilterGroup>

              <FilterGroup label="Price Range (BDT)">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={minPrice}
                    onChange={(event) =>
                      updateFilter("minPrice", event.target.value)
                    }
                    placeholder="Min Price"
                    aria-label="Minimum price in BDT"
                    className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />

                  <input
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={maxPrice}
                    onChange={(event) =>
                      updateFilter("maxPrice", event.target.value)
                    }
                    placeholder="Max Price"
                    aria-label="Maximum price in BDT"
                    className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                </div>

                {priceRangeInvalid && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-red-500">
                    <AlertCircle size={13} />
                    Minimum price cannot exceed maximum price.
                  </p>
                )}
              </FilterGroup>

              <FilterGroup label="Maximum Mileage (KM)">
                <input
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  value={maxMileage}
                  onChange={(event) =>
                    updateFilter("maxMileage", event.target.value)
                  }
                  placeholder="e.g. 50000"
                  aria-label="Maximum mileage in kilometers"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </FilterGroup>

              <FilterGroup label="Condition">
                <FilterSelect
                  value={condition}
                  onChange={(value) => updateFilter("condition", value)}
                  placeholder="All Conditions"
                  options={["Excellent", "Good", "Fair"]}
                />
              </FilterGroup>

              <FilterGroup label="Fuel Type">
                <FilterSelect
                  value={fuel}
                  onChange={(value) => updateFilter("fuel", value)}
                  placeholder="All Fuel Types"
                  options={["Petrol", "Diesel", "Hybrid", "Electric", "CNG"]}
                />
              </FilterGroup>

              <FilterGroup label="Transmission">
                <FilterSelect
                  value={transmission}
                  onChange={(value) => updateFilter("transmission", value)}
                  placeholder="All Transmissions"
                  options={["Automatic", "Manual"]}
                />
              </FilterGroup>
            </aside>

            {/* Results */}
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-xl font-bold text-[var(--text)]">
                    Available Used Cars
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Showing {filteredCars.length.toLocaleString("en-BD")} of{" "}
                    {availableCars.length.toLocaleString("en-BD")} cars
                  </p>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]"
                  >
                    <X size={14} />
                    Clear Filters
                  </button>
                )}
              </div>

              {invalidNumericFilter && (
                <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-500">
                  <AlertCircle size={17} />
                  Please enter valid non-negative price and mileage values.
                </div>
              )}

              {filteredCars.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredCars.map((car) => (
                    <CarCard key={car.id} car={car} />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-20 text-center">
                  <CarFront size={42} className="mx-auto text-[var(--muted)]" />

                  <h3 className="mt-4 font-heading text-xl font-bold text-[var(--text)]">
                    No Cars Found
                  </h3>

                  <p className="mt-2 text-sm text-[var(--muted)]">
                    Try adjusting your search or filters to find more cars.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-6 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                  >
                    Clear All Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/* Reusable Filter Components */

interface FilterGroupProps {
  label: string;
  children: ReactNode;
}

function FilterGroup({ label, children }: FilterGroupProps) {
  return (
    <div className="mb-5 border-b border-[var(--border)] pb-5 last:border-0 last:pb-0">
      <label className="mb-2 block text-sm font-semibold text-[var(--text)]">
        {label}
      </label>

      {children}
    </div>
  );
}

interface FilterSelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: string[];
  disabled?: boolean;
}

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
  disabled = false,
}: FilterSelectProps) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
    >
      <option value="">{placeholder}</option>

      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

export default UsedCarsPage;
