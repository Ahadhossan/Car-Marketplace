import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  CarFront,
  ArrowRight,
  ClipboardList,
  XCircle,
  Clock,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Send,
  Hourglass,
} from "lucide-react";
import toast from "react-hot-toast";

import { useBookingStore } from "../../../../store/bookingStore";
import { useCustomerAuthStore } from "../../../../store/customerAuthStore";
import { useDealerAuthStore } from "../../../../store/dealerAuthStore";

type BookingTab = "active" | "history";

function formatPrice(price: number) {
  if (!Number.isFinite(price) || price < 0) {
    return "Not available";
  }

  return `৳${price.toLocaleString("en-BD")}`;
}

function formatDate(date?: string) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-BD", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Date-only values should not shift because of timezone conversion.
function formatPreferredDate(date?: string) {
  if (!date) return "Not available";

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

  if (!match) return "Not available";

  const [, year, month, day] = match;

  const parsedDate = new Date(Number(year), Number(month) - 1, Number(day));

  if (
    parsedDate.getFullYear() !== Number(year) ||
    parsedDate.getMonth() !== Number(month) - 1 ||
    parsedDate.getDate() !== Number(day)
  ) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getExpiryDate(createdAt?: string, expiresAt?: string) {
  if (expiresAt) {
    const parsedExpiry = new Date(expiresAt);

    if (!Number.isNaN(parsedExpiry.getTime())) {
      return parsedExpiry.toISOString();
    }
  }

  if (!createdAt) return undefined;

  const parsedCreatedAt = new Date(createdAt);

  if (Number.isNaN(parsedCreatedAt.getTime())) {
    return undefined;
  }

  return new Date(
    parsedCreatedAt.getTime() + 24 * 60 * 60 * 1000,
  ).toISOString();
}

function getStatusStyle(status: string) {
  switch (status) {
    case "pending":
      return "bg-amber-500/10 text-amber-500";

    case "confirmed":
      return "bg-emerald-500/10 text-emerald-500";

    case "cancellation-requested":
      return "bg-orange-500/10 text-orange-500";

    case "cancellation-approved":
      return "bg-blue-500/10 text-blue-500";

    case "cancelled":
      return "bg-red-500/10 text-red-500";

    case "expired":
      return "bg-gray-500/10 text-gray-500";

    default:
      return "bg-[var(--surface-secondary)] text-[var(--muted)]";
  }
}

function getStatusDescription(status: string) {
  switch (status) {
    case "pending":
      return "Your booking request is waiting for further processing.";

    case "confirmed":
      return "Your booking has been confirmed.";

    case "cancellation-requested":
      return "Your cancellation request is waiting for Admin review.";

    case "cancellation-approved":
      return "Admin approved your cancellation request. Final cancellation is pending.";

    case "cancelled":
      return "This booking has been cancelled.";

    case "expired":
      return "This booking has expired.";

    default:
      return "Booking status information.";
  }
}

function MyBookingsPage() {
  const navigate = useNavigate();

  // Customer authentication.
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const isCustomerAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  // Dealer authentication.
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const isDealerAccount = Boolean(currentDealer);

  const isCustomerLoggedIn =
    isCustomerAuthenticated() && Boolean(currentCustomer) && !isDealerAccount;

  // Customer-scoped booking lookup.
  const getBookingsByCustomerId = useBookingStore(
    (state) => state.getBookingsByCustomerId,
  );

  const expireBookings = useBookingStore((state) => state.expireBookings);

  const requestCancellation = useBookingStore(
    (state) => state.requestCancellation,
  );

  const finalCancelBooking = useBookingStore(
    (state) => state.finalCancelBooking,
  );

  const [activeTab, setActiveTab] = useState<BookingTab>("active");

  const [bookingToCancel, setBookingToCancel] = useState<string | null>(null);

  const [cancellationReason, setCancellationReason] = useState("");

  const [isSubmittingCancellation, setIsSubmittingCancellation] =
    useState(false);

  // Redirect guests, inactive customers and dealer accounts.
  useEffect(() => {
    if (isDealerAccount) {
      navigate("/dealer/dashboard", { replace: true });
      return;
    }

    if (!isCustomerLoggedIn) {
      navigate("/customer/login", {
        state: {
          from: "/my-bookings",
          accountType: "customer",
        },
        replace: true,
      });
    }
  }, [isCustomerLoggedIn, isDealerAccount, navigate]);

  // Refresh expired booking statuses only during an authenticated
  // customer session. The store owns the expiry rules.
  useEffect(() => {
    if (!isCustomerLoggedIn) return;

    expireBookings();
  }, [isCustomerLoggedIn, expireBookings]);

  // Close the cancellation modal with Escape.
  useEffect(() => {
    if (!bookingToCancel) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmittingCancellation) {
        setBookingToCancel(null);
        setCancellationReason("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [bookingToCancel, isSubmittingCancellation]);

  // Never retrieve private booking data for an unauthenticated session.
  // The store also validates that the requested customer ID matches
  // the currently authenticated customer.
  const customerBookings = useMemo(() => {
    if (!isCustomerLoggedIn || !currentCustomer) {
      return [];
    }

    return getBookingsByCustomerId(currentCustomer.id);
  }, [currentCustomer, getBookingsByCustomerId, isCustomerLoggedIn]);

  const activeBookings = useMemo(
    () =>
      customerBookings.filter((booking) =>
        [
          "pending",
          "confirmed",
          "cancellation-requested",
          "cancellation-approved",
        ].includes(booking.status),
      ),
    [customerBookings],
  );

  const historyBookings = useMemo(
    () =>
      customerBookings.filter((booking) =>
        ["cancelled", "expired"].includes(booking.status),
      ),
    [customerBookings],
  );

  const cancelledBookings = useMemo(
    () => customerBookings.filter((booking) => booking.status === "cancelled"),
    [customerBookings],
  );

  const expiredBookings = useMemo(
    () => customerBookings.filter((booking) => booking.status === "expired"),
    [customerBookings],
  );

  const visibleBookings =
    activeTab === "active" ? activeBookings : historyBookings;

  const selectedBooking = useMemo(
    () => customerBookings.find((booking) => booking.id === bookingToCancel),
    [customerBookings, bookingToCancel],
  );

  // Request cancellation.
  const handleRequestCancellation = () => {
    if (
      !isCustomerAuthenticated() ||
      !currentCustomer ||
      isDealerAccount ||
      !selectedBooking ||
      isSubmittingCancellation
    ) {
      toast.error("Please use your active customer account.");
      return;
    }

    const reason = cancellationReason.trim();

    if (!reason) {
      toast.error("Please provide a cancellation reason.");
      return;
    }

    if (reason.length > 500) {
      toast.error("Cancellation reason cannot exceed 500 characters.");
      return;
    }

    setIsSubmittingCancellation(true);

    try {
      const success = requestCancellation(
        selectedBooking.id,
        {
          id: currentCustomer.id,
          name: currentCustomer.fullName,
          role: "customer",
        },
        reason,
      );

      if (!success) {
        toast.error(
          "Unable to request cancellation. The booking status may have changed.",
        );
        return;
      }

      setBookingToCancel(null);
      setCancellationReason("");

      toast.success("Cancellation request sent to Admin.");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmittingCancellation(false);
    }
  };

  // Final cancellation after Admin approval.
  const handleFinalCancellation = (bookingId: string) => {
    if (!isCustomerAuthenticated() || !currentCustomer || isDealerAccount) {
      toast.error("Please log in to your customer account.");
      return;
    }

    // Ensure the booking is still part of the current customer's
    // authorized booking collection.
    const ownedBooking = customerBookings.find(
      (booking) => booking.id === bookingId,
    );

    if (!ownedBooking) {
      toast.error("You are not authorized to cancel this booking.");
      return;
    }

    const cancellation = ownedBooking.cancellationRequest;

    if (
      ownedBooking.status !== "cancellation-approved" ||
      cancellation?.requestedById !== currentCustomer.id ||
      cancellation?.requestedByRole !== "customer"
    ) {
      toast.error("This booking is not eligible for final cancellation.");
      return;
    }

    const success = finalCancelBooking(bookingId, {
      id: currentCustomer.id,
      name: currentCustomer.fullName,
      role: "customer",
    });

    if (!success) {
      toast.error("Unable to cancel this booking.");
      return;
    }

    toast.success("Booking cancelled successfully.");
    setActiveTab("history");
  };

  const closeCancellationModal = () => {
    if (isSubmittingCancellation) return;

    setBookingToCancel(null);
    setCancellationReason("");
  };

  // Avoid rendering private content while redirecting.
  if (!isCustomerLoggedIn || !currentCustomer) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-sm font-semibold tracking-wider text-[var(--accent)]">
              AUTONEST ACCOUNT
            </span>

            <h1 className="mt-2 text-3xl font-bold text-[var(--text)] sm:text-4xl">
              My Bookings
            </h1>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Manage your car bookings, cancellation requests and booking
              history.
            </p>
          </div>

          <Link
            to="/new-cars"
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 sm:self-auto"
          >
            <CarFront size={17} />
            Explore New Cars
          </Link>
        </div>

        {/* Booking Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)]/10">
              <ClipboardList size={23} className="text-[var(--accent)]" />
            </div>

            <div>
              <p className="text-2xl font-bold text-[var(--text)]">
                {customerBookings.length}
              </p>
              <p className="text-sm text-[var(--muted)]">Total Bookings</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10">
              <Clock size={23} className="text-amber-500" />
            </div>

            <div>
              <p className="text-2xl font-bold text-[var(--text)]">
                {activeBookings.length}
              </p>
              <p className="text-sm text-[var(--muted)]">Active Bookings</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10">
              <XCircle size={23} className="text-red-500" />
            </div>

            <div>
              <p className="text-2xl font-bold text-[var(--text)]">
                {cancelledBookings.length}
              </p>
              <p className="text-sm text-[var(--muted)]">Cancelled</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-500/10">
              <Hourglass size={23} className="text-gray-500" />
            </div>

            <div>
              <p className="text-2xl font-bold text-[var(--text)]">
                {expiredBookings.length}
              </p>
              <p className="text-sm text-[var(--muted)]">Expired</p>
            </div>
          </div>
        </div>

        {/* Booking Tabs */}
        <div className="mb-6 flex flex-wrap gap-3 border-b border-[var(--border)]">
          <button
            type="button"
            onClick={() => setActiveTab("active")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "active"
                ? "border-[var(--accent)] text-[var(--accent)]"
                : "border-transparent text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            <Clock size={17} />
            Active Bookings
            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-500">
              {activeBookings.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "history"
                ? "border-[var(--accent)] text-[var(--accent)]"
                : "border-transparent text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            <ClipboardList size={17} />
            Booking History
            <span className="rounded-full bg-gray-500/10 px-2 py-0.5 text-xs text-gray-500">
              {historyBookings.length}
            </span>
          </button>
        </div>

        {/* Empty State */}
        {visibleBookings.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--surface-secondary)]">
              {activeTab === "active" ? (
                <CarFront size={30} className="text-[var(--muted)]" />
              ) : (
                <ClipboardList size={30} className="text-[var(--muted)]" />
              )}
            </div>

            <h2 className="mt-5 text-xl font-bold text-[var(--text)]">
              {activeTab === "active"
                ? "No Active Bookings"
                : "No Booking History"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
              {activeTab === "active"
                ? "You don't have any active bookings. Explore our car collection to book your dream car."
                : "Your cancelled and expired bookings will appear here."}
            </p>

            {activeTab === "active" && (
              <Link
                to="/new-cars"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                Explore New Cars
                <ArrowRight size={17} />
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {visibleBookings.map((booking) => {
              const cancellation = booking.cancellationRequest;

              const expiryDate = getExpiryDate(
                booking.createdAt,
                booking.expiresAt,
              );

              const canRequestCancellation =
                booking.status === "pending" || booking.status === "confirmed";

              const canFinalizeCancellation =
                booking.status === "cancellation-approved" &&
                cancellation?.requestedById === currentCustomer.id &&
                cancellation?.requestedByRole === "customer";

              const shouldShowExpiry =
                (booking.status === "pending" ||
                  booking.status === "confirmed") &&
                Boolean(expiryDate);

              return (
                <article
                  key={booking.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)]/40 sm:p-6"
                >
                  {/* Booking Header */}
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-xs text-[var(--muted)]">
                        Booking Reference
                      </p>

                      <h2 className="mt-1 text-lg font-bold tracking-wide text-[var(--text)]">
                        {booking.reference}
                      </h2>
                    </div>

                    <span
                      className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
                        booking.status,
                      )}`}
                    >
                      {booking.status.replace(/-/g, " ")}
                    </span>
                  </div>

                  <div className="my-5 border-t border-[var(--border)]" />

                  {/* Booking Information */}
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                        <CarFront size={17} />
                        Vehicle
                      </div>

                      <p className="mt-2 font-semibold text-[var(--text)]">
                        {booking.carTitle}
                      </p>

                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {booking.variant}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                        <CalendarDays size={17} />
                        Preferred Date
                      </div>

                      <p className="mt-2 font-semibold text-[var(--text)]">
                        {formatPreferredDate(booking.preferredDate)}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-sm text-[var(--muted)]">
                        <Clock size={14} />
                        {booking.preferredTime || "Not available"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-[var(--muted)]">
                        Vehicle Price
                      </p>

                      <p className="mt-2 text-lg font-bold text-[var(--accent)]">
                        {formatPrice(booking.price)}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-sm text-[var(--muted)]">
                        <MapPin size={14} />
                        {booking.dealerName || "Not available"}
                      </p>
                    </div>
                  </div>

                  {/* Booking Status Description */}
                  <div className="mt-5 rounded-xl bg-[var(--surface-secondary)] p-4">
                    <p className="text-sm leading-6 text-[var(--muted)]">
                      {getStatusDescription(booking.status)}
                    </p>
                  </div>

                  {/* Booking Expiry */}
                  {shouldShowExpiry && expiryDate && (
                    <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-amber-500">
                        <Hourglass size={17} />
                        Booking Expiry
                      </div>

                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {formatDate(expiryDate)}
                      </p>

                      <p className="mt-1 text-xs text-[var(--muted)]">
                        This booking normally expires 24 hours after creation,
                        unless a different expiry is recorded.
                      </p>
                    </div>
                  )}

                  {/* Cancellation Request Information */}
                  {cancellation && (
                    <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
                      <div className="flex items-center gap-2 font-semibold text-[var(--text)]">
                        <ShieldCheck
                          size={18}
                          className="text-[var(--accent)]"
                        />
                        Cancellation Request
                      </div>

                      <p className="mt-3 text-sm text-[var(--muted)]">
                        <span className="font-semibold text-[var(--text)]">
                          Reason:
                        </span>{" "}
                        {cancellation.reason}
                      </p>

                      <p className="mt-2 text-xs text-[var(--muted)]">
                        Requested by: {cancellation.requestedByName}
                      </p>

                      <p className="mt-1 text-xs text-[var(--muted)]">
                        Requested on: {formatDate(cancellation.requestedAt)}
                      </p>

                      {cancellation.status === "pending" && (
                        <p className="mt-3 text-sm font-medium text-orange-500">
                          Waiting for Admin approval.
                        </p>
                      )}

                      {cancellation.status === "approved" && (
                        <div className="mt-3">
                          <p className="text-sm font-medium text-blue-500">
                            Admin approved your cancellation request.
                          </p>

                          {cancellation.reviewNote && (
                            <p className="mt-2 text-sm text-[var(--muted)]">
                              Admin Note: {cancellation.reviewNote}
                            </p>
                          )}
                        </div>
                      )}

                      {cancellation.status === "rejected" && (
                        <div className="mt-3">
                          <p className="text-sm font-medium text-red-500">
                            Your cancellation request was rejected.
                          </p>

                          {cancellation.reviewNote && (
                            <p className="mt-2 text-sm text-[var(--muted)]">
                              Admin Note: {cancellation.reviewNote}
                            </p>
                          )}
                        </div>
                      )}

                      {cancellation.finalCancelledAt && (
                        <p className="mt-2 text-xs text-[var(--muted)]">
                          Final cancellation:{" "}
                          {formatDate(cancellation.finalCancelledAt)}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Booking Actions */}
                  <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center">
                    <p className="text-xs text-[var(--muted)]">
                      Saved on {formatDate(booking.createdAt)}
                    </p>

                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Link
                        to={`/booking/confirmation/${booking.reference}`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                      >
                        View Details
                        <ArrowRight size={16} />
                      </Link>

                      {canRequestCancellation && (
                        <button
                          type="button"
                          onClick={() => {
                            setBookingToCancel(booking.id);
                            setCancellationReason("");
                          }}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
                        >
                          <XCircle size={16} />
                          Request Cancellation
                        </button>
                      )}

                      {canFinalizeCancellation && (
                        <button
                          type="button"
                          onClick={() => handleFinalCancellation(booking.id)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600"
                        >
                          <CheckCircle2 size={16} />
                          Final Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-center text-xs leading-5 text-[var(--muted)]">
          Demo only. Booking history is stored in this browser&apos;s
          localStorage.
        </p>
      </div>

      {/* Cancellation Request Modal */}
      {bookingToCancel && selectedBooking && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={closeCancellationModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-booking-title"
            aria-describedby="cancel-booking-description"
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10">
              <AlertTriangle size={27} className="text-red-500" />
            </div>

            <h2
              id="cancel-booking-title"
              className="mt-5 text-xl font-bold text-[var(--text)]"
            >
              Request Booking Cancellation
            </h2>

            <p
              id="cancel-booking-description"
              className="mt-2 text-sm leading-6 text-[var(--muted)]"
            >
              Your request will be sent to Admin. Your booking will only be
              cancelled after Admin approval and your final confirmation.
            </p>

            <div className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-4">
              <p className="text-xs text-[var(--muted)]">Booking Reference</p>

              <p className="mt-1 font-semibold text-[var(--text)]">
                {selectedBooking.reference}
              </p>

              <p className="mt-2 text-sm text-[var(--text)]">
                {selectedBooking.carTitle}
              </p>
            </div>

            <div className="mt-5">
              <label
                htmlFor="cancellation-reason"
                className="mb-2 block text-sm font-semibold text-[var(--text)]"
              >
                Cancellation Reason
              </label>

              <textarea
                id="cancellation-reason"
                rows={4}
                maxLength={500}
                value={cancellationReason}
                onChange={(event) => setCancellationReason(event.target.value)}
                placeholder="Please explain why you want to cancel this booking..."
                className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />

              <p className="mt-1 text-right text-xs text-[var(--muted)]">
                {cancellationReason.length}/500
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeCancellationModal}
                disabled={isSubmittingCancellation}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Keep Booking
              </button>

              <button
                type="button"
                onClick={handleRequestCancellation}
                disabled={
                  !cancellationReason.trim() || isSubmittingCancellation
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={16} />
                {isSubmittingCancellation ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default MyBookingsPage;
