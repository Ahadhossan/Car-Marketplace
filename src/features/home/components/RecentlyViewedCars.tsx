import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CarFront, Clock3, MapPin } from "lucide-react";

import { newCars as demoNewCars } from "../../../data/newCars";
import { usedCars as demoUsedCars } from "../../../data/usedCars";

import { useLanguage } from "../../../i18n/useLanguage";

import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";

import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useRecentlyViewedStore } from "../../../store/recentlyViewedStore";

import type { NewCar } from "../../../types/newCar";
import type { UsedCar } from "../../../types/usedCar";

type RecentlyViewedItem = {
  slug: string;
  type: "new" | "used";
  viewedAt: string;
  car: NewCar | UsedCar;
};

const MAX_RECENTLY_VIEWED = 3;

const translations = {
  en: {
    eyebrow: "Your Browsing History",
    title: "Recently Viewed Cars",
    description:
      "Pick up where you left off and revisit cars you recently explored.",
    newCar: "New Car",
    usedCar: "Used Car",
    viewDetails: "View Details",
    bangladesh: "Bangladesh",
    viewVehicle: "View {title}",
  },
  bn: {
    eyebrow: "আপনার ব্রাউজিং ইতিহাস",
    title: "সম্প্রতি দেখা গাড়ি",
    description: "আগে যে গাড়িগুলো দেখেছেন, সেগুলো আবার সহজেই খুঁজে দেখুন।",
    newCar: "নতুন গাড়ি",
    usedCar: "ব্যবহৃত গাড়ি",
    viewDetails: "বিস্তারিত দেখুন",
    bangladesh: "বাংলাদেশ",
    viewVehicle: "{title} দেখুন",
  },
} as const;

const formatPrice = (price: number, language: "en" | "bn") =>
  `৳ ${new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en-BD").format(
    price,
  )}`;

const getViewedTimestamp = (value: string): number => {
  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
};

