import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  MapPin,
  Trash2,
  CarFront,
  Bike,
  ArrowUpRight,
} from "lucide-react";

import { useWishlistStore } from "../../../store/wishlistStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useMotorcycleStore } from "../../../store/motorcycleStore";

import type { WishlistCategory, WishlistItem } from "../../../types/wishlist";

type WishlistFilter = "all" | WishlistCategory;

function formatPrice(price: number) {
  return `৳ ${price.toLocaleString("en-BD")}`;
}

function getItemCategory(item: WishlistItem): WishlistCategory {
  if (item.category) return item.category;

  return item.type === "new-motorcycle" || item.type === "used-motorcycle"
    ? "motorcycle"
    : "car";
}

function getItemId(item: WishlistItem) {
  return getItemCategory(item) === "motorcycle"
    ? (item.motorcycleId ?? "")
    : (item.carId ?? "");
}

function getItemTitle(item: WishlistItem) {
  return getItemCategory(item) === "motorcycle"
    ? (item.motorcycleTitle ?? "Motorcycle")
    : (item.carTitle ?? "Car");
}

function getItemSlug(item: WishlistItem) {
  return getItemCategory(item) === "motorcycle"
    ? (item.motorcycleSlug ?? "")
    : (item.carSlug ?? "");
}

function getDetailsPath(item: WishlistItem) {
  const slug = getItemSlug(item);

  if (getItemCategory(item) === "motorcycle") {
    return item.type === "new-motorcycle"
      ? `/new-motorcycles/${slug}`
      : `/motorcycles/${slug}`;
  }

  return item.type === "new" ? `/new-cars/${slug}` : `/cars/${slug}`;
}

