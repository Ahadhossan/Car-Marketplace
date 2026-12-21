import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
  ArrowUpDown,
  BookmarkPlus,
  AlertCircle,
  Sparkles,
  MapPin,
} from "lucide-react";

import type { ReactNode } from "react";
import type { Bicycle } from "../../../types/bicycle";
import type { UsedBicycleSearchFilters } from "../../../types/savedSearch";

import BicycleCard from "../components/BicycleCard";

import { demoUsedBicycles } from "../../../data/bicycles";

import { useBicycleStore } from "../../../store/bicycleStore";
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

type FilterKey = keyof UsedBicycleSearchFilters;

const DEFAULT_FILTERS: UsedBicycleSearchFilters = {
  search: "",
  brand: "",
  model: "",
  bicycleType: "",
  frameMaterial: "",
  brakeType: "",
  suspension: "",
  wheelSize: "",
  minGearCount: "",
  maxGearCount: "",
  isElectric: "",
  district: "",
  city: "",
  area: "",
  minPrice: "",
  maxPrice: "",
  condition: "",
  sort: "latest",
  availability: "all",
};

const MARKETPLACE_FILTER_KEYS: FilterKey[] = [
  "search",
  "brand",
  "model",
  "bicycleType",
  "frameMaterial",
  "brakeType",
  "suspension",
  "wheelSize",
  "minGearCount",
  "maxGearCount",
  "isElectric",
  "district",
  "city",
  "area",
  "minPrice",
  "maxPrice",
  "condition",
  "sort",
  "availability",
];

const DEMO_USED_BICYCLE_IDS = new Set(
  demoUsedBicycles.map((bicycle) => bicycle.id),
);

const isDemoBicycle = (bicycle: Bicycle) =>
  DEMO_USED_BICYCLE_IDS.has(bicycle.id);

const getLocation = (bicycle: Bicycle) => {
  const details = bicycle.locationDetails;

  if (details) {
    return [details.area, details.city, details.district]
      .filter(Boolean)
      .join(", ");
  }

  return bicycle.location || "";
};

const getBicycleType = (bicycle: Bicycle) =>
  bicycle.listingType === "new" ? "new-bicycle" : "used-bicycle";

const getWishlistItem = (bicycle: Bicycle) => ({
  category: "bicycle" as const,
  bicycleId: bicycle.id,
  bicycleSlug: bicycle.slug,
  bicycleTitle: bicycle.title,
  carImage: bicycle.images?.[0] || "",
  price: bicycle.price,
  brand: bicycle.brand,
  model: bicycle.model,
  location: getLocation(bicycle),
  type: getBicycleType(bicycle),
  addedAt: new Date().toISOString(),
});

const getComparisonItem = (bicycle: Bicycle) => ({
  category: "bicycle" as const,
  bicycleId: bicycle.id,
  bicycleSlug: bicycle.slug,
  bicycleTitle: bicycle.title,
  carImage: bicycle.images?.[0] || "",
  brand: bicycle.brand,
  model: bicycle.model,
  variant: bicycle.variant || "",
  price: bicycle.price,
  manufacturingYear: bicycle.manufacturingYear,
  location: getLocation(bicycle),
  type: getBicycleType(bicycle),
  bicycleType: bicycle.bicycleType,
  frameSize: bicycle.frameSize,
  frameMaterial: bicycle.frameMaterial,
  wheelSize: bicycle.wheelSize,
  gearCount: bicycle.gearCount,
  brakeType: bicycle.brakeType,
  suspension: bicycle.suspension,
  isElectric: bicycle.isElectric,
  motorPowerKW: bicycle.motorPowerKW,
  batteryCapacityWh: bicycle.batteryCapacityWh,
  rangeKm: bicycle.rangeKm,
  condition: bicycle.condition,
});

const isSellerVerified = (bicycle: Bicycle) => {
  if (bicycle.sellerVerificationStatus !== undefined) {
    return bicycle.sellerVerificationStatus === "verified";
  }

  return bicycle.sellerVerified === true;
};

const getCustomerId = () => {
  const auth = useCustomerAuthStore.getState();

  if (!auth.isAuthenticated()) return null;

  const customer = auth.currentCustomer;

  if (!customer || customer.accountStatus !== "active") return null;

  return customer.id;
};

