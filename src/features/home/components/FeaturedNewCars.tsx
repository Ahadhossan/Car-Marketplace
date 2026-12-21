import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CarFront, Sparkles } from "lucide-react";

import { newCars as demoNewCars } from "../../../data/newCars";

import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";

import type { NewCar } from "../../../types/newCar";
import NewCarCard from "../../new-cars/components/NewCarCard";
import { useLanguage } from "../../../i18n/useLanguage";

const MAX_FEATURED_CARS = 3;

function getCreatedAtTimestamp(date?: string): number {
  if (!date) return 0;

  const timestamp = new Date(date).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
}

const translations = {
  en: {
    badge: "Brand New Collection",
    headingFirst: "Discover Your",
    headingSecond: "Next New Car.",
    description:
      "Explore brand-new vehicles from authorized dealers and registered showrooms across Bangladesh. Find the perfect car for your next journey.",
    exploreAll: "Explore All New Cars",
    featured: "Featured New Cars",
    showing: "Showing",
    emptyTitle: "New Cars Coming Soon",
    emptyDescription:
      "We are preparing exciting new car collections. Check back soon to discover the latest vehicles from our dealers.",
    browse: "Browse New Cars",
    discoverMore: "Discover more new cars",
  },
  bn: {
    badge: "একদম নতুন গাড়ির কালেকশন",
    headingFirst: "খুঁজে নিন আপনার",
    headingSecond: "পরবর্তী নতুন গাড়ি।",
    description:
      "বাংলাদেশের অনুমোদিত ডিলার ও নিবন্ধিত শোরুমের নতুন গাড়িগুলো দেখুন। আপনার পরবর্তী যাত্রার জন্য পছন্দের গাড়িটি খুঁজে নিন।",
    exploreAll: "সব নতুন গাড়ি দেখুন",
    featured: "নির্বাচিত নতুন গাড়ি",
    showing: "দেখানো হচ্ছে",
    emptyTitle: "নতুন গাড়ি শীঘ্রই আসছে",
    emptyDescription:
      "আমরা নতুন গাড়ির আকর্ষণীয় কালেকশন প্রস্তুত করছি। ডিলারদের সর্বশেষ গাড়িগুলো দেখতে আবার ভিজিট করুন।",
    browse: "নতুন গাড়ি দেখুন",
    discoverMore: "আরও নতুন গাড়ি দেখুন",
  },
};

function FeaturedNewCars() {
  const { language } = useLanguage();
  const t = translations[language === "bn" ? "bn" : "en"];

  const storeCars = useNewCarStore((state) => state.cars);
  const deletedCars = useNewCarStore((state) => state.deletedCars);
  const dealers = useDealerAuthStore((state) => state.dealers);

  const featuredCars = useMemo(() => {
    const carMap = new Map<string, { car: NewCar; isDemo: boolean }>();

    // Add static demo inventory.
    demoNewCars.forEach((car) => {
      if (car.slug) {
        carMap.set(car.slug, {
          car,
          isDemo: true,
        });
      }
    });

    // Registered inventory overrides demo inventory by slug.
    // Store inventory must pass dealer eligibility checks.
    storeCars.forEach((car) => {
      if (car.slug) {
        carMap.set(car.slug, {
          car,
          isDemo: false,
        });
      }
    });

    // Exclude both deleted IDs and deleted slugs.
    const deletedCarIds = new Set(deletedCars.map((item) => item.car.id));

    const deletedCarSlugs = new Set(deletedCars.map((item) => item.car.slug));

    return Array.from(carMap.values())
      .filter(({ car, isDemo }) => {
        if (deletedCarIds.has(car.id) || deletedCarSlugs.has(car.slug)) {
          return false;
        }

        // Only available cars with positive stock.
        if (car.status !== "available" || Number(car.stock) <= 0) {
          return false;
        }

        // Demo inventory remains publicly visible.
        if (isDemo) {
          return true;
        }

        // Registered dealer inventory requires dealer eligibility.
        if (car.dealerId) {
          const dealer = dealers.find((item) => item.id === car.dealerId);

          return Boolean(dealer && isDealerEligibleForPublicListings(dealer));
        }

        return true;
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
      aria-labelledby="featured-new-cars-heading"
      className="relative overflow-hidden px-5 py-20 lg:px-8 lg:py-24"
    >
      {/* Decorative Background */}
      <div className="pointer-events-none absolute -right-40 top-10 h-96 w-96 rounded-full bg-[var(--accent)]/5 blur-[120px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:mb-12 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-4 py-2">
              <Sparkles size={15} className="text-[var(--accent)]" />

              <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[var(--accent)]">
                {t.badge}
              </span>
            </div>

            <h2
              id="featured-new-cars-heading"
              className="font-heading text-3xl font-extrabold leading-tight tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl"
            >
              {t.headingFirst}
              <span className="mt-1 block text-[var(--accent)]">
                {t.headingSecond}
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--muted)] sm:text-base">
              {t.description}
            </p>
          </div>

          {/* View All Button */}
          <Link
            to="/new-cars"
            className="group inline-flex w-fit shrink-0 items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3.5 text-sm font-bold text-[var(--text)] transition-all duration-300 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#101214]"
          >
            {t.exploreAll}

            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] text-[#101214] transition-colors group-hover:bg-[#101214]/10">
              <ArrowUpRight size={16} />
            </span>
          </Link>
        </div>

        {/* Collection Information */}
        <div className="mb-6 flex items-center justify-between border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-2">
            <CarFront size={17} className="text-[var(--accent)]" />

            <span className="text-sm font-bold text-[var(--text)]">
              {t.featured}
            </span>
          </div>

          <span className="rounded-full bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-bold text-[var(--muted)]">
            {t.showing} {featuredCars.length}
          </span>
        </div>

        {/* New Car Grid */}
        {featuredCars.length > 0 ? (
          <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCars.map((car) => (
              <NewCarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center sm:py-20">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[var(--accent)]/5 via-transparent to-transparent" />

            <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent)]/10 text-[var(--accent)]">
              <CarFront size={30} />
            </div>

            <div className="relative mx-auto mt-6 max-w-md">
              <h3 className="font-heading text-xl font-extrabold text-[var(--text)] sm:text-2xl">
                {t.emptyTitle}
              </h3>

              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                {t.emptyDescription}
              </p>

              <Link
                to="/new-cars"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[#101214] transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[var(--accent)]/20"
              >
                {t.browse}
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        )}

        {/* Bottom Navigation */}
        {featuredCars.length > 0 && (
          <div className="mt-9 flex justify-center">
            <Link
              to="/new-cars"
              className="group inline-flex items-center gap-2 text-sm font-bold text-[var(--muted)] transition hover:text-[var(--accent)]"
            >
              {t.discoverMore}

              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedNewCars;
