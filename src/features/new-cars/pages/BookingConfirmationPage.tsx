import { Link, Navigate, useParams } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  CalendarDays,
  MapPin,
  CarFront,
  ArrowRight,
  Copy,
} from "lucide-react";
import { useBookingStore } from "../../../store/bookingStore";
import toast from "react-hot-toast";

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-BD")}`;
}

function BookingConfirmationPage() {
  const { reference } = useParams<{ reference: string }>();

  const booking = useBookingStore((state) =>
    state.getBookingByReference(reference || ""),
  );

  if (!booking) {
    return <Navigate to="/new-cars" replace />;
  }

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(booking.reference);
      toast.success("Reference number copied!");
    } catch {
      toast.error("Unable to copy reference number.");
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-12">
      <div className="mx-auto max-w-3xl">
        {/* Success Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10">
            <CheckCircle2 size={42} className="text-emerald-500" />
          </div>

          <span className="text-sm font-semibold tracking-wider text-[var(--accent)]">
            AUTONEST BOOKING
          </span>

          <h1 className="mt-3 text-3xl font-bold text-[var(--text)] sm:text-4xl">
            Request Saved Successfully!
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">
            Your demo booking request has been saved in this browser. This does
            not mean the dealer has received or confirmed it.
          </p>
        </div>

        {/* Reference Card */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-[var(--muted)]">Booking Reference</p>

              <h2 className="mt-1 text-2xl font-bold tracking-wider text-[var(--text)]">
                {booking.reference}
              </h2>
            </div>

            <button
              onClick={copyReference}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
            >
              <Copy size={15} />
              Copy Reference
            </button>
          </div>

          <div className="my-6 border-t border-[var(--border)]" />

          {/* Status */}
          <div className="flex items-center gap-3 rounded-xl bg-amber-500/10 p-4">
            <Clock size={21} className="shrink-0 text-amber-500" />

            <div>
              <p className="font-semibold text-[var(--text)]">
                Pending Demo Request
              </p>

              <p className="mt-1 text-xs text-[var(--muted)]">
                No dealer confirmation has been received.
              </p>
            </div>
          </div>

          {/* Car Details */}
          <div className="mt-7">
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-[var(--text)]">
              <CarFront size={19} />
              Vehicle Details
            </h3>

            <div className="flex flex-col gap-4 sm:flex-row">
              <img
                src={booking.carSlug ? undefined : undefined}
                alt=""
                className="hidden"
              />

              <div className="flex-1 rounded-xl bg-[var(--surface-secondary)] p-4">
                <h4 className="font-semibold text-[var(--text)]">
                  {booking.carTitle}
                </h4>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  {booking.variant}
                </p>

                <p className="mt-3 text-lg font-bold text-[var(--accent)]">
                  {formatPrice(booking.price)}
                </p>
              </div>
            </div>
          </div>

          {/* Customer Details */}
          <div className="mt-7">
            <h3 className="mb-4 font-semibold text-[var(--text)]">
              Customer Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[var(--muted)]">Full Name</p>
                <p className="mt-1 text-sm font-medium text-[var(--text)]">
                  {booking.customerName}
                </p>
              </div>

              <div>
                <p className="text-xs text-[var(--muted)]">Mobile Number</p>
                <p className="mt-1 text-sm font-medium text-[var(--text)]">
                  {booking.phone}
                </p>
              </div>

              <div>
                <p className="text-xs text-[var(--muted)]">Email Address</p>
                <p className="mt-1 break-all text-sm font-medium text-[var(--text)]">
                  {booking.email}
                </p>
              </div>

              <div>
                <p className="text-xs text-[var(--muted)]">Dealer</p>
                <p className="mt-1 text-sm font-medium text-[var(--text)]">
                  {booking.dealerName}
                </p>
              </div>
            </div>
          </div>

          {/* Visit Details */}
          <div className="mt-7">
            <h3 className="mb-4 font-semibold text-[var(--text)]">
              Preferred Showroom Visit
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-4">
                <CalendarDays size={20} className="text-[var(--accent)]" />
                <div>
                  <p className="text-xs text-[var(--muted)]">Preferred Date</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                    {booking.preferredDate}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-4">
                <Clock size={20} className="text-[var(--accent)]" />
                <div>
                  <p className="text-xs text-[var(--muted)]">Preferred Time</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                    {booking.preferredTime}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm text-[var(--muted)]">
              <MapPin size={16} />
              {booking.dealerName}
            </div>
          </div>

          {booking.message && (
            <div className="mt-7">
              <h3 className="mb-2 font-semibold text-[var(--text)]">
                Additional Message
              </h3>

              <p className="rounded-xl bg-[var(--surface-secondary)] p-4 text-sm leading-6 text-[var(--muted)]">
                {booking.message}
              </p>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/new-cars"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
            >
              Explore More Cars
              <ArrowRight size={17} />
            </Link>

            <Link
              to={`/new-cars/${booking.carSlug}`}
              className="inline-flex flex-1 items-center justify-center rounded-xl border border-[var(--border)] px-5 py-3 font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
            >
              View Car Details
            </Link>
          </div>
        </section>

        <p className="mt-5 text-center text-xs leading-5 text-[var(--muted)]">
          Demo environment: booking information is stored only in your browser's
          localStorage.
        </p>
      </div>
    </main>
  );
}

export default BookingConfirmationPage;
