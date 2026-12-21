import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CarFront, Sparkles } from "lucide-react";

import { usedCars as demoUsedCars } from "../../../data/usedCars";
import { useUsedCarStore } from "../../../store/usedCarStore";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";

import type { UsedCar } from "../../../types/usedCar";
import CarCard from "./CarCard";
import { useLanguage } from "../../../i18n/useLanguage";

const MAX_FEATURED_CARS = 3;

function getCreatedAtTimestamp(date?: string): number {
  if (!date) return 0;

  const timestamp = new Date(date).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
}

const translations = {
  en: {
    badge: "Pre-Owned Collection",
    headingFirst: "Featured Used",
    headingSecond: "Cars",
    description:
      "Discover quality pre-owned vehicles from trusted individual sellers and authorized dealers across Bangladesh. Find your next car with confidence.",
    showing: "Showing",
    viewAll: "View All Cars",
    emptyTitle: "No Used Cars Available",
    emptyDescription:
      "We are always looking for quality vehicles. New listings will appear here as soon as they become available.",
    explore: "Explore Used Cars",
  },
  bn: {
    badge: "ব্যবহৃত গাড়ির কালেকশন",
    headingFirst: "নির্বাচিত ব্যবহৃত",
    headingSecond: "গাড়ি",
    description:
      "বাংলাদেশের বিশ্বস্ত ব্যক্তিগত বিক্রেতা ও অনুমোদিত ডিলারদের মানসম্মত ব্যবহৃত গাড়ি দেখুন। আত্মবিশ্বাসের সঙ্গে আপনার পরবর্তী গাড়িটি খুঁজে নিন।",
    showing: "দেখানো হচ্ছে",
    viewAll: "সব গাড়ি দেখুন",
    emptyTitle: "কোনো ব্যবহৃত গাড়ি পাওয়া যায়নি",
    emptyDescription:
      "আমরা সবসময় মানসম্মত গাড়ির তালিকা যুক্ত করছি। নতুন গাড়ির বিজ্ঞাপন পাওয়া গেলে এখানে দেখানো হবে।",
    explore: "ব্যবহৃত গাড়ি দেখুন",
  },
};

function FeaturedCars() {
  const { language } = useLanguage();
  const t = translations[language === "bn" ? "bn" : "en"];

  const storeCars = useUsedCarStore((state) => state.cars);
  const deletedCars = useUsedCarStore((state) => state.deletedCars);
  const dealers = useDealerAuthStore((state) => state.dealers);

  const featuredCars = useMemo(() => {
    const carMap = new Map<string, { car: UsedCar; isDemo: boolean }>();

    // Add static demo inventory.
    demoUsedCars.forEach((car) => {
      if (car.slug) {
        carMap.set(car.slug, {
          car,
          isDemo: true,
        });
      }
    });

    // Store records override demo records with the same slug.
    storeCars.forEach((car) => {
      if (car.slug) {
        carMap.set(car.slug, {
          car,
          isDemo: false,
        });
      }
    });

    // Exclude deleted IDs and slugs.
    const deletedCarIds = new Set(deletedCars.map((item) => item.car.id));

    const deletedCarSlugs = new Set(deletedCars.map((item) => item.car.slug));

    return Array.from(carMap.values())
      .filter(({ car, isDemo }) => {
        // Exclude deleted listings.
        if (deletedCarIds.has(car.id) || deletedCarSlugs.has(car.slug)) {
          return false;
        }

        // Only available listings are public.
        if (car.status !== "available") {
          return false;
        }

        // Static demo inventory remains publicly visible.
        if (isDemo) {
          return true;
        }

        // Individual customer listings are publicly eligible.
        if (car.sellerType === "individual") {
          return true;
        }

        // Dealer listings require an eligible authorized dealer.
        if (car.sellerType === "dealer") {
          const dealer = dealers.find((item) => item.id === car.sellerId);

          return Boolean(
            dealer &&
            dealer.registrationCategory === "authorized-dealer" &&
            isDealerEligibleForPublicListings(dealer),
          );
        }

        // Unknown seller types are not publicly displayed.
        return false;
      })
      .map(({ car }) => car)
      .sort(
        (a, b) =>
          getCreatedAtTimestamp(b.createdAt) -
          getCreatedAtTimestamp(a.createdAt),
      )
      .slice(0, MAX_FEATURED_CARS);
  }, [storeCars, deletedCars, dealers]);

  return (
    <section
      aria-labelledby="featured-used-cars-heading"
      className="relative isolate overflow-hidden px-5 py-20 lg:px-8"
    >
      {/* Background Decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-20 -z-10 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-[100px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-[100px]"
      />

      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            {/* Eyebrow */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-4 py-2">
              <Sparkles size={14} className="text-[var(--accent)]" />

              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                {t.badge}
              </span>
            </div>

            {/* Heading */}
            <h2
              id="featured-used-cars-heading"
              className="font-heading text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl"
            >
              {t.headingFirst}{" "}
              <span className="text-[var(--accent)]">{t.headingSecond}</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--muted)] sm:text-base">
              {t.description}
            </p>
          </div>

          {/* Header Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
              <CarFront size={17} className="text-[var(--accent)]" />

              <span className="text-sm font-semibold text-[var(--text)]">
                {t.showing} {featuredCars.length}
              </span>
            </div>

            <Link
              to="/cars"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-black shadow-lg shadow-[var(--accent)]/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[var(--accent)]/20"
            >
              {t.viewAll}

              <ArrowRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        {/* Used Cars Grid */}
        {featuredCars.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)]/70 px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent)]/10">
              <CarFront size={30} className="text-[var(--accent)]" />
            </div>

            <h3 className="mt-5 text-xl font-bold text-[var(--text)]">
              {t.emptyTitle}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
              {t.emptyDescription}
            </p>

            <Link
              to="/cars"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)] transition hover:gap-3"
            >
              {t.explore}
              <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedCars;
