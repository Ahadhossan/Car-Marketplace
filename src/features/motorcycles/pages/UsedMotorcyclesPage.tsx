import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  Bike,
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  RotateCcw,
  ChevronDown,
  Save,
  X,
} from "lucide-react";

import MotorcycleCard from "../components/MotorcycleCard";
import type { Motorcycle } from "../../../types/motorcycle";
import type { UsedMotorcycleSearchFilters } from "../../../types/savedSearch";

import { useMotorcycleStore } from "../../../store/motorcycleStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";
import { useWishlistStore } from "../../../store/wishlistStore";
import { useComparisonStore } from "../../../store/comparisonStore";
import { useSavedSearchStore } from "../../../store/savedSearchStore";

const PAGE_SIZE = 9;

type ViewMode = "grid" | "list";

type SortOption = "latest" | "price-low" | "price-high" | "year";

const DEFAULT_FILTERS: UsedMotorcycleSearchFilters = {
  search: "",
  brand: "",
  model: "",
  fuel: "",
  transmission: "",
  district: "",
  city: "",
  area: "",
  minPrice: "",
  maxPrice: "",
  minEngineCC: "",
  maxEngineCC: "",
  condition: "",
  maxMileage: "",
  sort: "latest",
  availability: "all",
};

const getLocation = (motorcycle: Motorcycle) => {
  const details = motorcycle.locationDetails;

  if (details) {
    return [details.area, details.city, details.district]
      .filter(Boolean)
      .join(", ");
  }

  return motorcycle.location || "";
};

const getMotorcycleType = (motorcycle: Motorcycle) =>
  motorcycle.listingType === "new" ? "new-motorcycle" : "used-motorcycle";

const getWishlistItem = (motorcycle: Motorcycle) => ({
  category: "motorcycle" as const,
  motorcycleId: motorcycle.id,
  motorcycleSlug: motorcycle.slug,
  motorcycleTitle: motorcycle.title,
  carImage: motorcycle.images?.[0] || "",
  price: motorcycle.price,
  brand: motorcycle.brand,
  model: motorcycle.model,
  location: getLocation(motorcycle),
  type: getMotorcycleType(motorcycle),
  addedAt: new Date().toISOString(),
});

const getComparisonItem = (motorcycle: Motorcycle) => ({
  category: "motorcycle" as const,
  motorcycleId: motorcycle.id,
  motorcycleSlug: motorcycle.slug,
  motorcycleTitle: motorcycle.title,
  carImage: motorcycle.images?.[0] || "",
  brand: motorcycle.brand,
  model: motorcycle.model,
  variant: motorcycle.variant || "",
  price: motorcycle.price,
  manufacturingYear: motorcycle.manufacturingYear,
  fuel: motorcycle.fuel,
  transmission: motorcycle.transmission,
  location: getLocation(motorcycle),
  type: getMotorcycleType(motorcycle),
  engineCC: motorcycle.engineCC,
  motorPowerKW: motorcycle.motorPowerKW,
  batteryCapacityKWh: motorcycle.batteryCapacityKWh,
  rangeKm: motorcycle.rangeKm,
  mileage: motorcycle.mileage,
  condition: motorcycle.condition,
});

const isSellerVerified = (motorcycle: Motorcycle) => {
  if (motorcycle.sellerVerificationStatus !== undefined) {
    return motorcycle.sellerVerificationStatus === "verified";
  }

  return motorcycle.sellerVerified === true;
};

const getCustomerId = () => {
  const auth = useCustomerAuthStore.getState();

  if (!auth.isAuthenticated()) {
    return null;
  }

  const customer = auth.currentCustomer;

  if (!customer || customer.accountStatus !== "active") {
    return null;
  }

  return customer.id;
};

const UsedMotorcyclesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const motorcycles = useMotorcycleStore((state) => state.motorcycles);

  const customers = useCustomerAuthStore((state) => state.customers);

  const isCustomerAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  const dealers = useDealerAuthStore((state) => state.dealers);

  const addToWishlist = useWishlistStore((state) => state.addToWishlist);

  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist,
  );

  const isInWishlist = useWishlistStore((state) => state.isInWishlist);

  const addToComparison = useComparisonStore((state) => state.addToComparison);

  const removeFromComparison = useComparisonStore(
    (state) => state.removeFromComparison,
  );

  const isInComparison = useComparisonStore((state) => state.isInComparison);

  const addSavedSearch = useSavedSearchStore((state) => state.addSavedSearch);

  const getCustomerSavedSearches = useSavedSearchStore(
    (state) => state.getCustomerSavedSearches,
  );

  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [savedSearchName, setSavedSearchName] = useState("");

  const readFiltersFromUrl = (): UsedMotorcycleSearchFilters => ({
    search: searchParams.get("search") || "",
    brand: searchParams.get("brand") || "",
    model: searchParams.get("model") || "",
    fuel: searchParams.get("fuel") || "",
    transmission: searchParams.get("transmission") || "",
    district:
      searchParams.get("district") || searchParams.get("location") || "",
    city: searchParams.get("city") || "",
    area: searchParams.get("area") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    minEngineCC: searchParams.get("minEngineCC") || "",
    maxEngineCC: searchParams.get("maxEngineCC") || "",
    condition: searchParams.get("condition") || "",
    maxMileage: searchParams.get("maxMileage") || "",
    sort: searchParams.get("sort") || "latest",
    availability: searchParams.get("availability") || "all",
  });

  const [filters, setFilters] =
    useState<UsedMotorcycleSearchFilters>(readFiltersFromUrl);

  useEffect(() => {
    const nextFilters = readFiltersFromUrl();

    setFilters((current) => {
      const unchanged = Object.keys(DEFAULT_FILTERS).every(
        (key) =>
          current[key as keyof UsedMotorcycleSearchFilters] ===
          nextFilters[key as keyof UsedMotorcycleSearchFilters],
      );

      return unchanged ? current : nextFilters;
    });
  }, [searchParams]);

  const updateUrl = (nextFilters: UsedMotorcycleSearchFilters) => {
    const params = new URLSearchParams();

    Object.entries(nextFilters).forEach(([key, value]) => {
      if (value && value !== "all" && !(key === "sort" && value === "latest")) {
        params.set(key, value);
      }
    });

    if (nextFilters.district) {
      params.set("location", nextFilters.district);
    }

    setSearchParams(params, { replace: true });
  };

  const updateFilter = (
    key: keyof UsedMotorcycleSearchFilters,
    value: string,
  ) => {
    const nextFilters = {
      ...filters,
      [key]: value,
    };

    if (key === "district") {
      nextFilters.city = "";
      nextFilters.area = "";
    }

    if (key === "city") {
      nextFilters.area = "";
    }

    setFilters(nextFilters);
    updateUrl(nextFilters);
    setVisibleCount(PAGE_SIZE);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchParams({}, { replace: true });
    setVisibleCount(PAGE_SIZE);
  };

  /**
   * Public Used Motorcycle inventory eligibility.
   *
   * Individual:
   * - Must have an existing customer account.
   * - Customer account must be active.
   *
   * Dealer:
   * - Must have a live dealer account.
   * - Must be an authorized dealer.
   * - Registration must be approved and completed.
   * - Dealer account must be active.
   *
   * Registered Showrooms cannot publish Used Motorcycles.
   */
  const publicMotorcycles = useMemo(() => {
    return motorcycles.filter((motorcycle) => {
      if (
        motorcycle.listingType !== "used" ||
        motorcycle.listingStatus !== "active" ||
        motorcycle.status !== "available" ||
        !Number.isInteger(motorcycle.stock) ||
        motorcycle.stock <= 0
      ) {
        return false;
      }

      if (motorcycle.sellerType === "individual") {
        const customer = customers.find(
          (item) => item.id === motorcycle.sellerId,
        );

        return Boolean(customer && customer.accountStatus === "active");
      }

      if (motorcycle.sellerType === "dealer") {
        const dealer = dealers.find((item) => item.id === motorcycle.sellerId);

        if (!dealer) {
          return false;
        }

        if (dealer.registrationCategory !== "authorized-dealer") {
          return false;
        }

        return isDealerEligibleForPublicListings(dealer);
      }

      return false;
    });
  }, [motorcycles, customers, dealers]);

  const filterOptions = useMemo(() => {
    const brands = [
      ...new Set(publicMotorcycles.map((item) => item.brand).filter(Boolean)),
    ].sort();

    const models = [
      ...new Set(
        publicMotorcycles
          .filter((item) => !filters.brand || item.brand === filters.brand)
          .map((item) => item.model)
          .filter(Boolean),
      ),
    ].sort();

    const districts = [
      ...new Set(
        publicMotorcycles
          .map((item) => item.locationDetails?.district)
          .filter((item): item is string => Boolean(item)),
      ),
    ].sort();

    const cities = [
      ...new Set(
        publicMotorcycles
          .filter(
            (item) =>
              !filters.district ||
              item.locationDetails?.district === filters.district,
          )
          .map((item) => item.locationDetails?.city)
          .filter((item): item is string => Boolean(item)),
      ),
    ].sort();

    const areas = [
      ...new Set(
        publicMotorcycles
          .filter(
            (item) =>
              (!filters.district ||
                item.locationDetails?.district === filters.district) &&
              (!filters.city || item.locationDetails?.city === filters.city),
          )
          .map((item) => item.locationDetails?.area)
          .filter((item): item is string => Boolean(item)),
      ),
    ].sort();

    return {
      brands,
      models,
      districts,
      cities,
      areas,
    };
  }, [publicMotorcycles, filters.brand, filters.district, filters.city]);

  const filteredMotorcycles = useMemo(() => {
    let result = [...publicMotorcycles];

    const search = filters.search.trim().toLowerCase();

    if (search) {
      result = result.filter((item) =>
        [
          item.title,
          item.brand,
          item.model,
          item.variant,
          item.description,
          item.location,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(search),
      );
    }

    if (filters.brand) {
      result = result.filter((item) => item.brand === filters.brand);
    }

    if (filters.model) {
      result = result.filter((item) => item.model === filters.model);
    }

    if (filters.fuel) {
      result = result.filter((item) => item.fuel === filters.fuel);
    }

    if (filters.transmission) {
      result = result.filter(
        (item) => item.transmission === filters.transmission,
      );
    }

    if (filters.district) {
      result = result.filter(
        (item) => item.locationDetails?.district === filters.district,
      );
    }

    if (filters.city) {
      result = result.filter(
        (item) => item.locationDetails?.city === filters.city,
      );
    }

    if (filters.area) {
      result = result.filter(
        (item) => item.locationDetails?.area === filters.area,
      );
    }

    if (filters.condition) {
      result = result.filter((item) => item.condition === filters.condition);
    }

    if (filters.minPrice) {
      result = result.filter((item) => item.price >= Number(filters.minPrice));
    }

    if (filters.maxPrice) {
      result = result.filter((item) => item.price <= Number(filters.maxPrice));
    }

    // Engine CC filters apply only to motorcycles with an engine CC.
    // Electric motorcycles are not treated as matching every CC range.
    if (filters.minEngineCC) {
      result = result.filter(
        (item) =>
          item.engineCC !== undefined &&
          item.engineCC >= Number(filters.minEngineCC),
      );
    }

    if (filters.maxEngineCC) {
      result = result.filter(
        (item) =>
          item.engineCC !== undefined &&
          item.engineCC <= Number(filters.maxEngineCC),
      );
    }

    if (filters.maxMileage) {
      result = result.filter(
        (item) =>
          item.mileage !== undefined &&
          item.mileage <= Number(filters.maxMileage),
      );
    }

    if (filters.availability === "seller-not-verified") {
      result = result.filter((item) => !isSellerVerified(item));
    }

    switch (filters.sort as SortOption) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "year":
        result.sort((a, b) => b.manufacturingYear - a.manufacturingYear);
        break;

      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
    }

    return result;
  }, [publicMotorcycles, filters]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [filters]);

  const visibleMotorcycles = filteredMotorcycles.slice(0, visibleCount);

  const currentCustomerId = getCustomerId();

  const handleWishlistToggle = (motorcycle: Motorcycle) => {
    if (!currentCustomerId) {
      toast.error("Please log in with your customer account first.");
      return;
    }

    const type = getMotorcycleType(motorcycle);

    if (isInWishlist(motorcycle.id, type)) {
      removeFromWishlist(motorcycle.id, type);
      toast.success("Removed from wishlist.");
      return;
    }

    const added = addToWishlist(getWishlistItem(motorcycle));

    if (added) {
      toast.success("Added to wishlist.");
    } else {
      toast.error("Unable to add this motorcycle to wishlist.");
    }
  };

  const handleCompareToggle = (motorcycle: Motorcycle) => {
    if (!currentCustomerId) {
      toast.error("Please log in with your customer account first.");
      return;
    }

    const type = getMotorcycleType(motorcycle);

    if (isInComparison(motorcycle.id, type)) {
      removeFromComparison(motorcycle.id, type);
      toast.success("Removed from comparison.");
      return;
    }

    const added = addToComparison(getComparisonItem(motorcycle));

    if (added) {
      toast.success("Added to comparison.");
    } else {
      toast.error("Comparison is full or this motorcycle is already added.");
    }
  };

  const handleSaveSearch = () => {
    if (!currentCustomerId) {
      toast.error("Please log in to save your search.");
      return;
    }

    const hasActiveFilters = Object.entries(filters).some(
      ([key, value]) =>
        Boolean(value) &&
        value !== "all" &&
        !(key === "sort" && value === "latest"),
    );

    if (!hasActiveFilters) {
      toast.error("Apply at least one filter before saving.");
      return;
    }

    const numericFields = [
      "minPrice",
      "maxPrice",
      "minEngineCC",
      "maxEngineCC",
      "maxMileage",
    ] as const;

    for (const field of numericFields) {
      const value = filters[field];

      if (value && (!Number.isFinite(Number(value)) || Number(value) < 0)) {
        toast.error(`Please enter a valid ${field} value.`);
        return;
      }
    }

    if (
      filters.minPrice &&
      filters.maxPrice &&
      Number(filters.minPrice) > Number(filters.maxPrice)
    ) {
      toast.error("Minimum price cannot exceed maximum price.");
      return;
    }

    if (
      filters.minEngineCC &&
      filters.maxEngineCC &&
      Number(filters.minEngineCC) > Number(filters.maxEngineCC)
    ) {
      toast.error("Minimum engine CC cannot exceed maximum engine CC.");
      return;
    }

    const name = savedSearchName.trim();

    if (!name || name.length > 80) {
      toast.error("Enter a name between 1 and 80 characters.");
      return;
    }

    const savedSearches = getCustomerSavedSearches(currentCustomerId);

    const normalizedFilters = JSON.stringify(
      Object.fromEntries(
        Object.entries(filters)
          .filter(([, value]) => Boolean(value))
          .sort(([a], [b]) => a.localeCompare(b)),
      ),
    );

    const duplicate = savedSearches.some((saved) => {
      if (saved.marketplace !== "used-motorcycle") {
        return false;
      }

      const existingFilters = JSON.stringify(
        Object.fromEntries(
          Object.entries(saved.filters)
            .filter(([, value]) => Boolean(value))
            .sort(([a], [b]) => a.localeCompare(b)),
        ),
      );

      return existingFilters === normalizedFilters;
    });

    if (duplicate) {
      toast.error("This search is already saved.");
      return;
    }

    const result = addSavedSearch(currentCustomerId, {
      name,
      marketplace: "used-motorcycle",
      filters,
    });

    if (!result) {
      toast.error("Unable to save this search.");
      return;
    }

    toast.success("Search saved successfully.");
    setShowSaveModal(false);
    setSavedSearchName("");
  };

  const hasActiveFilters = Object.entries(filters).some(
    ([key, value]) =>
      Boolean(value) &&
      value !== "all" &&
      !(key === "sort" && value === "latest"),
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-16 dark:bg-gray-950">
      {/* Header */}
      <section className="bg-gradient-to-r from-gray-900 to-gray-800 px-4 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="mb-3 flex items-center gap-2 text-emerald-400">
            <Bike size={25} />
            <span className="text-sm font-semibold uppercase tracking-wider">
              AutoNest Marketplace
            </span>
          </div>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Used Motorcycles in Bangladesh
          </h1>

          <p className="mt-3 max-w-2xl text-sm text-gray-300 sm:text-base">
            Find used motorcycles from individual sellers and eligible
            authorized dealers across Bangladesh.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/new-motorcycles"
              className="rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Explore New Motorcycles
            </Link>

            <span className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold">
              {filteredMotorcycles.length.toLocaleString("en-BD")} Listings
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Search toolbar */}
        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={filters.search}
                onChange={(event) => updateFilter("search", event.target.value)}
                placeholder="Search brand, model or motorcycle..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((previous) => !previous)}
              aria-expanded={showFilters}
              className={`flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition ${
                showFilters
                  ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20"
                  : "border-gray-200 text-gray-700 hover:border-emerald-500 dark:border-gray-700 dark:text-gray-300"
              }`}
            >
              <SlidersHorizontal size={18} />
              Filters
              <ChevronDown
                size={16}
                className={`transition ${showFilters ? "rotate-180" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={() => {
                if (!isCustomerAuthenticated() || !currentCustomerId) {
                  toast.error("Please log in to save your search.");
                  return;
                }

                setShowSaveModal(true);
              }}
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-emerald-500 hover:text-emerald-600 dark:border-gray-700 dark:text-gray-300"
            >
              <Save size={17} />
              Save Search
            </button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 dark:border-gray-800 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <FilterSelect
                label="Brand"
                value={filters.brand}
                options={filterOptions.brands}
                onChange={(value) => updateFilter("brand", value)}
              />

              <FilterSelect
                label="Model"
                value={filters.model}
                options={filterOptions.models}
                onChange={(value) => updateFilter("model", value)}
              />

              <FilterSelect
                label="Fuel Type"
                value={filters.fuel}
                options={["Petrol", "Electric", "Hybrid"]}
                onChange={(value) => updateFilter("fuel", value)}
              />

              <FilterSelect
                label="Transmission"
                value={filters.transmission}
                options={["Manual", "Automatic", "Semi-Automatic", "CVT"]}
                onChange={(value) => updateFilter("transmission", value)}
              />

              <FilterSelect
                label="Condition"
                value={filters.condition}
                options={["Excellent", "Good", "Fair"]}
                onChange={(value) => updateFilter("condition", value)}
              />

              <FilterSelect
                label="District"
                value={filters.district}
                options={filterOptions.districts}
                onChange={(value) => updateFilter("district", value)}
              />

              <FilterSelect
                label="City"
                value={filters.city}
                options={filterOptions.cities}
                onChange={(value) => updateFilter("city", value)}
              />

              <FilterSelect
                label="Area"
                value={filters.area}
                options={filterOptions.areas}
                onChange={(value) => updateFilter("area", value)}
              />

              <FilterInput
                label="Minimum Price (BDT)"
                value={filters.minPrice}
                onChange={(value) => updateFilter("minPrice", value)}
                placeholder="e.g. 50000"
              />

              <FilterInput
                label="Maximum Price (BDT)"
                value={filters.maxPrice}
                onChange={(value) => updateFilter("maxPrice", value)}
                placeholder="e.g. 300000"
              />

              <FilterInput
                label="Minimum Engine CC"
                value={filters.minEngineCC}
                onChange={(value) => updateFilter("minEngineCC", value)}
                placeholder="e.g. 100"
              />

              <FilterInput
                label="Maximum Engine CC"
                value={filters.maxEngineCC}
                onChange={(value) => updateFilter("maxEngineCC", value)}
                placeholder="e.g. 500"
              />

              <FilterInput
                label="Maximum Mileage (KM)"
                value={filters.maxMileage}
                onChange={(value) => updateFilter("maxMileage", value)}
                placeholder="e.g. 30000"
              />

              <FilterSelect
                label="Seller Verification"
                value={filters.availability}
                options={["all", "seller-not-verified"]}
                optionLabels={{
                  all: "All Sellers",
                  "seller-not-verified": "Not Verified",
                }}
                onChange={(value) => updateFilter("availability", value)}
              />

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:border-red-400 hover:text-red-500 dark:border-gray-700 dark:text-gray-300"
                >
                  <RotateCcw size={16} />
                  Reset Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results toolbar */}
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Used Motorcycle Listings
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Showing {visibleMotorcycles.length.toLocaleString("en-BD")} of{" "}
              {filteredMotorcycles.length.toLocaleString("en-BD")} motorcycles
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filters.sort}
              onChange={(event) => updateFilter("sort", event.target.value)}
              aria-label="Sort motorcycles"
              className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
            >
              <option value="latest">Latest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="year">Manufacturing Year</option>
            </select>

            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              className={`rounded-xl border p-2.5 ${
                viewMode === "grid"
                  ? "border-emerald-600 bg-emerald-50 text-emerald-600"
                  : "border-gray-200 text-gray-500 dark:border-gray-700"
              }`}
            >
              <LayoutGrid size={19} />
            </button>

            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              className={`rounded-xl border p-2.5 ${
                viewMode === "list"
                  ? "border-emerald-600 bg-emerald-50 text-emerald-600"
                  : "border-gray-200 text-gray-500 dark:border-gray-700"
              }`}
            >
              <List size={19} />
            </button>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-500">
              Filters are applied to your results.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Motorcycle listings */}
        {visibleMotorcycles.length > 0 ? (
          <>
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
                  : "flex flex-col gap-5"
              }
            >
              {visibleMotorcycles.map((motorcycle) => (
                <MotorcycleCard
                  key={motorcycle.id}
                  motorcycle={motorcycle}
                  viewMode={viewMode}
                  isWishlisted={Boolean(
                    currentCustomerId &&
                    isInWishlist(motorcycle.id, getMotorcycleType(motorcycle)),
                  )}
                  isCompared={Boolean(
                    currentCustomerId &&
                    isInComparison(
                      motorcycle.id,
                      getMotorcycleType(motorcycle),
                    ),
                  )}
                  onWishlistToggle={handleWishlistToggle}
                  onCompareToggle={handleCompareToggle}
                />
              ))}
            </div>

            {visibleCount < filteredMotorcycles.length && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  className="rounded-xl bg-emerald-600 px-8 py-3 font-semibold text-white transition hover:bg-emerald-700"
                >
                  Load More Motorcycles
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center dark:border-gray-700 dark:bg-gray-900">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-gray-800">
              <Bike size={32} />
            </div>

            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              No Used Motorcycles Found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              We could not find any used motorcycles matching your search. Try
              changing your filters or search keywords.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Save Search Modal */}
      {showSaveModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowSaveModal(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="save-search-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900"
          >
            <div className="mb-5 flex items-center justify-between">
              <h3
                id="save-search-title"
                className="text-xl font-bold text-gray-900 dark:text-white"
              >
                Save Motorcycle Search
              </h3>

              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                aria-label="Close modal"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X size={20} />
              </button>
            </div>

            <label
              htmlFor="saved-search-name"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Search Name
            </label>

            <input
              id="saved-search-name"
              autoFocus
              maxLength={80}
              value={savedSearchName}
              onChange={(event) => setSavedSearchName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSaveSearch();
                if (event.key === "Escape") setShowSaveModal(false);
              }}
              placeholder="e.g. Used Yamaha Motorcycles"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 dark:border-gray-700 dark:text-gray-300"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveSearch}
                disabled={!savedSearchName.trim()}
                className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Save Search
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface FilterSelectProps {
  label: string;
  value: string;
  options: string[];
  optionLabels?: Record<string, string>;
  onChange: (value: string) => void;
}

const FilterSelect = ({
  label,
  value,
  options,
  optionLabels,
  onChange,
}: FilterSelectProps) => (
  <div>
    <label className="mb-2 block text-xs font-semibold text-gray-600 dark:text-gray-400">
      {label}
    </label>

    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-700 outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
    >
      <option value="">All {label}</option>

      {options.map((option) => (
        <option key={option} value={option}>
          {optionLabels?.[option] || option}
        </option>
      ))}
    </select>
  </div>
);

interface FilterInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const FilterInput = ({
  label,
  value,
  onChange,
  placeholder,
}: FilterInputProps) => (
  <div>
    <label className="mb-2 block text-xs font-semibold text-gray-600 dark:text-gray-400">
      {label}
    </label>

    <input
      type="number"
      min="0"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-700 outline-none focus:border-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
    />
  </div>
);

export default UsedMotorcyclesPage;
