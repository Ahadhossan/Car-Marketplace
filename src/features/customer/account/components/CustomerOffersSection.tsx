import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  CarFront,
  Clock,
  MessageCircle,
  RefreshCw,
  HandCoins,
  XCircle,
  ArrowUpRight,
  CheckCircle2,
  Ban,
} from "lucide-react";
import toast from "react-hot-toast";

import { useCustomerAuthStore } from "../../../../store/customerAuthStore";
import { useOfferStore } from "../../../offer/store/offerStore";
import type { CarOffer, OfferStatus } from "../../../offer/types/offer";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const statusStyles: Record<OfferStatus, string> = {
  pending: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  accepted: "bg-green-500/10 text-green-600 border-green-500/20",
  rejected: "bg-red-500/10 text-red-500 border-red-500/20",
  countered: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  withdrawn: "bg-gray-500/10 text-gray-500 border-gray-500/20",
  expired: "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

const statusLabels: Record<OfferStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  countered: "Counter Offer",
  withdrawn: "Withdrawn",
  expired: "Expired",
};

// --------------------------------------------------
// Offer Card
// --------------------------------------------------

interface OfferCardProps {
  offer: CarOffer;
  onWithdraw: (offerId: string) => void;
  onAcceptCounter: (offerId: string) => void;
  onRejectCounter: (offerId: string) => void;
}