const readFiltersFromParams = (
  params: URLSearchParams,
): UsedBicycleSearchFilters => {
  const sortValue = params.get("sort") || "latest";

  const validSort: SortOption = [
    "latest",
    "price-low",
    "price-high",
    "year",
  ].includes(sortValue)
    ? (sortValue as SortOption)
    : "latest";

  const availabilityValue = params.get("availability") || "all";

  return {
    search: params.get("search") || "",
    brand: params.get("brand") || "",
    model: params.get("model") || "",
    bicycleType: params.get("bicycleType") || "",
    frameMaterial: params.get("frameMaterial") || "",
    brakeType: params.get("brakeType") || "",
    suspension: params.get("suspension") || "",
    wheelSize: params.get("wheelSize") || "",
    minGearCount: params.get("minGearCount") || "",
    maxGearCount: params.get("maxGearCount") || "",
    isElectric: params.get("isElectric") || "",
    district: params.get("district") || params.get("location") || "",
    city: params.get("city") || "",
    area: params.get("area") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    condition: params.get("condition") || "",
    sort: validSort,
    availability:
      availabilityValue === "seller-not-verified"
        ? "seller-not-verified"
        : "all",
  };
};

const validateNumericFilters = (
  filters: UsedBicycleSearchFilters,
): string | null => {
  const numericFields = [
    "minPrice",
    "maxPrice",
    "minGearCount",
    "maxGearCount",
  ] as const;

  for (const field of numericFields) {
    const value = filters[field];

    if (!value) continue;

    const number = Number(value);

    if (!Number.isFinite(number) || number < 0) {
      return `Please enter a valid ${field} value.`;
    }
  }

  if (
    filters.minPrice &&
    filters.maxPrice &&
    Number(filters.minPrice) > Number(filters.maxPrice)
  ) {
    return "Minimum price cannot exceed maximum price.";
  }

  if (
    filters.minGearCount &&
    filters.maxGearCount &&
    Number(filters.minGearCount) > Number(filters.maxGearCount)
  ) {
    return "Minimum gear count cannot exceed maximum gear count.";
  }

  return null;
};

const hasFilters = (filters: UsedBicycleSearchFilters) =>
  Object.entries(filters).some(
    ([key, value]) =>
      Boolean(value) &&
      value !== "all" &&
      !(key === "sort" && value === "latest"),
  );

const normalizeFilters = (filters: UsedBicycleSearchFilters) =>
  JSON.stringify(
    Object.fromEntries(
      Object.entries(filters)
        .filter(([, value]) => Boolean(value))
        .sort(([a], [b]) => a.localeCompare(b)),
    ),
  );

const formatPrice = (value: string) => {
  const number = Number(value);

  return Number.isFinite(number) ? `৳${number.toLocaleString("en-BD")}` : value;
};

function UsedBicyclesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const shouldReduceMotion = useReducedMotion();

  const bicycles = useBicycleStore((state) => state.bicycles);

  const customers = useCustomerAuthStore((state) => state.customers);

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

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

  const [filters, setFilters] = useState<UsedBicycleSearchFilters>(() =>
    readFiltersFromParams(searchParams),
  );

  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showAll, setShowAll] = useState(false);

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [savedSearchName, setSavedSearchName] = useState("");

  const animationDuration = shouldReduceMotion ? 0 : 0.35;

  // Keep URL and filter state synchronized.
  useEffect(() => {
    const nextFilters = readFiltersFromParams(searchParams);

    setFilters((current) => {
      const unchanged = Object.keys(DEFAULT_FILTERS).every(
        (key) => current[key as FilterKey] === nextFilters[key as FilterKey],
      );

      return unchanged ? current : nextFilters;
    });
  }, [searchParams]);

  // Preserve unrelated query parameters.
  const updateUrl = (nextFilters: UsedBicycleSearchFilters) => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);

        MARKETPLACE_FILTER_KEYS.forEach((key) => {
          params.delete(key);
        });

        params.delete("location");

        Object.entries(nextFilters).forEach(([key, value]) => {
          if (
            value &&
            value !== "all" &&
            !(key === "sort" && value === "latest")
          ) {
            params.set(key, value);
          }
        });

        return params;
      },
      { replace: true },
    );
  };

  const updateFilter = (key: FilterKey, value: string) => {
    const nextFilters: UsedBicycleSearchFilters = {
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

    if (key === "availability" && !value) {
      nextFilters.availability = "all";
    }

    setFilters(nextFilters);
    updateUrl(nextFilters);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    updateUrl(DEFAULT_FILTERS);
    setShowFilters(false);
    setShowAll(false);
  };

  // Public used bicycle inventory.
  const publicBicycles = useMemo(() => {
    return bicycles.filter((bicycle) => {
      if (
        bicycle.listingType !== "used" ||
        bicycle.listingStatus !== "active" ||
        bicycle.status !== "available" ||
        !Number.isInteger(bicycle.stock) ||
        bicycle.stock <= 0
      ) {
        return false;
      }

      // Known demo records do not require a real seller account.
      if (isDemoBicycle(bicycle)) {
        return (
          bicycle.sellerType === "individual" || bicycle.sellerType === "dealer"
        );
      }

      if (bicycle.sellerType === "individual") {
        const customer = customers.find((item) => item.id === bicycle.sellerId);

        return Boolean(customer && customer.accountStatus === "active");
      }

      if (bicycle.sellerType === "dealer") {
        const dealer = dealers.find((item) => item.id === bicycle.sellerId);

        return Boolean(
          dealer &&
          dealer.registrationCategory === "authorized-dealer" &&
          isDealerEligibleForPublicListings(dealer),
        );
      }

      return false;
    });
  }, [bicycles, customers, dealers]);

  // Dynamic filter options.
  const filterOptions = useMemo(() => {
    const brands = [
      ...new Set(publicBicycles.map((item) => item.brand).filter(Boolean)),
    ].sort();

    const models = [
      ...new Set(
        publicBicycles
          .filter((item) => !filters.brand || item.brand === filters.brand)
          .map((item) => item.model)
          .filter(Boolean),
      ),
    ].sort();

    const districts = [
      ...new Set(
        publicBicycles
          .map((item) => item.locationDetails?.district)
          .filter((item): item is string => Boolean(item)),
      ),
    ].sort();

    const cities = [
      ...new Set(
        publicBicycles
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
        publicBicycles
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
  }, [publicBicycles, filters.brand, filters.district, filters.city]);

  const validationError = validateNumericFilters(filters);

  // Search, filter and sorting.
  const filteredBicycles = useMemo(() => {
    if (validationError) return [];

    let result = [...publicBicycles];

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
          item.locationDetails?.district,
          item.locationDetails?.city,
          item.locationDetails?.area,
          item.bicycleType,
          item.frameMaterial,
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

    if (filters.bicycleType) {
      result = result.filter(
        (item) => item.bicycleType === filters.bicycleType,
      );
    }

    if (filters.frameMaterial) {
      result = result.filter(
        (item) => item.frameMaterial === filters.frameMaterial,
      );
    }

    if (filters.brakeType) {
      result = result.filter((item) => item.brakeType === filters.brakeType);
    }

    if (filters.suspension) {
      result = result.filter((item) => item.suspension === filters.suspension);
    }

    if (filters.wheelSize) {
      result = result.filter(
        (item) => String(item.wheelSize) === filters.wheelSize,
      );
    }

    if (filters.minGearCount) {
      result = result.filter(
        (item) =>
          item.gearCount !== undefined &&
          item.gearCount >= Number(filters.minGearCount),
      );
    }

    if (filters.maxGearCount) {
      result = result.filter(
        (item) =>
          item.gearCount !== undefined &&
          item.gearCount <= Number(filters.maxGearCount),
      );
    }

    if (filters.isElectric === "true") {
      result = result.filter((item) => item.isElectric === true);
    }

    if (filters.isElectric === "false") {
      result = result.filter((item) => item.isElectric === false);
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

      case "latest":
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
    }

    return result;
  }, [publicBicycles, filters, validationError]);

  // Reset pagination when filters change.
  const filterSignature = searchParams.toString();

  useEffect(() => {
    setShowAll(false);
  }, [filterSignature]);

  const displayedBicycles = showAll
    ? filteredBicycles
    : filteredBicycles.slice(0, PAGE_SIZE);

  const hasMoreBicycles = filteredBicycles.length > PAGE_SIZE;

  const currentCustomerId = getCustomerId();

  const hasActiveFilters = hasFilters(filters);

  // Active filter chips.
  const activeFilters: { key: FilterKey; label: string }[] = [
    filters.search && {
      key: "search",
      label: `Search: ${filters.search}`,
    },
    filters.brand && {
      key: "brand",
      label: `Brand: ${filters.brand}`,
    },
    filters.model && {
      key: "model",
      label: `Model: ${filters.model}`,
    },
    filters.bicycleType && {
      key: "bicycleType",
      label: `Type: ${filters.bicycleType}`,
    },
    filters.frameMaterial && {
      key: "frameMaterial",
      label: `Frame: ${filters.frameMaterial}`,
    },
    filters.brakeType && {
      key: "brakeType",
      label: `Brakes: ${filters.brakeType}`,
    },
    filters.suspension && {
      key: "suspension",
      label: `Suspension: ${filters.suspension}`,
    },
    filters.wheelSize && {
      key: "wheelSize",
      label: `Wheel: ${filters.wheelSize}"`,
    },
    filters.minGearCount && {
      key: "minGearCount",
      label: `Min gears: ${filters.minGearCount}`,
    },
    filters.maxGearCount && {
      key: "maxGearCount",
      label: `Max gears: ${filters.maxGearCount}`,
    },
    filters.isElectric === "true" && {
      key: "isElectric",
      label: "Electric",
    },
    filters.isElectric === "false" && {
      key: "isElectric",
      label: "Non-electric",
    },
    filters.district && {
      key: "district",
      label: `District: ${filters.district}`,
    },
    filters.city && {
      key: "city",
      label: `City: ${filters.city}`,
    },
    filters.area && {
      key: "area",
      label: `Area: ${filters.area}`,
    },
    filters.condition && {
      key: "condition",
      label: `Condition: ${filters.condition}`,
    },
    filters.minPrice && {
      key: "minPrice",
      label: `Min: ${formatPrice(filters.minPrice)}`,
    },
    filters.maxPrice && {
      key: "maxPrice",
      label: `Max: ${formatPrice(filters.maxPrice)}`,
    },
    filters.availability === "seller-not-verified" && {
      key: "availability",
      label: "Seller: Not Verified",
    },
  ].filter((item): item is { key: FilterKey; label: string } => Boolean(item));

  // Wishlist.
  const handleWishlistToggle = (bicycle: Bicycle) => {
    if (!currentCustomerId) {
      toast.error("Please log in with your customer account first.");
      return;
    }

    const type = getBicycleType(bicycle);

    if (isInWishlist(bicycle.id, type)) {
      removeFromWishlist(bicycle.id, type);
      toast.success("Removed from wishlist.");
      return;
    }

    const added = addToWishlist(getWishlistItem(bicycle));

    if (added) {
      toast.success("Added to wishlist.");
    } else {
      toast.error("Unable to add this bicycle to wishlist.");
    }
  };

  // Comparison.
  const handleCompareToggle = (bicycle: Bicycle) => {
    if (!currentCustomerId) {
      toast.error("Please log in with your customer account first.");
      return;
    }

    const type = getBicycleType(bicycle);

    if (isInComparison(bicycle.id, type)) {
      removeFromComparison(bicycle.id, type);
      toast.success("Removed from comparison.");
      return;
    }

    const added = addToComparison(getComparisonItem(bicycle));

    if (added) {
      toast.success("Added to comparison.");
    } else {
      toast.error("Comparison is full or this bicycle is already added.");
    }
  };

  // Save Search.
  const handleOpenSaveModal = () => {
    if (!currentCustomer || !isCustomerAuthenticated() || !currentCustomerId) {
      toast.error("Please log in as an active customer to save your search.");
      return;
    }

    if (!hasActiveFilters) {
      toast.error("Apply at least one filter before saving your search.");
      return;
    }

    if (validationError) {
      toast.error(validationError);
      return;
    }

    setSavedSearchName("");
    setShowSaveModal(true);
  };

  const handleSaveSearch = () => {
    if (!currentCustomer || !isCustomerAuthenticated() || !currentCustomerId) {
      toast.error("Please log in to save your search.");
      setShowSaveModal(false);
      return;
    }

    const name = savedSearchName.trim();

    if (!name || name.length > 80) {
      toast.error("Enter a name between 1 and 80 characters.");
      return;
    }

    if (validationError) {
      toast.error(validationError);
      return;
    }

    const savedSearches = getCustomerSavedSearches(currentCustomerId);

    const normalizedFilters = normalizeFilters(filters);

    const duplicate = savedSearches.some(
      (saved) =>
        saved.marketplace === "used-bicycle" &&
        normalizeFilters(saved.filters as UsedBicycleSearchFilters) ===
          normalizedFilters,
    );

    if (duplicate) {
      toast.error("This search is already saved.");
      return;
    }

    const result = addSavedSearch(currentCustomerId, {
      name,
      marketplace: "used-bicycle",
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

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--background)] text-[var(--text)]">
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[#101214] px-5 py-14 lg:px-8 lg:py-20">
        <div className="pointer-events-none absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full bg-[#B7F36B]/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-40 left-1/4 -z-10 h-80 w-80 rounded-full bg-[#B7F36B]/5 blur-3xl" />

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
              <span className="block text-[#B7F36B]">
                Perfect Used Bicycle.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-8 text-white/60 sm:text-base">
              Explore pre-owned bicycles from individual sellers and eligible
              authorized dealers across Bangladesh. Compare, discover and find
              the right bicycle for your journey.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white">
                <Bike size={19} className="text-[#B7F36B]" />
                <span>
                  {publicBicycles.length.toLocaleString("en-BD")} bicycles
                  available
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
                      Find Your Used Bicycle
                    </h2>
                  </div>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Search and refine your bicycle preferences
                  </p>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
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
                  value={filters.search}
                  onChange={(event) =>
                    updateFilter("search", event.target.value)
                  }
                  placeholder="Search brand, model, seller, district or area..."
                  aria-label="Search used bicycles"
                  className="h-13 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-12 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowFilters((previous) => !previous)}
                aria-expanded={showFilters}
                aria-controls="used-bicycle-filter-content"
                className="mt-4 inline-flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] lg:hidden"
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal
                    size={17}
                    className="text-[var(--accent)]"
                  />
                  Advanced Filters
                  {activeFilters.length > 0 && (
                    <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-foreground)]">
                      {activeFilters.length}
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

            {/* ADVANCED FILTERS */}
            <motion.div
              id="used-bicycle-filter-content"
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
                    value={filters.brand}
                    options={filterOptions.brands}
                    placeholder="All Brands"
                    onChange={(value) => updateFilter("brand", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Model">
                  <FilterSelect
                    value={filters.model}
                    options={filterOptions.models}
                    placeholder="All Models"
                    onChange={(value) => updateFilter("model", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Bicycle Type">
                  <FilterSelect
                    value={filters.bicycleType}
                    options={[
                      "Mountain",
                      "Road",
                      "Hybrid",
                      "City",
                      "BMX",
                      "Folding",
                      "Electric",
                      "Gravel",
                      "Touring",
                      "Kids",
                      "Other",
                    ]}
                    placeholder="All Bicycle Types"
                    onChange={(value) => updateFilter("bicycleType", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Frame Material">
                  <FilterSelect
                    value={filters.frameMaterial}
                    options={[
                      "Aluminium",
                      "Carbon Fiber",
                      "Steel",
                      "Chromoly",
                      "Titanium",
                      "Alloy",
                      "Other",
                    ]}
                    placeholder="All Frame Materials"
                    onChange={(value) => updateFilter("frameMaterial", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Brake Type">
                  <FilterSelect
                    value={filters.brakeType}
                    options={[
                      "Disc",
                      "Hydraulic Disc",
                      "Mechanical Disc",
                      "V-Brake",
                      "Caliper",
                      "Coaster",
                      "Drum",
                      "Other",
                    ]}
                    placeholder="All Brake Types"
                    onChange={(value) => updateFilter("brakeType", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Suspension">
                  <FilterSelect
                    value={filters.suspension}
                    options={["None", "Front", "Rear", "Full"]}
                    placeholder="All Suspension"
                    onChange={(value) => updateFilter("suspension", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Wheel Size">
                  <FilterSelect
                    value={filters.wheelSize}
                    options={[
                      "12",
                      "14",
                      "16",
                      "18",
                      "20",
                      "24",
                      "26",
                      "27.5",
                      "29",
                      "700C",
                    ]}
                    placeholder="All Wheel Sizes"
                    onChange={(value) => updateFilter("wheelSize", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Electric Bicycle">
                  <FilterSelect
                    value={filters.isElectric}
                    options={["true", "false"]}
                    optionLabels={{
                      true: "Electric",
                      false: "Non-electric",
                    }}
                    placeholder="All Bicycles"
                    onChange={(value) => updateFilter("isElectric", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Minimum Gear Count">
                  <FilterInput
                    value={filters.minGearCount}
                    placeholder="Minimum gears"
                    onChange={(value) => updateFilter("minGearCount", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Maximum Gear Count">
                  <FilterInput
                    value={filters.maxGearCount}
                    placeholder="Maximum gears"
                    onChange={(value) => updateFilter("maxGearCount", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Condition">
                  <FilterSelect
                    value={filters.condition}
                    options={["Excellent", "Good", "Fair"]}
                    placeholder="All Conditions"
                    onChange={(value) => updateFilter("condition", value)}
                  />
                </FilterGroup>

                <FilterGroup label="District">
                  <FilterSelect
                    value={filters.district}
                    options={filterOptions.districts}
                    placeholder="All Districts"
                    onChange={(value) => updateFilter("district", value)}
                  />
                </FilterGroup>

                <FilterGroup label="City">
                  <FilterSelect
                    value={filters.city}
                    options={filterOptions.cities}
                    placeholder="All Cities"
                    disabled={
                      !filters.district || filterOptions.cities.length === 0
                    }
                    onChange={(value) => updateFilter("city", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Area">
                  <FilterSelect
                    value={filters.area}
                    options={filterOptions.areas}
                    placeholder="All Areas"
                    disabled={!filters.city || filterOptions.areas.length === 0}
                    onChange={(value) => updateFilter("area", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Minimum Price (BDT)">
                  <FilterInput
                    value={filters.minPrice}
                    placeholder="Minimum price"
                    onChange={(value) => updateFilter("minPrice", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Maximum Price (BDT)">
                  <FilterInput
                    value={filters.maxPrice}
                    placeholder="Maximum price"
                    onChange={(value) => updateFilter("maxPrice", value)}
                  />
                </FilterGroup>

                <FilterGroup label="Seller Verification">
                  <FilterSelect
                    value={filters.availability}
                    options={["all", "seller-not-verified"]}
                    optionLabels={{
                      all: "All Sellers",
                      "seller-not-verified": "Not Verified",
                    }}
                    placeholder="All Sellers"
                    onChange={(value) =>
                      updateFilter("availability", value || "all")
                    }
                  />
                </FilterGroup>
              </div>

              {validationError && (
                <div className="mx-5 mb-5 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs text-red-500 sm:mx-6">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  {validationError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-5 py-4 sm:px-6">
                <p className="text-xs text-[var(--muted)]">
                  {filteredBicycles.length.toLocaleString("en-BD")} matching
                  bicycles
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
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
                  Available Used Bicycles
                </h2>

                <span className="rounded-full bg-[var(--accent)]/10 px-3 py-1 text-xs font-bold text-[var(--accent)]">
                  {filteredBicycles.length.toLocaleString("en-BD")} results
                </span>
              </div>

              <p className="mt-2 text-sm text-[var(--muted)]">
                Showing {displayedBicycles.length.toLocaleString("en-BD")} of{" "}
                {filteredBicycles.length.toLocaleString("en-BD")} matching
                bicycles
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* SAVE SEARCH */}
              <button
                type="button"
                onClick={handleOpenSaveModal}
                disabled={!hasActiveFilters || Boolean(validationError)}
                title={
                  !currentCustomer
                    ? "Login as a customer to save searches"
                    : "Save current search"
                }
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-xs font-bold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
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
                  value={filters.sort}
                  onChange={(event) => updateFilter("sort", event.target.value)}
                  aria-label="Sort used bicycles"
                  className="h-11 max-w-[170px] cursor-pointer bg-transparent text-xs text-[var(--text)] outline-none sm:max-w-none"
                >
                  <option value="latest">Latest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="year">Manufacturing Year</option>
                </select>
              </div>

              {/* VIEW MODE */}
              <div
                className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1"
                aria-label="Change bicycle layout"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  className={`rounded-lg p-2.5 transition ${
                    viewMode === "grid"
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  <LayoutGrid size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                  className={`rounded-lg p-2.5 transition ${
                    viewMode === "list"
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  <List size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* ACTIVE FILTERS */}
          {(hasActiveFilters || filters.sort !== "latest") && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {activeFilters.map((item) => (
                <button
                  type="button"
                  key={item.key}
                  onClick={() =>
                    updateFilter(
                      item.key,
                      item.key === "availability" ? "all" : "",
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-red-500/40 hover:text-red-500"
                  title={`Remove ${item.label} filter`}
                >
                  {item.label}
                  <X size={12} />
                </button>
              ))}

              {filters.sort !== "latest" && (
                <button
                  type="button"
                  onClick={() => updateFilter("sort", "latest")}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-red-500/40 hover:text-red-500"
                >
                  Sort: {filters.sort}
                  <X size={12} />
                </button>
              )}
            </div>
          )}

          {/* INVALID FILTER WARNING */}
          {validationError && (
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-500">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              {validationError}
            </div>
          )}

          {/* BICYCLE GRID / LIST */}
          {displayedBicycles.length > 0 ? (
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
                  {displayedBicycles.map((bicycle, index) => (
                    <motion.div
                      key={bicycle.id}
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
                      {isDemoBicycle(bicycle) && (
                        <div className="mb-2">
                          <span className="inline-flex items-center rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                            Demo Listing
                          </span>
                        </div>
                      )}

                      <BicycleCard
                        bicycle={bicycle}
                        viewMode={viewMode}
                        isWishlisted={Boolean(
                          currentCustomerId &&
                          isInWishlist(bicycle.id, getBicycleType(bicycle)),
                        )}
                        isCompared={Boolean(
                          currentCustomerId &&
                          isInComparison(bicycle.id, getBicycleType(bicycle)),
                        )}
                        onWishlistToggle={handleWishlistToggle}
                        onCompareToggle={handleCompareToggle}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>

              {/* SHOW MORE / SHOW LESS */}
              {hasMoreBicycles && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAll((previous) => !previous)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-7 py-3.5 text-sm font-bold text-[var(--text)] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:shadow-lg"
                  >
                    {showAll ? "Show Less" : "Show More Bicycles"}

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
                <Bike size={34} className="text-[var(--accent)]" />
              </div>

              <h3 className="mt-5 font-heading text-xl font-bold text-[var(--text)]">
                No Used Bicycles Found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[var(--muted)]">
                We couldn't find bicycles matching your current search. Try
                changing your filters or searching for another model.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--accent-foreground)] transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90"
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
        {showSaveModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setShowSaveModal(false)}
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
              aria-labelledby="save-used-bicycle-search-title"
              className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                    <BookmarkPlus size={21} />
                  </div>

                  <h3
                    id="save-used-bicycle-search-title"
                    className="mt-4 font-heading text-xl font-bold text-[var(--text)]"
                  >
                    Save Your Search
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    Give this bicycle search a name so you can find it again
                    from your account.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSaveModal(false)}
                  aria-label="Close save search dialog"
                  className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--background)] hover:text-[var(--text)]"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="saved-used-bicycle-search-name"
                  className="mb-2 block text-xs font-bold text-[var(--text)]"
                >
                  Search Name
                </label>

                <input
                  id="saved-used-bicycle-search-name"
                  type="text"
                  autoFocus
                  maxLength={80}
                  value={savedSearchName}
                  onChange={(event) => setSavedSearchName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") handleSaveSearch();
                    if (event.key === "Escape") setShowSaveModal(false);
                  }}
                  placeholder="e.g. Used Mountain Bicycles"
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
                  onClick={() => setShowSaveModal(false)}
                  className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--background)]"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSaveSearch}
                  disabled={!savedSearchName.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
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
  options: string[];
  placeholder: string;
  onChange: (value: string) => void;
  optionLabels?: Record<string, string>;
  disabled?: boolean;
}

function FilterSelect({
  value,
  options,
  placeholder,
  onChange,
  optionLabels,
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
            {optionLabels?.[option] || option}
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

interface FilterInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

function FilterInput({ value, onChange, placeholder }: FilterInputProps) {
  return (
    <input
      type="number"
      min="0"
      step="1"
      inputMode="numeric"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="filter-input"
    />
  );
}

export default UsedBicyclesPage;
