import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import { usedCars as demoUsedCars } from "../../../data/usedCars";
import { newCars as demoNewCars } from "../../../data/newCars";
import { demoMotorcycles } from "../../../data/motorcycles";
import { demoBicycles } from "../../../data/bicycles";

import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";

import { useUsedCarStore } from "../../../store/usedCarStore";
import { useNewCarStore } from "../../../store/newCarStore";
import { useMotorcycleStore } from "../../../store/motorcycleStore";
import { useBicycleStore } from "../../../store/bicycleStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";

import { useLanguage } from "../../../i18n/useLanguage";

import type { UsedCar } from "../../../types/usedCar";
import type { NewCar } from "../../../types/newCar";
import type { Motorcycle } from "../../../types/motorcycle";
import type { Bicycle } from "../../../types/bicycle";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type MarketplaceType = "new" | "used";

interface CategoryCount {
  name: string;
  newCount: number;
  usedCount: number;
  totalCount: number;
  icon: string;
}

interface CategoryItem {
  label: string;
  count: number;
  href: string;
}

interface CategorySection {
  key: string;
  title: string;
  description: string;
  categories: CategoryCount[];
  newLabel: string;
  usedLabel: string;
  newPath: string;
  usedPath: string;
  queryParam: string;
  emptyLabel: string;
}

// --------------------------------------------------
// MARKETPLACE DISCOVERY
// --------------------------------------------------

const marketplaceCategories = [
  {
    key: "cars",
    nameKey: "vehicle.cars",
    descriptionKey: "home.exploreCars",
    icon: "🚘",
    links: [
      { labelKey: "vehicle.newCar", to: "/new-cars" },
      { labelKey: "vehicle.usedCar", to: "/cars" },
    ],
  },
  {
    key: "motorcycles",
    nameKey: "vehicle.motorcycles",
    descriptionKey: "home.exploreMotorcycles",
    icon: "🏍️",
    links: [
      { labelKey: "vehicle.newMotorcycle", to: "/new-motorcycles" },
      { labelKey: "vehicle.usedMotorcycle", to: "/motorcycles" },
    ],
  },
  {
    key: "bicycles",
    nameKey: "vehicle.bicycles",
    descriptionKey: "home.exploreBicycles",
    icon: "🚲",
    links: [
      { labelKey: "vehicle.newBicycle", to: "/new-bicycles" },
      { labelKey: "vehicle.usedBicycle", to: "/bicycles" },
    ],
  },
  {
    key: "parts",
    nameKey: "parts.title",
    descriptionKey: "home.exploreParts",
    icon: "🔧",
    links: [
      { labelKey: "parts.engineMechanical", to: "/parts/car" },
      { labelKey: "parts.safetyGear", to: "/parts/motorcycle" },
      { labelKey: "parts.bicycleComponents", to: "/parts/bicycle" },
    ],
  },
  {
    key: "services",
    nameKey: "service.title",
    descriptionKey: "home.exploreServices",
    icon: "🛠️",
    links: [{ labelKey: "service.services", to: "/services" }],
  },
] as const;

// --------------------------------------------------
// CATEGORY ICONS
// --------------------------------------------------

const carCategoryIcons: Record<string, string> = {
  sedan: "🚘",
  suv: "🚙",
  hatchback: "🚗",
  coupe: "🏎️",
  convertible: "🚗",
  pickup: "🛻",
  mpv: "🚐",
  crossover: "🚙",
};

const motorcycleCategoryIcons: Record<string, string> = {
  petrol: "🏍️",
  electric: "⚡",
  hybrid: "🔋",
};

const bicycleCategoryIcons: Record<string, string> = {
  mountain: "🚵",
  road: "🚴",
  hybrid: "🚲",
  city: "🚲",
  bmx: "🚴",
  folding: "🚲",
  electric: "⚡",
  gravel: "🚵",
  touring: "🚴",
  kids: "🚲",
  other: "🚲",
};

// --------------------------------------------------
// CATEGORY LABELS
// --------------------------------------------------

