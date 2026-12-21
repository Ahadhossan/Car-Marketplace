import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  CarFront,
  Bike,
  MapPin,
  Tag,
  Banknote,
  RotateCcw,
  Building2,
  LocateFixed,
  ChevronDown,
  X,
} from "lucide-react";

import { newCars } from "../../../data/newCars";
import { usedCars } from "../../../data/usedCars";
import { demoMotorcycles } from "../../../data/motorcycles";
import { demoBicycles } from "../../../data/bicycles";

import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useMotorcycleStore } from "../../../store/motorcycleStore";
import { useBicycleStore } from "../../../store/bicycleStore";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";

import { useLanguage } from "../../../i18n/useLanguage";

type VehicleCategory = "cars" | "motorcycles" | "bicycles";
type ListingType = "used" | "new";

interface ListingLocation {
  district?: string;
  city?: string;
  area?: string;
}

interface SearchListing {
  id: string;
  slug: string;
  listingType?: string;
  listingStatus?: string;
  brand: string;
  model?: string;
  title?: string;
  status: string;
  stock: number;
  price: number;
  location: string;
  locationDetails?: ListingLocation;
  sellerId?: string;
  sellerType?: string;
}

interface InventoryEntry {
  listing: SearchListing;
  isDemo: boolean;
}

interface BudgetOption {
  label: string;
  min: string;
  max: string;
}

const budgetOptionsByCategory: Record<VehicleCategory, BudgetOption[]> = {
  cars: [
    { label: "Under ৳15 Lac", min: "0", max: "1500000" },
    { label: "৳15–30 Lac", min: "1500000", max: "3000000" },
    { label: "৳30–50 Lac", min: "3000000", max: "5000000" },
    { label: "৳50 Lac–1 Crore", min: "5000000", max: "10000000" },
    { label: "Above ৳1 Crore", min: "10000000", max: "999999999" },
  ],
  motorcycles: [
    { label: "Under ৳50 Thousand", min: "0", max: "50000" },
    { label: "৳50 Thousand–1 Lac", min: "50000", max: "100000" },
    { label: "৳1–2 Lac", min: "100000", max: "200000" },
    { label: "৳2–5 Lac", min: "200000", max: "500000" },
    { label: "Above ৳5 Lac", min: "500000", max: "999999999" },
  ],
  bicycles: [
    { label: "Under ৳5 Thousand", min: "0", max: "5000" },
    { label: "৳5–10 Thousand", min: "5000", max: "10000" },
    { label: "৳10–25 Thousand", min: "10000", max: "25000" },
    { label: "৳25–50 Thousand", min: "25000", max: "50000" },
    { label: "Above ৳50 Thousand", min: "50000", max: "999999999" },
  ],
};

const budgetTranslations: Record<string, string> = {
  "Under ৳15 Lac": "৳১৫ লাখের নিচে",
  "৳15–30 Lac": "৳১৫–৩০ লাখ",
  "৳30–50 Lac": "৳৩০–৫০ লাখ",
  "৳50 Lac–1 Crore": "৳৫০ লাখ–১ কোটি",
  "Above ৳1 Crore": "৳১ কোটির বেশি",
  "Under ৳50 Thousand": "৳৫০ হাজারের নিচে",
  "৳50 Thousand–1 Lac": "৳৫০ হাজার–১ লাখ",
  "৳1–2 Lac": "৳১–২ লাখ",
  "৳2–5 Lac": "৳২–৫ লাখ",
  "Above ৳5 Lac": "৳৫ লাখের বেশি",
  "Under ৳5 Thousand": "৳৫ হাজারের নিচে",
  "৳5–10 Thousand": "৳৫–১০ হাজার",
  "৳10–25 Thousand": "৳১০–২৫ হাজার",
  "৳25–50 Thousand": "৳২৫–৫০ হাজার",
  "Above ৳50 Thousand": "৳৫০ হাজারের বেশি",
};

const categoryRoutes = {
  cars: {
    new: "/new-cars",
    used: "/cars",
  },
  motorcycles: {
    new: "/new-motorcycles",
    used: "/motorcycles",
  },
  bicycles: {
    new: "/new-bicycles",
    used: "/bicycles",
  },
} as const;

