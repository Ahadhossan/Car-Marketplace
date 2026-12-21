import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  MapPin,
  Trash2,
  CarFront,
  Bike,
  ArrowUpRight,
  Package,
  Wrench,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";

import { useWishlistStore } from "../../../store/wishlistStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useMotorcycleStore } from "../../../store/motorcycleStore";

import type { WishlistCategory, WishlistItem } from "../../../types/wishlist";

type WishlistFilter = "all" | WishlistCategory;
type AvailabilityStatus = "available" | "unavailable" | "unverified";

const filters: { value: WishlistFilter; label: string }[] = [
  { value: "all", label: "All Items" },
  { value: "car", label: "Cars" },
  { value: "motorcycle", label: "Motorcycles" },
  { value: "bicycle", label: "Bicycles" },
  { value: "parts", label: "Parts & Accessories" },
  { value: "service", label: "Services" },
];

function formatPrice(price?: number) {
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    return "Price on request";
  }

  return `৳ ${price.toLocaleString("en-BD")}`;
}

function getItemCategory(item: WishlistItem): WishlistCategory {
  if (item.category) return item.category;

  switch (item.type) {
    case "new":
    case "used":
      return "car";

    case "new-motorcycle":
    case "used-motorcycle":
      return "motorcycle";

    case "new-bicycle":
    case "used-bicycle":
      return "bicycle";

    case "part":
      return "parts";

    case "service":
      return "service";

    default:
      return "car";
  }
}

function getItemId(item: WishlistItem): string {
  if (item.itemId) return item.itemId;

  switch (item.type) {
    case "new":
    case "used":
      return item.carId ?? "";

    case "new-motorcycle":
    case "used-motorcycle":
      return item.motorcycleId ?? "";

    case "new-bicycle":
    case "used-bicycle":
      return item.bicycleId ?? "";

    case "part":
      return item.partId ?? "";

    case "service":
      return item.serviceId ?? "";

    default:
      return "";
  }
}

function getItemTitle(item: WishlistItem): string {
  if (item.itemTitle) return item.itemTitle;

  switch (item.type) {
    case "new":
    case "used":
      return item.carTitle ?? "Car";

    case "new-motorcycle":
    case "used-motorcycle":
      return item.motorcycleTitle ?? "Motorcycle";

    case "new-bicycle":
    case "used-bicycle":
      return item.bicycleTitle ?? "Bicycle";

    case "part":
      return item.partTitle ?? "Part & Accessory";

    case "service":
      return item.serviceTitle ?? "Automotive Service";

    default:
      return "Marketplace Item";
  }
}

function getItemSlug(item: WishlistItem): string {
  if (item.itemSlug) return item.itemSlug;

  switch (item.type) {
    case "new":
    case "used":
      return item.carSlug ?? "";

    case "new-motorcycle":
    case "used-motorcycle":
      return item.motorcycleSlug ?? "";

    case "new-bicycle":
    case "used-bicycle":
      return item.bicycleSlug ?? "";

    case "part":
      return item.partSlug ?? "";

    case "service":
      return item.serviceSlug ?? "";

    default:
      return "";
  }
}

function getDetailsPath(item: WishlistItem): string | null {
  const slug = getItemSlug(item);

  if (!slug) return null;

  switch (getItemCategory(item)) {
    case "car":
      return item.type === "new" ? `/new-cars/${slug}` : `/cars/${slug}`;

    case "motorcycle":
      return item.type === "new-motorcycle"
        ? `/new-motorcycles/${slug}`
        : `/motorcycles/${slug}`;

    // These routes will be enabled when their pages are implemented.
    case "bicycle":
    case "parts":
    case "service":
      return null;

    default:
      return null;
  }
}

function getCategoryLabel(item: WishlistItem): string {
  switch (getItemCategory(item)) {
    case "car":
      return item.type === "new" ? "NEW CAR" : "USED CAR";

    case "motorcycle":
      return item.type === "new-motorcycle"
        ? "NEW MOTORCYCLE"
        : "USED MOTORCYCLE";

    case "bicycle":
      return item.type === "new-bicycle" ? "NEW BICYCLE" : "USED BICYCLE";

    case "parts":
      return "PARTS & ACCESSORIES";

    case "service":
      return "AUTOMOTIVE SERVICE";

    default:
      return "MARKETPLACE ITEM";
  }
}

function getCategoryIcon(category: WishlistCategory, size = 24) {
  switch (category) {
    case "car":
      return <CarFront size={size} />;

    case "motorcycle":
    case "bicycle":
      return <Bike size={size} />;

    case "parts":
      return <Package size={size} />;

    case "service":
      return <Wrench size={size} />;

    default:
      return <Heart size={size} />;
  }
}

