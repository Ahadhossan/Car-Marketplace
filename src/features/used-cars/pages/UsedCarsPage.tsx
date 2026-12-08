import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowUpDown,
  CarFront,
} from "lucide-react";

import { usedCars } from "../../../data/usedCars";
import { useUsedCarStore } from "../../../store/usedCarStore";
import CarCard from "../../home/components/CarCard";

type SortOption = "latest" | "price-low" | "price-high" | "mileage";

function UsedCarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const customerCars = useUsedCarStore((state) => state.cars);

  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState(searchParams.get("brand") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [bodyType, setBodyType] = useState(searchParams.get("bodyType") || "");
  const [condition, setCondition] = useState("");
  const [fuel, setFuel] = useState("");
  const [transmission, setTransmission] = useState("");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [maxMileage, setMaxMileage] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("latest");
  const [showFilters, setShowFilters] = useState(false);

  // Combine demo cars and customer-posted cars
  const availableCars = useMemo(
    () =>
      [...customerCars, ...usedCars].filter(
        (car) => car.status === "available" || car.status === "approved",
      ),
    [customerCars],
  );

  const brands = useMemo(
    () => [...new Set(availableCars.map((car) => car.brand))].sort(),
    [availableCars],
  );

  const locations = useMemo(
    () => [...new Set(availableCars.map((car) => car.location))].sort(),
    [availableCars],
  );

  const bodyTypes = useMemo(
    () => [...new Set(availableCars.map((car) => car.bodyType))].sort(),
    [availableCars],
  );

  const filteredCars = useMemo(() => {
    const result = availableCars.filter((car) => {
      const searchText =
        `${car.title} ${car.brand} ${car.model} ${car.variant}`.toLowerCase();

      const matchesSearch =
        !search || searchText.includes(search.toLowerCase());

      const matchesBrand = !brand || car.brand === brand;
      const matchesLocation = !location || car.location === location;
      const matchesBodyType = !bodyType || car.bodyType === bodyType;

      const matchesCondition =
        !condition || car.condition === condition.toLowerCase();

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
        matchesLocation &&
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
    location,
    bodyType,
    condition,
    fuel,
    transmission,
    minPrice,
    maxPrice,
    maxMileage,
    sortBy,
  ]);

  const clearFilters = () => {
    setSearch("");
    setBrand("");
    setLocation("");
    setBodyType("");
    setCondition("");
    setFuel("");
    setTransmission("");
    setMinPrice("");
    setMaxPrice("");
    setMaxMileage("");
    setSortBy("latest");
    setSearchParams({});
  };

  const activeFilterCount = [
    brand,
    location,
    bodyType,
    condition,
    fuel,
    transmission,
    minPrice,
    maxPrice,
    maxMileage,
  ].filter(Boolean).length;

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
            {availableCars.length} vehicles currently available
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
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by brand, model or keyword..."
                className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-12 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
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
                  onChange={(event) =>
                    setSortBy(event.target.value as SortOption)
                  }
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
                  onChange={setBrand}
                  placeholder="All Brands"
                  options={brands}
                />
              </FilterGroup>

              <FilterGroup label="Location">
                <FilterSelect
                  value={location}
                  onChange={setLocation}
                  placeholder="All Locations"
                  options={locations}
                />
              </FilterGroup>

              <FilterGroup label="Body Type">
                <FilterSelect
                  value={bodyType}
                  onChange={setBodyType}
                  placeholder="All Body Types"
                  options={bodyTypes}
                />
              </FilterGroup>

              <FilterGroup label="Price Range (BDT)">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(event) => setMinPrice(event.target.value)}
                    placeholder="Min Price"
                    className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />

                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(event) => setMaxPrice(event.target.value)}
                    placeholder="Max Price"
                    className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </FilterGroup>

              <FilterGroup label="Maximum Mileage (KM)">
                <input
                  type="number"
                  min="0"
                  value={maxMileage}
                  onChange={(event) => setMaxMileage(event.target.value)}
                  placeholder="e.g. 50000"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </FilterGroup>

              <FilterGroup label="Condition">
                <FilterSelect
                  value={condition}
                  onChange={setCondition}
                  placeholder="All Conditions"
                  options={["Excellent", "Good", "Fair"]}
                />
              </FilterGroup>

              <FilterGroup label="Fuel Type">
                <FilterSelect
                  value={fuel}
                  onChange={setFuel}
                  placeholder="All Fuel Types"
                  options={["Petrol", "Diesel", "Hybrid", "Electric", "CNG"]}
                />
              </FilterGroup>

              <FilterGroup label="Transmission">
                <FilterSelect
                  value={transmission}
                  onChange={setTransmission}
                  placeholder="All Transmissions"
                  options={["Automatic", "Manual", "CVT"]}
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
                    Showing {filteredCars.length} of {availableCars.length} cars
                  </p>
                </div>

                {activeFilterCount > 0 && (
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
  children: React.ReactNode;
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
}

function FilterSelect({
  value,
  onChange,
  placeholder,
  options,
}: FilterSelectProps) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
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
