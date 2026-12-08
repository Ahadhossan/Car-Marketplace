import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowDownUp,
  CarFront,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { newCars } from "../../../data/newCars";
import { useNewCarStore } from "../../../store/newCarStore";
import NewCarCard from "../components/NewCarCard";

type SortOption = "latest" | "price-low" | "price-high" | "year";

const budgetOptions = [
  { label: "Under ৳30 Lac", value: "0-3000000" },
  { label: "৳30–50 Lac", value: "3000000-5000000" },
  { label: "৳50–80 Lac", value: "5000000-8000000" },
  { label: "৳80 Lac–1.5 Crore", value: "8000000-15000000" },
  { label: "Above ৳1.5 Crore", value: "15000000-999999999" },
];

function NewCarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const storeCars = useNewCarStore((state) => state.cars);

  const [search, setSearch] = useState("");

  const [brand, setBrand] = useState(searchParams.get("brand") ?? "");

  const [location, setLocation] = useState(searchParams.get("location") ?? "");

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");

  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const [sort, setSort] = useState<SortOption>("latest");

  // Combine static demo cars and dealer-added cars.
  // Store cars replace demo cars if they have the same slug.
  const allCars = useMemo(() => {
    const carMap = new Map();

    newCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    storeCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    return Array.from(carMap.values()).filter(
      (car) => car.status === "available" && car.stock > 0,
    );
  }, [storeCars]);

  // Dynamic brands and locations
  const brands = useMemo(
    () => [...new Set(allCars.map((car) => car.brand))].sort(),
    [allCars],
  );

  const locations = useMemo(
    () => [...new Set(allCars.map((car) => car.location))].sort(),
    [allCars],
  );

  // Match existing budget dropdown selection
  const selectedBudget = useMemo(() => {
    return (
      budgetOptions.find((option) => option.value === `${minPrice}-${maxPrice}`)
        ?.value ?? ""
    );
  }, [minPrice, maxPrice]);

  // Search, filter and sort cars
  const filteredCars = useMemo(() => {
    let result = [...allCars];

    if (search.trim()) {
      const query = search.toLowerCase().trim();

      result = result.filter((car) =>
        `${car.title} ${car.brand} ${car.model} ${car.variant}`
          .toLowerCase()
          .includes(query),
      );
    }

    if (brand) {
      result = result.filter((car) => car.brand === brand);
    }

    if (location) {
      result = result.filter((car) => car.location === location);
    }

    if (minPrice) {
      result = result.filter((car) => car.price >= Number(minPrice));
    }

    if (maxPrice) {
      result = result.filter((car) => car.price <= Number(maxPrice));
    }

    if (sort === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "year") {
      result.sort((a, b) => b.modelYear - a.modelYear);
    } else {
      result.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }

    return result;
  }, [allCars, search, brand, location, minPrice, maxPrice, sort]);

  const clearFilters = () => {
    setSearch("");
    setBrand("");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setSort("latest");
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(
    search || brand || location || minPrice || maxPrice,
  );

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-[#101214] px-5 py-20 md:py-28">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#B7F36B]/10 blur-[100px]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#B7F36B]/25 bg-[#B7F36B]/10 px-4 py-2 text-sm font-semibold text-[#B7F36B]">
            <CarFront size={17} />
            Official New Car Marketplace
          </div>

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <h1 className="font-heading text-4xl font-extrabold text-white md:text-6xl">
                Discover Brand
                <span className="block text-[#B7F36B]">New Cars.</span>
              </h1>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-gray-400 md:text-base">
                Explore brand-new vehicles from registered showrooms and
                authorized dealers across Bangladesh.
              </p>
            </div>

            <Link
              to="/dealer/register"
              className="inline-flex items-center justify-center rounded-xl bg-[#B7F36B] px-6 py-4 text-sm font-bold text-[#101214] transition hover:bg-[#a4df59]"
            >
              Register as a Dealer
            </Link>
          </div>
        </div>
      </section>

      {/* Marketplace */}
      <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        {/* Search and Filters */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl font-bold text-[var(--text)]">
                Find Your New Car
              </h2>

              <p className="mt-1 text-sm text-[var(--muted)]">
                Filter vehicles by your preferences.
              </p>
            </div>

            <SlidersHorizontal size={22} className="text-[var(--accent)]" />
          </div>

          <form
            onSubmit={(event) => event.preventDefault()}
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
          >
            {/* Search */}
            <div className="lg:col-span-2">
              <label
                htmlFor="new-car-search"
                className="mb-2 block text-xs font-semibold text-[var(--muted)]"
              >
                Search by model or brand
              </label>

              <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 focus-within:border-[var(--accent)]">
                <Search size={18} className="text-[var(--muted)]" />

                <input
                  id="new-car-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="e.g. Toyota Corolla Cross"
                  className="w-full bg-transparent py-3.5 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
                />
              </div>
            </div>

            {/* Brand */}
            <div>
              <label
                htmlFor="new-car-brand"
                className="mb-2 block text-xs font-semibold text-[var(--muted)]"
              >
                Brand
              </label>

              <select
                id="new-car-brand"
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              >
                <option value="">All Brands</option>

                {brands.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div>
              <label
                htmlFor="new-car-location"
                className="mb-2 block text-xs font-semibold text-[var(--muted)]"
              >
                Location
              </label>

              <select
                id="new-car-location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              >
                <option value="">All Locations</option>

                {locations.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Budget */}
            <div>
              <label
                htmlFor="new-car-budget"
                className="mb-2 block text-xs font-semibold text-[var(--muted)]"
              >
                Price Range
              </label>

              <select
                id="new-car-budget"
                value={selectedBudget}
                onChange={(event) => {
                  const value = event.target.value;

                  if (!value) {
                    setMinPrice("");
                    setMaxPrice("");
                    return;
                  }

                  const [min, max] = value.split("-");

                  setMinPrice(min);
                  setMaxPrice(max);
                }}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              >
                <option value="">Any Budget</option>

                {budgetOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div>
              <label
                htmlFor="new-car-sort"
                className="mb-2 block text-xs font-semibold text-[var(--muted)]"
              >
                Sort By
              </label>

              <div className="relative">
                <ArrowDownUp
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <select
                  id="new-car-sort"
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as SortOption)
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3.5 pl-9 pr-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                >
                  <option value="latest">Latest Listings</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="year">Newest Model Year</option>
                </select>
              </div>
            </div>
          </form>
        </div>

        {/* Listing Heading */}
        <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[var(--accent)]">
              NEW CAR COLLECTION
            </p>

            <h2 className="mt-2 font-heading text-2xl font-extrabold text-[var(--text)] md:text-3xl">
              Available New Cars
            </h2>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Showing {filteredCars.length} of {allCars.length} vehicles
            </p>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--accent)]"
            >
              <X size={16} />
              Clear Filters
            </button>
          )}
        </div>

        {/* Cars Grid */}
        {filteredCars.length > 0 ? (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCars.map((car) => (
              <NewCarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-20 text-center">
            <CarFront size={42} className="mx-auto text-[var(--muted)]" />

            <h3 className="mt-5 font-heading text-xl font-bold text-[var(--text)]">
              No Cars Found
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Try changing your search or filter options.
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
      </section>
    </div>
  );
}

export default NewCarsPage;