function WishlistPage() {
  const [activeFilter, setActiveFilter] = useState<WishlistFilter>("all");

  const allItems = useWishlistStore((state) => state.items);

  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist,
  );

  // Customer authentication
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const customers = useCustomerAuthStore((state) => state.customers);

  const isAuthenticated = useCustomerAuthStore((state) =>
    state.isAuthenticated(),
  );

  const currentCustomerId = useMemo(() => {
    if (!isAuthenticated || !currentCustomer) {
      return null;
    }

    const customer = customers.find((item) => item.id === currentCustomer.id);

    return customer?.accountStatus === "active" ? currentCustomer.id : null;
  }, [isAuthenticated, currentCustomer, customers]);

  // Live Car inventory
  const getNewCarById = useNewCarStore((state) => state.getCarById);

  const getUsedCarById = useUsedCarStore((state) => state.getCarById);

  // Live Motorcycle inventory
  const getMotorcycleById = useMotorcycleStore(
    (state) => state.getMotorcycleById,
  );

  // Customer-owned and currently available items
  const visibleItems = useMemo(() => {
    return allItems.filter((item) => {
      const itemOwnerId = item.customerId ?? null;

      if (itemOwnerId !== currentCustomerId) {
        return false;
      }

      const category = getItemCategory(item);
      const itemId = getItemId(item);

      if (!itemId) return false;

      if (category === "motorcycle") {
        const motorcycle = getMotorcycleById(itemId);

        if (!motorcycle) return false;

        return (
          motorcycle.listingStatus === "active" &&
          motorcycle.status === "available"
        );
      }

      if (item.type === "new") {
        const car = getNewCarById(itemId);

        if (!car) return false;

        const isActiveListing =
          !car.listingStatus || car.listingStatus === "active";

        const hasStock = Number.isInteger(car.stock) && car.stock > 0;

        return isActiveListing && hasStock;
      }

      if (item.type === "used") {
        const car = getUsedCarById(itemId);

        return Boolean(car && car.status === "available");
      }

      return false;
    });
  }, [
    allItems,
    currentCustomerId,
    getNewCarById,
    getUsedCarById,
    getMotorcycleById,
  ]);

  const filteredItems = useMemo(() => {
    if (activeFilter === "all") {
      return visibleItems;
    }

    return visibleItems.filter(
      (item) => getItemCategory(item) === activeFilter,
    );
  }, [visibleItems, activeFilter]);

  const carCount = visibleItems.filter(
    (item) => getItemCategory(item) === "car",
  ).length;

  const motorcycleCount = visibleItems.filter(
    (item) => getItemCategory(item) === "motorcycle",
  ).length;

  const handleRemove = (item: WishlistItem) => {
    const itemId = getItemId(item);

    if (!itemId) return;

    removeFromWishlist(itemId, item.type);
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)] px-5 py-12 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
              <Heart size={25} fill="currentColor" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
                Your Collection
              </span>

              <h1 className="mt-1 font-heading text-3xl font-extrabold text-[var(--text)] md:text-4xl">
                My Wishlist
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm text-[var(--muted)]">
            Keep track of the cars and motorcycles you love.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-[var(--muted)]">
            <span className="flex items-center gap-2">
              <Heart size={17} className="text-[var(--accent)]" />
              {visibleItems.length} saved vehicles
            </span>

            <span className="flex items-center gap-2">
              <CarFront size={17} />
              {carCount} Cars
            </span>

            <span className="flex items-center gap-2">
              <Bike size={17} />
              {motorcycleCount} Motorcycles
            </span>
          </div>
        </div>
      </section>

      {/* Wishlist Content */}
      <section className="px-5 py-10 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Category Filters */}
          <div className="mb-7 flex flex-wrap gap-2">
            {(
              [
                { value: "all", label: "All Vehicles" },
                { value: "car", label: "Cars" },
                { value: "motorcycle", label: "Motorcycles" },
              ] as const
            ).map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                aria-pressed={activeFilter === filter.value}
                className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                  activeFilter === filter.value
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {filteredItems.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredItems.map((item) => {
                const category = getItemCategory(item);
                const isMotorcycle = category === "motorcycle";
                const title = getItemTitle(item);
                const itemId = getItemId(item);

                return (
                  <article
                    key={`${category}-${item.type}-${itemId}`}
                    className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    {/* Image */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-secondary)]">
                      {item.carImage ? (
                        <img
                          src={item.carImage}
                          alt={title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[var(--muted)]">
                          {isMotorcycle ? (
                            <Bike size={48} />
                          ) : (
                            <CarFront size={48} />
                          )}
                        </div>
                      )}

                      <span className="absolute left-3 top-3 rounded-lg bg-[var(--background)]/90 px-3 py-1.5 text-xs font-bold text-[var(--text)] backdrop-blur">
                        {isMotorcycle
                          ? item.type === "new-motorcycle"
                            ? "NEW MOTORCYCLE"
                            : "USED MOTORCYCLE"
                          : item.type === "new"
                            ? "NEW CAR"
                            : "USED CAR"}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleRemove(item)}
                        aria-label={`Remove ${title} from wishlist`}
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 shadow-md transition hover:scale-110 hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    {/* Details */}
                    <div className="p-5">
                      <h2 className="font-heading text-lg font-bold text-[var(--text)]">
                        {title}
                      </h2>

                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {item.brand} · {item.model}
                      </p>

                      <div className="mt-3 flex items-center gap-1.5 text-sm text-[var(--muted)]">
                        <MapPin size={15} className="shrink-0" />
                        <span className="truncate">
                          {item.location}, Bangladesh
                        </span>
                      </div>

                      <p className="mt-4 font-heading text-xl font-extrabold text-[var(--accent)]">
                        {formatPrice(item.price)}
                      </p>

                      <Link
                        to={getDetailsPath(item)}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                      >
                        View Details
                        <ArrowUpRight size={17} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-20 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--surface-secondary)] text-[var(--muted)]">
                {activeFilter === "motorcycle" ? (
                  <Bike size={36} />
                ) : activeFilter === "car" ? (
                  <CarFront size={36} />
                ) : (
                  <Heart size={36} />
                )}
              </div>

              <h2 className="mt-5 font-heading text-2xl font-bold text-[var(--text)]">
                {activeFilter === "motorcycle"
                  ? "No Motorcycles Saved"
                  : activeFilter === "car"
                    ? "No Cars Saved"
                    : "Your Wishlist is Empty"}
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[var(--muted)]">
                {activeFilter === "motorcycle"
                  ? "You haven't saved any available motorcycles yet. Explore our motorcycle marketplace."
                  : activeFilter === "car"
                    ? "You haven't saved any available cars yet. Explore our car marketplace."
                    : "You haven't saved any available vehicles yet. Explore our marketplace and add your favorite vehicles to your wishlist."}
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                {activeFilter !== "motorcycle" && (
                  <>
                    <Link
                      to="/new-cars"
                      className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                    >
                      Explore New Cars
                    </Link>

                    <Link
                      to="/cars"
                      className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-bold text-[var(--text)] transition hover:border-[var(--accent)]"
                    >
                      Explore Used Cars
                    </Link>
                  </>
                )}

                {activeFilter !== "car" && (
                  <>
                    <Link
                      to="/new-motorcycles"
                      className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                    >
                      Explore New Motorcycles
                    </Link>

                    <Link
                      to="/motorcycles"
                      className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-bold text-[var(--text)] transition hover:border-[var(--accent)]"
                    >
                      Explore Used Motorcycles
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default WishlistPage;
