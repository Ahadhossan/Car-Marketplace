import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  Phone,
  BadgeCheck,
  CarFront,
  ArrowUpRight,
  Store,
  ShieldCheck,
} from "lucide-react";

import { dealers as demoDealers } from "../../../data/dealers";
import { newCars } from "../../../data/newCars";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";

interface DealerCardData {
  id: string;
  slug: string;
  name: string;
  location: string;
  address: string;
  phone: string;
  showPhone: boolean;
  type: "authorized-dealer";
  verified: boolean;
  description: string;
  specialties: string[];
  logo: string;
  coverImage: string;
  isRegistered: boolean;
}

const DEFAULT_COVER_IMAGE =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getLocationFromAddress = (address: string) => {
  const parts = address
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  return parts.length >= 3 ? parts[1] : parts[0] || "Bangladesh";
};

const getRegisteredDealerSlug = (businessName: string, dealerId: string) => {
  const shortId = dealerId.replace(/^dealer-/, "");
  return `${slugify(businessName)}-${shortId}`;
};

const isPublicCar = (car: (typeof newCars)[number]) =>
  (car.listingStatus ?? "active") === "active" &&
  car.status === "available" &&
  Number.isSafeInteger(car.stock) &&
  car.stock > 0;

function DealersPage() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All Locations");

  const registeredDealers = useDealerAuthStore((state) => state.dealers);

  const dealerInventory = useNewCarStore((state) => state.cars);
  const deletedCars = useNewCarStore((state) => state.deletedCars);

  // Merge demo and dealer-managed inventory.
  // Store inventory takes priority when the same slug exists.
  const publicCars = useMemo(() => {
    const carsBySlug = new Map(newCars.map((car) => [car.slug, car]));

    dealerInventory.forEach((car) => {
      carsBySlug.set(car.slug, car);
    });

    const deletedIds = new Set(deletedCars.map((item) => item.car.id));

    const deletedSlugs = new Set(deletedCars.map((item) => item.car.slug));

    return Array.from(carsBySlug.values()).filter(
      (car) =>
        !deletedIds.has(car.id) &&
        !deletedSlugs.has(car.slug) &&
        isPublicCar(car),
    );
  }, [dealerInventory, deletedCars]);

  // Demo authorized dealers.
  const demoDealerCards = useMemo<DealerCardData[]>(
    () =>
      demoDealers
        .filter(
          (dealer) => dealer.type === "authorized-dealer" && dealer.verified,
        )
        .map((dealer) => ({
          id: dealer.id,
          slug: dealer.slug,
          name: dealer.name,
          location: dealer.location,
          address: dealer.address,
          phone: dealer.phone,
          showPhone: true,
          type: "authorized-dealer",
          verified: true,
          description: dealer.description,
          specialties: dealer.specialties || [],
          logo: dealer.logo || "",
          coverImage: dealer.coverImage || DEFAULT_COVER_IMAGE,
          isRegistered: false,
        })),
    [],
  );

  // Only publicly eligible registered authorized dealers.
  const registeredDealerCards = useMemo<DealerCardData[]>(
    () =>
      registeredDealers
        .filter(
          (dealer) =>
            Boolean(dealer.registrationCompletedAt) &&
            dealer.registrationCategory === "authorized-dealer" &&
            dealer.registrationStatus === "approved" &&
            (dealer.accountStatus ?? "active") === "active" &&
            isDealerEligibleForPublicListings(dealer),
        )
        .map((dealer) => ({
          id: dealer.id,

          // Preserve the permanent registered slug.
          // Generate a fallback only when no slug exists.
          slug:
            dealer.slug ||
            getRegisteredDealerSlug(dealer.businessName, dealer.id),

          name: dealer.businessName,
          location: getLocationFromAddress(dealer.address),
          address: dealer.address,
          phone: dealer.phone,
          showPhone: dealer.contactPrivacy?.showPhone ?? true,
          type: "authorized-dealer",
          verified: true,
          description:
            dealer.description ||
            "An approved authorized dealer on the AutoNest platform.",
          specialties: dealer.specialties ?? [],
          logo: dealer.logo || dealer.businessName.slice(0, 2).toUpperCase(),
          coverImage: dealer.coverImage || DEFAULT_COVER_IMAGE,
          isRegistered: true,
        })),
    [registeredDealers],
  );

  // Combine demo and registered dealers.
  // Registered dealer records take priority over demo records.
  const allDealers = useMemo(() => {
    const dealerMap = new Map<string, DealerCardData>();

    demoDealerCards.forEach((dealer) => {
      dealerMap.set(dealer.id, dealer);
    });

    registeredDealerCards.forEach((dealer) => {
      dealerMap.set(dealer.id, dealer);
    });

    // Also prevent duplicate profile slugs.
    const uniqueDealers = new Map<string, DealerCardData>();

    dealerMap.forEach((dealer) => {
      uniqueDealers.set(dealer.slug, dealer);
    });

    return Array.from(uniqueDealers.values());
  }, [demoDealerCards, registeredDealerCards]);

  // Dynamic locations from visible dealers.
  const locations = useMemo(
    () => [
      "All Locations",
      ...Array.from(
        new Set(allDealers.map((dealer) => dealer.location)),
      ).sort(),
    ],
    [allDealers],
  );

  // Search and location filtering.
  const filteredDealers = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return allDealers.filter((dealer) => {
      const matchesSearch =
        !searchText ||
        dealer.name.toLowerCase().includes(searchText) ||
        dealer.location.toLowerCase().includes(searchText) ||
        dealer.address.toLowerCase().includes(searchText) ||
        dealer.specialties.some((item) =>
          item.toLowerCase().includes(searchText),
        );

      const matchesLocation =
        location === "All Locations" ||
        dealer.location.toLowerCase() === location.toLowerCase();

      return matchesSearch && matchesLocation;
    });
  }, [allDealers, search, location]);

  // Count only publicly available cars belonging to the dealer.
  const getAvailableCars = (dealerId: string) =>
    publicCars.filter((car) => car.dealerId === dealerId).length;

  const verifiedCount = allDealers.filter((dealer) => dealer.verified).length;

  const availableVehicleCount = useMemo(() => {
    const dealerIds = new Set(allDealers.map((dealer) => dealer.id));

    return publicCars.filter((car) => dealerIds.has(car.dealerId)).length;
  }, [allDealers, publicCars]);

  const clearFilters = () => {
    setSearch("");
    setLocation("All Locations");
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2 text-sm font-semibold text-[var(--accent)]">
              <Store size={16} />
              AutoNest Authorized Dealer Network
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[var(--text)] sm:text-5xl">
              Find Trusted
              <span className="text-[var(--accent)]"> Authorized Dealers</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--muted)]">
              Explore authorized car dealers across Bangladesh. Discover their
              new vehicle collections and connect directly with approved
              automotive businesses.
            </p>

            <div className="mt-7 flex flex-wrap gap-6">
              <div>
                <p className="text-3xl font-bold text-[var(--text)]">
                  {allDealers.length}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Authorized Dealers
                </p>
              </div>

              <div>
                <p className="text-3xl font-bold text-[var(--text)]">
                  {verifiedCount}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Verified Dealers
                </p>
              </div>

              <div>
                <p className="text-3xl font-bold text-[var(--text)]">
                  {availableVehicleCount}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Available Vehicles
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dealer Directory */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[var(--text)]">
              Explore Authorized Dealers
            </h2>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Find trusted authorized dealers for your next car.
            </p>
          </div>

          <Link
            to="/showrooms"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            Explore Showrooms
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search dealer, location or brand..."
              aria-label="Search authorized dealers"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-11 pr-4 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            />
          </div>

          <select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            aria-label="Filter dealers by location"
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
          >
            {locations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* Results */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[var(--muted)]">
            Showing{" "}
            <span className="font-bold text-[var(--text)]">
              {filteredDealers.length}
            </span>{" "}
            authorized dealers
          </p>

          {(search || location !== "All Locations") && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold text-[var(--accent)] hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Dealer Cards */}
        {filteredDealers.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredDealers.map((dealer) => {
              const availableCars = getAvailableCars(dealer.id);

              return (
                <article
                  key={dealer.id}
                  className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-xl"
                >
                  {/* Cover */}
                  <div className="relative h-48 overflow-hidden bg-[var(--surface-secondary)]">
                    <img
                      src={dealer.coverImage}
                      alt={`${dealer.name} showroom`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                    <div className="absolute left-4 top-4">
                      {dealer.verified && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white">
                          <BadgeCheck size={14} />
                          Verified
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-4 left-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-white/30 bg-white text-lg font-black text-gray-900 shadow-lg">
                      {dealer.logo.startsWith("http") ||
                      dealer.logo.startsWith("/") ||
                      dealer.logo.startsWith("data:") ? (
                        <img
                          src={dealer.logo}
                          alt={`${dealer.name} logo`}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        dealer.logo
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-xl font-bold text-[var(--text)]">
                          {dealer.name}
                        </h3>

                        <p className="mt-1 text-xs font-medium text-[var(--accent)]">
                          Authorized Dealer
                        </p>
                      </div>

                      {dealer.verified && (
                        <ShieldCheck
                          size={20}
                          className="shrink-0 text-emerald-500"
                        />
                      )}
                    </div>

                    <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-6 text-[var(--muted)]">
                      {dealer.description}
                    </p>

                    <div className="mt-4 space-y-3">
                      <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                        <MapPin
                          size={17}
                          className="shrink-0 text-[var(--accent)]"
                        />
                        <span className="line-clamp-2">{dealer.address}</span>
                      </div>

                      {dealer.showPhone && dealer.phone && (
                        <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                          <Phone
                            size={17}
                            className="shrink-0 text-[var(--accent)]"
                          />
                          <span>{dealer.phone}</span>
                        </div>
                      )}
                    </div>

                    {/* Specialties */}
                    {dealer.specialties.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {dealer.specialties.slice(0, 3).map((specialty) => (
                          <span
                            key={specialty}
                            className="rounded-lg bg-[var(--surface-secondary)] px-2.5 py-1.5 text-xs font-medium text-[var(--muted)]"
                          >
                            {specialty}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Footer */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
                      <div className="flex items-center gap-2">
                        <CarFront size={19} className="text-[var(--accent)]" />

                        <span className="text-sm font-semibold text-[var(--text)]">
                          {availableCars} Cars Available
                        </span>
                      </div>

                      <Link
                        to={`/dealers/${dealer.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-85"
                      >
                        View Profile
                        <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-16 text-center">
            <Store size={44} className="mx-auto mb-4 text-[var(--muted)]" />

            <h3 className="text-xl font-bold text-[var(--text)]">
              No Authorized Dealers Found
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Try changing your search or location filter.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)]"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default DealersPage;
