import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bike, Sparkles } from "lucide-react";

import { demoUsedMotorcycles } from "../../../data/motorcycles";
import { useMotorcycleStore } from "../../../store/motorcycleStore";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";

import type { Motorcycle } from "../../../types/motorcycle";
import MotorcycleCard from "../../motorcycles/components/MotorcycleCard";
import { useLanguage } from "../../../i18n/useLanguage";

const MAX_FEATURED_MOTORCYCLES = 3;

function getCreatedAtTimestamp(date?: string): number {
  if (!date) return 0;

  const timestamp = new Date(date).getTime();

  return Number.isFinite(timestamp) ? timestamp : 0;
}

const translations = {
  en: {
    badge: "Pre-Owned Motorcycle Collection",
    headingFirst: "Featured Used",
    headingSecond: "Motorcycles",
    description:
      "Discover quality pre-owned motorcycles from trusted individual sellers and authorized dealers across Bangladesh. Find your next ride with confidence.",
    showing: "Showing",
    viewAll: "View All Motorcycles",
    emptyTitle: "No Used Motorcycles Available",
    emptyDescription:
      "We are always looking for quality motorcycles. New listings will appear here as soon as they become available.",
    explore: "Explore Used Motorcycles",
  },
  bn: {
    badge: "ব্যবহৃত মোটরসাইকেলের কালেকশন",
    headingFirst: "নির্বাচিত ব্যবহৃত",
    headingSecond: "মোটরসাইকেল",
    description:
      "বাংলাদেশের বিশ্বস্ত ব্যক্তিগত বিক্রেতা ও অনুমোদিত ডিলারদের মানসম্মত ব্যবহৃত মোটরসাইকেল দেখুন। আত্মবিশ্বাসের সঙ্গে আপনার পরবর্তী বাইকটি খুঁজে নিন।",
    showing: "দেখানো হচ্ছে",
    viewAll: "সব মোটরসাইকেল দেখুন",
    emptyTitle: "কোনো ব্যবহৃত মোটরসাইকেল পাওয়া যায়নি",
    emptyDescription:
      "আমরা সবসময় মানসম্মত মোটরসাইকেলের তালিকা যুক্ত করছি। নতুন বিজ্ঞাপন পাওয়া গেলে এখানে দেখানো হবে।",
    explore: "ব্যবহৃত মোটরসাইকেল দেখুন",
  },
};

function FeaturedUsedMotorcycles() {
  const { language } = useLanguage();
  const t = translations[language === "bn" ? "bn" : "en"];

  const storeMotorcycles = useMotorcycleStore((state) => state.motorcycles);

  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  const dealers = useDealerAuthStore((state) => state.dealers);

  const featuredMotorcycles = useMemo(() => {
    const motorcycleMap = new Map<
      string,
      { motorcycle: Motorcycle; isDemo: boolean }
    >();

    // Add static demo inventory.
    demoUsedMotorcycles.forEach((motorcycle) => {
      if (motorcycle.slug) {
        motorcycleMap.set(motorcycle.slug, {
          motorcycle,
          isDemo: true,
        });
      }
    });

    // Store records override demo records with the same slug.
    storeMotorcycles.forEach((motorcycle) => {
      if (motorcycle.slug && motorcycle.listingType === "used") {
        motorcycleMap.set(motorcycle.slug, {
          motorcycle,
          isDemo: demoUsedMotorcycles.some(
            (demo) =>
              demo.id === motorcycle.id || demo.slug === motorcycle.slug,
          ),
        });
      }
    });

    // Exclude deleted IDs and slugs.
    const deletedIds = new Set(
      deletedMotorcycles.map((item) => item.motorcycle.id),
    );

    const deletedSlugs = new Set(
      deletedMotorcycles.map((item) => item.motorcycle.slug),
    );

    return Array.from(motorcycleMap.values())
      .filter(({ motorcycle, isDemo }) => {
        if (
          deletedIds.has(motorcycle.id) ||
          deletedSlugs.has(motorcycle.slug)
        ) {
          return false;
        }

        if (motorcycle.listingType !== "used") {
          return false;
        }

        if (motorcycle.status !== "available") {
          return false;
        }

        if (!Number.isInteger(motorcycle.stock) || motorcycle.stock <= 0) {
          return false;
        }

        // Static demo inventory remains publicly visible.
        if (isDemo) {
          return true;
        }

        // Real inventory must be approved for public display.
        if (motorcycle.listingStatus !== "active") {
          return false;
        }

        // Individual customer listings are publicly eligible.
        if (motorcycle.sellerType === "individual") {
          return true;
        }

        // Used dealer listings require an eligible authorized dealer.
        if (motorcycle.sellerType === "dealer") {
          const dealer = dealers.find(
            (item) => item.id === motorcycle.sellerId,
          );

          return Boolean(
            dealer &&
            dealer.registrationCategory === "authorized-dealer" &&
            isDealerEligibleForPublicListings(dealer),
          );
        }

        // Showrooms cannot publish used motorcycles.
        return false;
      })
      .map(({ motorcycle }) => motorcycle)
      .sort(
        (a, b) =>
          getCreatedAtTimestamp(b.createdAt) -
          getCreatedAtTimestamp(a.createdAt),
      )
      .slice(0, MAX_FEATURED_MOTORCYCLES);
  }, [storeMotorcycles, deletedMotorcycles, dealers]);

  return (
    <section
      aria-labelledby="featured-used-motorcycles-heading"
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
              id="featured-used-motorcycles-heading"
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
              <Bike size={17} className="text-[var(--accent)]" />

              <span className="text-sm font-semibold text-[var(--text)]">
                {t.showing} {featuredMotorcycles.length}
              </span>
            </div>

            <Link
              to="/motorcycles"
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

        {/* Used Motorcycles Grid */}
        {featuredMotorcycles.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredMotorcycles.map((motorcycle) => (
              <MotorcycleCard
                key={motorcycle.id}
                motorcycle={motorcycle}
                viewMode="grid"
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)]/70 px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent)]/10">
              <Bike size={30} className="text-[var(--accent)]" />
            </div>

            <h3 className="mt-5 text-xl font-bold text-[var(--text)]">
              {t.emptyTitle}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
              {t.emptyDescription}
            </p>

            <Link
              to="/motorcycles"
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

export default FeaturedUsedMotorcycles;