function RecentlyViewedCars() {
  const { language } = useLanguage();

  const currentLanguage = language === "bn" ? "bn" : "en";
  const t = translations[currentLanguage];

  const recentlyViewed = useRecentlyViewedStore(
    (state) => state.recentlyViewed,
  );

  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const storeUsedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const dealers = useDealerAuthStore((state) => state.dealers);

  const visibleCars = useMemo(() => {
    // --------------------------------------------------
    // 1. Deleted vehicle lookup.
    // --------------------------------------------------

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

    // --------------------------------------------------
    // 2. Merge demo and store New Cars.
    // Store data takes priority by slug.
    // --------------------------------------------------

    const newCarMap = new Map<string, NewCar>();

    demoNewCars.forEach((car) => {
      if (car.slug) {
        newCarMap.set(car.slug, car);
      }
    });

    storeNewCars.forEach((car) => {
      if (car.slug) {
        newCarMap.set(car.slug, car);
      }
    });

    // --------------------------------------------------
    // 3. Merge demo and store Used Cars.
    // Store data takes priority by slug.
    // --------------------------------------------------

    const usedCarMap = new Map<string, UsedCar>();

    demoUsedCars.forEach((car) => {
      if (car.slug) {
        usedCarMap.set(car.slug, car);
      }
    });

    storeUsedCars.forEach((car) => {
      if (car.slug) {
        usedCarMap.set(car.slug, car);
      }
    });

    // --------------------------------------------------
    // 4. Identify registered inventory.
    // --------------------------------------------------

    const registeredNewCarIds = new Set(storeNewCars.map((car) => car.id));

    const registeredNewCarSlugs = new Set(storeNewCars.map((car) => car.slug));

    const registeredUsedCarIds = new Set(storeUsedCars.map((car) => car.id));

    const registeredUsedCarSlugs = new Set(
      storeUsedCars.map((car) => car.slug),
    );

    // --------------------------------------------------
    // 5. Resolve and validate recently viewed vehicles.
    // --------------------------------------------------

    const resolvedCars: RecentlyViewedItem[] = [];

    recentlyViewed.forEach((item) => {
      if (!item.slug) return;

      const viewedTimestamp = getViewedTimestamp(item.viewedAt);

      // Invalid viewing dates are excluded.
      if (!viewedTimestamp) return;

      // ------------------------------------------------
      // New Cars
      // ------------------------------------------------

      if (item.type === "new") {
        const car = newCarMap.get(item.slug);

        if (!car) return;

        if (deletedNewCarIds.has(car.id) || deletedNewCarSlugs.has(car.slug)) {
          return;
        }

        if (
          car.status !== "available" ||
          !Number.isFinite(car.stock) ||
          car.stock <= 0
        ) {
          return;
        }

        if (!Number.isFinite(car.price) || car.price <= 0) {
          return;
        }

        // Registered inventory requires an eligible dealer.
        const isRegisteredInventory =
          registeredNewCarIds.has(car.id) ||
          registeredNewCarSlugs.has(car.slug);

        if (isRegisteredInventory) {
          if (!car.dealerId) return;

          const dealer = dealers.find(
            (dealerItem) => dealerItem.id === car.dealerId,
          );

          if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
            return;
          }
        }

        resolvedCars.push({
          ...item,
          car,
        });

        return;
      }

      // ------------------------------------------------
      // Used Cars
      // ------------------------------------------------

      if (item.type === "used") {
        const car = usedCarMap.get(item.slug);

        if (!car) return;

        if (
          deletedUsedCarIds.has(car.id) ||
          deletedUsedCarSlugs.has(car.slug)
        ) {
          return;
        }

        if (
          car.status !== "available" ||
          !Number.isFinite(car.price) ||
          car.price <= 0
        ) {
          return;
        }

        // Registered inventory requires seller eligibility.
        const isRegisteredInventory =
          registeredUsedCarIds.has(car.id) ||
          registeredUsedCarSlugs.has(car.slug);

        if (isRegisteredInventory) {
          // Individual customer listings are eligible.
          if (car.sellerType === "individual") {
            resolvedCars.push({
              ...item,
              car,
            });

            return;
          }

          // Only authorized dealers can publish used cars.
          if (car.sellerType !== "dealer" || !car.sellerId) {
            return;
          }

          const dealer = dealers.find(
            (dealerItem) => dealerItem.id === car.sellerId,
          );

          if (
            !dealer ||
            dealer.registrationCategory !== "authorized-dealer" ||
            !isDealerEligibleForPublicListings(dealer)
          ) {
            return;
          }
        }

        resolvedCars.push({
          ...item,
          car,
        });
      }
    });

    // --------------------------------------------------
    // 6. Sort by latest viewed date.
    // --------------------------------------------------

    return resolvedCars
      .sort(
        (a, b) =>
          getViewedTimestamp(b.viewedAt) - getViewedTimestamp(a.viewedAt),
      )
      .slice(0, MAX_RECENTLY_VIEWED);
  }, [
    recentlyViewed,
    storeNewCars,
    deletedNewCars,
    storeUsedCars,
    deletedUsedCars,
    dealers,
  ]);

  if (visibleCars.length === 0) return null;

  return (
    <section className="px-5 py-16 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">
            <Clock3 size={17} />
            <span>{t.eyebrow}</span>
          </div>

          <h2 className="text-2xl font-bold text-[var(--text)] sm:text-3xl">
            {t.title}
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">
            {t.description}
          </p>
        </div>

        {/* Recently Viewed Cars */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCars.map(({ slug, type, car }) => {
            const isNewCar = type === "new";

            const detailLink = isNewCar ? `/new-cars/${slug}` : `/cars/${slug}`;

            const year = isNewCar
              ? (car as NewCar).modelYear
              : (car as UsedCar).registrationYear;

            return (
              <article
                key={`${type}-${slug}`}
                className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Vehicle Image */}
                <Link
                  to={detailLink}
                  aria-label={t.viewVehicle.replace("{title}", car.title)}
                  className="relative block h-48 overflow-hidden bg-[var(--background)]"
                >
                  {car.images?.[0] ? (
                    <img
                      src={car.images[0]}
                      alt={car.title}
                      loading="lazy"
                      decoding="async"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <CarFront size={42} className="text-[var(--muted)]" />
                    </div>
                  )}

                  <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                    {isNewCar ? t.newCar : t.usedCar}
                  </span>
                </Link>

                {/* Vehicle Information */}
                <div className="p-4">
                  <h3 className="truncate text-base font-bold text-[var(--text)]">
                    {car.title}
                  </h3>

                  <p className="mt-2 text-lg font-bold text-[var(--accent)]">
                    {formatPrice(car.price, currentLanguage)}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                    <div className="flex min-w-0 items-center gap-2 text-xs text-[var(--muted)]">
                      <MapPin size={14} className="shrink-0" />

                      <span className="truncate">
                        {car.location || t.bangladesh}
                      </span>
                    </div>

                    <span className="shrink-0 text-xs text-[var(--muted)]">
                      {year}
                    </span>
                  </div>

                  {/* Details Link */}
                  <Link
                    to={detailLink}
                    className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {t.viewDetails}
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default RecentlyViewedCars;
