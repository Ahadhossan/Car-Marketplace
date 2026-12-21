import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bike } from "lucide-react";

import MotorcycleCard from "../../motorcycles/components/MotorcycleCard";
import { demoMotorcycles } from "../../../data/motorcycles";
import type { Motorcycle } from "../../../types/motorcycle";
import { useMotorcycleStore } from "../../../store/motorcycleStore";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useLanguage } from "../../../i18n/useLanguage";

const translations = {
  en: {
    title: "New Motorcycles",
    subtitle: "Explore the latest motorcycles from trusted dealers.",
    viewAll: "View All",
    empty: "No new motorcycles available right now.",
    shopNow: "Explore New Motorcycles",
  },
  bn: {
    title: "নতুন মোটরসাইকেল",
    subtitle: "বিশ্বস্ত ডিলারদের কাছ থেকে নতুন মোটরসাইকেল খুঁজে নিন।",
    viewAll: "সব দেখুন",
    empty: "এই মুহূর্তে কোনো নতুন মোটরসাইকেল পাওয়া যাচ্ছে না।",
    shopNow: "নতুন মোটরসাইকেল দেখুন",
  },
};

function getCreatedAtTimestamp(value: string): number {
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function FeaturedNewMotorcycles() {
  const { language } = useLanguage();
  const t = translations[language === "bn" ? "bn" : "en"];

  const motorcycles = useMotorcycleStore((state) => state.motorcycles);

  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  const dealers = useDealerAuthStore((state) => state.dealers);

  const featuredMotorcycles = useMemo(() => {
    const demoIds = new Set(demoMotorcycles.map((motorcycle) => motorcycle.id));

    const demoSlugs = new Set(
      demoMotorcycles.map((motorcycle) => motorcycle.slug),
    );

    const deletedIds = new Set(
      deletedMotorcycles.map(({ motorcycle }) => motorcycle.id),
    );

    const deletedSlugs = new Set(
      deletedMotorcycles.map(({ motorcycle }) => motorcycle.slug),
    );

    // Demo records are added first. Store records override matching slugs.
    const motorcycleMap = new Map<string, Motorcycle>();

    demoMotorcycles.forEach((motorcycle) => {
      motorcycleMap.set(motorcycle.slug, motorcycle);
    });

    motorcycles.forEach((motorcycle) => {
      motorcycleMap.set(motorcycle.slug, motorcycle);
    });

    return Array.from(motorcycleMap.values())
      .filter((motorcycle) => {
        if (motorcycle.listingType !== "new") return false;

        if (deletedIds.has(motorcycle.id)) return false;
        if (deletedSlugs.has(motorcycle.slug)) return false;

        if (motorcycle.status !== "available") return false;
        if (!Number.isInteger(motorcycle.stock) || motorcycle.stock <= 0) {
          return false;
        }

        const isDemo =
          demoIds.has(motorcycle.id) || demoSlugs.has(motorcycle.slug);

        // Demo inventory is public sample inventory.
        if (isDemo) return true;

        // Real inventory must be approved for public display.
        if (motorcycle.listingStatus !== "active") return false;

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

        // New motorcycles can be listed by authorized dealers
        // and registered showrooms.
        return (
          dealer.registrationCategory === "authorized-dealer" ||
          dealer.registrationCategory === "registered-showroom"
        );
      })
      .sort(
        (a, b) =>
          getCreatedAtTimestamp(b.createdAt) -
          getCreatedAtTimestamp(a.createdAt),
      )
      .slice(0, 3);
  }, [motorcycles, deletedMotorcycles, dealers]);

  return (
    <section className="py-10 sm:py-12">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-100 text-lime-700">
                <Bike size={19} />
              </span>

              <span className="text-xs font-semibold uppercase tracking-wider text-lime-700">
                AutoNest Marketplace
              </span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              {t.title}
            </h2>

            <p className="mt-1 text-sm text-gray-500 sm:text-base">
              {t.subtitle}
            </p>
          </div>

          <Link
            to="/new-motorcycles"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-lime-400 hover:bg-lime-50 hover:text-lime-800 sm:px-4"
          >
            <span>{t.viewAll}</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        {featuredMotorcycles.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredMotorcycles.map((motorcycle) => (
              <MotorcycleCard
                key={motorcycle.id}
                motorcycle={motorcycle}
                viewMode="grid"
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-12 text-center">
            <Bike className="mx-auto mb-3 text-gray-400" size={36} />

            <p className="text-sm text-gray-500">{t.empty}</p>

            <Link
              to="/new-motorcycles"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-lime-400 px-5 py-2.5 text-sm font-semibold text-gray-900 transition hover:bg-lime-500"
            >
              {t.shopNow}
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedNewMotorcycles;
