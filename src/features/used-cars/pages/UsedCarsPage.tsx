import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowUpDown,
  CarFront,
  AlertCircle,
  MapPin,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Grid2X2,
  List,
  BookmarkPlus,
  Save,
} from "lucide-react";
import toast from "react-hot-toast";

import { usedCars } from "../../../data/usedCars";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";
import { useSavedSearchStore } from "../../../store/savedSearchStore";

import UsedCarCard from "../components/UsedCarCard";

import type { ReactNode } from "react";
import type { UsedCar } from "../../../types/usedCar";
import type { UsedCarSearchFilters } from "../../../types/savedSearch";

type SortOption = "latest" | "price-low" | "price-high" | "mileage";
type ViewMode = "grid" | "list";

type FilterKey =
  | "search"
  | "brand"
  | "district"
  | "city"
  | "area"
  | "location"
  | "bodyType"
  | "condition"
  | "fuel"
  | "transmission"
  | "minPrice"
  | "maxPrice"
  | "maxMileage"
  | "sort";

const PAGE_SIZE = 9;

const MARKETPLACE_FILTER_KEYS: FilterKey[] = [
  "search",
  "brand",
  "district",
  "city",
  "area",
  "location",
  "bodyType",
  "condition",
  "fuel",
  "transmission",
  "minPrice",
  "maxPrice",
  "maxMileage",
  "sort",
];

function normalizeText(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function getValidNumber(value: unknown): number | null {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) && number >= 0 ? number : null;
}

function getCarDistrict(car: UsedCar): string {
  return car.locationDetails?.district || car.location || "";
}

function getCarCity(car: UsedCar): string {
  return car.locationDetails?.city || "";
}

function getCarArea(car: UsedCar): string {
  return car.locationDetails?.area || "";
}