function getCategoryLabel(
  category: VehicleCategory,
  language: "en" | "bn",
): string {
  const labels = {
    en: {
      cars: "Cars",
      motorcycles: "Motorcycles",
      bicycles: "Bicycles",
    },
    bn: {
      cars: "গাড়ি",
      motorcycles: "মোটরসাইকেল",
      bicycles: "সাইকেল",
    },
  };

  return labels[language][category];
}

function getBudgetLabel(label: string, isBn: boolean): string {
  return isBn ? (budgetTranslations[label] ?? label) : label;
}

function toListing(value: unknown): SearchListing | null {
  if (!value || typeof value !== "object") return null;

  const item = value as Partial<SearchListing>;

  if (
    typeof item.id !== "string" ||
    typeof item.slug !== "string" ||
    typeof item.brand !== "string" ||
    typeof item.location !== "string" ||
    typeof item.status !== "string" ||
    typeof item.price !== "number" ||
    !Number.isFinite(item.price) ||
    typeof item.stock !== "number" ||
    !Number.isFinite(item.stock)
  ) {
    return null;
  }

  return item as SearchListing;
}

function getDeletedIdentifiers(items: unknown[]): {
  ids: Set<string>;
  slugs: Set<string>;
} {
  const ids = new Set<string>();
  const slugs = new Set<string>();

  items.forEach((value) => {
    if (!value || typeof value !== "object") return;

    const item = value as Record<string, unknown>;

    const nested =
      item.motorcycle ?? item.bicycle ?? item.car ?? item.listing ?? value;

    if (!nested || typeof nested !== "object") return;

    const listing = nested as Record<string, unknown>;

    if (typeof listing.id === "string") {
      ids.add(listing.id);
    }

    if (typeof listing.slug === "string") {
      slugs.add(listing.slug.trim().toLowerCase());
    }
  });

  return { ids, slugs };
}

function isEligibleSeller(
  listing: SearchListing,
  listingType: ListingType,
  isDemo: boolean,
): boolean {
  if (isDemo) return true;
  if (!listing.sellerId) return false;

  const dealerAuth = useDealerAuthStore.getState();
  const customerAuth = useCustomerAuthStore.getState();

  if (listingType === "new") {
    const dealer = dealerAuth.dealers.find(
      (item) => item.id === listing.sellerId,
    );

    return Boolean(
      dealer &&
      isDealerEligibleForPublicListings(dealer) &&
      (dealer.registrationCategory === "authorized-dealer" ||
        dealer.registrationCategory === "registered-showroom"),
    );
  }

  if (listing.sellerType === "individual") {
    const customer = customerAuth.customers.find(
      (item) => item.id === listing.sellerId,
    );

    return Boolean(customer && customer.accountStatus === "active");
  }

  const dealer = dealerAuth.dealers.find(
    (item) => item.id === listing.sellerId,
  );

  return Boolean(
    dealer &&
    dealer.registrationCategory === "authorized-dealer" &&
    isDealerEligibleForPublicListings(dealer),
  );
}

function buildPublicInventory(
  demoValues: unknown[],
  storedValues: unknown[],
  deletedValues: unknown[],
  listingType: ListingType,
): SearchListing[] {
  const demoListings = demoValues
    .map(toListing)
    .filter((item): item is SearchListing => Boolean(item));

  const storedListings = storedValues
    .map(toListing)
    .filter((item): item is SearchListing => Boolean(item));

  const deleted = getDeletedIdentifiers(deletedValues);

  const demoIds = new Set(demoListings.map((item) => item.id));

  const demoSlugs = new Set(
    demoListings.map((item) => item.slug.trim().toLowerCase()),
  );

  const inventory = new Map<string, InventoryEntry>();

  demoListings.forEach((listing) => {
    inventory.set(listing.slug, {
      listing,
      isDemo: true,
    });
  });

  storedListings.forEach((listing) => {
    const isDemo =
      demoIds.has(listing.id) &&
      demoSlugs.has(listing.slug.trim().toLowerCase());

    inventory.set(listing.slug, {
      listing,
      isDemo,
    });
  });

  return Array.from(inventory.values())
    .filter(({ listing, isDemo }) => {
      const normalizedSlug = listing.slug.trim().toLowerCase();

      if (deleted.ids.has(listing.id) || deleted.slugs.has(normalizedSlug)) {
        return false;
      }

      if (listing.listingStatus && listing.listingStatus !== "active") {
        return false;
      }

      if (listing.listingType && listing.listingType !== listingType) {
        return false;
      }

      if (listingType === "new") {
        if (listing.status === "sold" || listing.stock < 0) {
          return false;
        }
      } else if (listing.status !== "available" || listing.stock <= 0) {
        return false;
      }

      return isEligibleSeller(listing, listingType, isDemo);
    })
    .map(({ listing }) => listing);
}

