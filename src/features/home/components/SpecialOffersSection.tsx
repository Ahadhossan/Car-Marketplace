import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Tag,
  Gift,
  Clock,
  Percent,
  Banknote,
  CarFront,
  Sparkles,
  Flame,
} from "lucide-react";

import { newCars as demoNewCars } from "../../../data/newCars";
import { usedCars as demoUsedCars } from "../../../data/usedCars";

import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { usePromotionStore } from "../../../store/promotionStore";

import type { NewCar } from "../../../types/newCar";
import type { UsedCar } from "../../../types/usedCar";
import type { Promotion } from "../../../store/promotionStore";

// --------------------------------------------------
// DATE HELPERS
// --------------------------------------------------

const getTodayDate = (): string => {
  const today = new Date();

  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

const isValidDate = (value?: string): boolean => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const isPromotionDateValid = (promotion: Promotion, today: string): boolean => {
  if (!isValidDate(promotion.startDate) || !isValidDate(promotion.endDate)) {
    return false;
  }

  if (promotion.startDate > promotion.endDate) {
    return false;
  }

  return promotion.startDate <= today && promotion.endDate >= today;
};

const formatDate = (date: string): string =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// --------------------------------------------------
// PRICE HELPERS
// --------------------------------------------------

const isPositiveFiniteNumber = (value: number | undefined): value is number => {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
};

const formatPrice = (price?: number): string | null => {
  if (!isPositiveFiniteNumber(price)) return null;

  return `৳ ${price.toLocaleString("en-BD")}`;
};

// --------------------------------------------------
// DISCOUNT HELPERS
// --------------------------------------------------

interface DiscountInfo {
  label: string;
  type: "percentage" | "amount";
}

const getDiscountInfo = (promotion: Promotion): DiscountInfo | null => {
  if (promotion.type !== "discount") return null;

  const value = promotion.discountValue ?? promotion.discountPercentage;

  if (!isPositiveFiniteNumber(value)) return null;

  const discountType =
    promotion.discountType ??
    (promotion.discountPercentage !== undefined ? "percentage" : "amount");

  if (discountType === "percentage") {
    if (value > 100) return null;

    return {
      label: `${value}% OFF`,
      type: "percentage",
    };
  }

  if (discountType === "amount") {
    const formattedPrice = formatPrice(value);

    if (!formattedPrice) return null;

    return {
      label: `${formattedPrice} OFF`,
      type: "amount",
    };
  }

  return null;
};

// --------------------------------------------------
// PROMOTION CONTENT VALIDATION
// --------------------------------------------------

const isPromotionContentValid = (promotion: Promotion): boolean => {
  if (
    !promotion.id?.trim() ||
    !promotion.dealerId?.trim() ||
    !promotion.title?.trim() ||
    !promotion.description?.trim() ||
    !promotion.dealerName?.trim()
  ) {
    return false;
  }

  if (promotion.type === "discount") {
    return getDiscountInfo(promotion) !== null;
  }

  if (promotion.type === "special-price") {
    if (!isPositiveFiniteNumber(promotion.offerPrice)) {
      return false;
    }

    if (promotion.originalPrice !== undefined) {
      if (
        !isPositiveFiniteNumber(promotion.originalPrice) ||
        promotion.offerPrice >= promotion.originalPrice
      ) {
        return false;
      }
    }
  }

  return true;
};

// --------------------------------------------------
// OFFER LABEL
// --------------------------------------------------

const getOfferTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    discount: "DISCOUNT OFFER",
    "special-price": "SPECIAL PRICE",
    emi: "EMI OFFER",
    "free-accessories": "FREE ACCESSORIES",
    exchange: "EXCHANGE OFFER",
    other: "SPECIAL OFFER",
  };

  return labels[type] ?? "SPECIAL OFFER";
};

// --------------------------------------------------
// VEHICLE TYPES
// --------------------------------------------------

type RelatedVehicle =
  | {
      type: "new";
      slug: string;
      name: string;
    }
  | {
      type: "used";
      slug: string;
      name: string;
    };

interface VehicleMaps {
  newCarsBySlug: Map<string, NewCar>;
  newCarsById: Map<string, NewCar>;
  usedCarsBySlug: Map<string, UsedCar>;
  usedCarsById: Map<string, UsedCar>;
}