function getCarSearchLocation(car: UsedCar): string {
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

function isInvalidNumericValue(value: string): boolean {
  if (!value.trim()) return false;

  return getValidNumber(value) === null;
}

function getTimestamp(value: string | undefined): number {
  if (!value) return 0;

  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
}

function compareNumbers(
  first: unknown,
  second: unknown,
  direction: "asc" | "desc",
): number {
  const a = getValidNumber(first);
  const b = getValidNumber(second);

  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;

  return direction === "asc" ? a - b : b - a;
}

function formatFilterPrice(value: string): string {
  const number = getValidNumber(value);

  return number === null ? value : `৳${number.toLocaleString("en-BD")}`;
}

function UsedCarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const customerCars = useUsedCarStore((state) => state.cars);
  const deletedCars = useUsedCarStore((state) => state.deletedCars);

  const customers = useCustomerAuthStore((state) => state.customers);

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const isCustomerAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  const dealers = useDealerAuthStore((state) => state.dealers);

  const addSavedSearch = useSavedSearchStore((state) => state.addSavedSearch);

  const getCustomerSavedSearches = useSavedSearchStore(
    (state) => state.getCustomerSavedSearches,
  );

  const shouldReduceMotion = useReducedMotion();

  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showAll, setShowAll] = useState(false);

  // Save Search modal state.
  const [showSaveSearch, setShowSaveSearch] = useState(false);
  const [savedSearchName, setSavedSearchName] = useState("");

  // URL is the source of truth.
  const search = searchParams.get("search") ?? "";
  const brand = searchParams.get("brand") ?? "";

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

  // Update a filter without removing unrelated URL parameters.
  const updateFilter = (key: FilterKey, value: string) => {
    setSearchParams(
      (current) => {
        const nextParams = new URLSearchParams(current);

        if (value.trim()) {
          nextParams.set(key, value.trim());
        } else {
          nextParams.delete(key);
        }

        if (key === "district") {
          nextParams.delete("location");

          if (!value.trim()) {
            nextParams.delete("city");
            nextParams.delete("area");
          }
        }

        if (key === "city" && !value.trim()) {
          nextParams.delete("area");
        }

        if (key === "sort" && value === "latest") {
          nextParams.delete("sort");
        }

        return nextParams;
      },
      { replace: true },
    );
  };

  const updateDistrict = (value: string) => {
    setSearchParams(
      (current) => {
        const nextParams = new URLSearchParams(current);

        nextParams.delete("location");
        nextParams.delete("city");
        nextParams.delete("area");

        if (value) {
          nextParams.set("district", value);
        } else {
          nextParams.delete("district");
        }

        return nextParams;
      },
      { replace: true },
    );
  };

  const updateCity = (value: string) => {
    setSearchParams(
      (current) => {
        const nextParams = new URLSearchParams(current);

        nextParams.delete("area");

        if (value) {
          nextParams.set("city", value);
        } else {
          nextParams.delete("city");
        }

        return nextParams;
      },
      { replace: true },
    );
  };

  // Combine demo cars and persisted customer/dealer listings.
  // Persisted listings override demo entries with the same slug.
  //
  // Public eligibility:
  // 1. Individual customer account must be active.
  // 2. Dealer must be an authorized dealer.
  // 3. Dealer registration must be approved and completed.
  // 4. Dealer account must be active.
  // 5. Only available, non-deleted listings are public.
  const availableCars = useMemo(() => {
    const deletedIds = new Set((deletedCars ?? []).map((item) => item.car.id));

    const deletedSlugs = new Set(
      (deletedCars ?? []).map((item) => item.car.slug),
    );

    const persistedCarsBySlug = new Map(
      customerCars.map((car) => [car.slug, car]),
    );

    const carMap = new Map<string, UsedCar>();

    usedCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    customerCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    return Array.from(carMap.values()).filter((car) => {
      if (car.status !== "available") return false;

      if (deletedIds.has(car.id) || deletedSlugs.has(car.slug)) {
        return false;
      }

      // Demo listings are not tied to a persisted seller account.
      const persistedCar = persistedCarsBySlug.get(car.slug);

      if (!persistedCar) {
        return true;
      }

      // Individual customer listing eligibility.
      if (persistedCar.sellerType === "individual") {
        const customer = customers.find(
          (item) => item.id === persistedCar.sellerId,
        );

        return customer?.accountStatus === "active";
      }

      // Authorized dealer listing eligibility.
      if (persistedCar.sellerType === "dealer") {
        const dealer = dealers.find(
          (item) => item.id === persistedCar.sellerId,
        );

        return Boolean(
          dealer &&
          dealer.registrationCategory === "authorized-dealer" &&
          isDealerEligibleForPublicListings(dealer),
        );
      }

      // Unknown seller types must not publish persisted listings.
      return false;
    });
  }, [customerCars, deletedCars, customers, dealers]);

  // Dynamic filter options.
  const brands = useMemo(
    () =>
      [...new Set(availableCars.map((car) => car.brand))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [availableCars],
  );

  const districts = useMemo(
    () =>
      [...new Set(availableCars.map(getCarDistrict))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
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
        .sort((a, b) => a.localeCompare(b)),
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
        .sort((a, b) => a.localeCompare(b)),
    [availableCars, district, city],
  );

  const bodyTypes = useMemo(
    () =>
      [...new Set(availableCars.map((car) => car.bodyType))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [availableCars],
  );

  const conditions = useMemo(
    () =>
      [...new Set(availableCars.map((car) => car.condition))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [availableCars],
  );

  const fuelTypes = useMemo(
    () =>
      [...new Set(availableCars.map((car) => car.fuel))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [availableCars],
  );

  const transmissions = useMemo(
    () =>
      [...new Set(availableCars.map((car) => car.transmission))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [availableCars],
  );

  // Numeric validation.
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

  // Search, filter and sorting.
  const filteredCars = useMemo(() => {
    if (priceRangeInvalid || invalidNumericFilter) {
      return [];
    }

    const normalizedSearch = normalizeText(search);

    const minPriceNumber = getValidNumber(minPrice);
    const maxPriceNumber = getValidNumber(maxPrice);
    const maxMileageNumber = getValidNumber(maxMileage);

    const result = availableCars.filter((car) => {
      const searchText = normalizeText(
        [
          car.title,
          car.brand,
          car.model,
          car.variant,
          car.sellerName,
          getCarSearchLocation(car),
        ]
          .filter(Boolean)
          .join(" "),
      );

      const matchesSearch =
        !normalizedSearch || searchText.includes(normalizedSearch);

      const matchesBrand = !brand || car.brand === brand;
      const matchesDistrict = !district || getCarDistrict(car) === district;
      const matchesCity = !city || getCarCity(car) === city;
      const matchesArea = !area || getCarArea(car) === area;
      const matchesBodyType = !bodyType || car.bodyType === bodyType;

      const matchesCondition =
        !condition || normalizeText(car.condition) === normalizeText(condition);

      const matchesFuel =
        !fuel || normalizeText(car.fuel) === normalizeText(fuel);

      const matchesTransmission =
        !transmission ||
        normalizeText(car.transmission) === normalizeText(transmission);

      const price = getValidNumber(car.price);
      const mileage = getValidNumber(car.mileage);

      const matchesMinPrice =
        minPriceNumber === null || (price !== null && price >= minPriceNumber);

      const matchesMaxPrice =
        maxPriceNumber === null || (price !== null && price <= maxPriceNumber);

      const matchesMileage =
        maxMileageNumber === null ||
        (mileage !== null && mileage <= maxMileageNumber);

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
        result.sort((a, b) => compareNumbers(a.price, b.price, "asc"));
        break;

      case "price-high":
        result.sort((a, b) => compareNumbers(a.price, b.price, "desc"));
        break;

      case "mileage":
        result.sort((a, b) => compareNumbers(a.mileage, b.mileage, "asc"));
        break;

      case "latest":
      default:
        result.sort(
          (a, b) => getTimestamp(b.createdAt) - getTimestamp(a.createdAt),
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

  // Reset pagination whenever URL filters change.
  const filterSignature = searchParams.toString();

  useEffect(() => {
    setShowAll(false);
  }, [filterSignature]);

  // Remove only marketplace filters, preserving unrelated URL parameters.
  const clearFilters = () => {
    setSearchParams(
      (current) => {
        const nextParams = new URLSearchParams(current);

        MARKETPLACE_FILTER_KEYS.forEach((key) => {
          nextParams.delete(key);
        });

        return nextParams;
      },
      { replace: true },
    );

    setShowFilters(false);
    setShowAll(false);
  };

  const activeFilterCount =
    [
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
    ].filter(Boolean).length + (sortBy !== "latest" ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0;

  // Save Search handlers.
  const handleSaveSearch = () => {
    if (!currentCustomer || !isCustomerAuthenticated()) {
      toast.error("Please login as an active customer to save your search.");
      return;
    }

    if (!hasActiveFilters) {
      toast.error("Apply at least one filter before saving your search.");
      return;
    }

    if (invalidNumericFilter || priceRangeInvalid) {
      toast.error("Please fix the invalid price or mileage filters first.");
      return;
    }

    setSavedSearchName("");
    setShowSaveSearch(true);
  };

  const handleConfirmSaveSearch = () => {
    if (!currentCustomer || !isCustomerAuthenticated()) {
      toast.error("Please login as an active customer to save your search.");
      setShowSaveSearch(false);
      return;
    }

    const name = savedSearchName.trim();

    if (!name) {
      toast.error("Please enter a name for this saved search.");
      return;
    }

    if (name.length > 80) {
      toast.error("Search name cannot exceed 80 characters.");
      return;
    }

    if (invalidNumericFilter || priceRangeInvalid) {
      toast.error("Please fix the invalid filters before saving.");
      return;
    }

    const filters: UsedCarSearchFilters = {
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
      sort: sortBy,
    };

    const existingSearches = getCustomerSavedSearches(currentCustomer.id);

    const duplicate = existingSearches.some(
      (item) =>
        item.marketplace === "used" &&
        JSON.stringify(item.filters) === JSON.stringify(filters),
    );

    if (duplicate) {
      toast.error("This search is already saved.");
      return;
    }

    const savedSearch = addSavedSearch(currentCustomer.id, {
      name,
      marketplace: "used",
      filters,
    });

    if (!savedSearch) {
      toast.error("Unable to save this search. Please try again.");
      return;
    }

    toast.success("Used car search saved successfully!");
    setShowSaveSearch(false);
    setSavedSearchName("");
  };

  const displayedCars = showAll
    ? filteredCars
    : filteredCars.slice(0, PAGE_SIZE);

  const hasMoreCars = filteredCars.length > PAGE_SIZE;

  const animationDuration = shouldReduceMotion ? 0 : 0.35;

  const activeFilters = [
    search && { key: "search" as FilterKey, label: `Search: ${search}` },
    brand && { key: "brand" as FilterKey, label: `Brand: ${brand}` },
    district && {
      key: "district" as FilterKey,
      label: `District: ${district}`,
    },
    city && { key: "city" as FilterKey, label: `City: ${city}` },
    area && { key: "area" as FilterKey, label: `Area: ${area}` },
    bodyType && {
      key: "bodyType" as FilterKey,
      label: `Body: ${bodyType}`,
    },
    condition && {
      key: "condition" as FilterKey,
      label: `Condition: ${condition}`,
    },
    fuel && { key: "fuel" as FilterKey, label: `Fuel: ${fuel}` },
    transmission && {
      key: "transmission" as FilterKey,
      label: `Transmission: ${transmission}`,
    },
    minPrice && {
      key: "minPrice" as FilterKey,
      label: `Min: ${formatFilterPrice(minPrice)}`,
    },
    maxPrice && {
      key: "maxPrice" as FilterKey,
      label: `Max: ${formatFilterPrice(maxPrice)}`,
    },
    maxMileage && {
      key: "maxMileage" as FilterKey,
      label: `Max mileage: ${Number(maxMileage).toLocaleString("en-BD")} km`,
    },
  ].filter((item): item is { key: FilterKey; label: string } => Boolean(item));

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--background)]">
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[#101214] px-5 py-14 lg:px-8 lg:py-20">
        <div className="pointer-events-none absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full bg-[#B7F36B]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-[#B7F36B]/5 blur-3xl" />

        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: animationDuration }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#B7F36B]/20 bg-[#B7F36B]/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#B7F36B]">
              <Sparkles size={15} />
              AutoNest Marketplace
            </div>

            <h1 className="mt-6 font-heading text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find Your
              <span className="block text-[#B7F36B]">Perfect Used Car.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-white/60 sm:text-base">
              Explore pre-owned cars from individual sellers and registered
              dealers across Bangladesh. Compare, discover and find the right
              car for your journey.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white">
                <CarFront size={19} className="text-[#B7F36B]" />
                <span>
                  {availableCars.length.toLocaleString("en-BD")} cars available
                </span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
                <MapPin size={17} className="text-[#B7F36B]" />
                Across Bangladesh
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* MARKETPLACE */}
      <section className="px-5 py-10 lg:px-8 lg:py-14">
        <div className="mx-auto max-w-7xl">
          {/* FILTER PANEL */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: animationDuration }}
            className="mb-8 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-sm"
          >
            <div className="border-b border-[var(--border)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal
                      size={19}
                      className="text-[var(--accent)]"
                    />
                    <h2 className="font-heading text-lg font-bold text-[var(--text)]">
                      Find Your Used Car
                    </h2>
                  </div>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Search and refine your vehicle preferences
                  </p>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/10"
                  >
                    <RotateCcw size={14} />
                    Reset Filters
                  </button>
                )}
              </div>

              <div className="group relative mt-5">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)] transition-colors group-focus-within:text-[var(--accent)]"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    updateFilter("search", event.target.value)
                  }
                  placeholder="Search brand, model, seller, district or area..."
                  aria-label="Search used cars"
                  className="h-13 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-12 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowFilters((previous) => !previous)}
                aria-expanded={showFilters}
                aria-controls="used-car-filter-content"
                className="mt-4 inline-flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] lg:hidden"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal
                    size={17}
                    className="text-[var(--accent)]"
                  />
                  Advanced Filters
                  {activeFilterCount > 0 && (
                    <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[#101214]">
                      {activeFilterCount}
                    </span>
                  )}
                </span>

                <ChevronDown
                  size={17}
                  className={`transition-transform ${
                    showFilters ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            {/* FILTER CONTENT */}
            <motion.div
              id="used-car-filter-content"
              initial={false}
              animate={{
                opacity: showFilters ? 1 : 0,
                height: showFilters ? "auto" : 0,
              }}
              transition={{ duration: animationDuration }}
              className="overflow-hidden lg:!h-auto lg:!opacity-100"
            >
              <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
                <FilterGroup label="Brand">
                  <FilterSelect
                    value={brand}
                    onChange={(value) => updateFilter("brand", value)}
                    placeholder="All Brands"
                    options={brands}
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

                <FilterGroup label="Condition">
                  <FilterSelect
                    value={condition}
                    onChange={(value) => updateFilter("condition", value)}
                    placeholder="All Conditions"
                    options={conditions}
                  />
                </FilterGroup>

                <FilterGroup label="Fuel Type">
                  <FilterSelect
                    value={fuel}
                    onChange={(value) => updateFilter("fuel", value)}
                    placeholder="All Fuel Types"
                    options={fuelTypes}
                  />
                </FilterGroup>

                <FilterGroup label="Transmission">
                  <FilterSelect
                    value={transmission}
                    onChange={(value) => updateFilter("transmission", value)}
                    placeholder="All Transmissions"
                    options={transmissions}
                  />
                </FilterGroup>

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

                <FilterGroup label="Minimum Price (BDT)">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={minPrice}
                    onChange={(event) =>
                      updateFilter("minPrice", event.target.value)
                    }
                    placeholder="Minimum price"
                    aria-label="Minimum price in BDT"
                    className="filter-input"
                  />
                </FilterGroup>

                <FilterGroup label="Maximum Price (BDT)">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={maxPrice}
                    onChange={(event) =>
                      updateFilter("maxPrice", event.target.value)
                    }
                    placeholder="Maximum price"
                    aria-label="Maximum price in BDT"
                    className="filter-input"
                  />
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
                    placeholder="Maximum mileage"
                    aria-label="Maximum mileage in kilometers"
                    className="filter-input"
                  />
                </FilterGroup>
              </div>

              {(priceRangeInvalid || invalidNumericFilter) && (
                <div className="mx-5 mb-5 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-500 sm:mx-6">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  {priceRangeInvalid
                    ? "Minimum price cannot exceed maximum price."
                    : "Please enter valid non-negative price and mileage values."}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-5 py-4 sm:px-6">
                <p className="text-xs text-[var(--muted)]">
                  {filteredCars.length.toLocaleString("en-BD")} matching
                  vehicles
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--muted)] transition hover:text-red-500"
                >
                  <RotateCcw size={14} />
                  Clear All
                </button>
              </div>
            </motion.div>
          </motion.div>

          {/* RESULTS HEADER */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-2xl font-bold text-[var(--text)]">
                  Available Used Cars
                </h2>

                <span className="rounded-full bg-[var(--accent)]/10 px-3 py-1 text-xs font-bold text-[var(--accent)]">
                  {filteredCars.length.toLocaleString("en-BD")} results
                </span>
              </div>

              <p className="mt-2 text-sm text-[var(--muted)]">
                Showing {displayedCars.length.toLocaleString("en-BD")} of{" "}
                {filteredCars.length.toLocaleString("en-BD")} matching vehicles
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* SAVE SEARCH */}
              <button
                type="button"
                onClick={handleSaveSearch}
                disabled={
                  !hasActiveFilters || invalidNumericFilter || priceRangeInvalid
                }
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-bold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
                title={
                  !currentCustomer
                    ? "Login as a customer to save searches"
                    : "Save current search"
                }
              >
                <BookmarkPlus size={16} />
                Save Search
              </button>

              {/* SORT */}
              <div className="relative flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3">
                <ArrowUpDown
                  size={15}
                  className="mr-2 shrink-0 text-[var(--accent)]"
                />

                <select
                  value={sortBy}
                  onChange={(event) => updateFilter("sort", event.target.value)}
                  aria-label="Sort used cars"
                  className="h-11 max-w-[150px] cursor-pointer bg-transparent text-xs text-[var(--text)] outline-none sm:max-w-none"
                >
                  <option value="latest">Latest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="mileage">Lowest Mileage</option>
                </select>
              </div>

              {/* VIEW MODE */}
              <div
                className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1"
                aria-label="Change car layout"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  className={`rounded-lg p-2.5 transition ${
                    viewMode === "grid"
                      ? "bg-[var(--accent)] text-[#101214]"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  <Grid2X2 size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                  className={`rounded-lg p-2.5 transition ${
                    viewMode === "list"
                      ? "bg-[var(--accent)] text-[#101214]"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  <List size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* ACTIVE FILTERS */}
          {hasActiveFilters && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {activeFilters.map((item) => (
                <button
                  type="button"
                  key={item.key}
                  onClick={() => updateFilter(item.key, "")}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-red-500/40 hover:text-red-500"
                  title={`Remove ${item.label} filter`}
                >
                  {item.label}
                  <X size={12} />
                </button>
              ))}

              {sortBy !== "latest" && (
                <button
                  type="button"
                  onClick={() => updateFilter("sort", "")}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-red-500/40 hover:text-red-500"
                >
                  Sort: {sortBy}
                  <X size={12} />
                </button>
              )}
            </div>
          )}

          {/* INVALID FILTER WARNING */}
          {invalidNumericFilter && (
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-500">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              Please enter valid non-negative price and mileage values.
            </div>
          )}

          {/* CAR GRID / LIST */}
          {displayedCars.length > 0 ? (
            <>
              <motion.div
                layout
                className={
                  viewMode === "grid"
                    ? "grid items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-3"
                    : "flex flex-col gap-5"
                }
              >
                <AnimatePresence mode="popLayout">
                  {displayedCars.map((car, index) => (
                    <motion.div
                      key={car.id}
                      layout
                      initial={
                        shouldReduceMotion ? false : { opacity: 0, y: 20 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{
                        duration: animationDuration,
                        delay: shouldReduceMotion
                          ? 0
                          : Math.min(index * 0.035, 0.25),
                      }}
                      className="min-w-0"
                    >
                      <UsedCarCard car={car} viewMode={viewMode} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>

              {/* SHOW MORE / SHOW LESS */}
              {hasMoreCars && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAll((previous) => !previous)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-7 py-3.5 text-sm font-bold text-[var(--text)] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:shadow-lg"
                  >
                    {showAll ? "Show Less" : "Show More Cars"}

                    <ChevronDown
                      size={17}
                      className={`transition-transform ${
                        showAll ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-6 py-20 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent)]/10">
                <CarFront size={34} className="text-[var(--accent)]" />
              </div>

              <h3 className="mt-5 font-heading text-xl font-bold text-[var(--text)]">
                No Cars Found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[var(--muted)]">
                We couldn't find vehicles matching your current search. Try
                changing your filters or searching for another model.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[#101214] transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90"
              >
                <RotateCcw size={16} />
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* SAVE SEARCH MODAL */}
      <AnimatePresence>
        {showSaveSearch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setShowSaveSearch(false)}
          >
            <motion.div
              initial={
                shouldReduceMotion ? false : { opacity: 0, y: 20, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: animationDuration }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="save-used-search-title"
              className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                    <BookmarkPlus size={21} />
                  </div>

                  <h3
                    id="save-used-search-title"
                    className="mt-4 font-heading text-xl font-bold text-[var(--text)]"
                  >
                    Save Your Search
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    Give this used car search a name so you can find it again
                    from your account.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSaveSearch(false)}
                  aria-label="Close save search dialog"
                  className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--background)] hover:text-[var(--text)]"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="saved-used-search-name"
                  className="mb-2 block text-xs font-bold text-[var(--text)]"
                >
                  Search Name
                </label>

                <input
                  id="saved-used-search-name"
                  type="text"
                  autoFocus
                  maxLength={80}
                  value={savedSearchName}
                  onChange={(event) => setSavedSearchName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      handleConfirmSaveSearch();
                    }
                  }}
                  placeholder="e.g. Toyota Axio under 20 Lac"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10"
                />

                <div className="mt-2 flex items-center justify-between">
                  <p className="text-[11px] text-[var(--muted)]">
                    Maximum 80 characters
                  </p>

                  <p className="text-[11px] text-[var(--muted)]">
                    {savedSearchName.length}/80
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowSaveSearch(false)}
                  className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--background)]"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleConfirmSaveSearch}
                  disabled={!savedSearchName.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[#101214] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={16} />
                  Save Search
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

/* REUSABLE FILTER COMPONENTS */

interface FilterGroupProps {
  label: string;
  children: ReactNode;
}

function FilterGroup({ label, children }: FilterGroupProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xs font-bold text-[var(--text)]">
        {label}
      </legend>

      {children}
    </fieldset>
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
    <div className="relative">
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="filter-input appearance-none pr-9 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <option value="">{placeholder}</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
      />
    </div>
  );
}

export default UsedCarsPage;
