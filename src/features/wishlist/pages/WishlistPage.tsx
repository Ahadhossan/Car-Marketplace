import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Heart, MapPin, Trash2, CarFront, ArrowUpRight } from "lucide-react";

import { useWishlistStore } from "../../../store/wishlistStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";

import type { WishlistItem } from "../../../types/wishlist";

function formatPrice(price: number) {
  return `৳ ${price.toLocaleString("en-BD")}`;
}

function WishlistPage() {
  const allItems = useWishlistStore((state) => state.items);

  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist,
  );

  // Current customer authentication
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

  // Live inventory lookup
  const getNewCarById = useNewCarStore((state) => state.getCarById);

  const getUsedCarById = useUsedCarStore((state) => state.getCarById);

  // Current owner's wishlist + available inventory
  const visibleItems = useMemo(() => {
    return allItems.filter((item) => {
      const itemOwnerId = item.customerId ?? null;

      // Keep guest and customer wishlist separate.
      if (itemOwnerId !== currentCustomerId) {
        return false;
      }

      if (item.type === "new") {
        const car = getNewCarById(item.carId);

        if (!car) {
          return false;
        }

        const isActiveListing =
          !car.listingStatus || car.listingStatus === "active";

        const hasStock = Number.isInteger(car.stock) && car.stock > 0;

        return isActiveListing && hasStock;
      }

      const car = getUsedCarById(item.carId);

      if (!car) {
        return false;
      }

      return car.status === "available";
    });
  }, [allItems, currentCustomerId, getNewCarById, getUsedCarById]);

  const handleRemove = (item: WishlistItem) => {
    removeFromWishlist(item.carId, item.type);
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
            Keep track of the cars you love and want to explore.
          </p>

          <div className="mt-5 flex items-center gap-2 text-sm text-[var(--muted)]">
            <CarFront size={18} className="text-[var(--accent)]" />
            {visibleItems.length} saved{" "}
            {visibleItems.length === 1 ? "vehicle" : "vehicles"}
          </div>
        </div>
      </section>

      {/* Wishlist Content */}
      <section className="px-5 py-10 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {visibleItems.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleItems.map((item) => (
                <article
                  key={`${item.type}-${item.carId}`}
                  className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* Image */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-secondary)]">
                    <img
                      src={item.carImage}
                      alt={item.carTitle}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <span className="absolute left-3 top-3 rounded-lg bg-[var(--background)]/90 px-3 py-1.5 text-xs font-bold text-[var(--text)] backdrop-blur">
                      {item.type === "new" ? "NEW CAR" : "USED CAR"}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      aria-label={`Remove ${item.carTitle} from wishlist`}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 shadow-md transition hover:scale-110 hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  {/* Details */}
                  <div className="p-5">
                    <h2 className="font-heading text-lg font-bold text-[var(--text)]">
                      {item.carTitle}
                    </h2>

                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {item.brand} · {item.model}
                    </p>

                    <div className="mt-3 flex items-center gap-1.5 text-sm text-[var(--muted)]">
                      <MapPin size={15} />
                      {item.location}, Bangladesh
                    </div>

                    <p className="mt-4 font-heading text-xl font-extrabold text-[var(--accent)]">
                      {formatPrice(item.price)}
                    </p>

                    <Link
                      to={
                        item.type === "new"
                          ? `/new-cars/${item.carSlug}`
                          : `/cars/${item.carSlug}`
                      }
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                    >
                      View Details
                      <ArrowUpRight size={17} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-20 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--surface-secondary)] text-[var(--muted)]">
                <Heart size={36} />
              </div>

              <h2 className="mt-5 font-heading text-2xl font-bold text-[var(--text)]">
                Your Wishlist is Empty
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[var(--muted)]">
                You haven't saved any available cars yet. Explore our
                marketplace and add your favorite vehicles to your wishlist.
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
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
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default WishlistPage;
