import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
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

const formatPrice = (price: number) => `৳${price.toLocaleString("en-BD")}`;

function formatDate(date?: string) {
  if (!date) return "Not available";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleString("en-BD", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatPreferredDate(date?: string) {
  if (!date) return "Not available";

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return "Not available";

  const [, year, month, day] = match;
  const parsed = new Date(Number(year), Number(month) - 1, Number(day));

  if (
    parsed.getFullYear() !== Number(year) ||
    parsed.getMonth() !== Number(month) - 1 ||
    parsed.getDate() !== Number(day)
  ) {
    return "Not available";
  }

  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getExpiryDate(createdAt?: string, expiresAt?: string) {
  if (expiresAt) {
    const date = new Date(expiresAt);
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
  }

  if (!createdAt) return undefined;

  const created = new Date(createdAt);
  if (Number.isNaN(created.getTime())) return undefined;

  return new Date(created.getTime() + 24 * 60 * 60 * 1000).toISOString();
}

function getStatusStyle(status: string) {
  const styles: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-500",
    confirmed: "bg-emerald-500/10 text-emerald-500",
    "cancellation-requested": "bg-orange-500/10 text-orange-500",
    "cancellation-approved": "bg-blue-500/10 text-blue-500",
    cancelled: "bg-red-500/10 text-red-500",
    expired: "bg-gray-500/10 text-gray-500",
  };

  return styles[status] ?? "bg-[var(--surface-secondary)] text-[var(--muted)]";
}

function getStatusDescription(status: string) {
  const descriptions: Record<string, string> = {
    pending: "Your booking request is waiting for further processing.",
    confirmed: "Your booking has been confirmed.",
    "cancellation-requested":
      "Your cancellation request is waiting for Admin review.",
    "cancellation-approved":
      "Admin approved your cancellation request. Final cancellation is pending.",
    cancelled: "This booking has been cancelled.",
    expired: "This booking has expired.",
  };

  return descriptions[status] ?? "Booking status information.";
}

function CustomerBookingsSection() {
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );
  const isCustomerAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const bookings = useBookingStore((state) => state.bookings);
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

  const [bookingToFinalize, setBookingToFinalize] = useState<string | null>(
    null,
  );
  const [isFinalizingCancellation, setIsFinalizingCancellation] =
    useState(false);

  const isCustomer = Boolean(
    currentCustomer && !currentDealer && isCustomerAuthenticated(),
  );

  useEffect(() => {
    if (isCustomer) {
      expireBookings();
    }
  }, [isCustomer, expireBookings]);

  useEffect(() => {
    if (!bookingToCancel && !bookingToFinalize) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      if (isSubmittingCancellation || isFinalizingCancellation) return;

      setBookingToCancel(null);
      setCancellationReason("");
      setBookingToFinalize(null);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    bookingToCancel,
    bookingToFinalize,
    isSubmittingCancellation,
    isFinalizingCancellation,
  ]);

  const customerBookings = useMemo(() => {
    if (!currentCustomer || currentDealer) return [];

    return bookings.filter((booking) => {
      if (booking.bookedByRole === "customer") {
        return (
          booking.bookedById === currentCustomer.id &&
          booking.customerId === currentCustomer.id
        );
      }

      const legacy = booking.bookedByRole === undefined && !booking.bookedById;

      return legacy && booking.customerId === currentCustomer.id;
    });
  }, [bookings, currentCustomer, currentDealer]);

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

  const cancelledBookings = customerBookings.filter(
    (booking) => booking.status === "cancelled",
  );

  const expiredBookings = customerBookings.filter(
    (booking) => booking.status === "expired",
  );

  const visibleBookings =
    activeTab === "active" ? activeBookings : historyBookings;

  const selectedBooking = customerBookings.find(
    (booking) => booking.id === bookingToCancel,
  );

  const selectedFinalBooking = customerBookings.find(
    (booking) => booking.id === bookingToFinalize,
  );

  const closeCancellationModal = () => {
    if (isSubmittingCancellation) return;

    setBookingToCancel(null);
    setCancellationReason("");
  };

  const closeFinalCancellationModal = () => {
    if (isFinalizingCancellation) return;

    setBookingToFinalize(null);
  };

  const handleRequestCancellation = () => {
    if (
      !currentCustomer ||
      !isCustomerAuthenticated() ||
      currentDealer ||
      !selectedBooking ||
      isSubmittingCancellation
    ) {
      toast.error("Your customer session is no longer valid.");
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

  const handleFinalCancellation = () => {
    if (
      !currentCustomer ||
      !isCustomerAuthenticated() ||
      currentDealer ||
      !selectedFinalBooking ||
      isFinalizingCancellation
    ) {
      toast.error("Your customer session is no longer valid.");
      return;
    }

    // Read the latest booking state before final cancellation.
    const latestBooking = useBookingStore
      .getState()
      .bookings.find((booking) => booking.id === selectedFinalBooking.id);

    if (!latestBooking || latestBooking.customerId !== currentCustomer.id) {
      toast.error("Booking not found or access denied.");
      setBookingToFinalize(null);
      return;
    }

    const cancellation = latestBooking.cancellationRequest;

    if (
      latestBooking.status !== "cancellation-approved" ||
      cancellation?.status !== "approved" ||
      cancellation.requestedById !== currentCustomer.id ||
      cancellation.requestedByRole !== "customer"
    ) {
      toast.error("Admin approval is required before final cancellation.");
      setBookingToFinalize(null);
      return;
    }

    setIsFinalizingCancellation(true);

    try {
      const success = finalCancelBooking(latestBooking.id, {
        id: currentCustomer.id,
        name: currentCustomer.fullName,
        role: "customer",
      });

      if (!success) {
        toast.error(
          "Unable to cancel this booking. Please refresh and try again.",
        );
        return;
      }

      setBookingToFinalize(null);
      setActiveTab("history");

      toast.success("Booking cancelled successfully.");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsFinalizingCancellation(false);
    }
  };

  if (!isCustomer || !currentCustomer) return null;

  return (
    <section>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-[var(--text)]">My Bookings</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Manage your bookings, cancellation requests and booking history.
          </p>
        </div>

        <Link
          to="/new-cars"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-foreground)] hover:opacity-90"
        >
          <CarFront size={17} />
          Explore New Cars
        </Link>
      </div>

      <div className="mb-7 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Total Bookings",
            value: customerBookings.length,
            icon: ClipboardList,
            color: "text-[var(--accent)] bg-[var(--accent)]/10",
          },
          {
            label: "Active Bookings",
            value: activeBookings.length,
            icon: Clock,
            color: "text-amber-500 bg-amber-500/10",
          },
          {
            label: "Cancelled",
            value: cancelledBookings.length,
            icon: XCircle,
            color: "text-red-500 bg-red-500/10",
          },
          {
            label: "Expired",
            value: expiredBookings.length,
            icon: Hourglass,
            color: "text-gray-500 bg-gray-500/10",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.color}`}
              >
                <Icon size={20} />
              </div>

              <div className="min-w-0">
                <p className="text-xl font-bold text-[var(--text)]">
                  {item.value}
                </p>
                <p className="text-xs text-[var(--muted)]">{item.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mb-5 flex gap-3 border-b border-[var(--border)]">
        <button
          type="button"
          onClick={() => setActiveTab("active")}
          className={`inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold ${
            activeTab === "active"
              ? "border-[var(--accent)] text-[var(--accent)]"
              : "border-transparent text-[var(--muted)]"
          }`}
        >
          <Clock size={16} />
          Active Bookings
          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs">
            {activeBookings.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold ${
            activeTab === "history"
              ? "border-[var(--accent)] text-[var(--accent)]"
              : "border-transparent text-[var(--muted)]"
          }`}
        >
          <ClipboardList size={16} />
          Booking History
          <span className="rounded-full bg-gray-500/10 px-2 py-0.5 text-xs">
            {historyBookings.length}
          </span>
        </button>
      </div>

      {visibleBookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border)] px-5 py-12 text-center">
          <CarFront size={38} className="mx-auto mb-4 text-[var(--muted)]" />

          <h3 className="font-semibold text-[var(--text)]">
            {activeTab === "active"
              ? "No Active Bookings"
              : "No Booking History"}
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
            {activeTab === "active"
              ? "You don't have any active bookings. Explore our car collection to book your dream car."
              : "Your cancelled and expired bookings will appear here."}
          </p>

          {activeTab === "active" && (
            <Link
              to="/new-cars"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
            >
              Explore New Cars <ArrowRight size={16} />
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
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
              cancellation?.status === "approved" &&
              cancellation?.requestedById === currentCustomer.id &&
              cancellation?.requestedByRole === "customer";

            return (
              <article
                key={booking.id}
                className="rounded-xl border border-[var(--border)] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[var(--muted)]">
                      Booking Reference
                    </p>
                    <h3 className="mt-1 font-bold tracking-wide text-[var(--text)]">
                      {booking.reference}
                    </h3>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(booking.status)}`}
                  >
                    {booking.status.replace(/-/g, " ")}
                  </span>
                </div>

                <div className="my-4 border-t border-[var(--border)]" />

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <div>
                    <p className="flex items-center gap-2 text-sm text-[var(--muted)]">
                      <CarFront size={16} />
                      Vehicle
                    </p>

                    <p className="mt-2 font-semibold text-[var(--text)]">
                      {booking.carTitle}
                    </p>

                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {booking.variant}
                    </p>
                  </div>

                  <div>
                    <p className="flex items-center gap-2 text-sm text-[var(--muted)]">
                      <CalendarDays size={16} />
                      Preferred Date
                    </p>

                    <p className="mt-2 font-semibold text-[var(--text)]">
                      {formatPreferredDate(booking.preferredDate)}
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-sm text-[var(--muted)]">
                      <Clock size={14} />
                      {booking.preferredTime}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-[var(--muted)]">Vehicle Price</p>

                    <p className="mt-2 font-bold text-[var(--accent)]">
                      {formatPrice(booking.price)}
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-sm text-[var(--muted)]">
                      <MapPin size={14} />
                      {booking.dealerName}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-lg bg-[var(--surface-secondary)] p-3 text-sm leading-6 text-[var(--muted)]">
                  {getStatusDescription(booking.status)}
                </div>

                {booking.status !== "cancelled" &&
                  booking.status !== "expired" &&
                  expiryDate && (
                    <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                      <p className="flex items-center gap-2 text-sm font-semibold text-amber-500">
                        <Hourglass size={16} />
                        Booking Expiry
                      </p>

                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {formatDate(expiryDate)}
                      </p>

                      <p className="mt-1 text-xs text-[var(--muted)]">
                        This booking normally expires 24 hours after creation,
                        unless a different expiry is recorded.
                      </p>
                    </div>
                  )}

                {cancellation && (
                  <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
                    <p className="flex items-center gap-2 font-semibold text-[var(--text)]">
                      <ShieldCheck size={17} className="text-[var(--accent)]" />
                      Cancellation Request
                    </p>

                    <p className="mt-3 text-sm text-[var(--muted)]">
                      <strong className="text-[var(--text)]">Reason:</strong>{" "}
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

                <div className="mt-5 flex flex-col justify-between gap-3 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center">
                  <p className="text-xs text-[var(--muted)]">
                    Saved on {formatDate(booking.createdAt)}
                  </p>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Link
                      to={`/booking/confirmation/${booking.reference}`}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)]"
                    >
                      View Details <ArrowRight size={15} />
                    </Link>

                    {canRequestCancellation && (
                      <button
                        type="button"
                        onClick={() => {
                          setBookingToCancel(booking.id);
                          setCancellationReason("");
                        }}
                        disabled={isSubmittingCancellation}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <XCircle size={15} />
                        Request Cancellation
                      </button>
                    )}

                    {canFinalizeCancellation && (
                      <button
                        type="button"
                        onClick={() => setBookingToFinalize(booking.id)}
                        disabled={isFinalizingCancellation}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <CheckCircle2 size={15} />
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

      <p className="mt-6 text-center text-xs text-[var(--muted)]">
        Demo only. Booking history is stored in this browser's localStorage.
      </p>

      {/* Cancellation request modal */}
      {bookingToCancel && selectedBooking && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={closeCancellationModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-booking-title"
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10">
              <AlertTriangle size={27} className="text-red-500" />
            </div>

            <h3
              id="cancel-booking-title"
              className="mt-5 text-xl font-bold text-[var(--text)]"
            >
              Request Booking Cancellation
            </h3>

            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Your request will be sent to Admin. Your booking will only be
              cancelled after Admin approval and your final confirmation.
            </p>

            <div className="mt-4 rounded-lg bg-[var(--surface-secondary)] p-3">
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
                disabled={isSubmittingCancellation}
                className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)] disabled:opacity-60"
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
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] disabled:opacity-50"
              >
                Keep Booking
              </button>

              <button
                type="button"
                onClick={handleRequestCancellation}
                disabled={
                  !cancellationReason.trim() || isSubmittingCancellation
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={16} />
                {isSubmittingCancellation ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Final cancellation confirmation modal */}
      {bookingToFinalize && selectedFinalBooking && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={closeFinalCancellationModal}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="final-cancel-title"
            aria-describedby="final-cancel-description"
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10">
              <AlertTriangle size={27} className="text-red-500" />
            </div>

            <h3
              id="final-cancel-title"
              className="mt-5 text-xl font-bold text-[var(--text)]"
            >
              Confirm Final Cancellation
            </h3>

            <p
              id="final-cancel-description"
              className="mt-2 text-sm leading-6 text-[var(--muted)]"
            >
              Admin has approved your cancellation request. Once you confirm,
              this booking will be permanently marked as cancelled.
            </p>

            <div className="mt-4 rounded-lg bg-[var(--surface-secondary)] p-3">
              <p className="text-xs text-[var(--muted)]">Booking Reference</p>

              <p className="mt-1 font-semibold text-[var(--text)]">
                {selectedFinalBooking.reference}
              </p>

              <p className="mt-2 text-sm text-[var(--text)]">
                {selectedFinalBooking.carTitle}
              </p>

              <p className="mt-1 text-sm font-semibold text-[var(--accent)]">
                {formatPrice(selectedFinalBooking.price)}
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeFinalCancellationModal}
                disabled={isFinalizingCancellation}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Keep Booking
              </button>

              <button
                type="button"
                onClick={handleFinalCancellation}
                disabled={isFinalizingCancellation}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 size={16} />
                {isFinalizingCancellation
                  ? "Cancelling..."
                  : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default CustomerBookingsSection;
