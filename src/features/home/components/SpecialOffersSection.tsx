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
} from "lucide-react";

import { usePromotionStore } from "../../../store/promotionStore";

const getTodayDate = () => {
  const today = new Date();

  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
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

  if (value === undefined) return null;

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

export default function SpecialOffersSection() {
  const allPromotions = usePromotionStore((state) => state.promotions);

  const today = getTodayDate();

  const promotions = allPromotions.filter(
    (promotion) =>
      promotion.status === "active" &&
      promotion.startDate <= today &&
      promotion.endDate >= today,
  );

  if (promotions.length === 0) return null;

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[var(--accent)]/15 px-3 py-1.5 text-xs font-semibold text-[var(--accent)]">
              <Tag size={14} />
              LIMITED TIME DEALS
            </div>

            <h2 className="text-2xl font-bold text-[var(--text)] sm:text-3xl">
              Special Offers & Promotions
            </h2>

            <p className="mt-2 max-w-xl text-sm text-[var(--muted)] sm:text-base">
              Discover exclusive deals and exciting offers from our authorized
              dealers and registered showrooms.
            </p>
          </div>
        </div>

        {/* Offers Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {promotions.map((promotion) => {
            const discountInfo = getDiscountInfo(promotion);

            const offerTypeLabel = getOfferTypeLabel(promotion.type);

            const offerPrice = formatPrice(promotion.offerPrice);
            const originalPrice = formatPrice(promotion.originalPrice);

            const hasSpecialPrice =
              promotion.type === "special-price" &&
              promotion.offerPrice !== undefined;

            return (
              <article
                key={promotion.id}
                className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Offer Image */}
                <div className="relative h-52 overflow-hidden bg-[var(--surface-secondary)]">
                  {promotion.imageUrl ? (
                    <img
                      src={promotion.imageUrl}
                      alt={promotion.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Gift size={52} className="text-[var(--muted)]" />
                    </div>
                  )}

                  {/* Discount Badge */}
                  <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent-foreground)] shadow-lg">
                    {discountInfo?.type === "percentage" ? (
                      <Percent size={13} />
                    ) : discountInfo?.type === "amount" ? (
                      <Banknote size={14} />
                    ) : (
                      <Tag size={13} />
                    )}

                    {discountInfo?.label ?? offerTypeLabel}
                  </div>

                  {/* Expiry Date */}
                  <div className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-lg bg-black/75 px-3 py-2 text-xs font-medium text-white backdrop-blur-sm">
                    <Clock size={13} />
                    Ends {formatDate(promotion.endDate)}
                  </div>
                </div>

                {/* Offer Details */}
                <div className="space-y-4 p-5">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                      {promotion.dealerName}
                    </p>

                    <h3 className="line-clamp-1 text-lg font-bold text-[var(--text)]">
                      {promotion.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--muted)]">
                      {promotion.description}
                    </p>
                  </div>

                  {/* Related Car */}
                  {promotion.carName && (
                    <p className="flex items-center gap-2 text-sm font-medium text-[var(--text)]">
                      <CarFront size={16} className="text-[var(--accent)]" />
                      {promotion.carName}
                    </p>
                  )}

                  {/* Special Price */}
                  {hasSpecialPrice && (
                    <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-4">
                      <div>
                        <p className="text-xs text-[var(--muted)]">
                          Special Offer Price
                        </p>
                        <span className="text-xl font-bold text-[var(--text)]">
                          {offerPrice}
                        </span>
                      </div>

                      {originalPrice && (
                        <span className="mt-4 text-sm text-[var(--muted)] line-through">
                          {originalPrice}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Validity */}
                  <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
                    <span className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                      <CalendarDays size={14} />
                      Valid until {formatDate(promotion.endDate)}
                    </span>

                    <span className="text-xs font-semibold text-emerald-500">
                      Available Now
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 border-t border-[var(--border)] pt-4">
                    {promotion.carSlug ? (
                      <>
                        <Link
                          to={`/new-cars/${encodeURIComponent(promotion.carSlug)}/book`}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
                        >
                          Book Now
                          <ArrowRight size={16} />
                        </Link>

                        <Link
                          to={`/new-cars/${encodeURIComponent(promotion.carSlug)}`}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                        >
                          View Car Details
                          <ArrowRight size={15} />
                        </Link>
                      </>
                    ) : (
                      <div className="rounded-xl bg-[var(--surface-secondary)] px-4 py-3 text-center text-xs text-[var(--muted)]">
                        Contact the dealer for this offer.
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
