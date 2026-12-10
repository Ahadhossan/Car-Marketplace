import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, CarFront, MapPin, Store } from "lucide-react";

import { dealers as demoDealers } from "../../../data/dealers";
import { newCars as demoNewCars } from "../../../data/newCars";

import { useDealerAuthStore } from "../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";

interface FeaturedShowroom {
  id: string;
  slug: string;
  name: string;
  logo: string;
  coverImage: string;
  location: string;
  address: string;
  verified: boolean;
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function FeaturedShowrooms() {
  const registeredDealers = useDealerAuthStore((state) => state.dealers);

  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  // Only verified demo registered showrooms.
  const demoShowrooms: FeaturedShowroom[] = demoDealers
    .filter(
      (dealer) => dealer.type === "registered-showroom" && dealer.verified,
    )
    .map((dealer) => ({
      id: dealer.id,
      slug: dealer.slug,
      name: dealer.name,
      logo: dealer.logo || "",
      coverImage: dealer.coverImage || "",
      location: dealer.location || "",
      address: dealer.address || "",
      verified: dealer.verified,
    }));

  // Only approved and active registered showrooms.
  const registeredShowrooms: FeaturedShowroom[] = registeredDealers
    .filter(
      (dealer) =>
        dealer.registrationCompletedAt &&
        dealer.registrationCategory === "registered-showroom" &&
        dealer.registrationStatus === "approved" &&
        (dealer.accountStatus ?? "active") === "active",
    )
    .map((dealer) => {
      const shortId = dealer.id.replace(/^dealer-/, "");

      return {
        id: dealer.id,
        slug: `${slugify(dealer.businessName)}-${shortId}`,
        name: dealer.businessName,
        logo: dealer.logo || "",
        coverImage: dealer.coverImage || "",
        location: dealer.address.split(",").slice(-2).join(",").trim(),
        address: dealer.address,
        verified: true,
      };
    });

  // Merge showrooms. Registered data overrides demo data by ID.
  const showroomMap = new Map<string, FeaturedShowroom>();

  [...demoShowrooms, ...registeredShowrooms].forEach((showroom) => {
    showroomMap.set(showroom.id, showroom);
  });

  // Exclude permanently deleted New Cars.
  const deletedNewCarIds = new Set(deletedNewCars.map((item) => item.car.id));

  // Merge demo and store New Cars. Store data takes priority by slug.
  const carMap = new Map<string, (typeof demoNewCars)[number]>();

  [...demoNewCars, ...storeNewCars].forEach((car) => {
    carMap.set(car.slug, car);
  });

  const availableNewCars = Array.from(carMap.values()).filter(
    (car) =>
      car.status === "available" &&
      car.stock > 0 &&
      !deletedNewCarIds.has(car.id),
  );

  // Count available New Cars for each showroom.
  const carCountMap = new Map<string, number>();

  availableNewCars.forEach((car) => {
    const dealerId = car.dealerId;

    if (!dealerId) return;

    carCountMap.set(dealerId, (carCountMap.get(dealerId) || 0) + 1);
  });

  // Rank verified showrooms by available inventory.
  const showrooms = Array.from(showroomMap.values())
    .map((showroom) => ({
      ...showroom,
      availableCars: carCountMap.get(showroom.id) || 0,
    }))
    .sort(
      (a, b) =>
        b.availableCars - a.availableCars || a.name.localeCompare(b.name),
    )
    .slice(0, 3);

  if (showrooms.length === 0) return null;

  return (
    <section className="px-5 py-16 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--accent)]">
              <Store size={17} />
              <span>Trusted Business Partners</span>
            </div>

            <h2 className="text-2xl font-bold text-[var(--text)] sm:text-3xl">
              Featured Showrooms
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">
              Explore verified showrooms and discover their available new car
              collections.
            </p>
          </div>

          <Link
            to="/showrooms"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[var(--accent)] transition hover:gap-3"
          >
            View All Showrooms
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
                to={`/dealers/${showroom.slug}`}
                className="relative block h-44 overflow-hidden bg-[var(--background)]"
              >
                {showroom.coverImage ? (
                  <img
                    src={showroom.coverImage}
                    alt={`${showroom.name} showroom`}
                    loading="lazy"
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
                    Verified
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
                        alt={`${showroom.name} logo`}
                        loading="lazy"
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
                        {showroom.location || "Bangladesh"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Available Inventory */}
                <div className="mb-5 flex items-center justify-between border-t border-[var(--border)] pt-4">
                  <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                    <CarFront size={17} />
                    <span>Available New Cars</span>
                  </div>

                  <span className="text-sm font-bold text-[var(--text)]">
                    {showroom.availableCars}
                  </span>
                </div>

                <Link
                  to={`/dealers/${showroom.slug}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  View Showroom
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