const banglaCategoryLabels: Record<string, string> = {
  sedan: "সেডান",
  suv: "এসইউভি",
  hatchback: "হ্যাচব্যাক",
  coupe: "কুপ",
  convertible: "কনভার্টিবল",
  pickup: "পিকআপ",
  mpv: "এমপিভি",
  crossover: "ক্রসওভার",

  petrol: "পেট্রোল",
  electric: "ইলেকট্রিক",
  hybrid: "হাইব্রিড",

  mountain: "মাউন্টেন",
  road: "রোড",
  city: "সিটি",
  bmx: "বিএমএক্স",
  folding: "ফোল্ডিং",
  gravel: "গ্রাভেল",
  touring: "ট্যুরিং",
  kids: "শিশুদের",
  other: "অন্যান্য",
};

const englishCategoryLabels: Record<string, string> = {
  sedan: "Sedan",
  suv: "SUV",
  hatchback: "Hatchback",
  coupe: "Coupe",
  convertible: "Convertible",
  pickup: "Pickup",
  mpv: "MPV",
  crossover: "Crossover",

  petrol: "Petrol",
  electric: "Electric",
  hybrid: "Hybrid",

  mountain: "Mountain",
  road: "Road",
  city: "City",
  bmx: "BMX",
  folding: "Folding",
  gravel: "Gravel",
  touring: "Touring",
  kids: "Kids",
  other: "Other",
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const normalizeCategory = (value?: string): string =>
  value?.trim().replace(/\s+/g, " ") ?? "";

const getCategoryKey = (value: string): string =>
  normalizeCategory(value).toLowerCase();

function getLocalizedCategoryName(
  value: string,
  language: "en" | "bn",
): string {
  const key = getCategoryKey(value);

  if (language === "bn") {
    return banglaCategoryLabels[key] ?? value;
  }

  return englishCategoryLabels[key] ?? value;
}

function createCategoryCounts<T>(
  items: T[],
  getCategory: (item: T) => string | undefined,
  marketplace: MarketplaceType,
  icons: Record<string, string>,
): CategoryCount[] {
  const categoryMap = new Map<
    string,
    {
      name: string;
      newCount: number;
      usedCount: number;
    }
  >();

  items.forEach((item) => {
    const name = normalizeCategory(getCategory(item));

    if (!name) return;

    const key = getCategoryKey(name);
    const existing = categoryMap.get(key);

    if (existing) {
      if (marketplace === "new") {
        existing.newCount += 1;
      } else {
        existing.usedCount += 1;
      }

      return;
    }

    categoryMap.set(key, {
      name,
      newCount: marketplace === "new" ? 1 : 0,
      usedCount: marketplace === "used" ? 1 : 0,
    });
  });

  return Array.from(categoryMap.values())
    .map((category) => {
      const key = getCategoryKey(category.name);

      return {
        ...category,
        totalCount: category.newCount + category.usedCount,
        icon: icons[key] ?? "🚘",
      };
    })
    .sort(
      (a, b) => b.totalCount - a.totalCount || a.name.localeCompare(b.name),
    );
}

function mergeBySlug<T extends { id: string; slug: string }>(
  demoItems: T[],
  storeItems: T[],
): Map<string, T> {
  const result = new Map<string, T>();

  demoItems.forEach((item) => {
    if (item.slug) {
      result.set(item.slug, item);
    }
  });

  storeItems.forEach((item) => {
    if (item.slug) {
      result.set(item.slug, item);
    }
  });

  return result;
}

function createIdAndSlugSets<T extends { id: string; slug: string }>(
  items: T[],
) {
  return {
    ids: new Set(items.map((item) => item.id)),
    slugs: new Set(items.map((item) => item.slug)),
  };
}

function isDemoInventory<T extends { id: string; slug: string }>(
  item: T,
  demoIds: Set<string>,
  demoSlugs: Set<string>,
): boolean {
  return demoIds.has(item.id) || demoSlugs.has(item.slug);
}

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

function CarCategories() {
  const { t, language } = useLanguage();

  // ----------------------------------------------
  // CAR STORES
  // ----------------------------------------------

  const storeUsedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  // ----------------------------------------------
  // MOTORCYCLE STORES
  // ----------------------------------------------

  const storeMotorcycles = useMotorcycleStore((state) => state.motorcycles);

  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  // ----------------------------------------------
  // BICYCLE STORES
  // ----------------------------------------------

  const storeBicycles = useBicycleStore((state) => state.bicycles);

  const deletedBicycles = useBicycleStore((state) => state.deletedBicycles);

  // ----------------------------------------------
  // AUTH STORES
  // ----------------------------------------------

  const dealers = useDealerAuthStore((state) => state.dealers);

  const customers = useCustomerAuthStore((state) => state.customers);

  // ----------------------------------------------
  // DEMO IDENTIFIERS
  // ----------------------------------------------

  const motorcycleDemoIdentifiers = useMemo(
    () => createIdAndSlugSets(demoMotorcycles),
    [],
  );

  const bicycleDemoIdentifiers = useMemo(
    () => createIdAndSlugSets(demoBicycles),
    [],
  );

  // ----------------------------------------------
  // CAR CATEGORIES
  // ----------------------------------------------

  const carCategories = useMemo(() => {
    const deletedUsedCarIds = new Set(
      deletedUsedCars.map((item) => item.car.id),
    );

    const deletedUsedCarSlugs = new Set(
      deletedUsedCars.map((item) => item.car.slug),
    );

    const deletedNewCarIds = new Set(deletedNewCars.map((item) => item.car.id));

    const deletedNewCarSlugs = new Set(
      deletedNewCars.map((item) => item.car.slug),
    );

    const usedCarMap = mergeBySlug<UsedCar>(demoUsedCars, storeUsedCars);

    const newCarMap = mergeBySlug<NewCar>(demoNewCars, storeNewCars);

    const registeredNewCarIds = new Set(storeNewCars.map((car) => car.id));

    const registeredNewCarSlugs = new Set(storeNewCars.map((car) => car.slug));

    const publicNewCars: NewCar[] = [];
    const publicUsedCars: UsedCar[] = [];

    newCarMap.forEach((car) => {
      if (
        deletedNewCarIds.has(car.id) ||
        deletedNewCarSlugs.has(car.slug) ||
        car.status !== "available" ||
        !Number.isFinite(car.stock) ||
        car.stock <= 0
      ) {
        return;
      }

      const isRegisteredInventory =
        registeredNewCarIds.has(car.id) || registeredNewCarSlugs.has(car.slug);

      if (isRegisteredInventory) {
        if (!car.dealerId) return;

        const dealer = dealers.find((item) => item.id === car.dealerId);

        if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
          return;
        }
      }

      publicNewCars.push(car);
    });

    usedCarMap.forEach((car) => {
      if (
        deletedUsedCarIds.has(car.id) ||
        deletedUsedCarSlugs.has(car.slug) ||
        car.status !== "available"
      ) {
        return;
      }

      publicUsedCars.push(car);
    });

    return createCategoryCounts(
      [
        ...publicNewCars.map((car) => ({
          bodyType: car.bodyType,
          marketplace: "new" as const,
        })),
        ...publicUsedCars.map((car) => ({
          bodyType: car.bodyType,
          marketplace: "used" as const,
        })),
      ],
      (item) => item.bodyType,
      "new",
      carCategoryIcons,
    ).map((category) => {
      const newCount = publicNewCars.filter(
        (car) => getCategoryKey(car.bodyType) === getCategoryKey(category.name),
      ).length;

      const usedCount = publicUsedCars.filter(
        (car) => getCategoryKey(car.bodyType) === getCategoryKey(category.name),
      ).length;

      return {
        ...category,
        newCount,
        usedCount,
        totalCount: newCount + usedCount,
      };
    });
  }, [storeUsedCars, deletedUsedCars, storeNewCars, deletedNewCars, dealers]);

  // ----------------------------------------------
  // MOTORCYCLE PUBLIC ELIGIBILITY
  // ----------------------------------------------

  const isPublicMotorcycle = (
    motorcycle: Motorcycle,
    marketplace: MarketplaceType,
  ): boolean => {
    if (
      motorcycle.listingType !== marketplace ||
      motorcycle.listingStatus !== "active" ||
      motorcycle.status !== "available" ||
      !Number.isInteger(motorcycle.stock) ||
      motorcycle.stock <= 0
    ) {
      return false;
    }

    const isDemo = isDemoInventory(
      motorcycle,
      motorcycleDemoIdentifiers.ids,
      motorcycleDemoIdentifiers.slugs,
    );

    if (isDemo) {
      return true;
    }

    if (marketplace === "new") {
      if (
        motorcycle.sellerType !== "dealer" &&
        motorcycle.sellerType !== "showroom"
      ) {
        return false;
      }

      const dealer = dealers.find((item) => item.id === motorcycle.sellerId);

      if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
        return false;
      }

      if (motorcycle.sellerType === "showroom") {
        return dealer.registrationCategory === "registered-showroom";
      }

      return dealer.registrationCategory === "authorized-dealer";
    }

    if (motorcycle.sellerType === "individual") {
      const customer = customers.find(
        (item) => item.id === motorcycle.sellerId,
      );

      return Boolean(customer && customer.accountStatus === "active");
    }

    if (motorcycle.sellerType === "dealer") {
      const dealer = dealers.find((item) => item.id === motorcycle.sellerId);

      return Boolean(
        dealer &&
        dealer.registrationCategory === "authorized-dealer" &&
        isDealerEligibleForPublicListings(dealer),
      );
    }

    return false;
  };

  // ----------------------------------------------
  // MOTORCYCLE CATEGORIES
  // ----------------------------------------------

  const motorcycleCategories = useMemo(() => {
    const deletedIds = new Set(
      deletedMotorcycles.map((item) => item.motorcycle.id),
    );

    const deletedSlugs = new Set(
      deletedMotorcycles.map((item) => item.motorcycle.slug),
    );

    const motorcycleMap = mergeBySlug<Motorcycle>(
      demoMotorcycles,
      storeMotorcycles,
    );

    const publicNew: Motorcycle[] = [];
    const publicUsed: Motorcycle[] = [];

    motorcycleMap.forEach((motorcycle) => {
      if (deletedIds.has(motorcycle.id) || deletedSlugs.has(motorcycle.slug)) {
        return;
      }

      if (motorcycle.listingType === "new") {
        if (isPublicMotorcycle(motorcycle, "new")) {
          publicNew.push(motorcycle);
        }
      } else if (isPublicMotorcycle(motorcycle, "used")) {
        publicUsed.push(motorcycle);
      }
    });

    const categories = createCategoryCounts(
      [
        ...publicNew.map((motorcycle) => ({
          fuel: motorcycle.fuel,
          marketplace: "new" as const,
        })),
        ...publicUsed.map((motorcycle) => ({
          fuel: motorcycle.fuel,
          marketplace: "used" as const,
        })),
      ],
      (item) => item.fuel,
      "new",
      motorcycleCategoryIcons,
    );

    return categories.map((category) => {
      const newCount = publicNew.filter(
        (motorcycle) =>
          getCategoryKey(motorcycle.fuel) === getCategoryKey(category.name),
      ).length;

      const usedCount = publicUsed.filter(
        (motorcycle) =>
          getCategoryKey(motorcycle.fuel) === getCategoryKey(category.name),
      ).length;

      return {
        ...category,
        newCount,
        usedCount,
        totalCount: newCount + usedCount,
      };
    });
  }, [
    storeMotorcycles,
    deletedMotorcycles,
    dealers,
    customers,
    motorcycleDemoIdentifiers,
  ]);

  // ----------------------------------------------
  // BICYCLE PUBLIC ELIGIBILITY
  // ----------------------------------------------

  const isPublicBicycle = (
    bicycle: Bicycle,
    marketplace: MarketplaceType,
  ): boolean => {
    if (
      bicycle.listingType !== marketplace ||
      bicycle.listingStatus !== "active" ||
      bicycle.status !== "available" ||
      !Number.isInteger(bicycle.stock) ||
      bicycle.stock <= 0
    ) {
      return false;
    }

    const isDemo = isDemoInventory(
      bicycle,
      bicycleDemoIdentifiers.ids,
      bicycleDemoIdentifiers.slugs,
    );

    if (isDemo) {
      return true;
    }

    if (marketplace === "new") {
      if (
        bicycle.sellerType !== "dealer" &&
        bicycle.sellerType !== "showroom"
      ) {
        return false;
      }

      const dealer = dealers.find((item) => item.id === bicycle.sellerId);

      if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
        return false;
      }

      if (bicycle.sellerType === "showroom") {
        return dealer.registrationCategory === "registered-showroom";
      }

      return dealer.registrationCategory === "authorized-dealer";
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
  };

  // ----------------------------------------------
  // BICYCLE CATEGORIES
  // ----------------------------------------------

  const bicycleCategories = useMemo(() => {
    const deletedIds = new Set(deletedBicycles.map((item) => item.bicycle.id));

    const deletedSlugs = new Set(
      deletedBicycles.map((item) => item.bicycle.slug),
    );

    const bicycleMap = mergeBySlug<Bicycle>(demoBicycles, storeBicycles);

    const publicNew: Bicycle[] = [];
    const publicUsed: Bicycle[] = [];

    bicycleMap.forEach((bicycle) => {
      if (deletedIds.has(bicycle.id) || deletedSlugs.has(bicycle.slug)) {
        return;
      }

      if (bicycle.listingType === "new") {
        if (isPublicBicycle(bicycle, "new")) {
          publicNew.push(bicycle);
        }
      } else if (isPublicBicycle(bicycle, "used")) {
        publicUsed.push(bicycle);
      }
    });

    const categories = createCategoryCounts(
      [
        ...publicNew.map((bicycle) => ({
          bicycleType: bicycle.bicycleType,
          marketplace: "new" as const,
        })),
        ...publicUsed.map((bicycle) => ({
          bicycleType: bicycle.bicycleType,
          marketplace: "used" as const,
        })),
      ],
      (item) => item.bicycleType,
      "new",
      bicycleCategoryIcons,
    );

    return categories.map((category) => {
      const newCount = publicNew.filter(
        (bicycle) =>
          getCategoryKey(bicycle.bicycleType) === getCategoryKey(category.name),
      ).length;

      const usedCount = publicUsed.filter(
        (bicycle) =>
          getCategoryKey(bicycle.bicycleType) === getCategoryKey(category.name),
      ).length;

      return {
        ...category,
        newCount,
        usedCount,
        totalCount: newCount + usedCount,
      };
    });
  }, [
    storeBicycles,
    deletedBicycles,
    dealers,
    customers,
    bicycleDemoIdentifiers,
  ]);

  // ----------------------------------------------
  // CATEGORY SECTIONS
  // ----------------------------------------------

  const categorySections: CategorySection[] = [
    {
      key: "cars",
      title: t("vehicle.cars"),
      description: t("vehicle.bodyType"),
      categories: carCategories,
      newLabel: t("vehicle.newCar"),
      usedLabel: t("vehicle.usedCar"),
      newPath: "/new-cars",
      usedPath: "/cars",
      queryParam: "bodyType",
      emptyLabel: t("common.noData"),
    },
    {
      key: "motorcycles",
      title: t("vehicle.motorcycles"),
      description: t("vehicle.motorcycles"),
      categories: motorcycleCategories,
      newLabel: t("vehicle.newMotorcycle"),
      usedLabel: t("vehicle.usedMotorcycle"),
      newPath: "/new-motorcycles",
      usedPath: "/motorcycles",
      queryParam: "fuel",
      emptyLabel: t("common.noData"),
    },
    {
      key: "bicycles",
      title: t("vehicle.bicycles"),
      description: t("vehicle.bicycles"),
      categories: bicycleCategories,
      newLabel: t("vehicle.newBicycle"),
      usedLabel: t("vehicle.usedBicycle"),
      newPath: "/new-bicycles",
      usedPath: "/bicycles",
      queryParam: "bicycleType",
      emptyLabel: t("common.noData"),
    },
  ];

  // ----------------------------------------------
  // CATEGORY CARD
  // ----------------------------------------------

  const renderCategoryCard = (
    category: CategoryCount,
    section: CategorySection,
  ) => {
    const localizedName = getLocalizedCategoryName(category.name, language);

    const newHref = `${section.newPath}?${section.queryParam}=${encodeURIComponent(category.name)}`;
    const usedHref = `${section.usedPath}?${section.queryParam}=${encodeURIComponent(category.name)}`;

    return (
      <article
        key={getCategoryKey(category.name)}
        className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]"
      >
        <div className="flex items-center justify-between">
          <span aria-hidden="true" className="text-4xl">
            {category.icon}
          </span>

          <ArrowUpRight
            size={21}
            className="text-[var(--muted)] transition group-hover:text-[var(--accent)]"
          />
        </div>

        <h3 className="mt-6 font-heading text-xl font-bold text-[var(--text)]">
          {localizedName}
        </h3>

        <div className="mt-5 border-t border-[var(--border)] pt-4">
          <p className="text-xs font-medium text-[var(--muted)]">
            {t("home.availableVehicles")}
          </p>

          <p className="mt-1 font-heading text-2xl font-extrabold text-[var(--text)]">
            {category.totalCount}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link
            to={newHref}
            aria-label={`${section.newLabel} - ${localizedName}`}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 transition hover:border-[var(--accent)] hover:bg-[var(--accent)]/5"
          >
            <span className="block text-xs font-semibold text-[var(--muted)]">
              {section.newLabel}
            </span>

            <span className="mt-1 flex items-center justify-between font-heading text-lg font-bold text-[var(--text)]">
              {category.newCount}

              <ArrowUpRight size={16} className="text-[var(--accent)]" />
            </span>
          </Link>

          <Link
            to={usedHref}
            aria-label={`${section.usedLabel} - ${localizedName}`}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 transition hover:border-[var(--accent)] hover:bg-[var(--accent)]/5"
          >
            <span className="block text-xs font-semibold text-[var(--muted)]">
              {section.usedLabel}
            </span>

            <span className="mt-1 flex items-center justify-between font-heading text-lg font-bold text-[var(--text)]">
              {category.usedCount}

              <ArrowUpRight size={16} className="text-[var(--accent)]" />
            </span>
          </Link>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -right-8 h-28 w-28 rounded-full bg-[var(--accent)]/5 blur-2xl transition group-hover:bg-[var(--accent)]/15"
        />
      </article>
    );
  };

  // ----------------------------------------------
  // RENDER
  // ----------------------------------------------

  return (
    <section className="px-5 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Marketplace Discovery */}

        <div className="mb-16">
          <div className="mb-10">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              {t("home.exploreMarketplace")}
            </span>

            <h2 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text)] md:text-4xl">
              {t("home.exploreMarketplace")}
            </h2>

            <p className="mt-3 text-sm text-[var(--muted)]">
              {t("home.marketplaceDescription")}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {marketplaceCategories.map((category) => (
              <article
                key={category.key}
                className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]"
              >
                <div className="flex items-center justify-between">
                  <span aria-hidden="true" className="text-4xl">
                    {category.icon}
                  </span>

                  <ArrowUpRight
                    size={21}
                    className="text-[var(--muted)] transition group-hover:text-[var(--accent)]"
                  />
                </div>

                <h3 className="mt-5 font-heading text-xl font-bold text-[var(--text)]">
                  {t(category.nameKey)}
                </h3>

                <p className="mt-3 min-h-10 text-sm text-[var(--muted)]">
                  {t(category.descriptionKey)}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {category.links.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:bg-[var(--accent)]/5"
                    >
                      {t(link.labelKey)}

                      <ArrowUpRight
                        size={14}
                        className="text-[var(--accent)]"
                      />
                    </Link>
                  ))}
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -right-8 h-28 w-28 rounded-full bg-[var(--accent)]/5 blur-2xl transition group-hover:bg-[var(--accent)]/15"
                />
              </article>
            ))}
          </div>
        </div>

        {/* Vehicle Categories */}

        <div className="space-y-20">
          {categorySections.map((section) => (
            <div key={section.key}>
              <div className="mb-10">
                <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
                  {section.title}
                </span>

                <h2 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text)] md:text-4xl">
                  {t("home.popularCategories")}
                </h2>

                <p className="mt-3 text-sm text-[var(--muted)]">
                  {section.description}
                </p>
              </div>

              {section.categories.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {section.categories.map((category) =>
                    renderCategoryCard(category, section),
                  )}
                </div>
              ) : (
                <p className="py-10 text-center text-sm text-[var(--muted)]">
                  {section.emptyLabel}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CarCategories;
