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

import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { usePromotionStore } from "../../../store/promotionStore";

import type { NewCar } from "../../../types/newCar";
import type { UsedCar } from "../../../types/usedCar";
import type { Promotion } from "../../../store/promotionStore";

const getTodayDate = () => {
  const today = new Date();

  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

/**
 * Validate YYYY-MM-DD dates strictly.
 * Prevents invalid or impossible dates from appearing in promotions.
 */
const isValidDate = (value?: string) => {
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

const isPromotionDateValid = (promotion: Promotion, today: string) => {
  if (!isValidDate(promotion.startDate) || !isValidDate(promotion.endDate)) {
    return false;
  }

  if (promotion.startDate > promotion.endDate) {
    return false;
  }

  return promotion.startDate <= today && promotion.endDate >= today;
};

const formatPrice = (price?: number) => {
  if (price === undefined || !Number.isFinite(price)) return null;

  return `৳ ${price.toLocaleString("en-BD")}`;
};

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const getDiscountInfo = (promotion: {
  type: string;
  discountType?: "percentage" | "amount";
  discountValue?: number;
  discountPercentage?: number;
}) => {
  if (promotion.type !== "discount") return null;

  const value = promotion.discountValue ?? promotion.discountPercentage;

  if (value === undefined || !Number.isFinite(value)) return null;

  const discountType =
    promotion.discountType ??
    (promotion.discountPercentage !== undefined ? "percentage" : "amount");

  if (discountType === "percentage") {
    return {
      label: `${value}% OFF`,
      type: "percentage",
    };
  }

  return {
    label: `${formatPrice(value)} OFF`,
    type: "amount",
  };
};

const getOfferTypeLabel = (type: string) => {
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

type RelatedVehicle =
  | {
      type: "new";
      slug: string;
    }
  | {
      type: "used";
      slug: string;
    };

/**
 * Resolve and validate the vehicle attached to a promotion.
 *
 * Store records override demo records.
 * Deleted vehicles are never eligible.
 */
const getRelatedVehicle = (
  promotion: Promotion,
  newCarMap: Map<string, NewCar>,
  usedCarMap: Map<string, UsedCar>,
  deletedNewCarIds: Set<string>,
  deletedUsedCarIds: Set<string>,
): RelatedVehicle | null | undefined => {
  const hasVehicleReference = Boolean(
    promotion.carType || promotion.carId || promotion.carSlug,
  );

  // General promotion without a related vehicle.
  if (!hasVehicleReference) return null;

  // Vehicle promotions must have a valid type and slug.
  if (!promotion.carType || !promotion.carSlug) {
    return undefined;
  }

  if (promotion.carType === "new") {
    const car = promotion.carId
      ? Array.from(newCarMap.values()).find(
          (item) => item.id === promotion.carId,
        )
      : Array.from(newCarMap.values()).find(
          (item) => item.slug === promotion.carSlug,
        );

    if (!car) return undefined;

    if (
      car.slug !== promotion.carSlug ||
      car.status !== "available" ||
      car.stock <= 0 ||
      deletedNewCarIds.has(car.id)
    ) {
      return undefined;
    }

    return {
      type: "new",
      slug: car.slug,
    };
  }

  if (promotion.carType === "used") {
    const car = promotion.carId
      ? Array.from(usedCarMap.values()).find(
          (item) => item.id === promotion.carId,
        )
      : Array.from(usedCarMap.values()).find(
          (item) => item.slug === promotion.carSlug,
        );

    if (!car) return undefined;

    if (
      car.slug !== promotion.carSlug ||
      car.status !== "available" ||
      deletedUsedCarIds.has(car.id)
    ) {
      return undefined;
    }

    return {
      type: "used",
      slug: car.slug,
    };
  }

  return undefined;
};

export default function SpecialOffersSection() {
  const allPromotions = usePromotionStore((state) => state.promotions);

  const storeNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const storeUsedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const today = getTodayDate();

  // Merge demo and store New Cars.
  // Store records override demo records with the same slug.
  const newCarMap = new Map<string, NewCar>();

  demoNewCars.forEach((car) => newCarMap.set(car.slug, car));
  storeNewCars.forEach((car) => newCarMap.set(car.slug, car));

  // Merge demo and store Used Cars.
  // Store records override demo records with the same slug.
  const usedCarMap = new Map<string, UsedCar>();

  demoUsedCars.forEach((car) => usedCarMap.set(car.slug, car));
  storeUsedCars.forEach((car) => usedCarMap.set(car.slug, car));

  // Collect soft-deleted vehicle IDs.
  const deletedNewCarIds = new Set(deletedNewCars.map((item) => item.car.id));

  const deletedUsedCarIds = new Set(deletedUsedCars.map((item) => item.car.id));

  // Only show approved, active, date-valid promotions
  // with valid related vehicles when applicable.
  const promotions = allPromotions.filter((promotion) => {
    if (
      promotion.status !== "active" ||
      !isPromotionDateValid(promotion, today)
    ) {
      return false;
    }

    const vehicle = getRelatedVehicle(
      promotion,
      newCarMap,
      usedCarMap,
      deletedNewCarIds,
      deletedUsedCarIds,
    );

    // undefined means invalid vehicle reference.
    // null means a general promotion.
    return vehicle !== undefined;
  });

  if (promotions.length === 0) return null;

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
            {/* Eyebrow */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-4 py-2">
              <Flame size={15} className="text-[var(--accent)]" />

              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
                Limited Time Deals
              </span>
            </div>

            {/* Heading */}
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
          {promotions.map((promotion) => {
            const discountInfo = getDiscountInfo(promotion);

            const offerTypeLabel = getOfferTypeLabel(promotion.type);

            const offerPrice = formatPrice(promotion.offerPrice);
            const originalPrice = formatPrice(promotion.originalPrice);

            const hasSpecialPrice =
              promotion.type === "special-price" &&
              promotion.offerPrice !== undefined;

            const vehicle = getRelatedVehicle(
              promotion,
              newCarMap,
              usedCarMap,
              deletedNewCarIds,
              deletedUsedCarIds,
            );

            const detailsPath =
              vehicle?.type === "new"
                ? `/new-cars/${encodeURIComponent(vehicle.slug)}`
                : vehicle?.type === "used"
                  ? `/cars/${encodeURIComponent(vehicle.slug)}`
                  : null;

            const bookingPath =
              vehicle?.type === "new" ? `${detailsPath}/book` : null;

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

                  {/* Image Overlay */}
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

                  {/* Decorative Icon */}
                  <div className="absolute bottom-4 left-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-md">
                    <Sparkles size={19} />
                  </div>
                </div>

                {/* Offer Content */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  {/* Dealer & Title */}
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
                  {promotion.carName && (
                    <div className="mt-5 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]/70 p-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]/10">
                        <CarFront size={18} className="text-[var(--accent)]" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                          Related Vehicle
                        </p>

                        <p className="truncate text-sm font-bold text-[var(--text)]">
                          {promotion.carName}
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
