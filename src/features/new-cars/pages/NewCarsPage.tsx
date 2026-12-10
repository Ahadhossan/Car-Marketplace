import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownUp,
  CarFront,
  Search,
  SlidersHorizontal,
  X,
  MapPin,
  Building2,
  LocateFixed,
  Fuel,
  Settings2,
  LayoutGrid,
  List,
  ChevronDown,
  ChevronUp,
  PackageCheck,
  Sparkles,
} from "lucide-react";

import { newCars } from "../../../data/newCars";
import { useNewCarStore } from "../../../store/newCarStore";
import NewCarCard from "../components/NewCarCard";

import type { NewCar, FuelType, CarTransmission } from "../../../types/newCar";

type SortOption = "latest" | "price-low" | "price-high" | "year";
type ViewMode = "grid" | "list";
type AvailabilityOption = "available" | "out-of-stock" | "all";

type FilterKey =
  | "search"
  | "brand"
  | "model"
  | "bodyType"
  | "fuel"
  | "transmission"
  | "location"
  | "district"
  | "city"
  | "area"
  | "minPrice"
  | "maxPrice"
  | "sort"
  | "availability";

const PAGE_SIZE = 9;

const budgetOptions = [
  { label: "Under ৳30 Lac", value: "0-3000000" },
  { label: "৳30–50 Lac", value: "3000000-5000000" },
  { label: "৳50–80 Lac", value: "5000000-8000000" },
  { label: "৳80 Lac–1.5 Crore", value: "8000000-15000000" },
  { label: "Above ৳1.5 Crore", value: "15000000-999999999" },
];

const validSortOptions: SortOption[] = [
  "latest",
  "price-low",
  "price-high",
  "year",
];

const validAvailabilityOptions: AvailabilityOption[] = [
  "available",
  "out-of-stock",
  "all",
];

const fuelOptions: FuelType[] = [
  "Petrol",
  "Diesel",
  "Hybrid",
  "Electric",
  "CNG",
];

const transmissionOptions: CarTransmission[] = ["Automatic", "Manual"];

function getCarDistrict(car: NewCar): string {
  return car.locationDetails?.district || car.location || "";
}

function getCarCity(car: NewCar): string {
  return (
    car.locationDetails?.city ||
    car.locationDetails?.district ||
    car.location ||
    ""
  );
}

function getCarArea(car: NewCar): string {
  return car.locationDetails?.area || "";
}

function isCarAvailable(car: NewCar): boolean {
  return car.status === "available" && car.stock > 0;
}

function parsePrice(value: string): number | null {
  if (!value.trim()) return null;

  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
}

function getValidTimestamp(value: string): number {
  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
}

function getValidPrice(value: number): number {
  return Number.isFinite(value) && value >= 0
    ? value
    : Number.POSITIVE_INFINITY;
}

function NewCarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [customPriceMode, setCustomPriceMode] = useState(false);

  const storeCars = useNewCarStore((state) => state.cars);
  const deletedCars = useNewCarStore((state) => state.deletedCars);

  // URL FILTERS
  const search = searchParams.get("search") ?? "";
  const brand = searchParams.get("brand") ?? "";
  const model = searchParams.get("model") ?? "";
  const bodyType = searchParams.get("bodyType") ?? "";
  const fuel = searchParams.get("fuel") ?? "";
  const transmission = searchParams.get("transmission") ?? "";

  // BACKWARD-COMPATIBLE LOCATION PARAMETERS
  const location = searchParams.get("location") ?? "";
  const district = searchParams.get("district") || location;
  const city = searchParams.get("city") ?? "";
  const area = searchParams.get("area") ?? "";

  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";

  const sortParam = searchParams.get("sort");

  const sort: SortOption = validSortOptions.includes(sortParam as SortOption)
    ? (sortParam as SortOption)
    : "latest";

  const availabilityParam = searchParams.get("availability");

  const availability: AvailabilityOption = validAvailabilityOptions.includes(
    availabilityParam as AvailabilityOption,
  )
    ? (availabilityParam as AvailabilityOption)
    : "available";

  // UPDATE URL FILTERS
  const updateFilter = (key: FilterKey, value: string) => {
    setSearchParams(
      (currentParams) => {
        const updatedParams = new URLSearchParams(currentParams);
        const cleanValue = value.trim();

        if (key === "district") {
          if (cleanValue) {
            updatedParams.set("district", cleanValue);
            updatedParams.set("location", cleanValue);
          } else {
            updatedParams.delete("district");
            updatedParams.delete("location");
          }

          updatedParams.delete("city");
          updatedParams.delete("area");
        } else if (key === "city") {
          if (cleanValue) {
            updatedParams.set("city", cleanValue);
          } else {
            updatedParams.delete("city");
          }

          updatedParams.delete("area");
        } else if (key === "brand") {
          if (cleanValue) {
            updatedParams.set("brand", cleanValue);
          } else {
            updatedParams.delete("brand");
          }

          updatedParams.delete("model");
        } else if (
          !cleanValue ||
          (key === "sort" && cleanValue === "latest") ||
          (key === "availability" && cleanValue === "available")
        ) {
          updatedParams.delete(key);
        } else {
          updatedParams.set(key, cleanValue);
        }

        return updatedParams;
      },
      { replace: true },
    );
  };

  // MERGE DEMO CARS AND DEALER INVENTORY
  const allCars = useMemo(() => {
    const carMap = new Map<string, NewCar>();

    newCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    // Dealer inventory overrides demo data with the same slug.
    storeCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    const deletedIds = new Set(deletedCars.map((item) => item.car.id));

    const deletedSlugs = new Set(deletedCars.map((item) => item.car.slug));

    return Array.from(carMap.values()).filter(
      (car) => !deletedIds.has(car.id) && !deletedSlugs.has(car.slug),
    );
  }, [storeCars, deletedCars]);

  // DYNAMIC BRAND OPTIONS
  const brands = useMemo(
    () =>
      [...new Set(allCars.map((car) => car.brand))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [allCars],
  );

  // DYNAMIC MODEL OPTIONS
  const models = useMemo(
    () =>
      [
        ...new Set(
          allCars
            .filter((car) => !brand || car.brand === brand)
            .map((car) => car.model),
        ),
      ]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [allCars, brand],
  );

  // DYNAMIC BODY TYPE OPTIONS
  const bodyTypes = useMemo(
    () =>
      [...new Set(allCars.map((car) => car.bodyType))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [allCars],
  );

  // DYNAMIC DISTRICT OPTIONS
  const districts = useMemo(
    () =>
      [...new Set(allCars.map(getCarDistrict))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [allCars],
  );

  // DYNAMIC CITY OPTIONS
  const cities = useMemo(() => {
    if (!district) return [];

    return [
      ...new Set(
        allCars
          .filter((car) => getCarDistrict(car) === district)
          .map(getCarCity),
      ),
    ]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }, [allCars, district]);

  // DYNAMIC AREA OPTIONS
  const areas = useMemo(() => {
    if (!district || !city) return [];

    return [
      ...new Set(
        allCars
          .filter(
            (car) =>
              getCarDistrict(car) === district && getCarCity(car) === city,
          )
          .map(getCarArea),
      ),
    ]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }, [allCars, district, city]);

  // SELECTED BUDGET
  const selectedBudget = useMemo(() => {
    if (!minPrice && !maxPrice) return "";

    const matchingOption = budgetOptions.find(
      (option) => option.value === `${minPrice}-${maxPrice}`,
    );

    return matchingOption?.value ?? "custom";
  }, [minPrice, maxPrice]);

  // CUSTOM PRICE VALIDATION
  const parsedMinPrice = parsePrice(minPrice);
  const parsedMaxPrice = parsePrice(maxPrice);

  const hasInvalidMinPrice =
    Boolean(minPrice.trim()) && parsedMinPrice === null;

  const hasInvalidMaxPrice =
    Boolean(maxPrice.trim()) && parsedMaxPrice === null;

  const hasInvalidPriceRange =
    parsedMinPrice !== null &&
    parsedMaxPrice !== null &&
    parsedMinPrice > parsedMaxPrice;

  const priceError = hasInvalidMinPrice
    ? "Please enter a valid minimum price."
    : hasInvalidMaxPrice
      ? "Please enter a valid maximum price."
      : hasInvalidPriceRange
        ? "Maximum price must be greater than or equal to minimum price."
        : "";

  // SEARCH, FILTER AND SORT
  const filteredCars = useMemo(() => {
    let result = [...allCars];

    // SEARCH
    if (search.trim()) {
      const query = search.trim().toLowerCase();

      result = result.filter((car) =>
        [
          car.title,
          car.brand,
          car.model,
          car.variant,
          car.location,
          car.locationDetails?.division,
          car.locationDetails?.district,
          car.locationDetails?.city,
          car.locationDetails?.area,
          car.bodyType,
          car.fuel,
          car.transmission,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query),
      );
    }

    // VEHICLE FILTERS
    if (brand) {
      result = result.filter((car) => car.brand === brand);
    }

    if (model) {
      result = result.filter((car) => car.model === model);
    }

    if (bodyType) {
      result = result.filter((car) => car.bodyType === bodyType);
    }

    if (fuel) {
      result = result.filter((car) => car.fuel === fuel);
    }

    if (transmission) {
      result = result.filter((car) => car.transmission === transmission);
    }

    // LOCATION FILTERS
    if (district) {
      result = result.filter((car) => getCarDistrict(car) === district);
    }

    if (city) {
      result = result.filter((car) => getCarCity(car) === city);
    }

    if (area) {
      result = result.filter((car) => getCarArea(car) === area);
    }

    // PRICE FILTERS
    if (!hasInvalidPriceRange) {
      if (parsedMinPrice !== null && !hasInvalidMinPrice) {
        result = result.filter(
          (car) => Number.isFinite(car.price) && car.price >= parsedMinPrice,
        );
      }

      if (parsedMaxPrice !== null && !hasInvalidMaxPrice) {
        result = result.filter(
          (car) => Number.isFinite(car.price) && car.price <= parsedMaxPrice,
        );
      }
    }

    // AVAILABILITY
    if (availability === "available") {
      result = result.filter(isCarAvailable);
    } else if (availability === "out-of-stock") {
      result = result.filter((car) => !isCarAvailable(car));
    }

    // SORTING
    if (sort === "price-low") {
      result.sort((a, b) => getValidPrice(a.price) - getValidPrice(b.price));
    } else if (sort === "price-high") {
      result.sort((a, b) => getValidPrice(b.price) - getValidPrice(a.price));
    } else if (sort === "year") {
      result.sort(
        (a, b) =>
          (Number.isFinite(b.modelYear) ? b.modelYear : 0) -
          (Number.isFinite(a.modelYear) ? a.modelYear : 0),
      );
    } else {
      result.sort(
        (a, b) =>
          getValidTimestamp(b.createdAt) - getValidTimestamp(a.createdAt),
      );
    }

    return result;
  }, [
    allCars,
    search,
    brand,
    model,
    bodyType,
    fuel,
    transmission,
    district,
    city,
    area,
    parsedMinPrice,
    parsedMaxPrice,
    hasInvalidMinPrice,
    hasInvalidMaxPrice,
    hasInvalidPriceRange,
    availability,
    sort,
  ]);

  // RESET PAGINATION WHEN FILTERS OR SORTING CHANGE
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [
    search,
    brand,
    model,
    bodyType,
    fuel,
    transmission,
    district,
    city,
    area,
    minPrice,
    maxPrice,
    availability,
    sort,
  ]);

  const visibleCars = filteredCars.slice(0, visibleCount);

  const hasMoreCars = visibleCount < filteredCars.length;

  const hasActiveFilters = Boolean(
    search ||
    brand ||
    model ||
    bodyType ||
    fuel ||
    transmission ||
    district ||
    city ||
    area ||
    minPrice ||
    maxPrice ||
    sort !== "latest" ||
    availability !== "available",
  );

  // CLEAR FILTERS
  const clearFilters = () => {
    setCustomPriceMode(false);
    setSearchParams({}, { replace: true });
  };

  // BUDGET FILTER
  const handleBudgetChange = (value: string) => {
    if (value === "custom") {
      setCustomPriceMode(true);
      return;
    }

    setCustomPriceMode(false);

    setSearchParams(
      (currentParams) => {
        const updatedParams = new URLSearchParams(currentParams);

        if (!value) {
          updatedParams.delete("minPrice");
          updatedParams.delete("maxPrice");
        } else {
          const [min, max] = value.split("-");

          updatedParams.set("minPrice", min);
          updatedParams.set("maxPrice", max);
        }

        return updatedParams;
      },
      { replace: true },
    );
  };

  // SHOW MORE
  const handleShowMore = () => {
    setVisibleCount((current) =>
      Math.min(current + PAGE_SIZE, filteredCars.length),
    );
  };

  // SHOW LESS
  const handleShowLess = () => {
    setVisibleCount(PAGE_SIZE);
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]";

  const labelClass = "mb-2 block text-xs font-semibold text-[var(--muted)]";

  return (
    <div className="min-h-screen overflow-hidden bg-[var(--background)]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#101214] px-5 py-20 md:py-20">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#B7F36B]/10 blur-[100px]" />

        <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-[#B7F36B]/10 blur-[100px]" />

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.7,
            ease: "easeOut",
          }}
          className="relative mx-auto max-w-7xl"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#B7F36B]/25 bg-[#B7F36B]/10 px-4 py-2 text-sm font-semibold text-[#B7F36B]">
            <Sparkles size={16} />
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
          </div>
        </motion.div>
      </section>

      {/* MARKETPLACE */}
      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        {/* FILTER PANEL */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.15,
            duration: 0.6,
          }}
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm md:p-7"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                  <SlidersHorizontal size={18} />
                </div>

                <h2 className="font-heading text-xl font-bold text-[var(--text)]">
                  Find Your New Car
                </h2>
              </div>

              <p className="mt-2 text-sm text-[var(--muted)]">
                Refine your search with vehicle specifications and location.
              </p>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-xs font-bold text-[var(--muted)] transition hover:border-red-500/40 hover:text-red-500"
              >
                <X size={15} />
                Reset Filters
              </button>
            )}
          </div>

          <form
            onSubmit={(event) => event.preventDefault()}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {/* SEARCH */}
            <div className="sm:col-span-2">
              <label htmlFor="new-car-search" className={labelClass}>
                Search by model or brand
              </label>

              <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 transition focus-within:border-[var(--accent)]">
                <Search size={18} className="text-[var(--muted)]" />

                <input
                  id="new-car-search"
                  value={search}
                  onChange={(event) =>
                    updateFilter("search", event.target.value)
                  }
                  placeholder="e.g. Toyota Corolla Cross"
                  className="w-full bg-transparent py-3.5 text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
                />
              </div>
            </div>

            {/* BRAND */}
            <div>
              <label htmlFor="new-car-brand" className={labelClass}>
                Brand
              </label>

              <select
                id="new-car-brand"
                value={brand}
                onChange={(event) => updateFilter("brand", event.target.value)}
                className={inputClass}
              >
                <option value="">All Brands</option>

                {brands.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* MODEL */}
            <div>
              <label htmlFor="new-car-model" className={labelClass}>
                Model
              </label>

              <select
                id="new-car-model"
                value={model}
                onChange={(event) => updateFilter("model", event.target.value)}
                className={inputClass}
              >
                <option value="">All Models</option>

                {models.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* BODY TYPE */}
            <div>
              <label htmlFor="new-car-body-type" className={labelClass}>
                Body Type
              </label>

              <select
                id="new-car-body-type"
                value={bodyType}
                onChange={(event) =>
                  updateFilter("bodyType", event.target.value)
                }
                className={inputClass}
              >
                <option value="">All Body Types</option>

                {bodyTypes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* FUEL */}
            <div>
              <label
                htmlFor="new-car-fuel"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--muted)]"
              >
                <Fuel size={14} className="text-[var(--accent)]" />
                Fuel Type
              </label>

              <select
                id="new-car-fuel"
                value={fuel}
                onChange={(event) => updateFilter("fuel", event.target.value)}
                className={inputClass}
              >
                <option value="">All Fuel Types</option>

                {fuelOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* TRANSMISSION */}
            <div>
              <label
                htmlFor="new-car-transmission"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--muted)]"
              >
                <Settings2 size={14} className="text-[var(--accent)]" />
                Transmission
              </label>

              <select
                id="new-car-transmission"
                value={transmission}
                onChange={(event) =>
                  updateFilter("transmission", event.target.value)
                }
                className={inputClass}
              >
                <option value="">All Transmissions</option>

                {transmissionOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* DISTRICT */}
            <div>
              <label
                htmlFor="new-car-district"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--muted)]"
              >
                <MapPin size={14} className="text-[var(--accent)]" />
                District
              </label>

              <select
                id="new-car-district"
                value={district}
                onChange={(event) =>
                  updateFilter("district", event.target.value)
                }
                className={inputClass}
              >
                <option value="">All Districts</option>

                {districts.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* CITY */}
            <div>
              <label
                htmlFor="new-car-city"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--muted)]"
              >
                <Building2 size={14} className="text-[var(--accent)]" />
                City
              </label>

              <select
                id="new-car-city"
                value={city}
                onChange={(event) => updateFilter("city", event.target.value)}
                disabled={!district || cities.length === 0}
                className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <option value="">All Cities</option>

                {cities.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* AREA */}
            <div>
              <label
                htmlFor="new-car-area"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--muted)]"
              >
                <LocateFixed size={14} className="text-[var(--accent)]" />
                Area
              </label>

              <select
                id="new-car-area"
                value={area}
                onChange={(event) => updateFilter("area", event.target.value)}
                disabled={!city || areas.length === 0}
                className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <option value="">All Areas</option>

                {areas.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* BUDGET */}
            <div>
              <label htmlFor="new-car-budget" className={labelClass}>
                Price Range
              </label>

              <select
                id="new-car-budget"
                value={customPriceMode ? "custom" : selectedBudget}
                onChange={(event) => handleBudgetChange(event.target.value)}
                className={inputClass}
              >
                <option value="">Any Budget</option>

                <option value="custom">Custom Price Range</option>

                {budgetOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* AVAILABILITY */}
            <div>
              <label
                htmlFor="new-car-availability"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--muted)]"
              >
                <PackageCheck size={14} className="text-[var(--accent)]" />
                Availability
              </label>

              <select
                id="new-car-availability"
                value={availability}
                onChange={(event) =>
                  updateFilter("availability", event.target.value)
                }
                className={inputClass}
              >
                <option value="available">Available Now</option>
                <option value="out-of-stock">Out of Stock</option>
                <option value="all">All Inventory</option>
              </select>
            </div>

            {/* SORT */}
            <div>
              <label
                htmlFor="new-car-sort"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--muted)]"
              >
                <ArrowDownUp size={14} className="text-[var(--accent)]" />
                Sort By
              </label>

              <select
                id="new-car-sort"
                value={sort}
                onChange={(event) => updateFilter("sort", event.target.value)}
                className={inputClass}
              >
                <option value="latest">Latest Listings</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="year">Newest Model Year</option>
              </select>
            </div>

            {/* CUSTOM PRICE INPUTS */}
            {customPriceMode && (
              <>
                <div>
                  <label htmlFor="new-car-min-price" className={labelClass}>
                    Minimum Price (৳)
                  </label>

                  <input
                    id="new-car-min-price"
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={minPrice}
                    onChange={(event) =>
                      updateFilter("minPrice", event.target.value)
                    }
                    placeholder="e.g. 2000000"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="new-car-max-price" className={labelClass}>
                    Maximum Price (৳)
                  </label>

                  <input
                    id="new-car-max-price"
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={maxPrice}
                    onChange={(event) =>
                      updateFilter("maxPrice", event.target.value)
                    }
                    placeholder="e.g. 5000000"
                    className={inputClass}
                  />
                </div>
              </>
            )}
          </form>

          {/* PRICE ERROR */}
          {priceError && (
            <p className="mt-3 text-xs font-medium text-red-500">
              {priceError}
            </p>
          )}
        </motion.div>

        {/* LISTING HEADER */}
        <div className="mt-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">
              <Sparkles size={15} />
              NEW CAR COLLECTION
            </p>

            <h2 className="mt-2 font-heading text-2xl font-extrabold text-[var(--text)] md:text-3xl">
              {availability === "out-of-stock"
                ? "Out of Stock Cars"
                : availability === "all"
                  ? "All New Cars"
                  : "Available New Cars"}
            </h2>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Showing {visibleCars.length} of {filteredCars.length} matching
              vehicles
            </p>
          </div>

          {/* VIEW TOGGLE */}
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] transition hover:text-red-500"
              >
                <X size={15} />
                Clear Filters
              </button>
            )}

            <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Card view"
                aria-pressed={viewMode === "grid"}
                className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition ${
                  viewMode === "grid"
                    ? "bg-[var(--accent)] text-[#101214] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <LayoutGrid size={16} />
                <span className="hidden sm:inline">Cards</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List view"
                aria-pressed={viewMode === "list"}
                className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition ${
                  viewMode === "list"
                    ? "bg-[var(--accent)] text-[#101214] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <List size={16} />
                <span className="hidden sm:inline">List</span>
              </button>
            </div>
          </div>
        </div>

        {/* CARS */}
        {filteredCars.length > 0 ? (
          <>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={viewMode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{
                  duration: 0.25,
                  ease: "easeInOut",
                }}
                className={`mt-7 ${
                  viewMode === "grid"
                    ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                    : "flex flex-col gap-5"
                }`}
              >
                {visibleCars.map((car, index) => (
                  <motion.div
                    key={car.id}
                    initial={{
                      opacity: 0,
                      y: 12,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      duration: 0.25,
                      delay: Math.min(index * 0.025, 0.15),
                      ease: "easeOut",
                    }}
                  >
                    <NewCarCard car={car} viewMode={viewMode} />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>

            {/* SHOW MORE / SHOW LESS */}
            {(hasMoreCars || visibleCount > PAGE_SIZE) && (
              <div className="mt-12 flex flex-col items-center gap-4">
                <p className="text-xs text-[var(--muted)]">
                  Showing {visibleCars.length} of {filteredCars.length} cars
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  {hasMoreCars && (
                    <button
                      type="button"
                      onClick={handleShowMore}
                      className="group inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-7 py-3.5 text-sm font-bold text-[#101214] shadow-lg shadow-[var(--accent)]/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[var(--accent)]/20"
                    >
                      Show More Cars
                      <ChevronDown
                        size={17}
                        className="transition-transform group-hover:translate-y-0.5"
                      />
                    </button>
                  )}

                  {visibleCount > PAGE_SIZE && (
                    <button
                      type="button"
                      onClick={handleShowLess}
                      className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-7 py-3.5 text-sm font-bold text-[var(--text)] transition-all duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      Show Less
                      <ChevronUp size={17} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <motion.div
            initial={{
              opacity: 0,
              y: 15,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="mt-8 rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-20 text-center"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--muted)]">
              <CarFront size={34} />
            </div>

            <h3 className="mt-5 font-heading text-xl font-bold text-[var(--text)]">
              No Cars Found
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Try changing your search or filter options.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[#101214] transition hover:-translate-y-0.5 hover:opacity-90"
            >
              <X size={16} />
              Clear All Filters
            </button>
          </motion.div>
        )}
      </section>
    </div>
  );
}

export default NewCarsPage;
