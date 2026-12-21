import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Bike, CarFront, MapPin, Tag } from "lucide-react";

import { newCars as demoNewCars } from "../../../data/newCars";
import { usedCars as demoUsedCars } from "../../../data/usedCars";
import { demoMotorcycles } from "../../../data/motorcycles";
import { demoBicycles } from "../../../data/bicycles";

import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useMotorcycleStore } from "../../../store/motorcycleStore";
import { useBicycleStore } from "../../../store/bicycleStore";

import type { NewCar } from "../../../types/newCar";
import type { UsedCar } from "../../../types/usedCar";
import type { Motorcycle } from "../../../types/motorcycle";
import type { Bicycle as BicycleListing } from "../../../types/bicycle";

import { useLanguage } from "../../../i18n/useLanguage";

type Marketplace = "cars" | "motorcycles" | "bicycles";
type ListingCondition = "new" | "used";
type SearchType = "brand" | "district";

type SearchableListing = {
  id: string;
  slug: string;
  brand?: string;
  location?: string;
  district?: string;
  listingType?: string;
  listingStatus?: string;
  status?: string;
  stock?: number;
  sellerId?: string;
  sellerType?: string;
  dealerId?: string;
};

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

interface MarketplaceConfig {
  title: string;
  description: string;
  icon: Marketplace;
  link: string;
  searches: MarketplaceSearches;
}

const MAX_BRANDS = 4;
const MAX_LOCATIONS = 3;

const translations = {
  en: {
    explore: "Explore Marketplace",
    heading: "Popular Searches",
    description:
      "Explore available vehicles by brand and location across Bangladesh.",
    popularBrands: "Popular Brands",
    popularLocations: "Popular Locations",
    exploreLabel: "Explore",
    usedCars: "Used Cars",
    newCars: "New Cars",
    usedMotorcycles: "Used Motorcycles",
    newMotorcycles: "New Motorcycles",
    usedBicycles: "Used Bicycles",
    newBicycles: "New Bicycles",
    usedCarsDescription:
      "Explore available pre-owned cars by brand and district.",
    newCarsDescription:
      "Discover available new cars from eligible dealers and showrooms.",
    usedMotorcyclesDescription:
      "Explore available used motorcycles by brand and district.",
    newMotorcyclesDescription:
      "Discover new motorcycles from eligible dealers and showrooms.",
    usedBicyclesDescription:
      "Explore available used bicycles by brand and district.",
    newBicyclesDescription:
      "Discover new bicycles from eligible dealers and showrooms.",
  },
  bn: {
    explore: "মার্কেটপ্লেস ঘুরে দেখুন",
    heading: "জনপ্রিয় সার্চ",
    description:
      "বাংলাদেশজুড়ে ব্র্যান্ড ও অবস্থান অনুযায়ী গাড়ি এবং অন্যান্য যানবাহন খুঁজুন।",
    popularBrands: "জনপ্রিয় ব্র্যান্ড",
    popularLocations: "জনপ্রিয় অবস্থান",
    exploreLabel: "ঘুরে দেখুন",
    usedCars: "ব্যবহৃত গাড়ি",
    newCars: "নতুন গাড়ি",
    usedMotorcycles: "ব্যবহৃত মোটরসাইকেল",
    newMotorcycles: "নতুন মোটরসাইকেল",
    usedBicycles: "ব্যবহৃত সাইকেল",
    newBicycles: "নতুন সাইকেল",
    usedCarsDescription: "ব্র্যান্ড ও জেলা অনুযায়ী ব্যবহৃত গাড়ি খুঁজুন।",
    newCarsDescription: "অনুমোদিত ডিলার ও শোরুমের নতুন গাড়ি দেখুন।",
    usedMotorcyclesDescription:
      "ব্র্যান্ড ও জেলা অনুযায়ী ব্যবহৃত মোটরসাইকেল খুঁজুন।",
    newMotorcyclesDescription:
      "অনুমোদিত ডিলার ও শোরুমের নতুন মোটরসাইকেল দেখুন।",
    usedBicyclesDescription: "ব্র্যান্ড ও জেলা অনুযায়ী ব্যবহৃত সাইকেল খুঁজুন।",
    newBicyclesDescription: "অনুমোদিত ডিলার ও শোরুমের নতুন সাইকেল দেখুন।",
  },
} as const;

function normalize(value: string | undefined): string {
  return value?.trim().toLowerCase() ?? "";
}

