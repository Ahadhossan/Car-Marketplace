import { useMemo } from "react";
import { ArrowRight, Bike, CarFront, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import { newCars as demoNewCars } from "../../../data/newCars";
import { usedCars as demoUsedCars } from "../../../data/usedCars";
import { demoMotorcycles } from "../../../data/motorcycles";
import { demoBicycles } from "../../../data/bicycles";

import { useLanguage } from "../../../i18n/useLanguage";

import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";

import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useMotorcycleStore } from "../../../store/motorcycleStore";
import { useBicycleStore } from "../../../store/bicycleStore";

import type { NewCar } from "../../../types/newCar";
import type { UsedCar } from "../../../types/usedCar";
import type { Motorcycle } from "../../../types/motorcycle";
import type { Bicycle } from "../../../types/bicycle";

interface BrandSummary {
  name: string;
  newCarCount: number;
  usedCarCount: number;
  newMotorcycleCount: number;
  usedMotorcycleCount: number;
  newBicycleCount: number;
  usedBicycleCount: number;
  totalCount: number;
  logo: string;
}

type VehicleCategory =
  | "newCar"
  | "usedCar"
  | "newMotorcycle"
  | "usedMotorcycle"
  | "newBicycle"
  | "usedBicycle";

const translations = {
  en: {
    eyebrow: "Explore by Manufacturer",
    titleStart: "Popular",
    titleHighlight: "Brands",
    description:
      "Explore available cars, motorcycles and bicycles from leading brands. Find the right vehicle from manufacturers you know and trust.",
    cars: "Cars",
    motorcycles: "Motorcycles",
    bicycles: "Bicycles",
    new: "New",
    used: "Used",
    explore: "Explore",
    vehicle: "Vehicle",
    vehicles: "Vehicles",
    available: "Available",
    noBrands: "No Brands Available",
    emptyDescription:
      "Popular brands will appear here when vehicles become available.",
    exploreVehicles: "Explore Vehicles",
    bottomNote:
      "Discover new and used cars, motorcycles and bicycles from popular manufacturers.",
  },
  bn: {
    eyebrow: "প্রস্তুতকারক অনুযায়ী খুঁজুন",
    titleStart: "জনপ্রিয়",
    titleHighlight: "ব্র্যান্ড",
    description:
      "জনপ্রিয় ব্র্যান্ডের গাড়ি, মোটরসাইকেল ও সাইকেল দেখুন। আপনার পছন্দের প্রস্তুতকারকের যানবাহন খুঁজে নিন।",
    cars: "গাড়ি",
    motorcycles: "মোটরসাইকেল",
    bicycles: "সাইকেল",
    new: "নতুন",
    used: "পুরাতন",
    explore: "দেখুন",
    vehicle: "টি যানবাহন",
    vehicles: "টি যানবাহন",
    available: "পাওয়া যাচ্ছে",
    noBrands: "কোনো ব্র্যান্ড পাওয়া যায়নি",
    emptyDescription:
      "যানবাহনের listing পাওয়া গেলে জনপ্রিয় ব্র্যান্ডগুলো এখানে দেখা যাবে।",
    exploreVehicles: "যানবাহন দেখুন",
    bottomNote:
      "জনপ্রিয় প্রস্তুতকারকদের নতুন ও পুরাতন গাড়ি, মোটরসাইকেল ও সাইকেল খুঁজুন।",
  },
} as const;

