import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Ban,
  CheckCircle2,
  Clock,
  HandCoins,
  MessageCircle,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import { useOfferStore } from "../store/offerStore";
import type { CarOffer, OfferStatus } from "../types/offer";

type OfferFilter = "all" | OfferStatus;

const filters: { label: string; value: OfferFilter }[] = [
  { label: "All Offers", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Accepted", value: "accepted" },
  { label: "Rejected", value: "rejected" },
  { label: "Countered", value: "countered" },
  { label: "Withdrawn", value: "withdrawn" },
  { label: "Expired", value: "expired" },
];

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

function isExpired(offer: CarOffer) {
  const expiryTime = new Date(offer.expiresAt).getTime();

  return !Number.isFinite(expiryTime) || expiryTime <= Date.now();
}

// --------------------------------------------------
// Offer Card
// --------------------------------------------------

function OfferCard({
  offer,
  onAccept,
  onReject,
  onCounter,
}: {
  offer: CarOffer;
  onAccept: (offerId: string) => void;
  onReject: (offerId: string) => void;
  onCounter: (offer: CarOffer) => void;
}) {
  const canRespond = offer.status === "pending" && !isExpired(offer);

  return (
    <article className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
        {/* Car Image */}
        <div className="h-40 w-full shrink-0 overflow-hidden rounded-xl bg-[var(--surface-secondary)] sm:h-32 sm:w-44">
          {offer.carImage ? (
            <img
              src={offer.carImage}
              alt={offer.carTitle}
              loading="lazy"
              className="h-full w-full object-cover"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[var(--muted)]">
              <HandCoins size={36} />
            </div>
          )}
        </div>

        {/* Details */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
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

          {/* Customer Information */}
          <div className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-3">
            <p className="text-sm font-semibold text-[var(--text)]">
              {offer.customerName}
            </p>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
              <span>{offer.customerEmail}</span>
              <span>{offer.customerPhone}</span>
            </div>
          </div>

          {/* Price Information */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <p className="text-xs text-[var(--muted)]">Asking Price</p>
              <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                {formatPrice(offer.askingPrice)}
              </p>
            </div>

            <div>
              <p className="text-xs text-[var(--muted)]">Customer Offer</p>
              <p className="mt-1 text-sm font-bold text-[var(--accent)]">
                {formatPrice(offer.offeredPrice)}
              </p>
            </div>

            {offer.counterOfferPrice !== undefined && (
              <div>
                <p className="text-xs text-[var(--muted)]">Your Counter</p>
                <p className="mt-1 text-sm font-semibold text-blue-500">
                  {formatPrice(offer.counterOfferPrice)}
                </p>
              </div>
            )}
          </div>

          {/* Customer Message */}
          {offer.message && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-[var(--text)]">
                Customer Message
              </p>

              <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[var(--muted)]">
                {offer.message}
              </p>
            </div>
          )}

          {/* Seller Response */}
          {offer.sellerMessage && (
            <div className="mt-3 rounded-xl border border-[var(--border)] p-3">
              <p className="mb-1 flex items-center gap-2 text-xs font-semibold text-[var(--text)]">
                <MessageCircle size={14} />
                Your Response
              </p>

              <p className="whitespace-pre-wrap break-words text-sm text-[var(--muted)]">
                {offer.sellerMessage}
              </p>
            </div>
          )}

          {/* Dates */}
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-[var(--muted)]">
            <span className="flex items-center gap-1.5">
              <Clock size={14} />
              Submitted: {formatDate(offer.createdAt)}
            </span>

            <span>Expires: {formatDate(offer.expiresAt)}</span>
          </div>

          {/* Actions */}
          {canRespond && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onAccept(offer.id)}
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-700"
              >
                <CheckCircle2 size={14} />
                Accept
              </button>

              <button
                type="button"
                onClick={() => onReject(offer.id)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-500/10"
              >
                <Ban size={14} />
                Reject
              </button>

              <button
                type="button"
                onClick={() => onCounter(offer)}
                className="inline-flex items-center gap-2 rounded-lg border border-blue-500/20 px-3 py-2 text-xs font-semibold text-blue-500 transition hover:bg-blue-500/10"
              >
                <RefreshCw size={14} />
                Counter Offer
              </button>
            </div>
          )}

          {/* Expired Notice */}
          {offer.status === "expired" && (
            <p className="mt-4 text-xs text-red-500">
              This offer has expired and can no longer be managed.
            </p>
          )}

          {/* View Car */}
          <div className="mt-4">
            <Link
              to={`/cars/${offer.carSlug}`}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text)] hover:text-[var(--accent)]"
            >
              View Car
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

// --------------------------------------------------
// Counter Offer Modal
// --------------------------------------------------

function CounterOfferModal({
  offer,
  onClose,
  onSubmit,
}: {
  offer: CarOffer;
  onClose: () => void;
  onSubmit: (price: number, message: string) => void;
}) {
  const [price, setPrice] = useState(String(offer.offeredPrice));
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const numericPrice = Number(price);

    if (
      !Number.isSafeInteger(numericPrice) ||
      numericPrice <= offer.offeredPrice ||
      numericPrice > offer.askingPrice
    ) {
      toast.error(
        "Counter price must be higher than the customer offer and cannot exceed the asking price.",
      );
      return;
    }

    onSubmit(numericPrice, message);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="counter-offer-title"
        className="my-auto w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xl"
      >
        <div className="flex items-center justify-between gap-3">
          <h3
            id="counter-offer-title"
            className="text-lg font-bold text-[var(--text)]"
          >
            Send Counter Offer
          </h3>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-secondary)]"
            aria-label="Close counter offer modal"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Set your proposed price for {offer.carTitle}.
        </p>

        <div className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-3 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-[var(--muted)]">Customer Offer</span>

            <strong className="text-[var(--text)]">
              {formatPrice(offer.offeredPrice)}
            </strong>
          </div>

          <div className="mt-2 flex justify-between gap-3">
            <span className="text-[var(--muted)]">Asking Price</span>

            <strong className="text-[var(--text)]">
              {formatPrice(offer.askingPrice)}
            </strong>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="counter-price"
              className="mb-2 block text-sm font-medium text-[var(--text)]"
            >
              Counter Price (BDT)
            </label>

            <input
              id="counter-price"
              type="number"
              min={offer.offeredPrice + 1}
              max={offer.askingPrice}
              step="1"
              required
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              placeholder="Enter your counter price"
            />
          </div>

          <div>
            <label
              htmlFor="counter-message"
              className="mb-2 block text-sm font-medium text-[var(--text)]"
            >
              Message (Optional)
            </label>

            <textarea
              id="counter-message"
              rows={3}
              maxLength={500}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              placeholder="Write a message to the customer..."
            />
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-secondary)]"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] hover:opacity-90"
            >
              Send Counter Offer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --------------------------------------------------