function getDistrict(item: SearchableListing): string {
  const record = item as SearchableListing & {
    locationDetails?: {
      district?: string;
    };
  };

  return (
    record.district?.trim() ||
    record.locationDetails?.district?.trim() ||
    record.location?.trim() ||
    ""
  );
}

function getBasePath(
  marketplace: Marketplace,
  condition: ListingCondition,
): string {
  if (marketplace === "cars") {
    return condition === "new" ? "/new-cars" : "/cars";
  }

  if (marketplace === "motorcycles") {
    return condition === "new" ? "/new-motorcycles" : "/motorcycles";
  }

  return condition === "new" ? "/new-bicycles" : "/bicycles";
}

function buildSearchUrl(
  marketplace: Marketplace,
  condition: ListingCondition,
  filters: SearchFilters,
): string {
  const params = new URLSearchParams();

  if (filters.brand) {
    params.set("brand", filters.brand);
  }

  if (filters.district) {
    params.set("district", filters.district);

    // Keep legacy location compatibility for the New Cars page.
    if (marketplace === "cars" && condition === "new") {
      params.set("location", filters.district);
    }
  }

  const basePath = getBasePath(marketplace, condition);
  const query = params.toString();

  return query ? `${basePath}?${query}` : basePath;
}

function buildSearchItems(
  items: SearchableListing[],
  marketplace: Marketplace,
  condition: ListingCondition,
  type: SearchType,
  limit: number,
): SearchItem[] {
  const counts = new Map<string, { label: string; count: number }>();

  items.forEach((item) => {
    const label =
      type === "brand" ? (item.brand?.trim() ?? "") : getDistrict(item);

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
        condition,
        type === "brand" ? { brand: label } : { district: label },
      ),
    }));
}

function buildMarketplaceSearches(
  items: SearchableListing[],
  marketplace: Marketplace,
  condition: ListingCondition,
): MarketplaceSearches {
  return {
    brands: buildSearchItems(
      items,
      marketplace,
      condition,
      "brand",
      MAX_BRANDS,
    ),
    locations: buildSearchItems(
      items,
      marketplace,
      condition,
      "district",
      MAX_LOCATIONS,
    ),
  };
}

function mergeBySlug<T extends SearchableListing>(
  demoItems: T[],
  storeItems: T[],
): T[] {
  const itemMap = new Map<string, T>();

  [...demoItems, ...storeItems].forEach((item) => {
    if (item.slug) {
      itemMap.set(item.slug, item);
    }
  });

  return Array.from(itemMap.values());
}

function isAvailableNewCar(car: NewCar): boolean {
  return car.status === "available" && Number(car.stock) > 0;
}

function isAvailableUsedCar(car: UsedCar): boolean {
  return car.status === "available";
}

function isAvailableTwoWheeler(item: SearchableListing): boolean {
  return (
    item.listingStatus === "active" &&
    item.status === "available" &&
    Number(item.stock) > 0
  );
}

function isEligibleTwoWheelerSeller(
  item: SearchableListing,
  condition: ListingCondition,
  demoIds: Set<string>,
  demoSlugs: Set<string>,
  dealers: ReturnType<typeof useDealerAuthStore.getState>["dealers"],
  customers: ReturnType<typeof useCustomerAuthStore.getState>["customers"],
): boolean {
  // Demo inventory is public and does not require a live seller account.
  if (demoIds.has(item.id) || demoSlugs.has(item.slug)) {
    return true;
  }

  const sellerId = item.sellerId;

  if (!sellerId) {
    return false;
  }

  if (condition === "used" && item.sellerType === "individual") {
    return customers.some(
      (customer) =>
        customer.id === sellerId && customer.accountStatus === "active",
    );
  }

  const dealer = dealers.find((entry) => entry.id === sellerId);

  if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
    return false;
  }

  if (condition === "new") {
    return (
      (item.sellerType === "dealer" &&
        dealer.registrationCategory === "authorized-dealer") ||
      (item.sellerType === "showroom" &&
        dealer.registrationCategory === "registered-showroom")
    );
  }

  return (
    item.sellerType === "dealer" &&
    dealer.registrationCategory === "authorized-dealer"
  );
}