function PopularBrands() {
  const { language } = useLanguage();
  const t = translations[language === "bn" ? "bn" : "en"];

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

  const popularBrands = useMemo<BrandSummary[]>(() => {
    const brandMap = new Map<string, BrandSummary>();

    const addBrand = (brand: string, category: VehicleCategory) => {
      const name = brand.trim();
      if (!name) return;

      const key = name.toLowerCase();

      if (!brandMap.has(key)) {
        brandMap.set(key, {
          name,
          newCarCount: 0,
          usedCarCount: 0,
          newMotorcycleCount: 0,
          usedMotorcycleCount: 0,
          newBicycleCount: 0,
          usedBicycleCount: 0,
          totalCount: 0,
          logo: name.charAt(0).toUpperCase(),
        });
      }

      const summary = brandMap.get(key)!;

      switch (category) {
        case "newCar":
          summary.newCarCount += 1;
          break;
        case "usedCar":
          summary.usedCarCount += 1;
          break;
        case "newMotorcycle":
          summary.newMotorcycleCount += 1;
          break;
        case "usedMotorcycle":
          summary.usedMotorcycleCount += 1;
          break;
        case "newBicycle":
          summary.newBicycleCount += 1;
          break;
        case "usedBicycle":
          summary.usedBicycleCount += 1;
          break;
      }

      summary.totalCount += 1;
    };

    const isDeleted = (
      id: string,
      slug: string,
      deletedIds: Set<string>,
      deletedSlugs: Set<string>,
    ) => deletedIds.has(id) || deletedSlugs.has(slug.toLowerCase());

    const dealerIsEligible = (
      sellerId: string | undefined,
      registrationCategory: "authorized-dealer" | "registered-showroom",
    ) => {
      if (!sellerId) return false;

      const dealer = dealers.find((item) => item.id === sellerId);

      return Boolean(
        dealer &&
        dealer.registrationCategory === registrationCategory &&
        isDealerEligibleForPublicListings(dealer),
      );
    };

    // ------------------------------------------------
    // DELETED IDENTIFIERS
    // ------------------------------------------------

    const deletedNewCarIds = new Set(deletedNewCars.map((item) => item.car.id));
    const deletedNewCarSlugs = new Set(
      deletedNewCars.map((item) => item.car.slug.toLowerCase()),
    );

    const deletedUsedCarIds = new Set(
      deletedUsedCars.map((item) => item.car.id),
    );
    const deletedUsedCarSlugs = new Set(
      deletedUsedCars.map((item) => item.car.slug.toLowerCase()),
    );

    const deletedMotorcycleIds = new Set(
      deletedMotorcycles.map((item) => item.motorcycle.id),
    );
    const deletedMotorcycleSlugs = new Set(
      deletedMotorcycles.map((item) => item.motorcycle.slug.toLowerCase()),
    );

    const deletedBicycleIds = new Set(
      deletedBicycles.map((item) => item.bicycle.id),
    );
    const deletedBicycleSlugs = new Set(
      deletedBicycles.map((item) => item.bicycle.slug.toLowerCase()),
    );

    // ------------------------------------------------
    // DEMO IDENTIFIERS
    // ------------------------------------------------

    const demoNewMotorcycleIds = new Set(
      demoMotorcycles
        .filter((item) => item.listingType === "new")
        .map((item) => item.id),
    );
    const demoNewMotorcycleSlugs = new Set(
      demoMotorcycles
        .filter((item) => item.listingType === "new")
        .map((item) => item.slug.toLowerCase()),
    );

    const demoUsedMotorcycleIds = new Set(
      demoMotorcycles
        .filter((item) => item.listingType === "used")
        .map((item) => item.id),
    );
    const demoUsedMotorcycleSlugs = new Set(
      demoMotorcycles
        .filter((item) => item.listingType === "used")
        .map((item) => item.slug.toLowerCase()),
    );

    const demoNewBicycleIds = new Set(
      demoBicycles
        .filter((item) => item.listingType === "new")
        .map((item) => item.id),
    );
    const demoNewBicycleSlugs = new Set(
      demoBicycles
        .filter((item) => item.listingType === "new")
        .map((item) => item.slug.toLowerCase()),
    );

    const demoUsedBicycleIds = new Set(
      demoBicycles
        .filter((item) => item.listingType === "used")
        .map((item) => item.id),
    );
    const demoUsedBicycleSlugs = new Set(
      demoBicycles
        .filter((item) => item.listingType === "used")
        .map((item) => item.slug.toLowerCase()),
    );

    // ------------------------------------------------
    // NEW CARS
    // ------------------------------------------------

    const newCarMap = new Map<string, NewCar>();

    demoNewCars.forEach((car) => {
      if (car.slug) newCarMap.set(car.slug.toLowerCase(), car);
    });

    storeNewCars.forEach((car) => {
      if (car.slug) newCarMap.set(car.slug.toLowerCase(), car);
    });

    const registeredNewCarIds = new Set(storeNewCars.map((car) => car.id));
    const registeredNewCarSlugs = new Set(
      storeNewCars.map((car) => car.slug.toLowerCase()),
    );

    newCarMap.forEach((car) => {
      const slug = car.slug.toLowerCase();

      if (
        isDeleted(car.id, slug, deletedNewCarIds, deletedNewCarSlugs) ||
        car.status !== "available" ||
        !Number.isFinite(car.stock) ||
        car.stock <= 0
      ) {
        return;
      }

      const isRegistered =
        registeredNewCarIds.has(car.id) || registeredNewCarSlugs.has(slug);

      if (isRegistered) {
        if (
          !car.dealerId ||
          !dealerIsEligible(car.dealerId, "authorized-dealer")
        ) {
          return;
        }
      }

      addBrand(car.brand, "newCar");
    });

    // ------------------------------------------------
    // USED CARS
    // ------------------------------------------------

    const usedCarMap = new Map<string, UsedCar>();

    demoUsedCars.forEach((car) => {
      if (car.slug) usedCarMap.set(car.slug.toLowerCase(), car);
    });

    storeUsedCars.forEach((car) => {
      if (car.slug) usedCarMap.set(car.slug.toLowerCase(), car);
    });

    const registeredUsedCarIds = new Set(storeUsedCars.map((car) => car.id));
    const registeredUsedCarSlugs = new Set(
      storeUsedCars.map((car) => car.slug.toLowerCase()),
    );

    usedCarMap.forEach((car) => {
      const slug = car.slug.toLowerCase();

      if (
        isDeleted(car.id, slug, deletedUsedCarIds, deletedUsedCarSlugs) ||
        car.status !== "available"
      ) {
        return;
      }

      const isRegistered =
        registeredUsedCarIds.has(car.id) || registeredUsedCarSlugs.has(slug);

      if (isRegistered) {
        if (car.sellerType === "individual") {
          addBrand(car.brand, "usedCar");
          return;
        }

        if (
          car.sellerType !== "dealer" ||
          !dealerIsEligible(car.sellerId, "authorized-dealer")
        ) {
          return;
        }
      }

      addBrand(car.brand, "usedCar");
    });

    // ------------------------------------------------
    // MOTORCYCLES
    // ------------------------------------------------

    const motorcycleMap = new Map<string, Motorcycle>();

    demoMotorcycles.forEach((motorcycle) => {
      motorcycleMap.set(motorcycle.slug.toLowerCase(), motorcycle);
    });

    storeMotorcycles.forEach((motorcycle) => {
      motorcycleMap.set(motorcycle.slug.toLowerCase(), motorcycle);
    });

    motorcycleMap.forEach((motorcycle) => {
      const slug = motorcycle.slug.toLowerCase();
      const isNew = motorcycle.listingType === "new";

      if (
        motorcycle.status !== "available" ||
        motorcycle.listingStatus !== "active" ||
        !Number.isFinite(motorcycle.stock) ||
        motorcycle.stock <= 0 ||
        isDeleted(
          motorcycle.id,
          slug,
          deletedMotorcycleIds,
          deletedMotorcycleSlugs,
        )
      ) {
        return;
      }

      const isDemo = isNew
        ? demoNewMotorcycleIds.has(motorcycle.id) ||
          demoNewMotorcycleSlugs.has(slug)
        : demoUsedMotorcycleIds.has(motorcycle.id) ||
          demoUsedMotorcycleSlugs.has(slug);

      if (!isDemo) {
        if (isNew) {
          if (
            motorcycle.sellerType === "dealer" &&
            !dealerIsEligible(motorcycle.sellerId, "authorized-dealer")
          ) {
            return;
          }

          if (
            motorcycle.sellerType === "showroom" &&
            !dealerIsEligible(motorcycle.sellerId, "registered-showroom")
          ) {
            return;
          }

          if (
            motorcycle.sellerType !== "dealer" &&
            motorcycle.sellerType !== "showroom"
          ) {
            return;
          }
        } else {
          if (motorcycle.sellerType === "individual") {
            // Individual Customer used listings are public.
          } else if (
            motorcycle.sellerType === "dealer" &&
            dealerIsEligible(motorcycle.sellerId, "authorized-dealer")
          ) {
            // Eligible Authorized Dealer.
          } else {
            return;
          }
        }
      }

      addBrand(motorcycle.brand, isNew ? "newMotorcycle" : "usedMotorcycle");
    });

    // ------------------------------------------------
    // BICYCLES
    // ------------------------------------------------

    const bicycleMap = new Map<string, Bicycle>();

    demoBicycles.forEach((bicycle) => {
      bicycleMap.set(bicycle.slug.toLowerCase(), bicycle);
    });

    storeBicycles.forEach((bicycle) => {
      bicycleMap.set(bicycle.slug.toLowerCase(), bicycle);
    });

    bicycleMap.forEach((bicycle) => {
      const slug = bicycle.slug.toLowerCase();
      const isNew = bicycle.listingType === "new";

      if (
        bicycle.status !== "available" ||
        bicycle.listingStatus !== "active" ||
        !Number.isFinite(bicycle.stock) ||
        bicycle.stock <= 0 ||
        isDeleted(bicycle.id, slug, deletedBicycleIds, deletedBicycleSlugs)
      ) {
        return;
      }

      const isDemo = isNew
        ? demoNewBicycleIds.has(bicycle.id) || demoNewBicycleSlugs.has(slug)
        : demoUsedBicycleIds.has(bicycle.id) || demoUsedBicycleSlugs.has(slug);

      if (!isDemo) {
        if (isNew) {
          if (
            bicycle.sellerType === "dealer" &&
            !dealerIsEligible(bicycle.sellerId, "authorized-dealer")
          ) {
            return;
          }

          if (
            bicycle.sellerType === "showroom" &&
            !dealerIsEligible(bicycle.sellerId, "registered-showroom")
          ) {
            return;
          }

          if (
            bicycle.sellerType !== "dealer" &&
            bicycle.sellerType !== "showroom"
          ) {
            return;
          }
        } else {
          if (bicycle.sellerType === "individual") {
            // Individual Customer used listings are public.
          } else if (
            bicycle.sellerType === "dealer" &&
            dealerIsEligible(bicycle.sellerId, "authorized-dealer")
          ) {
            // Eligible Authorized Dealer.
          } else {
            return;
          }
        }
      }

      addBrand(bicycle.brand, isNew ? "newBicycle" : "usedBicycle");
    });

    // ------------------------------------------------
    // FINAL RESULT
    // ------------------------------------------------

    return Array.from(brandMap.values())
      .sort(
        (a, b) => b.totalCount - a.totalCount || a.name.localeCompare(b.name),
      )
      .slice(0, 6);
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
  ]);

  const categoryLinks = [
    {
      key: "newCar",
      category: t.cars,
      type: t.new,
      path: "/new-cars",
      countKey: "newCarCount",
    },
    {
      key: "usedCar",
      category: t.cars,
      type: t.used,
      path: "/cars",
      countKey: "usedCarCount",
    },
    {
      key: "newMotorcycle",
      category: t.motorcycles,
      type: t.new,
      path: "/new-motorcycles",
      countKey: "newMotorcycleCount",
    },
    {
      key: "usedMotorcycle",
      category: t.motorcycles,
      type: t.used,
      path: "/motorcycles",
      countKey: "usedMotorcycleCount",
    },
    {
      key: "newBicycle",
      category: t.bicycles,
      type: t.new,
      path: "/new-bicycles",
      countKey: "newBicycleCount",
    },
    {
      key: "usedBicycle",
      category: t.bicycles,
      type: t.used,
      path: "/bicycles",
      countKey: "usedBicycleCount",
    },
  ] as const;

  return (
    <section className="relative isolate overflow-hidden border-y border-[var(--border)] bg-[var(--surface)] px-5 py-20 lg:px-8">
      {/* Background Decorations */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-10 -z-10 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-[110px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-[110px]"
      />

      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-12 flex flex-col items-center text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-4 py-2">
            <Sparkles size={14} className="text-[var(--accent)]" />

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
              {t.eyebrow}
            </span>
          </div>

          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl">
            {t.titleStart}{" "}
            <span className="text-[var(--accent)]">{t.titleHighlight}</span>
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] sm:text-base">
            {t.description}
          </p>
        </div>

        {/* Brand Grid */}
        {popularBrands.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {popularBrands.map((brand) => (
              <div
                key={brand.name.toLowerCase()}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/50 hover:shadow-xl hover:shadow-black/5"
              >
                {/* Hover Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[var(--accent)]/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />

                {/* Brand Header */}
                <div className="relative flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-all duration-300 group-hover:border-[var(--accent)]/30 group-hover:bg-[var(--accent)]">
                    <span className="font-heading text-3xl font-extrabold text-[var(--text)] transition-colors group-hover:text-[var(--accent-foreground)]">
                      {brand.logo}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-lg font-extrabold text-[var(--text)] transition-colors group-hover:text-[var(--accent)]">
                      {brand.name}
                    </h3>

                    <p className="mt-1 text-xs font-medium text-[var(--muted)]">
                      {brand.totalCount}{" "}
                      {brand.totalCount === 1 ? t.vehicle : t.vehicles}{" "}
                      {t.available}
                    </p>
                  </div>
                </div>

                {/* Category Inventory */}
                <div className="relative mt-5 space-y-4">
                  {[
                    {
                      title: t.cars,
                      icon: CarFront,
                      items: categoryLinks.slice(0, 2),
                    },
                    {
                      title: t.motorcycles,
                      icon: Bike,
                      items: categoryLinks.slice(2, 4),
                    },
                    {
                      title: t.bicycles,
                      icon: Bike,
                      items: categoryLinks.slice(4, 6),
                    },
                  ].map((group) => {
                    const Icon = group.icon;

                    const availableItems = group.items.filter(
                      (item) => brand[item.countKey] > 0,
                    );

                    if (availableItems.length === 0) return null;

                    return (
                      <div
                        key={group.title}
                        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3"
                      >
                        <div className="mb-3 flex items-center gap-2">
                          <Icon size={15} className="text-[var(--accent)]" />

                          <span className="text-xs font-bold text-[var(--text)]">
                            {group.title}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          {availableItems.map((item) => (
                            <Link
                              key={item.key}
                              to={`${item.path}?brand=${encodeURIComponent(brand.name)}`}
                              aria-label={`${t.explore} ${brand.name} ${item.type} ${item.category}`}
                              className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-xs transition-all hover:border-[var(--accent)] hover:text-[var(--accent)]"
                            >
                              <span className="min-w-0">
                                <span className="block font-semibold text-[var(--muted)]">
                                  {item.type}
                                </span>
                              </span>

                              <span className="flex shrink-0 items-center gap-1 font-bold text-[var(--text)]">
                                {brand[item.countKey]}
                                <ArrowRight size={12} />
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--background)] px-6 py-14 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent)]/10">
              <CarFront size={30} className="text-[var(--accent)]" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-[var(--text)]">
              {t.noBrands}
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              {t.emptyDescription}
            </p>

            <Link
              to="/new-cars"
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)] transition hover:gap-3"
            >
              {t.exploreVehicles}
              <ArrowRight size={16} />
            </Link>
          </div>
        )}

        {/* Bottom Note */}
        {popularBrands.length > 0 && (
          <div className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-[var(--muted)]">
            <CarFront size={15} className="text-[var(--accent)]" />

            {t.bottomNote}
          </div>
        )}
      </div>
    </section>
  );
}

export default PopularBrands;