// Offers Management Page
// --------------------------------------------------

function DealerOffersPage() {
  const offers = useOfferStore((state) => state.offers);

  const getSellerOffers = useOfferStore((state) => state.getSellerOffers);

  const acceptOffer = useOfferStore((state) => state.acceptOffer);
  const rejectOffer = useOfferStore((state) => state.rejectOffer);
  const counterOffer = useOfferStore((state) => state.counterOffer);

  const updateExpiredOffers = useOfferStore(
    (state) => state.updateExpiredOffers,
  );

  const [activeFilter, setActiveFilter] = useState<OfferFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedOffer, setSelectedOffer] = useState<CarOffer | null>(null);

  // Update expired offers.
  useEffect(() => {
    updateExpiredOffers();
  }, [updateExpiredOffers]);

  // Store ownership validation decides which seller can see offers.
  const sellerOffers = useMemo(
    () => getSellerOffers(),
    [offers, getSellerOffers],
  );

  // Search and filter.
  const filteredOffers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return sellerOffers.filter((offer) => {
      const matchesFilter =
        activeFilter === "all" || offer.status === activeFilter;

      const matchesSearch =
        !normalizedSearch ||
        offer.customerName.toLowerCase().includes(normalizedSearch) ||
        offer.carTitle.toLowerCase().includes(normalizedSearch) ||
        offer.reference.toLowerCase().includes(normalizedSearch);

      return matchesFilter && matchesSearch;
    });
  }, [sellerOffers, activeFilter, search]);

  // Summary.
  const pendingCount = sellerOffers.filter(
    (offer) => offer.status === "pending",
  ).length;

  const acceptedCount = sellerOffers.filter(
    (offer) => offer.status === "accepted",
  ).length;

  const counteredCount = sellerOffers.filter(
    (offer) => offer.status === "countered",
  ).length;

  // Accept.
  const handleAccept = (offerId: string) => {
    const success = acceptOffer(offerId);

    if (success) {
      toast.success("Customer offer accepted.");
    } else {
      toast.error(
        "Unable to accept this offer. It may have expired or changed.",
      );
    }
  };

  // Reject.
  const handleReject = (offerId: string) => {
    const success = rejectOffer(offerId);

    if (success) {
      toast.success("Customer offer rejected.");
    } else {
      toast.error(
        "Unable to reject this offer. It may have expired or changed.",
      );
    }
  };

  // Counter offer.
  const handleCounterSubmit = (price: number, message: string) => {
    if (!selectedOffer) {
      return;
    }

    const success = counterOffer(selectedOffer.id, price, message);

    if (success) {
      toast.success("Counter offer sent to the customer.");
      setSelectedOffer(null);
    } else {
      toast.error(
        "Unable to send counter offer. Please check the price and offer status.",
      );
    }
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">
          Offers Management
        </h1>

        <p className="mt-1 text-sm text-[var(--muted)]">
          Review customer offers and negotiate your car prices.
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-sm text-[var(--muted)]">Total Offers</p>

          <p className="mt-2 text-2xl font-bold text-[var(--text)]">
            {sellerOffers.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-sm text-[var(--muted)]">Pending</p>

          <p className="mt-2 text-2xl font-bold text-amber-500">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-sm text-[var(--muted)]">Accepted</p>

          <p className="mt-2 text-2xl font-bold text-green-500">
            {acceptedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-sm text-[var(--muted)]">Countered</p>

          <p className="mt-2 text-2xl font-bold text-blue-500">
            {counteredCount}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
        />

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by customer, car or reference..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-4 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
        />
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {filters.map((filter) => {
          const active = activeFilter === filter.value;

          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              className={`shrink-0 rounded-xl border px-4 py-2 text-sm font-medium transition ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {/* Offers List */}
      {filteredOffers.length > 0 ? (
        <div className="space-y-4">
          {filteredOffers.map((offer) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              onAccept={handleAccept}
              onReject={handleReject}
              onCounter={setSelectedOffer}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--border)] px-5 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-secondary)] text-[var(--muted)]">
            <HandCoins size={28} />
          </div>

          <h3 className="font-semibold text-[var(--text)]">No Offers Found</h3>

          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">
            {sellerOffers.length === 0
              ? "You have not received any offers for your cars yet."
              : "No offers match your current search or filter."}
          </p>

          {(search || activeFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveFilter("all");
              }}
              className="mt-4 text-sm font-semibold text-[var(--accent)] hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      {/* Counter Offer Modal */}
      {selectedOffer && (
        <CounterOfferModal
          offer={selectedOffer}
          onClose={() => setSelectedOffer(null)}
          onSubmit={handleCounterSubmit}
        />
      )}
    </section>
  );
}

export default DealerOffersPage;
