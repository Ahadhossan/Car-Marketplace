import { useEffect, useMemo, useRef, useState } from "react";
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
  LayoutGrid,
  List,
  ChevronDown,
  ChevronUp,
  PackageCheck,
  Sparkles,
  BookmarkPlus,
  Save,
} from "lucide-react";
import toast from "react-hot-toast";

import { newCars } from "../../../data/newCars";
import { useNewCarStore } from "../../../store/newCarStore";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useSavedSearchStore } from "../../../store/savedSearchStore";

import NewCarCard from "../components/NewCarCard";

import type { NewCar, FuelType, CarTransmission } from "../../../types/newCar";
import type { NewCarSearchFilters } from "../../../types/savedSearch";

type SortOption = "latest" | "price-low" | "price-high" | "year";
type ViewMode = "grid" | "list";

type AvailabilityOption =
  | "available"
  | "seller-not-verified"
  | "out-of-stock"
  | "all";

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
  | "availability"
  | "priceMode";

type AvailabilityStatus = "available" | "unverified" | "out-of-stock";

const PAGE_SIZE = 9;

const marketplaceFilterKeys: FilterKey[] = [
  "search",
  "brand",
  "model",
  "bodyType",
  "fuel",
  "transmission",
  "location",
  "district",
  "city",
  "area",
  "minPrice",
  "maxPrice",
  "sort",
  "availability",
  "priceMode",
];