function getAvailabilityLabel(status: AvailabilityStatus) {
  switch (status) {
    case "available":
      return "Available";

    case "unavailable":
      return "Unavailable";

    case "unverified":
      return "Availability not verified";
  }
}

function getAvailabilityStyle(status: AvailabilityStatus) {
  switch (status) {
    case "available":
      return "bg-emerald-500/10 text-emerald-600";

    case "unavailable":
      return "bg-red-500/10 text-red-500";

    case "unverified":
      return "bg-amber-500/10 text-amber-600";
  }
}

function WishlistImage({
  item,
  title,
  category,
}: {
  item: WishlistItem;
  title: string;
  category: WishlistCategory;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const image = item.image || item.carImage;

  return (
    <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-secondary)]">
      {image && !imageFailed ? (
        <img
          src={image}
          alt={title}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-[var(--muted)]">
          {getCategoryIcon(category, 48)}
        </div>
      )}

      <span className="absolute left-3 top-3 rounded-lg bg-[var(--background)]/90 px-3 py-1.5 text-xs font-bold text-[var(--text)] backdrop-blur">
        {getCategoryLabel(item)}
      </span>
    </div>
  );
}

function WishlistPage() {
  const [activeFilter, setActiveFilter] = useState<WishlistFilter>("all");

  const allItems = useWishlistStore((state) => state.items);

  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist,
  );

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const customers = useCustomerAuthStore((state) => state.customers);

  const isAuthenticated = useCustomerAuthStore((state) =>
    state.isAuthenticated(),
  );

  const currentCustomerId = useMemo(() => {
    if (!isAuthenticated || !currentCustomer) return null;

    const customer = customers.find((item) => item.id === currentCustomer.id);

    return customer?.accountStatus === "active" ? currentCustomer.id : null;
  }, [isAuthenticated, currentCustomer, customers]);

  // Existing live inventory stores.
  const getNewCarById = useNewCarStore((state) => state.getCarById);

  const getUsedCarById = useUsedCarStore((state) => state.getCarById);

  const getMotorcycleById = useMotorcycleStore(
    (state) => state.getMotorcycleById,
  );

  // Keep saved items even when live inventory is unavailable.
  const visibleItems = useMemo(() => {
    if (!currentCustomerId) return [];

    return allItems.filter(
      (item) => (item.customerId ?? null) === currentCustomerId,
    );
  }, [allItems, currentCustomerId]);

  const getAvailability = (item: WishlistItem): AvailabilityStatus => {
    const category = getItemCategory(item);
    const itemId = getItemId(item);

    if (!itemId) return "unavailable";

    // New Cars: validate current listing and stock.
    if (category === "car" && item.type === "new") {
      const car = getNewCarById(itemId);

      if (!car) return "unavailable";

      const isActive = !car.listingStatus || car.listingStatus === "active";

      const hasStock = Number.isInteger(car.stock) && car.stock > 0;

      return isActive && car.status === "available" && hasStock
        ? "available"
        : "unavailable";
    }

    // Used Cars: validate current listing availability.
    if (category === "car" && item.type === "used") {
      const car = getUsedCarById(itemId);

      if (!car) return "unavailable";

      return car.status === "available" ? "available" : "unavailable";
    }

    // Motorcycles: validate current listing and availability.
    if (category === "motorcycle") {
      const motorcycle = getMotorcycleById(itemId);

      if (!motorcycle) return "unavailable";

      const isActive = motorcycle.listingStatus === "active";

      const isAvailable = motorcycle.status === "available";

      return isActive && isAvailable ? "available" : "unavailable";
    }

    /*
     * Bicycle, Parts and Services:
     * Their dedicated live stores are not connected yet.
     * Do not assume that saved snapshots are currently available.
     */
    return "unverified";
  };

  const filteredItems = useMemo(() => {
    if (activeFilter === "all") return visibleItems;

    return visibleItems.filter(
      (item) => getItemCategory(item) === activeFilter,
    );
  }, [visibleItems, activeFilter]);

  const categoryCounts = useMemo(() => {
    return {
      car: visibleItems.filter((item) => getItemCategory(item) === "car")
        .length,

      motorcycle: visibleItems.filter(
        (item) => getItemCategory(item) === "motorcycle",
      ).length,

      bicycle: visibleItems.filter(
        (item) => getItemCategory(item) === "bicycle",
      ).length,

      parts: visibleItems.filter((item) => getItemCategory(item) === "parts")
        .length,

      service: visibleItems.filter(
        (item) => getItemCategory(item) === "service",
      ).length,
    };
  }, [visibleItems]);

  const handleRemove = (item: WishlistItem) => {
    const itemId = getItemId(item);

    if (!itemId) return;

    removeFromWishlist(itemId, item.type, getItemCategory(item));
  };

  const emptyTitle =
    activeFilter === "all"
      ? "Your Wishlist is Empty"
      : `No ${
          filters.find((filter) => filter.value === activeFilter)?.label ??
          "Items"
        } Saved`;

  const emptyDescription =
    activeFilter === "all"
      ? "Explore AutoNest and save your favorite vehicles, products and services."
      : `You haven't saved any ${
          filters
            .find((filter) => filter.value === activeFilter)
            ?.label.toLowerCase() ?? "items"
        } yet. Explore the marketplace and add your favorites.`;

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
            Keep track of your favorite vehicles, products and services.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-[var(--muted)]">
            <span className="flex items-center gap-2">
              <Heart size={17} className="text-[var(--accent)]" />
              {visibleItems.length} saved items
            </span>

            <span className="flex items-center gap-2">
              <CarFront size={17} />
              {categoryCounts.car} Cars
            </span>

            <span className="flex items-center gap-2">
              <Bike size={17} />
              {categoryCounts.motorcycle} Motorcycles
            </span>

            <span className="flex items-center gap-2">
              <Bike size={17} />
              {categoryCounts.bicycle} Bicycles
            </span>

            <span className="flex items-center gap-2">
              <Package size={17} />
              {categoryCounts.parts} Parts
            </span>

            <span className="flex items-center gap-2">
              <Wrench size={17} />
              {categoryCounts.service} Services
            </span>
          </div>
        </div>
      </section>

      {/* Wishlist Content */}
      <section className="px-5 py-10 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Category Filters */}
          <div className="mb-7 flex flex-wrap gap-2">
            {filters.map((filter) => (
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
                const itemId = getItemId(item);
                const title = getItemTitle(item);
                const slug = getItemSlug(item);
                const availability = getAvailability(item);
                const detailsPath = getDetailsPath(item);

                return (
                  <article
                    key={`${category}-${item.type}-${itemId}`}
                    className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="relative">
                      <WishlistImage
                        item={item}
                        title={title}
                        category={category}
                      />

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

                      {(item.brand || item.model) && (
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {[item.brand, item.model].filter(Boolean).join(" · ")}
                        </p>
                      )}

                      {(item.location || item.district || item.city) && (
                        <div className="mt-3 flex items-center gap-1.5 text-sm text-[var(--muted)]">
                          <MapPin size={15} className="shrink-0" />
                          <span className="truncate">
                            {[
                              item.area,
                              item.city,
                              item.district,
                              item.location,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </div>
                      )}

                      <p className="mt-4 font-heading text-xl font-extrabold text-[var(--accent)]">
                        {formatPrice(item.price ?? item.estimatedPrice)}
                      </p>

                      {/* Availability */}
                      <div className="mt-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${getAvailabilityStyle(availability)}`}
                        >
                          {availability === "available" && (
                            <CheckCircle2 size={14} />
                          )}

                          {availability === "unavailable" && (
                            <AlertCircle size={14} />
                          )}

                          {availability === "unverified" && <Clock size={14} />}

                          {getAvailabilityLabel(availability)}
                        </span>
                      </div>

                      {detailsPath ? (
                        <Link
                          to={detailsPath}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                        >
                          View Details
                          <ArrowUpRight size={17} />
                        </Link>
                      ) : (
                        <div
                          className="mt-5 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-center text-sm font-semibold text-[var(--muted)]"
                          title="This category's detail page is not available yet."
                        >
                          Details page coming soon
                        </div>
                      )}

                      {availability === "unverified" && (
                        <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                          Live inventory verification will be available when
                          this category's marketplace is connected.
                        </p>
                      )}

                      {!slug && (
                        <p className="mt-2 text-xs text-[var(--muted)]">
                          This saved item does not have a marketplace URL yet.
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-20 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--surface-secondary)] text-[var(--muted)]">
                {activeFilter === "all" ? (
                  <Heart size={36} />
                ) : (
                  getCategoryIcon(activeFilter, 36)
                )}
              </div>

              <h2 className="mt-5 font-heading text-2xl font-bold text-[var(--text)]">
                {emptyTitle}
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[var(--muted)]">
                {emptyDescription}
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  to="/new-cars"
                  className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  Explore Cars
                </Link>

                <Link
                  to="/new-motorcycles"
                  className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-bold text-[var(--text)] transition hover:border-[var(--accent)]"
                >
                  Explore Motorcycles
                </Link>

                <Link
                  to="/"
                  className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-bold text-[var(--text)] transition hover:border-[var(--accent)]"
                >
                  Explore Marketplace
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default WishlistPage;
