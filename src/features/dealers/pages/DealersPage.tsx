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
  Clock,
} from "lucide-react";

import { dealers as demoDealers } from "../../../data/dealers";
import { newCars } from "../../../data/newCars";
import { useDealerAuthStore } from "../../../store/dealerAuthStore";

function DealersPage() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All Locations");
  const [dealerType, setDealerType] = useState("all");

  const registeredDealers = useDealerAuthStore((state) => state.dealers);

  const locations = useMemo(
    () => [...new Set(demoDealers.map((dealer) => dealer.location))],
    [],
  );

  const completedRegistrations = useMemo(
    () =>
      registeredDealers.filter(
        (dealer) =>
          Boolean(dealer.registrationCompletedAt) &&
          Boolean(dealer.registrationCategory),
      ),
    [registeredDealers],
  );

  const registeredDealerCards = completedRegistrations.map((dealer) => ({
    id: dealer.id,
    slug: "",
    name: dealer.businessName,
    location: dealer.address,
    address: dealer.address,
    phone: dealer.phone,
    email: dealer.email,
    type: dealer.registrationCategory!,
    verified: dealer.registrationStatus === "approved",
    status: dealer.registrationStatus ?? "pending",
    description:
      dealer.description ||
      "A registered automotive business on the AutoNest platform.",
    specialties: dealer.specialties ?? [],
    logo: dealer.logo || dealer.businessName.slice(0, 2).toUpperCase(),
    coverImage:
      dealer.coverImage ||
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200",
    isRegistered: true,
  }));

  const demoDealerCards = demoDealers.map((dealer) => ({
    ...dealer,
    status: dealer.verified ? "approved" : "pending",
    isRegistered: false,
  }));

  const allDealers = [...demoDealerCards, ...registeredDealerCards];

  const filteredDealers = allDealers.filter((dealer) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      dealer.name.toLowerCase().includes(searchText) ||
      dealer.location.toLowerCase().includes(searchText) ||
      dealer.specialties.some((item) =>
        item.toLowerCase().includes(searchText),
      );

    const matchesLocation =
      location === "All Locations" ||
      dealer.location.toLowerCase().includes(location.toLowerCase());

    const matchesType = dealerType === "all" || dealer.type === dealerType;

    return matchesSearch && matchesLocation && matchesType;
  });

  const getAvailableCars = (dealerId: string) =>
    newCars.filter(
      (car) => car.dealerId === dealerId && car.status === "available",
    ).length;

  const clearFilters = () => {
    setSearch("");
    setLocation("All Locations");
    setDealerType("all");
  };

  const verifiedCount = allDealers.filter((dealer) => dealer.verified).length;

  const availableVehicleCount = newCars.filter(
    (car) => car.status === "available",
  ).length;

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2 text-sm font-semibold text-[var(--accent)]">
              <Store size={16} />
              AutoNest Dealer Network
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[var(--text)] sm:text-5xl">
              Find Trusted
              <span className="text-[var(--accent)]"> Car Dealers</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--muted)]">
              Explore authorized dealers and registered showrooms across
              Bangladesh. Discover their vehicle collections and connect
              directly with the showroom.
            </p>

            <div className="mt-7 flex flex-wrap gap-6">
              <div>
                <p className="text-3xl font-bold text-[var(--text)]">
                  {allDealers.length}+
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Listed Dealers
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

      {/* Directory */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[var(--text)]">
            Explore Our Dealers
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Find the right showroom for your next car.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="mb-8 grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-[1fr_200px_220px]">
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
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-11 pr-4 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            />
          </div>

          <select
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
          >
            <option value="All Locations">All Locations</option>
            {locations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={dealerType}
            onChange={(event) => setDealerType(event.target.value)}
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
          >
            <option value="all">All Dealer Types</option>
            <option value="authorized-dealer">Authorized Dealer</option>
            <option value="registered-showroom">Registered Showroom</option>
          </select>
        </div>

        {/* Result Count */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[var(--muted)]">
            Showing{" "}
            <span className="font-bold text-[var(--text)]">
              {filteredDealers.length}
            </span>{" "}
            dealers
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            Clear Filters
          </button>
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
                      {dealer.verified ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white">
                          <BadgeCheck size={14} />
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-bold text-white">
                          <Clock size={14} />
                          Pending Verification
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-4 left-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-white/30 bg-white text-lg font-black text-gray-900 shadow-lg">
                      {dealer.logo.startsWith("http") ? (
                        <img
                          src={dealer.logo}
                          alt={`${dealer.name} logo`}
                          className="h-full w-full object-cover"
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
                          {dealer.type === "authorized-dealer"
                            ? "Authorized Dealer"
                            : "Registered Showroom"}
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

                      <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                        <Phone
                          size={17}
                          className="shrink-0 text-[var(--accent)]"
                        />
                        <span>{dealer.phone}</span>
                      </div>
                    </div>

                    {/* Specialties */}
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

                    {/* Footer */}
                    <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-5">
                      <div className="flex items-center gap-2">
                        <CarFront size={19} className="text-[var(--accent)]" />
                        <span className="text-sm font-semibold text-[var(--text)]">
                          {availableCars} Cars Available
                        </span>
                      </div>

                      {dealer.isRegistered ? (
                        <span className="text-xs font-medium text-[var(--muted)]">
                          Registration submitted
                        </span>
                      ) : (
                        <Link
                          to={`/dealers/${dealer.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-85"
                        >
                          View Profile
                          <ArrowUpRight size={16} />
                        </Link>
                      )}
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
              No Dealers Found
            </h3>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Try changing your search or filters.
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