const budgetOptions = [
  { label: "Under ৳30 Lac", value: "0-2999999" },
  { label: "৳30–50 Lac", value: "3000000-4999999" },
  { label: "৳50–80 Lac", value: "5000000-7999999" },
  { label: "৳80 Lac–1.5 Crore", value: "8000000-14999999" },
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
  "seller-not-verified",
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

/**
 * Checks public listing lifecycle.
 */
function isPublicListing(car: NewCar): boolean {
  return (car.listingStatus ?? "active") === "active";
}

/**
 * Checks valid inventory stock.
 */
function hasValidStock(car: NewCar): boolean {
  return (
    Number.isFinite(car.stock) && Number.isInteger(car.stock) && car.stock > 0
  );
}

/**
 * Determines inventory availability.
 */
function getAvailabilityStatus(car: NewCar): AvailabilityStatus {
  if (!hasValidStock(car)) {
    return "out-of-stock";
  }

  if (!car.dealerVerified) {
    return "unverified";
  }

  return "available";
}

/**
 * Parses a valid non-negative integer BDT price.
 */
function parsePrice(value: string): number | null {
  if (!value.trim()) {
    return null;
  }

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
}

/**
 * Safely parses listing timestamps.
 */
function getValidTimestamp(value: string): number {
  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
}

/**
 * Invalid prices always remain at the bottom.
 */
function getValidPrice(value: number): number {
  return Number.isFinite(value) && value >= 0
    ? value
    : Number.POSITIVE_INFINITY;
}

function comparePrices(
  priceA: number,
  priceB: number,
  direction: "asc" | "desc",
): number {
  const a = getValidPrice(priceA);
  const b = getValidPrice(priceB);

  const aInvalid = !Number.isFinite(a);
  const bInvalid = !Number.isFinite(b);

  if (aInvalid && bInvalid) return 0;
  if (aInvalid) return 1;
  if (bInvalid) return -1;

  return direction === "asc" ? a - b : b - a;
}

/**
 * Creates a consistent representation of saved-search filters.
 */
function serializeFilters(filters: Partial<NewCarSearchFilters>): string {
  return JSON.stringify(
    Object.keys(filters)
      .sort()
      .map((key) => [key, filters[key as keyof NewCarSearchFilters] ?? ""]),
  );
}

function NewCarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // SAVE SEARCH STATE
  const [showSaveSearch, setShowSaveSearch] = useState(false);
  const [savedSearchName, setSavedSearchName] = useState("");

  // MODAL ACCESSIBILITY
  const savedSearchInputRef = useRef<HTMLInputElement>(null);
  const savedSearchDialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // CUSTOMER AUTHENTICATION
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const isCustomerAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  // SAVED SEARCH STORE
  const addSavedSearch = useSavedSearchStore((state) => state.addSavedSearch);

  const getCustomerSavedSearches = useSavedSearchStore(
    (state) => state.getCustomerSavedSearches,
  );

  // NEW CAR INVENTORY
  const storeCars = useNewCarStore((state) => state.cars);
  const deletedCars = useNewCarStore((state) => state.deletedCars);

  // REGISTERED DEALERS
  const dealers = useDealerAuthStore((state) => state.dealers);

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

  const priceMode = searchParams.get("priceMode");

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
        } else if (key === "minPrice" || key === "maxPrice") {
          if (cleanValue) {
            updatedParams.set(key, cleanValue);
            updatedParams.set("priceMode", "custom");
          } else {
            updatedParams.delete(key);

            const remainingMin = updatedParams.get("minPrice") ?? "";
            const remainingMax = updatedParams.get("maxPrice") ?? "";

            if (!remainingMin && !remainingMax) {
              updatedParams.delete("priceMode");
            }
          }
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

  // MERGE DEMO CARS AND APPROVED DEALER INVENTORY
  const allCars = useMemo(() => {
    const carMap = new Map<string, NewCar>();

    newCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    const dealerMap = new Map(dealers.map((dealer) => [dealer.id, dealer]));

    const deletedIds = new Set(deletedCars.map((item) => item.car.id));

    const deletedSlugs = new Set(deletedCars.map((item) => item.car.slug));

    storeCars.forEach((car) => {
      const dealer = dealerMap.get(car.dealerId);

      const isDeleted = deletedIds.has(car.id) || deletedSlugs.has(car.slug);

      const isDealerEligible = dealer
        ? isDealerEligibleForPublicListings(dealer)
        : false;

      const isActiveListing = isPublicListing(car);

      if (isDeleted || !isDealerEligible || !isActiveListing) {
        carMap.delete(car.slug);
        return;
      }

      carMap.set(car.slug, {
        ...car,
        dealerVerified: true,
      });
    });

    return Array.from(carMap.values()).filter((car) => {
      const isDeleted = deletedIds.has(car.id) || deletedSlugs.has(car.slug);

      return !isDeleted && isPublicListing(car);
    });
  }, [storeCars, deletedCars, dealers]);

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

  // NORMALIZE INVALID URL FILTERS
  useEffect(() => {
    const invalidKeys = new Set<FilterKey>();

    if (brand && !brands.includes(brand)) {
      invalidKeys.add("brand");
      invalidKeys.add("model");
    } else if (model && !models.includes(model)) {
      invalidKeys.add("model");
    }

    if (bodyType && !bodyTypes.includes(bodyType)) {
      invalidKeys.add("bodyType");
    }

    if (fuel && !fuelOptions.includes(fuel as FuelType)) {
      invalidKeys.add("fuel");
    }

    if (
      transmission &&
      !transmissionOptions.includes(transmission as CarTransmission)
    ) {
      invalidKeys.add("transmission");
    }

    if (district && !districts.includes(district)) {
      invalidKeys.add("district");
      invalidKeys.add("location");
      invalidKeys.add("city");
      invalidKeys.add("area");
    } else {
      if (city && !cities.includes(city)) {
        invalidKeys.add("city");
        invalidKeys.add("area");
      } else if (area && !areas.includes(area)) {
        invalidKeys.add("area");
      }
    }

    if (sortParam && !validSortOptions.includes(sortParam as SortOption)) {
      invalidKeys.add("sort");
    }

    if (
      availabilityParam &&
      !validAvailabilityOptions.includes(
        availabilityParam as AvailabilityOption,
      )
    ) {
      invalidKeys.add("availability");
    }

    if (minPrice && parsePrice(minPrice) === null) {
      invalidKeys.add("minPrice");
    }

    if (maxPrice && parsePrice(maxPrice) === null) {
      invalidKeys.add("maxPrice");
    }

    if (priceMode && priceMode !== "custom") {
      invalidKeys.add("priceMode");
    }

    if (invalidKeys.size === 0) return;

    setSearchParams(
      (currentParams) => {
        const updatedParams = new URLSearchParams(currentParams);

        invalidKeys.forEach((key) => {
          updatedParams.delete(key);
        });

        const remainingMin = updatedParams.get("minPrice") ?? "";
        const remainingMax = updatedParams.get("maxPrice") ?? "";

        if (!remainingMin && !remainingMax) {
          updatedParams.delete("priceMode");
        }

        return updatedParams;
      },
      { replace: true },
    );
  }, [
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
    sortParam,
    availabilityParam,
    priceMode,
    brands,
    models,
    bodyTypes,
    districts,
    cities,
    areas,
    setSearchParams,
  ]);

  // SELECTED BUDGET
  const selectedBudget = useMemo(() => {
    if (!minPrice && !maxPrice) return "";

    const matchingOption = budgetOptions.find(
      (option) => option.value === `${minPrice}-${maxPrice}`,
    );

    return matchingOption?.value ?? "custom";
  }, [minPrice, maxPrice]);

  // CUSTOM PRICE MODE
  const showCustomPriceInputs =
    priceMode === "custom" || selectedBudget === "custom";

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

    if (district) {
      result = result.filter((car) => getCarDistrict(car) === district);
    }

    if (city) {
      result = result.filter((car) => getCarCity(car) === city);
    }

    if (area) {
      result = result.filter((car) => getCarArea(car) === area);
    }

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

    if (availability === "available") {
      result = result.filter(
        (car) => getAvailabilityStatus(car) === "available",
      );
    } else if (availability === "seller-not-verified") {
      result = result.filter(
        (car) => getAvailabilityStatus(car) === "unverified",
      );
    } else if (availability === "out-of-stock") {
      result = result.filter(
        (car) => getAvailabilityStatus(car) === "out-of-stock",
      );
    }

    if (sort === "price-low") {
      result.sort((a, b) => comparePrices(a.price, b.price, "asc"));
    } else if (sort === "price-high") {
      result.sort((a, b) => comparePrices(a.price, b.price, "desc"));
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
    priceMode === "custom" ||
    sort !== "latest" ||
    availability !== "available",
  );

  const activeFilterCount = [
    search,
    brand,
    model,
    bodyType,
    fuel,
    transmission,
    district,
    city,
    area,
    minPrice || maxPrice ? "price" : "",
    availability !== "available" ? availability : "",
    sort !== "latest" ? sort : "",
  ].filter(Boolean).length;

  // CLEAR MARKETPLACE FILTERS ONLY
  const clearFilters = () => {
    setSearchParams(
      (currentParams) => {
        const updatedParams = new URLSearchParams(currentParams);

        marketplaceFilterKeys.forEach((key) => {
          updatedParams.delete(key);
        });

        return updatedParams;
      },
      { replace: true },
    );
  };

  // CUSTOMER SESSION VALIDATION
  const validateCustomerSession = (): boolean => {
    const authenticated = useCustomerAuthStore.getState().isAuthenticated();

    const customer = useCustomerAuthStore.getState().currentCustomer;

    if (!authenticated || !customer?.id) {
      toast.error("Please log in as a customer to save your search.");
      return false;
    }

    return true;
  };

  // SAVE SEARCH
  const handleSaveSearch = () => {
    if (!validateCustomerSession()) {
      return;
    }

    if (!hasActiveFilters) {
      toast.error("Apply at least one filter before saving your search.");
      return;
    }

    if (priceError) {
      toast.error("Please fix the price filters before saving.");
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    setSavedSearchName("");
    setShowSaveSearch(true);
  };

  // SAVE SEARCH MODAL ACCESSIBILITY
  useEffect(() => {
    if (!showSaveSearch) {
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      savedSearchInputRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowSaveSearch(false);
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const dialog = savedSearchDialogRef.current;

      if (!dialog) return;

      const focusableElements = dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) return;

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frameId);
      document.removeEventListener("keydown", handleKeyDown);

      previousFocusRef.current?.focus();
    };
  }, [showSaveSearch]);

  // CONFIRM SAVE SEARCH
  const handleConfirmSaveSearch = () => {
    if (!validateCustomerSession()) {
      setShowSaveSearch(false);
      return;
    }

    const customer = useCustomerAuthStore.getState().currentCustomer;

    if (!customer?.id) {
      setShowSaveSearch(false);
      return;
    }

    const name = savedSearchName.trim();

    if (!name) {
      toast.error("Please enter a name for this search.");
      return;
    }

    if (name.length > 80) {
      toast.error("Search name cannot exceed 80 characters.");
      return;
    }

    if (priceError) {
      toast.error("Please fix the price filters before saving.");
      return;
    }

    const filters: NewCarSearchFilters = {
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
      sort,
      availability,
      priceMode: priceMode ?? "",
    };

    const existingSearches = getCustomerSavedSearches(customer.id);

    const currentSerializedFilters = serializeFilters(filters);

    const duplicate = existingSearches.some((item) => {
      if (item.marketplace !== "new") {
        return false;
      }

      return serializeFilters(item.filters) === currentSerializedFilters;
    });

    if (duplicate) {
      toast.error("This search has already been saved.");
      setShowSaveSearch(false);
      return;
    }

    const result = addSavedSearch(customer.id, {
      name,
      marketplace: "new",
      filters,
    });

    if (!result) {
      toast.error("Unable to save this search.");
      return;
    }

    toast.success("Search saved successfully!");
    setShowSaveSearch(false);
    setSavedSearchName("");
  };

  // BUDGET FILTER
  const handleBudgetChange = (value: string) => {
    setSearchParams(
      (currentParams) => {
        const updatedParams = new URLSearchParams(currentParams);

        if (value === "custom") {
          updatedParams.set("priceMode", "custom");
          return updatedParams;
        }

        updatedParams.delete("priceMode");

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

  const listingHeading =
    availability === "out-of-stock"
      ? "Out of Stock Cars"
      : availability === "seller-not-verified"
        ? "Unverified Seller Cars"
        : availability === "all"
          ? "All New Cars"
          : "Available New Cars";

  return (
    <div className="min-h-screen overflow-hidden bg-[var(--background)]">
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
              ref={savedSearchDialogRef}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="save-search-title"
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                    <BookmarkPlus size={21} />
                  </div>

                  <div>
                    <h3
                      id="save-search-title"
                      className="font-heading text-lg font-bold text-[var(--text)]"
                    >
                      Save Your Search
                    </h3>

                    <p className="text-xs text-[var(--muted)]">
                      Save your current car preferences.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSaveSearch(false)}
                  aria-label="Close dialog"
                  className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--background)] hover:text-[var(--text)]"
                >
                  <X size={19} />
                </button>
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  handleConfirmSaveSearch();
                }}
                className="mt-6"
              >
                <label htmlFor="saved-search-name" className={labelClass}>
                  Search Name
                </label>

                <input
                  ref={savedSearchInputRef}
                  id="saved-search-name"
                  type="text"
                  maxLength={80}
                  required
                  value={savedSearchName}
                  onChange={(event) => setSavedSearchName(event.target.value)}
                  placeholder="e.g. Toyota Hybrid in Dhaka"
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-[var(--muted)]">
                  Your current filters will be saved to your customer account.
                </p>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowSaveSearch(false)}
                    className="rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--background)]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[#101214] transition hover:opacity-90"
                  >
                    <Save size={16} />
                    Save Search
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
          className="mb-8 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-sm"
        >
          {/* FILTER HEADER */}
          <div className="border-b border-[var(--border)] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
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
                  Find your preferred car using specifications, budget and
                  location.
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

            {/* SEARCH */}
            <form onSubmit={(event) => event.preventDefault()} className="mt-5">
              <label htmlFor="new-car-search" className={labelClass}>
                Search by model or brand
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 transition focus-within:border-[var(--accent)]">
                <Search size={19} className="shrink-0 text-[var(--muted)]" />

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
            </form>

            {/* MOBILE ADVANCED FILTER TOGGLE */}
            <button
              type="button"
              onClick={() => setShowAdvancedFilters((current) => !current)}
              aria-expanded={showAdvancedFilters}
              aria-controls="new-car-advanced-filters"
              className="mt-4 flex w-full items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] lg:hidden"
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal size={16} />
                Advanced Filters
                {activeFilterCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent)] px-1.5 text-[10px] font-bold text-[#101214]">
                    {activeFilterCount}
                  </span>
                )}
              </span>

              {showAdvancedFilters ? (
                <ChevronUp size={17} />
              ) : (
                <ChevronDown size={17} />
              )}
            </button>
          </div>

          {/* ADVANCED FILTERS */}
          <AnimatePresence initial={false}>
            <motion.div
              id="new-car-advanced-filters"
              initial={false}
              animate={{
                opacity: showAdvancedFilters ? 1 : 0,
                height: showAdvancedFilters ? "auto" : 0,
              }}
              transition={{
                duration: 0.25,
                ease: "easeInOut",
              }}
              className={`overflow-hidden ${
                showAdvancedFilters ? "block" : "hidden"
              } lg:!block lg:!h-auto lg:!opacity-100`}
            >
              <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
                {/* BRAND */}
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                    Brand
                  </legend>

                  <select
                    value={brand}
                    onChange={(event) =>
                      updateFilter("brand", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">All Brands</option>

                    {brands.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </fieldset>

                {/* MODEL */}
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                    Model
                  </legend>

                  <select
                    value={model}
                    onChange={(event) =>
                      updateFilter("model", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">All Models</option>

                    {models.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </fieldset>

                {/* BODY TYPE */}
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                    Body Type
                  </legend>

                  <select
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
                </fieldset>

                {/* FUEL */}
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                    Fuel Type
                  </legend>

                  <select
                    value={fuel}
                    onChange={(event) =>
                      updateFilter("fuel", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">All Fuel Types</option>

                    {fuelOptions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </fieldset>

                {/* TRANSMISSION */}
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                    Transmission
                  </legend>

                  <select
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
                </fieldset>

                {/* DISTRICT */}
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                    <span className="flex items-center gap-2">
                      <MapPin size={14} className="text-[var(--accent)]" />
                      District
                    </span>
                  </legend>

                  <select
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
                </fieldset>

                {/* CITY */}
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                    <span className="flex items-center gap-2">
                      <Building2 size={14} className="text-[var(--accent)]" />
                      City
                    </span>
                  </legend>

                  <select
                    value={city}
                    onChange={(event) =>
                      updateFilter("city", event.target.value)
                    }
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
                </fieldset>

                {/* AREA */}
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                    <span className="flex items-center gap-2">
                      <LocateFixed size={14} className="text-[var(--accent)]" />
                      Area
                    </span>
                  </legend>

                  <select
                    value={area}
                    onChange={(event) =>
                      updateFilter("area", event.target.value)
                    }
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
                </fieldset>

                {/* BUDGET */}
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                    Price Range
                  </legend>

                  <select
                    value={showCustomPriceInputs ? "custom" : selectedBudget}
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
                </fieldset>

                {/* AVAILABILITY */}
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                    <span className="flex items-center gap-2">
                      <PackageCheck
                        size={14}
                        className="text-[var(--accent)]"
                      />
                      Availability
                    </span>
                  </legend>

                  <select
                    value={availability}
                    onChange={(event) =>
                      updateFilter("availability", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="available">Available Now</option>
                    <option value="seller-not-verified">
                      Seller Not Verified
                    </option>
                    <option value="out-of-stock">Out of Stock</option>
                    <option value="all">All Inventory</option>
                  </select>
                </fieldset>

                {/* SORT */}
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                    <span className="flex items-center gap-2">
                      <ArrowDownUp size={14} className="text-[var(--accent)]" />
                      Sort By
                    </span>
                  </legend>

                  <select
                    value={sort}
                    onChange={(event) =>
                      updateFilter("sort", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="latest">Latest Listings</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="year">Newest Model Year</option>
                  </select>
                </fieldset>

                {/* CUSTOM PRICE INPUTS */}
                {showCustomPriceInputs && (
                  <>
                    <fieldset className="min-w-0">
                      <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                        Minimum Price (৳)
                      </legend>

                      <input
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
                    </fieldset>

                    <fieldset className="min-w-0">
                      <legend className="mb-2 text-xs font-bold text-[var(--muted)]">
                        Maximum Price (৳)
                      </legend>

                      <input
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
                    </fieldset>
                  </>
                )}
              </div>

              {/* PRICE ERROR */}
              {priceError && (
                <p className="px-5 pb-5 text-xs font-medium text-red-500 sm:px-6">
                  {priceError}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* LISTING HEADER */}
        <div className="mt-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">
              <Sparkles size={15} />
              NEW CAR COLLECTION
            </p>

            <h2 className="mt-2 font-heading text-2xl font-extrabold text-[var(--text)] md:text-3xl">
              {listingHeading}
            </h2>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Showing {visibleCars.length} of {filteredCars.length} matching
              vehicles
            </p>
          </div>

          {/* SAVE SEARCH + VIEW TOGGLE */}
          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
            <button
              type="button"
              onClick={handleSaveSearch}
              disabled={!hasActiveFilters}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs font-bold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <BookmarkPlus size={16} />
              <span className="hidden sm:inline">Save Search</span>
              <span className="sm:hidden">Save</span>
            </button>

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
