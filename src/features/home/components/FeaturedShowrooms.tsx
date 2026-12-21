import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, CarFront, MapPin, Store } from "lucide-react";

import { dealers as demoDealers } from "../../../data/dealers";
import { newCars as demoNewCars } from "../../../data/newCars";

import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";

import { useNewCarStore } from "../../../store/newCarStore";

import type { NewCar } from "../../../types/newCar";
import { useLanguage } from "../../../i18n/useLanguage";

interface FeaturedShowroom {
  id: string;
  slug: string;
  name: string;
  logo: string;
  coverImage: string;
  location: string;
  address: string;
  verified: boolean;
  availableCars: number;
}

const translations = {
  en: {
    trustedPartners: "Trusted Business Partners",
    heading: "Featured Showrooms",
    description:
      "Explore verified showrooms and discover their available new car collections.",
    viewAll: "View All Showrooms",
    verified: "Verified",
    bangladesh: "Bangladesh",
    availableCars: "Available New Cars",
    viewShowroom: "View Showroom",
    showroomAria: (name: string) => `View ${name} showroom`,
    showroomAlt: (name: string) => `${name} showroom`,
    logoAlt: (name: string) => `${name} logo`,
  },
  bn: {
    trustedPartners: "বিশ্বস্ত ব্যবসায়িক অংশীদার",
    heading: "বিশেষ শোরুমসমূহ",
    description:
      "যাচাইকৃত শোরুমগুলো ঘুরে দেখুন এবং তাদের উপলব্ধ নতুন গাড়ির সংগ্রহ আবিষ্কার করুন।",
    viewAll: "সব শোরুম দেখুন",
    verified: "যাচাইকৃত",
    bangladesh: "বাংলাদেশ",
    availableCars: "উপলব্ধ নতুন গাড়ি",
    viewShowroom: "শোরুম দেখুন",
    showroomAria: (name: string) => `${name} শোরুম দেখুন`,
    showroomAlt: (name: string) => `${name} শোরুম`,
    logoAlt: (name: string) => `${name} লোগো`,
  },
} as const;

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function FeaturedShowrooms() {
  const { language } = useLanguage();
  const copy = language === "bn" ? translations.bn : translations.en;

  const registeredDealers = useDealerAuthStore((state) => state.dealers);

  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const showrooms = useMemo(() => {
    // 1. Resolve eligible demo showrooms.
    const demoShowrooms: FeaturedShowroom[] = demoDealers
      .filter(
        (dealer) =>
          dealer.type === "registered-showroom" &&
          dealer.verified &&
          Boolean(dealer.id) &&
          Boolean(dealer.slug),
      )
      .map((dealer) => ({
        id: dealer.id,
        slug: dealer.slug,
        name: dealer.name,
        logo: dealer.logo || "",
        coverImage: dealer.coverImage || "",
        location: dealer.location || "",
        address: dealer.address || "",
        verified: true,
        availableCars: 0,
      }));

    // 2. Resolve eligible registered showrooms.
    const registeredShowrooms: FeaturedShowroom[] = registeredDealers
      .filter(
        (dealer) =>
          dealer.registrationCategory === "registered-showroom" &&
          isDealerEligibleForPublicListings(dealer) &&
          Boolean(dealer.id) &&
          Boolean(dealer.businessName?.trim()),
      )
      .map((dealer) => {
        const shortId = dealer.id.replace(/^dealer-/, "");
        const generatedSlug = slugify(dealer.businessName);

        return {
          id: dealer.id,
          slug: `${generatedSlug}-${shortId}`,
          name: dealer.businessName,
          logo: dealer.logo || "",
          coverImage: dealer.coverImage || "",
          location: dealer.address?.split(",").slice(-2).join(",").trim() || "",
          address: dealer.address || "",
          verified: true,
          availableCars: 0,
        };
      });

    // 3. Merge showrooms. Registered records override demo by ID.
    const showroomMap = new Map<string, FeaturedShowroom>();

    demoShowrooms.forEach((showroom) => {
      showroomMap.set(showroom.id, showroom);
    });

    registeredShowrooms.forEach((showroom) => {
      showroomMap.set(showroom.id, showroom);
    });

    // 4. Build deleted inventory lookup.
    const deletedCarIds = new Set(deletedNewCars.map((item) => item.car.id));

    const deletedCarSlugs = new Set(
      deletedNewCars.map((item) => item.car.slug),
    );

    // 5. Merge demo and store inventory.
    // Store records override demo records by slug.
    const carMap = new Map<string, NewCar>();

    [...demoNewCars, ...storeNewCars].forEach((car) => {
      if (car.slug) {
        carMap.set(car.slug, car);
      }
    });

    // 6. Identify registered inventory.
    const registeredCarIds = new Set(storeNewCars.map((car) => car.id));

    const registeredCarSlugs = new Set(storeNewCars.map((car) => car.slug));

    // 7. Resolve publicly available New Cars.
    const availableNewCars = Array.from(carMap.values()).filter((car) => {
      if (
        !car.id ||
        !car.slug ||
        deletedCarIds.has(car.id) ||
        deletedCarSlugs.has(car.slug) ||
        car.status !== "available" ||
        !Number.isFinite(car.stock) ||
        car.stock <= 0
      ) {
        return false;
      }

      const isRegisteredInventory =
        registeredCarIds.has(car.id) || registeredCarSlugs.has(car.slug);

      // Demo inventory remains publicly discoverable.
      if (!isRegisteredInventory) {
        return true;
      }

      // Registered inventory must belong to an eligible dealer.
      if (!car.dealerId) return false;

      const dealer = registeredDealers.find((item) => item.id === car.dealerId);

      return Boolean(dealer && isDealerEligibleForPublicListings(dealer));
    });

    // 8. Count available inventory per showroom.
    const carCountMap = new Map<string, number>();

    availableNewCars.forEach((car) => {
      if (!car.dealerId) return;

      carCountMap.set(car.dealerId, (carCountMap.get(car.dealerId) || 0) + 1);
    });

    // 9. Rank showrooms and return top 3.
    return Array.from(showroomMap.values())
      .map((showroom) => ({
        ...showroom,
        availableCars: carCountMap.get(showroom.id) || 0,
      }))
      .filter((showroom) => showroom.availableCars > 0)
      .sort(
        (a, b) =>
          b.availableCars - a.availableCars || a.name.localeCompare(b.name),
      )
      .slice(0, 3);
  }, [registeredDealers, storeNewCars, deletedNewCars]);

  if (showrooms.length === 0) return null;

  return (
    <section className="px-5 py-16 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">
              <Store size={17} />
              <span>{copy.trustedPartners}</span>
            </div>

            <h2 className="text-2xl font-bold text-[var(--text)] sm:text-3xl">
              {copy.heading}
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">
              {copy.description}
            </p>
          </div>

          <Link
            to="/showrooms"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[var(--accent)] transition hover:gap-3"
          >
            {copy.viewAll}
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* Showroom Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {showrooms.map((showroom) => (
            <article
              key={showroom.id}
              className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              {/* Cover Image */}
              <Link
                to={`/showrooms/${showroom.slug}`}
                aria-label={copy.showroomAria(showroom.name)}
                className="relative block h-44 overflow-hidden bg-[var(--background)]"
              >
                {showroom.coverImage ? (
                  <img
                    src={showroom.coverImage}
                    alt={copy.showroomAlt(showroom.name)}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Store size={42} className="text-[var(--muted)]" />
                  </div>
                )}

                {showroom.verified && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm">
                    <BadgeCheck size={14} />
                    {copy.verified}
                  </span>
                )}
              </Link>

              {/* Showroom Information */}
              <div className="p-5">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--background)]">
                    {showroom.logo &&
                    /^(https?:\/\/|\/)/i.test(showroom.logo) ? (
                      <img
                        src={showroom.logo}
                        alt={copy.logoAlt(showroom.name)}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <span className="text-sm font-bold text-[var(--accent)]">
                        {showroom.logo ||
                          showroom.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold text-[var(--text)]">
                      {showroom.name}
                    </h3>

                    <div className="mt-1 flex items-center gap-1 text-xs text-[var(--muted)]">
                      <MapPin size={13} />

                      <span className="truncate">
                        {showroom.location || copy.bangladesh}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Available Inventory */}
                <div className="mb-5 flex items-center justify-between border-t border-[var(--border)] pt-4">
                  <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                    <CarFront size={17} />
                    <span>{copy.availableCars}</span>
                  </div>

                  <span className="text-sm font-bold text-[var(--text)]">
                    {showroom.availableCars}
                  </span>
                </div>

                <Link
                  to={`/showrooms/${showroom.slug}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  {copy.viewShowroom}
                  <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedShowrooms;
