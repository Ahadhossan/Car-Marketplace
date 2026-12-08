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

import { useBookingStore } from "../../../store/bookingStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";

type BookingTab = "active" | "history";

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-BD")}`;
}

function formatDate(date?: string) {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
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

function MyBookingsPage() {
  const navigate = useNavigate();

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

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

  // Redirect visitors to Customer Login
  useEffect(() => {
    if (!currentCustomer) {
      navigate("/customer/login", {
        state: {
          from: "/my-bookings",
          accountType: "customer",
        },
        replace: true,
      });
    }
  }, [currentCustomer, navigate]);

  // Check expired bookings when the page opens
  useEffect(() => {
    expireBookings();
  }, [expireBookings]);

  // Only show bookings created by the currently logged-in customer
  // Backward compatibility: old customer bookings may not have bookedByRole
  const customerBookings = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          booking.customerId === currentCustomer?.id &&
          (!booking.bookedByRole || booking.bookedByRole === "customer"),
      ),
    [bookings, currentCustomer?.id],
  );

  const activeBookings = customerBookings.filter((booking) =>
    [
      "pending",
      "confirmed",
      "cancellation-requested",
      "cancellation-approved",
    ].includes(booking.status),
  );

  const historyBookings = customerBookings.filter((booking) =>
    ["cancelled", "expired"].includes(booking.status),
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

  // Request cancellation
  const handleRequestCancellation = () => {
    if (!currentCustomer || !selectedBooking) return;

    if (!cancellationReason.trim()) {
      toast.error("Please provide a cancellation reason.");
      return;
    }

    const success = requestCancellation(
      selectedBooking.id,
      {
        id: currentCustomer.id,
        name: currentCustomer.fullName,
        role: "customer",
      },
      cancellationReason,
    );

    if (!success) {
      toast.error(
        "Unable to request cancellation. Please check the booking status.",
      );
      return;
    }

    setBookingToCancel(null);
    setCancellationReason("");

    toast.success("Cancellation request sent to Admin.");
  };

  // Final cancellation after Admin approval
  const handleFinalCancellation = (bookingId: string) => {
    if (!currentCustomer) return;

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

  if (!currentCustomer) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8">
          <span className="text-sm font-semibold tracking-wider text-[var(--accent)]">
            AUTONEST ACCOUNT
          </span>

          <h1 className="mt-2 text-3xl font-bold text-[var(--text)] sm:text-4xl">
            My Bookings
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Manage your car bookings, cancellation requests and booking history.
          </p>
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
                      {booking.status.replaceAll("-", " ")}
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
                        {booking.preferredDate}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-sm text-[var(--muted)]">
                        <Clock size={14} />
                        {booking.preferredTime}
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
                        {booking.dealerName}
                      </p>
                    </div>
                  </div>

                  {/* Booking Expiry */}
                  {booking.status !== "cancelled" &&
                    booking.status !== "expired" && (
                      <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-amber-500">
                          <Hourglass size={17} />
                          Booking Expiry
                        </div>

                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {formatDate(
                            booking.expiresAt ||
                              new Date(
                                new Date(booking.createdAt).getTime() +
                                  24 * 60 * 60 * 1000,
                              ).toISOString(),
                          )}
                        </p>

                        <p className="mt-1 text-xs text-[var(--muted)]">
                          This booking is valid for 24 hours from its creation.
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

                      {(booking.status === "pending" ||
                        booking.status === "confirmed") && (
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

                      {booking.status === "cancellation-approved" &&
                        cancellation &&
                        cancellation.requestedById === currentCustomer.id &&
                        cancellation.requestedByRole === "customer" && (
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
          Demo only. Booking history is stored in this browser's localStorage.
        </p>
      </div>

      {/* Cancellation Request Modal */}
      {bookingToCancel && selectedBooking && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setBookingToCancel(null)}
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

            <h2
              id="cancel-booking-title"
              className="mt-5 text-xl font-bold text-[var(--text)]"
            >
              Request Booking Cancellation
            </h2>

            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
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
                value={cancellationReason}
                onChange={(event) => setCancellationReason(event.target.value)}
                placeholder="Please explain why you want to cancel this booking..."
                className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setBookingToCancel(null);
                  setCancellationReason("");
                }}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
              >
                Keep Booking
              </button>

              <button
                type="button"
                onClick={handleRequestCancellation}
                disabled={!cancellationReason.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={16} />
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default MyBookingsPage;