function OfferCard({
  offer,
  onWithdraw,
  onAcceptCounter,
  onRejectCounter,
}: OfferCardProps) {
  const hasCounterOffer =
    offer.counterOfferPrice !== undefined && offer.counterOfferPrice !== null;

  const canRespondToCounter = offer.status === "countered" && hasCounterOffer;

  const canWithdraw =
    (offer.status === "pending" || offer.status === "countered") &&
    new Date(offer.expiresAt).getTime() > Date.now();

  const isAcceptedCounter = offer.status === "accepted" && hasCounterOffer;

  return (
    <article className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
        {/* Car Image */}
        <div className="h-40 w-full shrink-0 overflow-hidden rounded-xl bg-[var(--surface-secondary)] sm:h-32 sm:w-44">
          {offer.carImage ? (
            <img
              src={offer.carImage}
              alt={offer.carTitle}
              className="h-full w-full object-cover"
              loading="lazy"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[var(--muted)]">
              <CarFront size={36} />
            </div>
          )}
        </div>

        {/* Offer Details */}
        <div className="min-w-0 flex-1">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-semibold text-[var(--text)]">
                {offer.carTitle}
              </h3>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Reference: {offer.reference}
              </p>
            </div>

            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                statusStyles[offer.status]
              }`}
            >
              {statusLabels[offer.status]}
            </span>
          </div>

          {/* Prices */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <p className="text-xs text-[var(--muted)]">Asking Price</p>

              <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                {formatPrice(offer.askingPrice)}
              </p>
            </div>

            <div>
              <p className="text-xs text-[var(--muted)]">Your Offer</p>

              <p className="mt-1 text-sm font-bold text-[var(--accent)]">
                {formatPrice(offer.offeredPrice)}
              </p>
            </div>

            {hasCounterOffer && (
              <div>
                <p className="text-xs text-[var(--muted)]">
                  {isAcceptedCounter
                    ? "Accepted Counter Price"
                    : "Seller's Counter"}
                </p>

                <p className="mt-1 text-sm font-semibold text-blue-500">
                  {formatPrice(offer.counterOfferPrice!)}
                </p>
              </div>
            )}
          </div>

          {/* Accepted Price Notice */}
          {offer.status === "accepted" && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/5 p-3">
              <CheckCircle2 size={17} className="shrink-0 text-green-500" />

              <p className="text-sm text-[var(--text)]">
                Your offer has been accepted.
                {isAcceptedCounter
                  ? " The seller's counter price is accepted."
                  : ""}
              </p>
            </div>
          )}

          {/* Dates */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--muted)]">
            <span className="flex items-center gap-1.5">
              <Clock size={14} />
              Submitted: {formatDate(offer.createdAt)}
            </span>

            <span>Expires: {formatDate(offer.expiresAt)}</span>
          </div>

          {/* Seller Response */}
          {offer.sellerMessage && (
            <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
              <p className="mb-1 flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                <MessageCircle size={14} />
                Seller Response
              </p>

              <p className="whitespace-pre-wrap break-words text-sm text-[var(--muted)]">
                {offer.sellerMessage}
              </p>
            </div>
          )}

          {/* Customer Message */}
          {offer.message && (
            <div className="mt-3">
              <p className="text-xs font-semibold text-[var(--text)]">
                Your Message
              </p>

              <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[var(--muted)]">
                {offer.message}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {/* View Car */}
            <Link
              to={`/cars/${offer.carSlug}`}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
            >
              View Car
              <ArrowUpRight size={14} />
            </Link>

            {/* Counter Offer Actions */}
            {canRespondToCounter && (
              <>
                <button
                  type="button"
                  onClick={() => onAcceptCounter(offer.id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700"
                >
                  <CheckCircle2 size={14} />
                  Accept Counter
                </button>

                <button
                  type="button"
                  onClick={() => onRejectCounter(offer.id)}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-500/10"
                >
                  <Ban size={14} />
                  Reject Counter
                </button>
              </>
            )}

            {/* Withdraw */}
            {canWithdraw && (
              <button
                type="button"
                onClick={() => onWithdraw(offer.id)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-500/10"
              >
                <XCircle size={14} />
                Withdraw Offer
              </button>
            )}
          </div>

          {/* Expired Notice */}
          {(offer.status === "expired" ||
            ((offer.status === "pending" || offer.status === "countered") &&
              new Date(offer.expiresAt).getTime() <= Date.now())) && (
            <p className="mt-3 text-xs text-red-500">
              This offer has expired and can no longer be managed.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

// --------------------------------------------------
// Customer Offers Section
// --------------------------------------------------

function CustomerOffersSection() {
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const offers = useOfferStore((state) => state.offers);

  const getCustomerOffers = useOfferStore((state) => state.getCustomerOffers);

  const withdrawOffer = useOfferStore((state) => state.withdrawOffer);

  const acceptCounterOffer = useOfferStore((state) => state.acceptCounterOffer);

  const rejectCounterOffer = useOfferStore((state) => state.rejectCounterOffer);

  const updateExpiredOffers = useOfferStore(
    (state) => state.updateExpiredOffers,
  );

  // Update expired offers.
  useEffect(() => {
    updateExpiredOffers();
  }, [updateExpiredOffers]);

  // Customer-specific offers.
  const customerOffers = currentCustomer
    ? getCustomerOffers(currentCustomer.id)
    : [];

  // Withdraw.
  const handleWithdraw = (offerId: string) => {
    const success = withdrawOffer(offerId);

    if (success) {
      toast.success("Your offer has been withdrawn.");
    } else {
      toast.error(
        "Unable to withdraw this offer. It may no longer be available.",
      );
    }
  };

  // Accept Counter.
  const handleAcceptCounter = (offerId: string) => {
    const success = acceptCounterOffer(offerId);

    if (success) {
      toast.success("You have accepted the seller's counter offer.");
    } else {
      toast.error(
        "Unable to accept this counter offer. It may have expired or changed.",
      );
    }
  };

  // Reject Counter.
  const handleRejectCounter = (offerId: string) => {
    const success = rejectCounterOffer(offerId);

    if (success) {
      toast.success("You have rejected the seller's counter offer.");
    } else {
      toast.error(
        "Unable to reject this counter offer. It may have expired or changed.",
      );
    }
  };

  // Summary.
  const pendingCount = customerOffers.filter(
    (offer) => offer.status === "pending",
  ).length;

  const acceptedCount = customerOffers.filter(
    (offer) => offer.status === "accepted",
  ).length;

  const counteredCount = customerOffers.filter(
    (offer) => offer.status === "countered",
  ).length;

  // Keep store subscription for reactive updates.
  void offers;

  return (
    <section>
      {/* Header */}
      <div className="mb-7">
        <h2 className="text-xl font-bold text-[var(--text)]">My Offers</h2>

        <p className="mt-1 text-sm text-[var(--muted)]">
          Track your car offers and see responses from sellers.
        </p>
      </div>

      {/* Summary */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <p className="text-xs text-[var(--muted)]">Total Offers</p>

          <p className="mt-2 text-2xl font-bold text-[var(--text)]">
            {customerOffers.length}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <p className="text-xs text-[var(--muted)]">Pending</p>

          <p className="mt-2 text-2xl font-bold text-amber-500">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
          <p className="text-xs text-[var(--muted)]">Accepted</p>

          <p className="mt-2 text-2xl font-bold text-green-500">
            {acceptedCount}
          </p>
        </div>
      </div>

      {/* Counter Offer Notice */}
      {counteredCount > 0 && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
          <RefreshCw size={19} className="shrink-0 text-blue-500" />

          <p className="text-sm text-[var(--text)]">
            You have {counteredCount} counter offer
            {counteredCount > 1 ? "s" : ""} waiting for your review.
          </p>
        </div>
      )}

      {/* Offers List */}
      {customerOffers.length > 0 ? (
        <div className="space-y-4">
          {customerOffers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              onWithdraw={handleWithdraw}
              onAcceptCounter={handleAcceptCounter}
              onRejectCounter={handleRejectCounter}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--border)] px-5 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-secondary)] text-[var(--muted)]">
            <HandCoins size={27} />
          </div>

          <h3 className="font-semibold text-[var(--text)]">No Offers Yet</h3>

          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">
            When you make an offer on an available used car, it will appear
            here.
          </p>

          <Link
            to="/cars"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
          >
            Explore Used Cars
            <ArrowUpRight size={16} />
          </Link>
        </div>
      )}
    </section>
  );
}

export default CustomerOffersSection;