// --------------------------------------------------
// VEHICLE RESOLUTION
// --------------------------------------------------

/**
 * null      = General promotion.
 * undefined = Invalid or unavailable vehicle.
 * object    = Valid public vehicle.
 */
const getRelatedVehicle = (
  promotion: Promotion,
  vehicleMaps: VehicleMaps,
): RelatedVehicle | null | undefined => {
  const hasVehicleReference = Boolean(
    promotion.carType || promotion.carId || promotion.carSlug,
  );

  if (!hasVehicleReference) return null;

  if (!promotion.carType || !promotion.carSlug) {
    return undefined;
  }

  if (promotion.carType === "new") {
    const car = promotion.carId
      ? vehicleMaps.newCarsById.get(promotion.carId)
      : vehicleMaps.newCarsBySlug.get(promotion.carSlug);

    if (!car || car.slug !== promotion.carSlug) {
      return undefined;
    }

    return {
      type: "new",
      slug: car.slug,
      name: car.title,
    };
  }

  if (promotion.carType === "used") {
    const car = promotion.carId
      ? vehicleMaps.usedCarsById.get(promotion.carId)
      : vehicleMaps.usedCarsBySlug.get(promotion.carSlug);

    if (!car || car.slug !== promotion.carSlug) {
      return undefined;
    }

    return {
      type: "used",
      slug: car.slug,
      name: car.title,
    };
  }

  return undefined;
};

interface ValidPromotion {
  promotion: Promotion;
  vehicle: RelatedVehicle | null;
}

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

