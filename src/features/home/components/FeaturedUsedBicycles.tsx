import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bike, MapPin, Sparkles } from "lucide-react";

import { demoUsedBicycles } from "../../../data/bicycles";
import { useBicycleStore } from "../../../store/bicycleStore";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";

import type { Bicycle } from "../../../types/bicycle";

import BicycleCard from "../../bicycles/components/BicycleCard";
import { useLanguage } from "../../../i18n/useLanguage";

// --------------------------------------------------
// LANGUAGE
// --------------------------------------------------

const translations = {
  en: {
    badge: "USED BICYCLES",
    title: "Find Your Next Bicycle",
    subtitle:
      "Explore pre-owned bicycles from individual sellers and trusted dealers across Bangladesh.",
    viewAll: "View All Used Bicycles",
    available: "bicycles available",
    emptyTitle: "No used bicycles available right now",
    emptyDescription:
      "We are adding more used bicycles. Please check back soon.",
    browse: "Browse Used Bicycles",
    location: "Across Bangladesh",
    featured: "Featured Collection",
  },
  bn: {
    badge: "পুরাতন সাইকেল",
    title: "আপনার পছন্দের সাইকেল খুঁজুন",
    subtitle:
      "বাংলাদেশজুড়ে ব্যক্তিগত বিক্রেতা ও বিশ্বস্ত ডিলারদের ব্যবহৃত সাইকেল দেখুন।",
    viewAll: "সব পুরাতন সাইকেল দেখুন",
    available: "টি সাইকেল পাওয়া যাচ্ছে",
    emptyTitle: "এই মুহূর্তে কোনো পুরাতন সাইকেল নেই",
    emptyDescription:
      "আমরা আরও ব্যবহৃত সাইকেল যুক্ত করছি। অনুগ্রহ করে পরে আবার দেখুন।",
    browse: "পুরাতন সাইকেল দেখুন",
    location: "বাংলাদেশজুড়ে",
    featured: "নির্বাচিত কালেকশন",
  },
} as const;

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

export default function FeaturedUsedBicycles() {
  const { language } = useLanguage();

  const t = translations[language === "bn" ? "bn" : "en"];

  const bicycles = useBicycleStore((state) => state.bicycles);

  const deletedBicycles = useBicycleStore((state) => state.deletedBicycles);

  const dealers = useDealerAuthStore((state) => state.dealers);

  // ------------------------------------------------
  // DEMO DATA IDENTIFIERS
  // ------------------------------------------------

  const demoIds = useMemo(
    () => new Set(demoUsedBicycles.map((bicycle) => bicycle.id)),
    [],
  );

  const demoSlugs = useMemo(
    () =>
      new Set(demoUsedBicycles.map((bicycle) => bicycle.slug.toLowerCase())),
    [],
  );

  // ------------------------------------------------
  // DELETED LISTINGS
  // ------------------------------------------------

  const deletedIds = useMemo(
    () => new Set(deletedBicycles.map((item) => item.bicycle.id)),
    [deletedBicycles],
  );

  const deletedSlugs = useMemo(
    () =>
      new Set(deletedBicycles.map((item) => item.bicycle.slug.toLowerCase())),
    [deletedBicycles],
  );

  // ------------------------------------------------
  // PUBLIC SELLER ELIGIBILITY
  // ------------------------------------------------

  const isEligiblePublicListing = (bicycle: Bicycle) => {
    // Individual customer used listings are publicly eligible.
    if (bicycle.sellerType === "individual") {
      return true;
    }

    // Used dealer listings are restricted to authorized dealers.
    if (bicycle.sellerType !== "dealer") {
      return false;
    }

    const dealer = dealers.find((item) => item.id === bicycle.sellerId);

    return Boolean(
      dealer &&
      dealer.registrationCategory === "authorized-dealer" &&
      isDealerEligibleForPublicListings(dealer),
    );
  };

  // ------------------------------------------------
  // FEATURED BICYCLES
  // ------------------------------------------------

  const featuredBicycles = useMemo(() => {
    const merged = new Map<string, Bicycle>();

    // Add demo bicycles first.
    demoUsedBicycles.forEach((bicycle) => {
      const slug = bicycle.slug.toLowerCase();

      if (!deletedIds.has(bicycle.id) && !deletedSlugs.has(slug)) {
        merged.set(slug, bicycle);
      }
    });

    // Store records override matching demo records.
    bicycles.forEach((bicycle) => {
      const slug = bicycle.slug.toLowerCase();

      if (
        bicycle.listingType !== "used" ||
        bicycle.status !== "available" ||
        bicycle.stock <= 0 ||
        bicycle.listingStatus !== "active" ||
        deletedIds.has(bicycle.id) ||
        deletedSlugs.has(slug)
      ) {
        return;
      }

      const isDemo = demoIds.has(bicycle.id) || demoSlugs.has(slug);

      // Demo inventory remains available as sample content.
      if (!isDemo && !isEligiblePublicListing(bicycle)) {
        return;
      }

      merged.set(slug, bicycle);
    });

    return Array.from(merged.values())
      .filter(
        (bicycle) =>
          bicycle.listingType === "used" &&
          bicycle.status === "available" &&
          bicycle.stock > 0 &&
          bicycle.listingStatus === "active" &&
          (demoIds.has(bicycle.id) ||
            demoSlugs.has(bicycle.slug.toLowerCase()) ||
            isEligiblePublicListing(bicycle)),
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 3);
  }, [bicycles, deletedIds, deletedSlugs, demoIds, demoSlugs, dealers]);

  // ------------------------------------------------
  // RENDER
  // ------------------------------------------------

  return (
    <section className="relative overflow-hidden bg-background px-5 py-16 sm:py-20">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-[var(--accent)]/10 blur-[110px]" />

      <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-emerald-400/10 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-foreground">
              <Sparkles className="h-4 w-4 text-[var(--accent)]" />
              {t.badge}
            </div>

            <h2 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {t.title}
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
              {t.subtitle}
            </p>
          </div>

          <Link
            to="/bicycles"
            className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-bold text-foreground transition-all hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-black"
          >
            {t.viewAll}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Collection information */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10">
              <Bike className="h-5 w-5 text-[var(--accent)]" />
            </div>

            <div>
              <p className="text-sm font-bold text-foreground">{t.featured}</p>

              <p className="text-xs text-muted-foreground">
                {featuredBicycles.length} {t.available}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {t.location}
          </div>
        </div>

        {/* Bicycle cards */}
        {featuredBicycles.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredBicycles.map((bicycle) => (
              <BicycleCard key={bicycle.id} bicycle={bicycle} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent)]/10">
              <Bike className="h-8 w-8 text-[var(--accent)]" />
            </div>

            <h3 className="text-xl font-bold text-foreground">
              {t.emptyTitle}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {t.emptyDescription}
            </p>

            <Link
              to="/bicycles"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-black transition-opacity hover:opacity-90"
            >
              {t.browse}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Bottom navigation */}
        <div className="mt-9 flex justify-center">
          <Link
            to="/bicycles"
            className="group inline-flex items-center gap-2 text-sm font-bold text-foreground transition-colors hover:text-[var(--accent)]"
          >
            {t.viewAll}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
