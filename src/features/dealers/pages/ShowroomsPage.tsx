import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CarFront,
  CheckCircle2,
  MapPin,
  Phone,
  Search,
  Store,
} from "lucide-react";

import { dealers as demoDealers } from "../../../data/dealers";
import { newCars } from "../../../data/newCars";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";

interface ShowroomCardData {
  id: string;
  slug: string;
  name: string;
  logo: string;
  coverImage: string;
  location: string;
  address: string;
  phone: string;
  showPhone: boolean;
  description: string;
  specialties: string[];
  verified: boolean;
}

const DEFAULT_COVER_IMAGE =
  "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1200&q=80";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getRegisteredShowroomSlug = (businessName: string, dealerId: string) => {
  const shortId = dealerId.replace(/^dealer-/, "");
  return `${slugify(businessName)}-${shortId}`;
};

const getLocationFromAddress = (address: string) => {
  const parts = address.split(",").map((part) => part.trim());

  return parts.length >= 3 ? parts[1] : parts[0] || "Bangladesh";
};

const isPublicCar = (car: (typeof newCars)[number]) =>
  (car.listingStatus ?? "active") === "active" &&
  car.status === "available" &&
  Number.isSafeInteger(car.stock) &&
  car.stock > 0;

function ShowroomsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("All Locations");

  const registeredDealers = useDealerAuthStore((state) => state.dealers);

  const storeCars = useNewCarStore((state) => state.cars);
  const deletedCars = useNewCarStore((state) => state.deletedCars);

  // Only approved, completed and active authorized dealers
  // can contribute publicly visible new car inventory.
  const eligibleDealerIds = useMemo(() => {
    return new Set(
      registeredDealers
        .filter(
          (dealer) =>
            dealer.registrationCategory === "authorized-dealer" &&
            isDealerEligibleForPublicListings(dealer),
        )
        .map((dealer) => dealer.id),
    );
  }, [registeredDealers]);

  // Combine demo and dealer-created inventory.
  // Store inventory overrides demo inventory with the same slug.
  const dealerInventory = useMemo(() => {
    const inventoryMap = new Map(
      [...newCars, ...storeCars].map((car) => [car.slug, car]),
    );

    const deletedIds = new Set(deletedCars.map((item) => item.car.id));
    const deletedSlugs = new Set(deletedCars.map((item) => item.car.slug));

    return Array.from(inventoryMap.values()).filter((car) => {
      if (
        deletedIds.has(car.id) ||
        deletedSlugs.has(car.slug) ||
        !isPublicCar(car)
      ) {
        return false;
      }

      // Demo cars without a registered dealer ID remain eligible
      // as demo inventory. Registered dealer inventory must pass
      // the public dealer eligibility check.
      const isRegisteredDealerCar = registeredDealers.some(
        (dealer) => dealer.id === car.dealerId,
      );

      if (isRegisteredDealerCar) {
        return eligibleDealerIds.has(car.dealerId);
      }

      return true;
    });
  }, [storeCars, deletedCars, registeredDealers, eligibleDealerIds]);

  // Build the public showroom directory.
  const showrooms = useMemo<ShowroomCardData[]>(() => {
    const demoShowrooms: ShowroomCardData[] = demoDealers
      .filter(
        (dealer) => dealer.type === "registered-showroom" && dealer.verified,
      )
      .map((dealer) => ({
        id: dealer.id,
        slug: dealer.slug,
        name: dealer.name,
        logo: dealer.logo,
        coverImage: dealer.coverImage || DEFAULT_COVER_IMAGE,
        location: dealer.location,
        address: dealer.address,
        phone: dealer.phone,
        showPhone: true,
        description: dealer.description,
        specialties: dealer.specialties || [],
        verified: true,
      }));

    const approvedShowrooms: ShowroomCardData[] = registeredDealers
      .filter(
        (dealer) =>
          dealer.registrationCategory === "registered-showroom" &&
          isDealerEligibleForPublicListings(dealer),
      )
      .map((dealer) => ({
        id: dealer.id,
        slug:
          dealer.slug ||
          getRegisteredShowroomSlug(dealer.businessName, dealer.id),
        name: dealer.businessName,
        logo: dealer.logo || "",
        coverImage: dealer.coverImage || DEFAULT_COVER_IMAGE,
        location: getLocationFromAddress(dealer.address),
        address: dealer.address,
        phone: dealer.phone,
        // Privacy-safe default: phone remains hidden unless explicitly enabled.
        showPhone: dealer.contactPrivacy?.showPhone === true,
        description:
          dealer.description ||
          "Explore available vehicles and services from this registered showroom.",
        specialties: dealer.specialties || [],
        verified: true,
      }));

    // Prevent duplicate showroom records.
    // Registered showroom records take priority over demo records.
    const showroomMap = new Map<string, ShowroomCardData>();

    [...demoShowrooms, ...approvedShowrooms].forEach((showroom) => {
      showroomMap.set(showroom.slug, showroom);
    });

    return Array.from(showroomMap.values());
  }, [registeredDealers]);

  // Available locations for filtering.
  const locations = useMemo(
    () => [
      "All Locations",
      ...Array.from(
        new Set(showrooms.map((showroom) => showroom.location)),
      ).sort(),
    ],
    [showrooms],
  );

  // Search and location filtering.
  const filteredShowrooms = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return showrooms.filter((showroom) => {
      const matchesSearch =
        !query ||
        showroom.name.toLowerCase().includes(query) ||
        showroom.location.toLowerCase().includes(query) ||
        showroom.address.toLowerCase().includes(query) ||
        showroom.specialties.some((item) => item.toLowerCase().includes(query));

      const matchesLocation =
        selectedLocation === "All Locations" ||
        showroom.location === selectedLocation;

      return matchesSearch && matchesLocation;
    });
  }, [showrooms, searchQuery, selectedLocation]);

  // Count only eligible public new car inventory.
  const getAvailableCarsCount = (dealerId: string) =>
    dealerInventory.filter((car) => car.dealerId === dealerId).length;

  const availableCarsCount = useMemo(() => {
    const showroomIds = new Set(showrooms.map((showroom) => showroom.id));

    return dealerInventory.filter((car) => showroomIds.has(car.dealerId))
      .length;
  }, [showrooms, dealerInventory]);

  const verifiedCount = useMemo(
    () => showrooms.filter((showroom) => showroom.verified).length,
    [showrooms],
  );

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedLocation("All Locations");
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent)]/10 via-transparent to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-4 py-2 text-sm font-semibold text-[var(--accent)]">
              <Store size={16} />
              AutoNest Showroom Network
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-[var(--foreground)] sm:text-5xl lg:text-6xl">
              Explore Trusted{" "}
              <span className="text-[var(--accent)]">Showrooms</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--muted-foreground)] sm:text-lg">
              Discover registered car showrooms across Bangladesh. Explore their
              available inventory and connect with showrooms directly.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/dealers"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)]"
              >
                Explore Authorized Dealers
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Statistics */}
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
              <Store className="mb-3 text-[var(--accent)]" size={24} />
              <p className="text-3xl font-bold text-[var(--foreground)]">
                {showrooms.length}
              </p>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                Registered Showrooms
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
              <CheckCircle2 className="mb-3 text-[var(--accent)]" size={24} />
              <p className="text-3xl font-bold text-[var(--foreground)]">
                {verifiedCount}
              </p>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                Approved Showrooms
              </p>
            </div>

            <div className="col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 lg:col-span-1">
              <CarFront className="mb-3 text-[var(--accent)]" size={24} />
              <p className="text-3xl font-bold text-[var(--foreground)]">
                {availableCarsCount}
              </p>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                Available New Cars
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Showroom Directory */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
              Find a Showroom
            </h2>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Browse approved registered showrooms and their vehicle
              collections.
            </p>
          </div>

          <p className="text-sm font-medium text-[var(--muted-foreground)]">
            {filteredShowrooms.length} showroom
            {filteredShowrooms.length !== 1 ? "s" : ""} found
          </p>
        </div>

        {/* Search and Location Filter */}
        <div className="mb-8 grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 md:grid-cols-[1fr_240px]">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search showroom, location or specialty..."
              aria-label="Search showrooms"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-12 pr-4 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--accent)]"
            />
          </div>

          <select
            value={selectedLocation}
            onChange={(event) => setSelectedLocation(event.target.value)}
            aria-label="Filter showrooms by location"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)]"
          >
            {locations.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>

        {/* Showroom Cards */}
        {filteredShowrooms.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredShowrooms.map((showroom) => {
              const carCount = getAvailableCarsCount(showroom.id);

              return (
                <article
                  key={showroom.id}
                  className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/50 hover:shadow-xl"
                >
                  {/* Cover Image */}
                  <div className="relative h-48 overflow-hidden bg-[var(--muted)]">
                    <img
                      src={showroom.coverImage}
                      alt={`${showroom.name} showroom`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                    {/* Showroom Identity */}
                    <div className="absolute bottom-4 left-4 flex items-center gap-3">
                      <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-white/30 bg-white text-lg font-bold text-gray-800 shadow-lg">
                        {showroom.logo ? (
                          <img
                            src={showroom.logo}
                            alt={`${showroom.name} logo`}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          showroom.name.slice(0, 2).toUpperCase()
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white/80">
                          Registered Showroom
                        </p>
                        <h3 className="truncate font-bold text-white">
                          {showroom.name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-5">
                    {showroom.verified && (
                      <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 size={14} />
                        Admin Approved
                      </div>
                    )}

                    <p className="min-h-12 text-sm leading-6 text-[var(--muted-foreground)]">
                      {showroom.description}
                    </p>

                    {/* Contact and Inventory */}
                    <div className="mt-5 space-y-3 border-t border-[var(--border)] pt-4">
                      <div className="flex items-start gap-2 text-sm text-[var(--muted-foreground)]">
                        <MapPin
                          size={17}
                          className="mt-0.5 shrink-0 text-[var(--accent)]"
                        />
                        <span>{showroom.address}</span>
                      </div>

                      {showroom.showPhone && showroom.phone && (
                        <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                          <Phone
                            size={16}
                            className="shrink-0 text-[var(--accent)]"
                          />
                          <span>{showroom.phone}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                        <CarFront
                          size={17}
                          className="shrink-0 text-[var(--accent)]"
                        />
                        <span>
                          {carCount} available new car
                          {carCount !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>

                    {/* Specialties */}
                    {showroom.specialties.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {showroom.specialties.slice(0, 3).map((item) => (
                          <span
                            key={item}
                            className="rounded-lg bg-[var(--muted)] px-2.5 py-1 text-xs text-[var(--muted-foreground)]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Profile Link */}
                    <Link
                      to={`/showrooms/${showroom.slug}`}
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-black transition hover:opacity-90"
                    >
                      View Showroom
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-2xl border border-dashed border-[var(--border)] px-6 py-16 text-center">
            <Building2
              size={42}
              className="mx-auto mb-4 text-[var(--muted-foreground)]"
            />

            <h3 className="text-xl font-bold text-[var(--foreground)]">
              No Showrooms Found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
              No approved showrooms match your search. Try another showroom name
              or location.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-black transition hover:opacity-90"
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default ShowroomsPage;