export default function SpecialOffersSection() {
  const allPromotions = usePromotionStore((state) => state.promotions);

  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const storeUsedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const dealers = useDealerAuthStore((state) => state.dealers);

  const today = getTodayDate();

  const promotions = useMemo<ValidPromotion[]>(() => {
    // ------------------------------------------------
    // DEALER LOOKUP
    // ------------------------------------------------

    const dealersById = new Map(dealers.map((dealer) => [dealer.id, dealer]));

    // ------------------------------------------------
    // MERGE NEW CARS
    // ------------------------------------------------

    const newCarMap = new Map<string, NewCar>();

    demoNewCars.forEach((car) => {
      if (car.slug) {
        newCarMap.set(car.slug, car);
      }
    });

    storeNewCars.forEach((car) => {
      if (car.slug) {
        newCarMap.set(car.slug, car);
      }
    });

    // ------------------------------------------------
    // MERGE USED CARS
    // ------------------------------------------------

    const usedCarMap = new Map<string, UsedCar>();

    demoUsedCars.forEach((car) => {
      if (car.slug) {
        usedCarMap.set(car.slug, car);
      }
    });

    storeUsedCars.forEach((car) => {
      if (car.slug) {
        usedCarMap.set(car.slug, car);
      }
    });

    // ------------------------------------------------
    // DELETED VEHICLE LOOKUPS
    // ------------------------------------------------

    const deletedNewCarIds = new Set(deletedNewCars.map((item) => item.car.id));

    const deletedNewCarSlugs = new Set(
      deletedNewCars.map((item) => item.car.slug),
    );

    const deletedUsedCarIds = new Set(
      deletedUsedCars.map((item) => item.car.id),
    );

    const deletedUsedCarSlugs = new Set(
      deletedUsedCars.map((item) => item.car.slug),
    );

    // ------------------------------------------------
    // REGISTERED NEW CAR INVENTORY
    // ------------------------------------------------

    const registeredNewCarIds = new Set(storeNewCars.map((car) => car.id));

    const registeredNewCarSlugs = new Set(storeNewCars.map((car) => car.slug));

    // ------------------------------------------------
    // PUBLIC NEW CAR LOOKUPS
    // ------------------------------------------------

    const publicNewCarsBySlug = new Map<string, NewCar>();
    const publicNewCarsById = new Map<string, NewCar>();

    newCarMap.forEach((car) => {
      if (
        !car.id ||
        !car.slug ||
        deletedNewCarIds.has(car.id) ||
        deletedNewCarSlugs.has(car.slug) ||
        car.status !== "available" ||
        !Number.isFinite(car.stock) ||
        car.stock <= 0
      ) {
        return;
      }

      const isRegisteredInventory =
        registeredNewCarIds.has(car.id) || registeredNewCarSlugs.has(car.slug);

      if (isRegisteredInventory) {
        if (!car.dealerId) return;

        const dealer = dealersById.get(car.dealerId);

        if (!isDealerEligibleForPublicListings(dealer)) {
          return;
        }
      }

      publicNewCarsBySlug.set(car.slug, car);
      publicNewCarsById.set(car.id, car);
    });

    // ------------------------------------------------
    // PUBLIC USED CAR LOOKUPS
    // ------------------------------------------------

    const publicUsedCarsBySlug = new Map<string, UsedCar>();
    const publicUsedCarsById = new Map<string, UsedCar>();

    usedCarMap.forEach((car) => {
      if (
        !car.id ||
        !car.slug ||
        deletedUsedCarIds.has(car.id) ||
        deletedUsedCarSlugs.has(car.slug) ||
        car.status !== "available"
      ) {
        return;
      }

      publicUsedCarsBySlug.set(car.slug, car);
      publicUsedCarsById.set(car.id, car);
    });

    // ------------------------------------------------
    // VEHICLE MAPS
    // ------------------------------------------------

    const vehicleMaps: VehicleMaps = {
      newCarsBySlug: publicNewCarsBySlug,
      newCarsById: publicNewCarsById,
      usedCarsBySlug: publicUsedCarsBySlug,
      usedCarsById: publicUsedCarsById,
    };

    // ------------------------------------------------
    // VALIDATE PUBLIC PROMOTIONS
    // ------------------------------------------------

    return allPromotions.reduce<ValidPromotion[]>((result, promotion) => {
      if (
        promotion.status !== "active" ||
        !isPromotionDateValid(promotion, today) ||
        !isPromotionContentValid(promotion)
      ) {
        return result;
      }

      // Promotion owner must be an eligible dealer.
      const dealer = dealersById.get(promotion.dealerId);

      if (!isDealerEligibleForPublicListings(dealer)) {
        return result;
      }

      // Resolve related vehicle, if any.
      const vehicle = getRelatedVehicle(promotion, vehicleMaps);

      if (vehicle === undefined) {
        return result;
      }

      result.push({
        promotion,
        vehicle,
      });

      return result;
    }, []);
  }, [
    allPromotions,
    today,
    storeNewCars,
    deletedNewCars,
    storeUsedCars,
    deletedUsedCars,
    dealers,
  ]);

  if (promotions.length === 0) return null;

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <section
      aria-labelledby="special-offers-heading"
      className="relative isolate overflow-hidden px-5 py-20 lg:px-8"
    >
      {/* Background Decorations */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-20 -z-10 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-[110px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-[110px]"
      />

      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-4 py-2">
              <Flame size={15} className="text-[var(--accent)]" />

              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                Limited Time Deals
              </span>
            </div>

            <h2
              id="special-offers-heading"
              className="font-heading text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl"
            >
              Special Offers{" "}
              <span className="text-[var(--accent)]">& Promotions</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--muted)] sm:text-base">
              Discover exclusive deals, exciting discounts and special offers
              from our authorized dealers and registered showrooms across
              Bangladesh.
            </p>
          </div>

          {/* Promotion Count */}
          <div className="inline-flex w-fit shrink-0 items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10">
              <Gift size={19} className="text-[var(--accent)]" />
            </div>

            <div>
              <p className="text-lg font-extrabold text-[var(--text)]">
                {promotions.length}
              </p>

              <p className="text-xs font-medium text-[var(--muted)]">
                Active Offers
              </p>
            </div>
          </div>
        </div>

        {/* Promotions Grid */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {promotions.map(({ promotion, vehicle }) => {
            const discountInfo = getDiscountInfo(promotion);
            const offerTypeLabel = getOfferTypeLabel(promotion.type);

            const offerPrice = formatPrice(promotion.offerPrice);
            const originalPrice = formatPrice(promotion.originalPrice);

            const hasSpecialPrice =
              promotion.type === "special-price" && offerPrice !== null;

            const detailsPath =
              vehicle?.type === "new"
                ? `/new-cars/${encodeURIComponent(vehicle.slug)}`
                : vehicle?.type === "used"
                  ? `/cars/${encodeURIComponent(vehicle.slug)}`
                  : null;

            const bookingPath =
              vehicle?.type === "new" && detailsPath
                ? `${detailsPath}/book`
                : null;

            return (
              <article
                key={promotion.id}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/40 hover:shadow-2xl hover:shadow-black/10"
              >
                {/* Offer Image */}
                <div className="relative h-56 shrink-0 overflow-hidden bg-[var(--surface-secondary)]">
                  {promotion.imageUrl ? (
                    <img
                      src={promotion.imageUrl}
                      alt={promotion.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Gift
                        size={58}
                        strokeWidth={1.2}
                        className="text-[var(--muted)]"
                      />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />

                  {/* Offer Badge */}
                  <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-extrabold text-[var(--accent-foreground)] shadow-lg">
                    {discountInfo?.type === "percentage" ? (
                      <Percent size={14} />
                    ) : discountInfo?.type === "amount" ? (
                      <Banknote size={15} />
                    ) : (
                      <Tag size={14} />
                    )}

                    {discountInfo?.label ?? offerTypeLabel}
                  </div>

                  {/* Expiry Badge */}
                  <div className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/65 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md">
                    <Clock size={13} />
                    Ends {formatDate(promotion.endDate)}
                  </div>

                  <div className="absolute bottom-4 left-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-md">
                    <Sparkles size={19} />
                  </div>
                </div>

                {/* Offer Content */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />

                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                        {promotion.dealerName}
                      </p>
                    </div>

                    <h3 className="line-clamp-1 text-xl font-extrabold text-[var(--text)] transition-colors group-hover:text-[var(--accent)]">
                      {promotion.title}
                    </h3>

                    <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-[var(--muted)]">
                      {promotion.description}
                    </p>
                  </div>

                  {/* Related Car */}
                  {vehicle && (
                    <div className="mt-5 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]/70 p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]/10">
                        <CarFront size={18} className="text-[var(--accent)]" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                          Related Vehicle
                        </p>

                        <p className="truncate text-sm font-bold text-[var(--text)]">
                          {vehicle.name || promotion.carName}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Special Price */}
                  {hasSpecialPrice && (
                    <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-[var(--border)] pt-5">
                      <div>
                        <p className="mb-1 text-xs font-medium text-[var(--muted)]">
                          Special Offer Price
                        </p>

                        <span className="text-2xl font-extrabold tracking-tight text-[var(--text)]">
                          {offerPrice}
                        </span>
                      </div>

                      {originalPrice && (
                        <span className="mb-1 text-sm font-medium text-[var(--muted)] line-through">
                          {originalPrice}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Validity */}
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                    <div className="flex min-w-0 items-center gap-2 text-xs text-[var(--muted)]">
                      <CalendarDays size={15} className="shrink-0" />
                      <span>Valid until {formatDate(promotion.endDate)}</span>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold text-emerald-500">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Active
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex flex-col gap-2 border-t border-[var(--border)] pt-5">
                    {vehicle?.type === "new" && bookingPath && detailsPath ? (
                      <>
                        <Link
                          to={bookingPath}
                          className="group/button inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3.5 text-sm font-bold text-[var(--accent-foreground)] shadow-lg shadow-[var(--accent)]/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[var(--accent)]/20"
                        >
                          Book Now
                          <ArrowRight
                            size={17}
                            className="transition-transform duration-300 group-hover/button:translate-x-1"
                          />
                        </Link>

                        <Link
                          to={detailsPath}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition-all duration-300 hover:border-[var(--accent)]/40 hover:bg-[var(--surface-secondary)]"
                        >
                          View Car Details
                          <ArrowRight size={16} />
                        </Link>
                      </>
                    ) : vehicle?.type === "used" && detailsPath ? (
                      <Link
                        to={detailsPath}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3.5 text-sm font-semibold text-[var(--text)] transition-all duration-300 hover:border-[var(--accent)]/40 hover:bg-[var(--surface-secondary)]"
                      >
                        View Car Details
                        <ArrowRight size={16} />
                      </Link>
                    ) : (
                      <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-4 text-center">
                        <p className="text-xs font-medium text-[var(--muted)]">
                          Contact the dealer for more details about this offer.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