function PopularSearches() {
  const { language } = useLanguage();
  const copy = language === "bn" ? translations.bn : translations.en;

  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const storeUsedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const storeMotorcycles = useMotorcycleStore((state) => state.motorcycles);
  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  const storeBicycles = useBicycleStore((state) => state.bicycles);
  const deletedBicycles = useBicycleStore((state) => state.deletedBicycles);

  const dealers = useDealerAuthStore((state) => state.dealers);
  const customers = useCustomerAuthStore((state) => state.customers);

  const demoNewCarIds = new Set(demoNewCars.map((car) => car.id));
  const demoNewCarSlugs = new Set(demoNewCars.map((car) => car.slug));

  const searches = useMemo(() => {
    // Cars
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

    const newCarMap = new Map<string, NewCar>();
    [...demoNewCars, ...storeNewCars].forEach((car) => {
      if (car.slug) newCarMap.set(car.slug, car);
    });

    const usedCarMap = new Map<string, UsedCar>();
    [...demoUsedCars, ...storeUsedCars].forEach((car) => {
      if (car.slug) usedCarMap.set(car.slug, car);
    });

    const availableNewCars = Array.from(newCarMap.values()).filter((car) => {
      if (
        deletedNewCarIds.has(car.id) ||
        deletedNewCarSlugs.has(car.slug) ||
        !isAvailableNewCar(car)
      ) {
        return false;
      }

      // Demo cars are publicly discoverable without dealer lookup.
      const isDemoCar =
        demoNewCarIds.has(car.id) || demoNewCarSlugs.has(car.slug);

      if (isDemoCar) return true;

      // Real dealer inventory must belong to an eligible dealer.
      const dealerId = car.dealerId;

      if (!dealerId) return false;

      const dealer = dealers.find((item) => item.id === dealerId);

      return Boolean(dealer && isDealerEligibleForPublicListings(dealer));
    });

    const availableUsedCars = Array.from(usedCarMap.values()).filter(
      (car) =>
        !deletedUsedCarIds.has(car.id) &&
        !deletedUsedCarSlugs.has(car.slug) &&
        isAvailableUsedCar(car),
    );

    // Motorcycles
    const deletedMotorcycleIds = new Set(
      deletedMotorcycles.map((item) => item.motorcycle.id),
    );
    const deletedMotorcycleSlugs = new Set(
      deletedMotorcycles.map((item) => item.motorcycle.slug),
    );

    const motorcycleDemoIds = new Set(demoMotorcycles.map((item) => item.id));
    const motorcycleDemoSlugs = new Set(
      demoMotorcycles.map((item) => item.slug),
    );

    const allMotorcycles = mergeBySlug(
      demoMotorcycles as Motorcycle[],
      storeMotorcycles as Motorcycle[],
    );

    const availableNewMotorcycles = allMotorcycles.filter((item) => {
      const listing = item as unknown as SearchableListing;

      return (
        listing.listingType === "new" &&
        !deletedMotorcycleIds.has(listing.id) &&
        !deletedMotorcycleSlugs.has(listing.slug) &&
        isAvailableTwoWheeler(listing) &&
        isEligibleTwoWheelerSeller(
          listing,
          "new",
          motorcycleDemoIds,
          motorcycleDemoSlugs,
          dealers,
          customers,
        )
      );
    });

    const availableUsedMotorcycles = allMotorcycles.filter((item) => {
      const listing = item as unknown as SearchableListing;

      return (
        listing.listingType === "used" &&
        !deletedMotorcycleIds.has(listing.id) &&
        !deletedMotorcycleSlugs.has(listing.slug) &&
        isAvailableTwoWheeler(listing) &&
        isEligibleTwoWheelerSeller(
          listing,
          "used",
          motorcycleDemoIds,
          motorcycleDemoSlugs,
          dealers,
          customers,
        )
      );
    });

    // Bicycles
    const deletedBicycleIds = new Set(
      deletedBicycles.map((item) => item.bicycle.id),
    );
    const deletedBicycleSlugs = new Set(
      deletedBicycles.map((item) => item.bicycle.slug),
    );

    const bicycleDemoIds = new Set(demoBicycles.map((item) => item.id));
    const bicycleDemoSlugs = new Set(demoBicycles.map((item) => item.slug));

    const allBicycles = mergeBySlug(
      demoBicycles as BicycleListing[],
      storeBicycles as BicycleListing[],
    );

    const availableNewBicycles = allBicycles.filter((item) => {
      const listing = item as unknown as SearchableListing;

      return (
        listing.listingType === "new" &&
        !deletedBicycleIds.has(listing.id) &&
        !deletedBicycleSlugs.has(listing.slug) &&
        isAvailableTwoWheeler(listing) &&
        isEligibleTwoWheelerSeller(
          listing,
          "new",
          bicycleDemoIds,
          bicycleDemoSlugs,
          dealers,
          customers,
        )
      );
    });

    const availableUsedBicycles = allBicycles.filter((item) => {
      const listing = item as unknown as SearchableListing;

      return (
        listing.listingType === "used" &&
        !deletedBicycleIds.has(listing.id) &&
        !deletedBicycleSlugs.has(listing.slug) &&
        isAvailableTwoWheeler(listing) &&
        isEligibleTwoWheelerSeller(
          listing,
          "used",
          bicycleDemoIds,
          bicycleDemoSlugs,
          dealers,
          customers,
        )
      );
    });

    return {
      newCars: buildMarketplaceSearches(availableNewCars, "cars", "new"),
      usedCars: buildMarketplaceSearches(availableUsedCars, "cars", "used"),
      newMotorcycles: buildMarketplaceSearches(
        availableNewMotorcycles as SearchableListing[],
        "motorcycles",
        "new",
      ),
      usedMotorcycles: buildMarketplaceSearches(
        availableUsedMotorcycles as SearchableListing[],
        "motorcycles",
        "used",
      ),
      newBicycles: buildMarketplaceSearches(
        availableNewBicycles as SearchableListing[],
        "bicycles",
        "new",
      ),
      usedBicycles: buildMarketplaceSearches(
        availableUsedBicycles as SearchableListing[],
        "bicycles",
        "used",
      ),
    };
  }, [
    storeNewCars,
    deletedNewCars,
    storeUsedCars,
    deletedUsedCars,
    storeMotorcycles,
    deletedMotorcycles,
    storeBicycles,
    deletedBicycles,
    dealers,
    customers,
  ]);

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

  const renderMarketplace = ({
    title,
    description,
    icon,
    link,
    searches: marketplaceSearches,
  }: MarketplaceConfig) => {
    const hasSearches =
      marketplaceSearches.brands.length > 0 ||
      marketplaceSearches.locations.length > 0;

    if (!hasSearches) return null;

    const Icon = icon === "cars" ? CarFront : Bike;

    return (
      <div
        key={`${icon}-${link}`}
        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6"
      >
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                <Icon size={19} />
              </span>

              <h3 className="text-lg font-bold text-[var(--text)]">{title}</h3>
            </div>

            <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
              {description}
            </p>
          </div>

          <Link
            to={link}
            aria-label={`${copy.exploreLabel} ${title}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ArrowUpRight size={18} />
          </Link>
        </div>

        <div className="space-y-6">
          {renderSearchGroup(
            copy.popularBrands,
            "brand",
            marketplaceSearches.brands,
          )}

          {renderSearchGroup(
            copy.popularLocations,
            "location",
            marketplaceSearches.locations,
          )}
        </div>
      </div>
    );
  };

  const marketplaceCards: MarketplaceConfig[] = [
    {
      title: copy.usedCars,
      description: copy.usedCarsDescription,
      icon: "cars",
      link: "/cars",
      searches: searches.usedCars,
    },
    {
      title: copy.newCars,
      description: copy.newCarsDescription,
      icon: "cars",
      link: "/new-cars",
      searches: searches.newCars,
    },
    {
      title: copy.usedMotorcycles,
      description: copy.usedMotorcyclesDescription,
      icon: "motorcycles",
      link: "/motorcycles",
      searches: searches.usedMotorcycles,
    },
    {
      title: copy.newMotorcycles,
      description: copy.newMotorcyclesDescription,
      icon: "motorcycles",
      link: "/new-motorcycles",
      searches: searches.newMotorcycles,
    },
    {
      title: copy.usedBicycles,
      description: copy.usedBicyclesDescription,
      icon: "bicycles",
      link: "/bicycles",
      searches: searches.usedBicycles,
    },
    {
      title: copy.newBicycles,
      description: copy.newBicyclesDescription,
      icon: "bicycles",
      link: "/new-bicycles",
      searches: searches.newBicycles,
    },
  ];

  const hasAnySearches = marketplaceCards.some(
    (card) =>
      card.searches.brands.length > 0 || card.searches.locations.length > 0,
  );

  if (!hasAnySearches) return null;

  return (
    <section className="px-5 py-14 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--accent)]">
            {copy.explore}
          </span>

          <h2 className="mt-2 text-2xl font-bold text-[var(--text)] sm:text-3xl">
            {copy.heading}
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">
            {copy.description}
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {marketplaceCards.map((card) => renderMarketplace(card))}
        </div>
      </div>
    </section>
  );
}

export default PopularSearches;