function getDistrict(listing: SearchListing): string {
  return listing.locationDetails?.district?.trim() || listing.location.trim();
}

function getCity(listing: SearchListing): string {
  return (
    listing.locationDetails?.city?.trim() ||
    listing.locationDetails?.district?.trim() ||
    listing.location.trim()
  );
}

function getArea(listing: SearchListing): string {
  return listing.locationDetails?.area?.trim() || "";
}

function CarSearch() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isBn = language === "bn";

  // State must be declared before using category-dependent values.
  const [category, setCategory] = useState<VehicleCategory>("cars");
  const [listingType, setListingType] = useState<ListingType>("used");

  const [keyword, setKeyword] = useState("");
  const [brand, setBrand] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [budget, setBudget] = useState("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const categoryLabel = getCategoryLabel(category, language);
  const budgetOptions = budgetOptionsByCategory[category];

  // Car stores
  const newStoreCars = useNewCarStore((state) => state.cars);
  const usedStoreCars = useUsedCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  // Motorcycle store
  const motorcycles = useMotorcycleStore((state) => state.motorcycles);
  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  // Bicycle store
  const bicycles = useBicycleStore((state) => state.bicycles);
  const deletedBicycles = useBicycleStore((state) => state.deletedBicycles);

  // Subscribe to account changes so public inventory can refresh.
  const dealerAccounts = useDealerAuthStore((state) => state.dealers);
  const customerAccounts = useCustomerAuthStore((state) => state.customers);

  // Public new cars
  const publicNewCars = useMemo(
    () => buildPublicInventory(newCars, newStoreCars, deletedNewCars, "new"),
    [newStoreCars, deletedNewCars, dealerAccounts, customerAccounts],
  );

  // Public used cars
  const publicUsedCars = useMemo(
    () =>
      buildPublicInventory(usedCars, usedStoreCars, deletedUsedCars, "used"),
    [usedStoreCars, deletedUsedCars, dealerAccounts, customerAccounts],
  );

  // Public new motorcycles
  const publicNewMotorcycles = useMemo(
    () =>
      buildPublicInventory(
        demoMotorcycles.filter((item) => item.listingType === "new"),
        motorcycles.filter((item) => item.listingType === "new"),
        deletedMotorcycles,
        "new",
      ),
    [motorcycles, deletedMotorcycles, dealerAccounts, customerAccounts],
  );

  // Public used motorcycles
  const publicUsedMotorcycles = useMemo(
    () =>
      buildPublicInventory(
        demoMotorcycles.filter((item) => item.listingType === "used"),
        motorcycles.filter((item) => item.listingType === "used"),
        deletedMotorcycles,
        "used",
      ),
    [motorcycles, deletedMotorcycles, dealerAccounts, customerAccounts],
  );

  // Public new bicycles
  const publicNewBicycles = useMemo(
    () =>
      buildPublicInventory(
        demoBicycles.filter((item) => item.listingType === "new"),
        bicycles.filter((item) => item.listingType === "new"),
        deletedBicycles,
        "new",
      ),
    [bicycles, deletedBicycles, dealerAccounts, customerAccounts],
  );

  // Public used bicycles
  const publicUsedBicycles = useMemo(
    () =>
      buildPublicInventory(
        demoBicycles.filter((item) => item.listingType === "used"),
        bicycles.filter((item) => item.listingType === "used"),
        deletedBicycles,
        "used",
      ),
    [bicycles, deletedBicycles, dealerAccounts, customerAccounts],
  );

  // Category-wide inventory: both new and used.
  const categoryListings = useMemo(() => {
    if (category === "motorcycles") {
      return [...publicNewMotorcycles, ...publicUsedMotorcycles];
    }

    if (category === "bicycles") {
      return [...publicNewBicycles, ...publicUsedBicycles];
    }

    return [...publicNewCars, ...publicUsedCars];
  }, [
    category,
    publicNewCars,
    publicUsedCars,
    publicNewMotorcycles,
    publicUsedMotorcycles,
    publicNewBicycles,
    publicUsedBicycles,
  ]);

  // Dynamic filter options
  const brands = useMemo(
    () =>
      [...new Set(categoryListings.map((item) => item.brand))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [categoryListings],
  );

  const districts = useMemo(
    () =>
      [...new Set(categoryListings.map(getDistrict))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [categoryListings],
  );

  const cities = useMemo(() => {
    if (!district) return [];

    return [
      ...new Set(
        categoryListings
          .filter((item) => getDistrict(item) === district)
          .map(getCity),
      ),
    ]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }, [categoryListings, district]);

  const areas = useMemo(() => {
    if (!district || !city) return [];

    return [
      ...new Set(
        categoryListings
          .filter(
            (item) => getDistrict(item) === district && getCity(item) === city,
          )
          .map(getArea),
      ),
    ]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }, [categoryListings, district, city]);

  // Filter state
  const activeFilterCount = [brand, district, city, area, budget].filter(
    Boolean,
  ).length;

  const hasFilters = Boolean(keyword.trim() || activeFilterCount > 0);

  const clearFilters = () => {
    setKeyword("");
    setBrand("");
    setDistrict("");
    setCity("");
    setArea("");
    setBudget("");
  };

  const handleCategoryChange = (nextCategory: VehicleCategory) => {
    if (nextCategory === category) return;

    setCategory(nextCategory);
    setBrand("");
    setDistrict("");
    setCity("");
    setArea("");
    setBudget("");
    setShowAdvancedFilters(false);
  };

  const handleListingTypeChange = (nextType: ListingType) => {
    if (nextType === listingType) return;
    setListingType(nextType);
  };

  const handleDistrictChange = (value: string) => {
    setDistrict(value);
    setCity("");
    setArea("");
  };

  const handleCityChange = (value: string) => {
    setCity(value);
    setArea("");
  };

  // Search submission
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const params = new URLSearchParams();

    if (keyword.trim()) {
      params.set("search", keyword.trim());
    }

    if (brand) {
      params.set("brand", brand);
    }

    if (district) {
      params.set("district", district);

      // Preserve legacy New Cars location parameter.
      if (category === "cars" && listingType === "new") {
        params.set("location", district);
      }
    }

    if (city) {
      params.set("city", city);
    }

    if (area) {
      params.set("area", area);
    }

    if (budget) {
      const selectedBudget = budgetOptions.find(
        (option) => `${option.min}-${option.max}` === budget,
      );

      if (selectedBudget) {
        params.set("minPrice", selectedBudget.min);
        params.set("maxPrice", selectedBudget.max);
      }
    }

    const destination = categoryRoutes[category][listingType];
    const queryString = params.toString();

    navigate(queryString ? `${destination}?${queryString}` : destination);
  };

  // Styles
  const selectClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-[var(--text)] outline-none transition hover:border-[var(--accent)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/10 disabled:cursor-not-allowed disabled:opacity-50";

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] hover:border-[var(--accent)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/10";

  const categoryButtonClass = (active: boolean) =>
    `flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition ${
      active
        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-md shadow-[var(--accent)]/10"
        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
    }`;

  // UI translations
  const text = {
    marketplace: isBn ? "অটোনেস্ট মার্কেটপ্লেস" : "AutoNest Marketplace",
    heading: isBn
      ? "আপনার পছন্দের যানবাহন খুঁজুন"
      : "Find Your Perfect Vehicle",
    description: isBn
      ? "বাংলাদেশজুড়ে গাড়ি, মোটরসাইকেল ও সাইকেল খুঁজুন।"
      : "Explore cars, motorcycles and bicycles across Bangladesh.",
    selectCategory: isBn
      ? "যানবাহনের ধরন নির্বাচন করুন"
      : "SELECT VEHICLE CATEGORY",
    new: isBn ? "নতুন" : "New",
    used: isBn ? "পুরাতন" : "Used",
    search: isBn ? "খুঁজুন" : "Search",
    searchBy: isBn
      ? "ব্র্যান্ড, মডেল অথবা কীওয়ার্ড দিয়ে খুঁজুন..."
      : "Search by brand, model or keyword...",
    advancedFilters: isBn ? "অ্যাডভান্সড ফিল্টার" : "Advanced Filters",
    closeAdvanced: isBn ? "ফিল্টার বন্ধ করুন" : "Close advanced filters",
    openAdvanced: isBn ? "ফিল্টার খুলুন" : "Open advanced filters",
    toggleAdvanced: isBn ? "ফিল্টার পরিবর্তন করুন" : "Toggle Advanced Filters",
    brandLocationPrice: isBn
      ? "ব্র্যান্ড, লোকেশন ও মূল্যসীমা"
      : "Brand, location and price range",
    active: isBn ? "সক্রিয়" : "Active",
    refineSearch: isBn ? "আপনার অনুসন্ধান সাজান" : "Refine Your Search",
    choosePreferences: isBn
      ? "আপনার পছন্দ অনুযায়ী যানবাহন খুঁজুন।"
      : "Choose your preferences to find suitable",
    clearAll: isBn ? "সব মুছুন" : "Clear All",
    selectBrand: isBn ? "ব্র্যান্ড নির্বাচন করুন" : "Select Brand",
    allBrands: isBn ? "সব ব্র্যান্ড" : "All Brands",
    district: isBn ? "জেলা" : "District",
    allDistricts: isBn ? "সব জেলা" : "All Districts",
    city: isBn ? "শহর" : "City",
    allCities: isBn ? "সব শহর" : "All Cities",
    area: isBn ? "এলাকা" : "Area",
    allAreas: isBn ? "সব এলাকা" : "All Areas",
    priceRange: isBn ? "মূল্যসীমা" : "Price Range",
    anyBudget: isBn ? "যেকোনো বাজেট" : "Any Budget",
    activeFilters: isBn ? "সক্রিয় ফিল্টার" : "ACTIVE FILTERS",
    selectedBudget: isBn ? "নির্বাচিত বাজেট" : "Selected budget",
    searchingIn: isBn ? "অনুসন্ধান করছেন:" : "Searching in",
    marketplaceSuffix: isBn ? "মার্কেটপ্লেস" : "Marketplace",
    clearFilters: isBn ? "ফিল্টার মুছুন" : "Clear Filters",
    removeBrand: isBn ? "ব্র্যান্ড ফিল্টার সরান" : "Remove brand filter",
    removeDistrict: isBn ? "জেলা ফিল্টার সরান" : "Remove district filter",
    removeCity: isBn ? "শহর ফিল্টার সরান" : "Remove city filter",
    removeArea: isBn ? "এলাকা ফিল্টার সরান" : "Remove area filter",
    removePrice: isBn ? "মূল্য ফিল্টার সরান" : "Remove price filter",
  };

  return (
    <section className="relative z-10 -mt-10 px-5 lg:px-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 p-5 pb-0 md:px-7 md:pt-7">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                <CarFront size={20} />
              </span>

              <span className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--accent)]">
                {text.marketplace}
              </span>
            </div>

            <h2 className="mt-3 font-heading text-xl font-extrabold text-[var(--text)] md:text-2xl">
              {text.heading}
            </h2>

            <p className="mt-1 text-xs leading-6 text-[var(--muted)] sm:text-sm">
              {text.description}
            </p>
          </div>

          {/* Icon-only Advanced Filters Toggle */}
          <button
            type="button"
            onClick={() => setShowAdvancedFilters((previous) => !previous)}
            aria-label={
              showAdvancedFilters ? text.closeAdvanced : text.openAdvanced
            }
            aria-expanded={showAdvancedFilters}
            aria-controls="advanced-vehicle-filters"
            title={text.toggleAdvanced}
            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 active:scale-95 sm:h-14 sm:w-14 ${
              showAdvancedFilters
                ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)] shadow-lg shadow-[var(--accent)]/10"
                : "border-[var(--border)] bg-[var(--accent)]/10 text-[var(--accent)] hover:border-[var(--accent)]"
            }`}
          >
            <SlidersHorizontal
              size={23}
              className={`transition-transform duration-300 ${
                showAdvancedFilters ? "rotate-90" : ""
              }`}
            />

            {activeFilterCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[var(--surface)] bg-[var(--accent)] px-1 text-[10px] font-extrabold text-[var(--accent-foreground)]">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Vehicle Category */}
        <div className="px-5 pt-6 md:px-7">
          <p className="mb-3 text-xs font-semibold text-[var(--muted)]">
            {text.selectCategory}
          </p>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => handleCategoryChange("cars")}
              aria-pressed={category === "cars"}
              className={categoryButtonClass(category === "cars")}
            >
              <CarFront size={18} />
              {getCategoryLabel("cars", language)}
            </button>

            <button
              type="button"
              onClick={() => handleCategoryChange("motorcycles")}
              aria-pressed={category === "motorcycles"}
              className={categoryButtonClass(category === "motorcycles")}
            >
              <Bike size={18} />
              {getCategoryLabel("motorcycles", language)}
            </button>

            <button
              type="button"
              onClick={() => handleCategoryChange("bicycles")}
              aria-pressed={category === "bicycles"}
              className={categoryButtonClass(category === "bicycles")}
            >
              <Bike size={18} />
              {getCategoryLabel("bicycles", language)}
            </button>
          </div>
        </div>

        {/* New / Used Selector */}
        <div className="px-5 pt-5 md:px-7">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleListingTypeChange("used")}
              aria-pressed={listingType === "used"}
              className={categoryButtonClass(listingType === "used")}
            >
              {text.used} {categoryLabel}
            </button>

            <button
              type="button"
              onClick={() => handleListingTypeChange("new")}
              aria-pressed={listingType === "new"}
              className={categoryButtonClass(listingType === "new")}
            >
              {text.new} {categoryLabel}
            </button>
          </div>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="p-5 md:p-7">
          {/* Main Search */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2 lg:col-span-2">
              <label
                htmlFor="vehicle-keyword"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]"
              >
                <Search size={15} className="text-[var(--accent)]" />
                {text.search} {categoryLabel}
              </label>

              <input
                id="vehicle-keyword"
                type="search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder={text.searchBy}
                className={inputClass}
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="group flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-bold text-[var(--accent-foreground)] shadow-lg shadow-[var(--accent)]/10 transition hover:-translate-y-0.5 hover:opacity-90 hover:shadow-xl active:translate-y-0"
              >
                <Search
                  size={18}
                  className="transition-transform group-hover:scale-110"
                />
                {text.search} {listingType === "new" ? text.new : text.used}{" "}
                {categoryLabel}
              </button>
            </div>
          </div>

          {/* Advanced Filters */}
          <div className="mt-5">
            <div
              className={`flex items-center justify-between gap-3 rounded-xl border p-4 transition-colors duration-300 ${
                showAdvancedFilters
                  ? "border-[var(--accent)] bg-[var(--accent)]/5"
                  : "border-[var(--border)] bg-[var(--background)]"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                  <SlidersHorizontal size={19} />
                </span>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-[var(--text)]">
                      {text.advancedFilters}
                    </h3>

                    {activeFilterCount > 0 && (
                      <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 text-[10px] font-bold text-[var(--accent-foreground)]">
                        {activeFilterCount} {text.active}
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {text.brandLocationPrice}
                  </p>
                </div>
              </div>

              <ChevronDown
                size={20}
                className={`shrink-0 text-[var(--muted)] transition-transform duration-300 ${
                  showAdvancedFilters ? "rotate-180" : ""
                }`}
              />
            </div>

            <AnimatePresence initial={false}>
              {showAdvancedFilters && (
                <motion.div
                  id="advanced-vehicle-filters"
                  key="advanced-vehicle-filters"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    duration: 0.3,
                    ease: "easeInOut",
                  }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5">
                    {/* Panel Heading */}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-[var(--text)]">
                          {text.refineSearch}
                        </h4>

                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {text.choosePreferences} {categoryLabel.toLowerCase()}
                          .
                        </p>
                      </div>

                      {hasFilters && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/20 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-500/10"
                        >
                          <RotateCcw size={13} />
                          {text.clearAll}
                        </button>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {/* Brand */}
                      <div>
                        <label
                          htmlFor="vehicle-brand"
                          className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]"
                        >
                          <Tag size={15} className="text-[var(--accent)]" />
                          {text.selectBrand}
                        </label>

                        <select
                          id="vehicle-brand"
                          value={brand}
                          onChange={(event) => setBrand(event.target.value)}
                          className={selectClass}
                        >
                          <option value="">{text.allBrands}</option>

                          {brands.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* District */}
                      <div>
                        <label
                          htmlFor="vehicle-district"
                          className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]"
                        >
                          <MapPin size={15} className="text-[var(--accent)]" />
                          {text.district}
                        </label>

                        <select
                          id="vehicle-district"
                          value={district}
                          onChange={(event) =>
                            handleDistrictChange(event.target.value)
                          }
                          className={selectClass}
                        >
                          <option value="">{text.allDistricts}</option>

                          {districts.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* City */}
                      <div>
                        <label
                          htmlFor="vehicle-city"
                          className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]"
                        >
                          <Building2
                            size={15}
                            className="text-[var(--accent)]"
                          />
                          {text.city}
                        </label>

                        <select
                          id="vehicle-city"
                          value={city}
                          onChange={(event) =>
                            handleCityChange(event.target.value)
                          }
                          disabled={!district || cities.length === 0}
                          className={selectClass}
                        >
                          <option value="">{text.allCities}</option>

                          {cities.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Area */}
                      <div>
                        <label
                          htmlFor="vehicle-area"
                          className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]"
                        >
                          <LocateFixed
                            size={15}
                            className="text-[var(--accent)]"
                          />
                          {text.area}
                        </label>

                        <select
                          id="vehicle-area"
                          value={area}
                          onChange={(event) => setArea(event.target.value)}
                          disabled={!city || areas.length === 0}
                          className={selectClass}
                        >
                          <option value="">{text.allAreas}</option>

                          {areas.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Budget */}
                      <div>
                        <label
                          htmlFor="vehicle-budget"
                          className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]"
                        >
                          <Banknote
                            size={15}
                            className="text-[var(--accent)]"
                          />
                          {text.priceRange}
                        </label>

                        <select
                          id="vehicle-budget"
                          value={budget}
                          onChange={(event) => setBudget(event.target.value)}
                          className={selectClass}
                        >
                          <option value="">{text.anyBudget}</option>

                          {budgetOptions.map((option) => (
                            <option
                              key={option.label}
                              value={`${option.min}-${option.max}`}
                            >
                              {getBudgetLabel(option.label, isBn)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Selected Filter Chips */}
                    {activeFilterCount > 0 && (
                      <div className="mt-5 border-t border-[var(--border)] pt-4">
                        <p className="mb-3 text-xs font-semibold text-[var(--muted)]">
                          {text.activeFilters}
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {brand && (
                            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-3 py-1.5 text-xs font-medium text-[var(--text)]">
                              {brand}
                              <button
                                type="button"
                                aria-label={text.removeBrand}
                                onClick={() => setBrand("")}
                                className="text-[var(--muted)] transition hover:text-red-500"
                              >
                                <X size={13} />
                              </button>
                            </span>
                          )}

                          {district && (
                            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-3 py-1.5 text-xs font-medium text-[var(--text)]">
                              {district}
                              <button
                                type="button"
                                aria-label={text.removeDistrict}
                                onClick={() => {
                                  setDistrict("");
                                  setCity("");
                                  setArea("");
                                }}
                                className="text-[var(--muted)] transition hover:text-red-500"
                              >
                                <X size={13} />
                              </button>
                            </span>
                          )}

                          {city && (
                            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-3 py-1.5 text-xs font-medium text-[var(--text)]">
                              {city}
                              <button
                                type="button"
                                aria-label={text.removeCity}
                                onClick={() => {
                                  setCity("");
                                  setArea("");
                                }}
                                className="text-[var(--muted)] transition hover:text-red-500"
                              >
                                <X size={13} />
                              </button>
                            </span>
                          )}

                          {area && (
                            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-3 py-1.5 text-xs font-medium text-[var(--text)]">
                              {area}
                              <button
                                type="button"
                                aria-label={text.removeArea}
                                onClick={() => setArea("")}
                                className="text-[var(--muted)] transition hover:text-red-500"
                              >
                                <X size={13} />
                              </button>
                            </span>
                          )}

                          {budget && (
                            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-3 py-1.5 text-xs font-medium text-[var(--text)]">
                              {getBudgetLabel(
                                budgetOptions.find(
                                  (option) =>
                                    `${option.min}-${option.max}` === budget,
                                )?.label ?? "",
                                isBn,
                              ) || text.selectedBudget}

                              <button
                                type="button"
                                aria-label={text.removePrice}
                                onClick={() => setBudget("")}
                                className="text-[var(--muted)] transition hover:text-red-500"
                              >
                                <X size={13} />
                              </button>
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
            <p className="text-xs text-[var(--muted)]">
              {text.searchingIn}{" "}
              <span className="font-bold text-[var(--text)]">
                {listingType === "new" ? text.new : text.used} {categoryLabel}{" "}
                {text.marketplaceSuffix}
              </span>
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--muted)] transition hover:bg-[var(--background)] hover:text-[var(--accent)]"
              >
                <RotateCcw size={14} />
                {text.clearFilters}
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

export default CarSearch;
