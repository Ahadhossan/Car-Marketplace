import { useState } from "react";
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
} from "lucide-react";
import { useBookingStore } from "../../../store/bookingStore";

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-BD")}`;
}

function MyBookingsPage() {
  const bookings = useBookingStore((state) => state.bookings);
  const cancelBooking = useBookingStore((state) => state.cancelBooking);

  const [bookingToCancel, setBookingToCancel] = useState<string | null>(null);

  const selectedBooking = bookings.find(
    (booking) => booking.id === bookingToCancel,
  );

  const handleCancelBooking = () => {
    if (!bookingToCancel) return;

    cancelBooking(bookingToCancel);
    setBookingToCancel(null);
  };

  const pendingCount = bookings.filter(
    (booking) => booking.status === "pending",
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => booking.status === "cancelled",
  ).length;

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
            Manage your saved car booking requests and showroom visit details.
          </p>
        </div>

        {/* Booking Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)]/10">
              <ClipboardList size={23} className="text-[var(--accent)]" />
            </div>

            <div>
              <p className="text-2xl font-bold text-[var(--text)]">
                {bookings.length}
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
                {pendingCount}
              </p>
              <p className="text-sm text-[var(--muted)]">Pending</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10">
              <XCircle size={23} className="text-red-500" />
            </div>

            <div>
              <p className="text-2xl font-bold text-[var(--text)]">
                {cancelledCount}
              </p>
              <p className="text-sm text-[var(--muted)]">Cancelled</p>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {bookings.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--surface-secondary)]">
              <CarFront size={30} className="text-[var(--muted)]" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-[var(--text)]">
              No Bookings Yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
              You haven't saved any car booking requests yet. Explore our new
              car collection to get started.
            </p>

            <Link
              to="/new-cars"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
            >
              Explore New Cars
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Booking List */}
            {bookings.map((booking) => (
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
                    className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                      booking.status === "pending"
                        ? "bg-amber-500/10 text-amber-500"
                        : booking.status === "cancelled"
                          ? "bg-red-500/10 text-red-500"
                          : "bg-emerald-500/10 text-emerald-500"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="my-5 border-t border-[var(--border)]" />

                {/* Booking Information */}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {/* Vehicle */}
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

                  {/* Visit Date */}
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

                  {/* Price */}
                  <div>
                    <p className="text-sm text-[var(--muted)]">Vehicle Price</p>

                    <p className="mt-2 text-lg font-bold text-[var(--accent)]">
                      {formatPrice(booking.price)}
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-sm text-[var(--muted)]">
                      <MapPin size={14} />
                      {booking.dealerName}
                    </p>
                  </div>
                </div>

                {/* Booking Actions */}
                <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs text-[var(--muted)]">
                      Saved on{" "}
                      {new Date(booking.createdAt).toLocaleDateString("en-BD", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    {/* View Details */}
                    <Link
                      to={`/booking/confirmation/${booking.reference}`}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                    >
                      View Details
                      <ArrowRight size={16} />
                    </Link>

                    {/* Cancel Booking */}
                    {booking.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => setBookingToCancel(booking.id)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
                      >
                        <XCircle size={16} />
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <p className="mt-8 text-center text-xs leading-5 text-[var(--muted)]">
          Demo only. Booking history is stored in this browser's localStorage.
          It is not connected to a real dealer account.
        </p>
      </div>

      {/* Cancel Confirmation Modal */}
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
              Cancel Booking?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Are you sure you want to cancel this booking request? This action
              cannot be undone.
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

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setBookingToCancel(null)}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
              >
                Keep Booking
              </button>

              <button
                type="button"
                onClick={handleCancelBooking}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
              >
                <XCircle size={16} />
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default MyBookingsPage;
