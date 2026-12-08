import { Link, Navigate, useParams } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  CalendarDays,
  MapPin,
  CarFront,
  ArrowRight,
  Copy,
  UserRound,
  Phone,
  Mail,
  ShieldCheck,
  AlertCircle,
  Hourglass,
} from "lucide-react";
import { useBookingStore } from "../../../store/bookingStore";
import toast from "react-hot-toast";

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

function getStatusDescription(status: string) {
  switch (status) {
    case "pending":
      return "Your booking request is waiting for further processing.";
    case "confirmed":
      return "Your booking has been confirmed.";
    case "cancellation-requested":
      return "Cancellation request submitted. Waiting for Admin review.";
    case "cancellation-approved":
      return "Admin approved the cancellation. Final cancellation is pending.";
    case "cancelled":
      return "This booking has been cancelled.";
    case "expired":
      return "This booking has expired.";
    default:
      return "Booking status information.";
  }
}

function BookingConfirmationPage() {
  const { reference } = useParams<{ reference: string }>();

  const booking = useBookingStore((state) =>
    state.getBookingByReference(reference || ""),
  );

  if (!booking) {
    return <Navigate to="/new-cars" replace />;
  }

  const bookedByRole = booking.bookedByRole || "customer";

  const bookedByName =
    booking.bookedByName || booking.customerName || "Not available";

  const isCustomerBooking = bookedByRole === "customer";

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
            Booking Request Saved!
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
              type="button"
              onClick={copyReference}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
            >
              <Copy size={15} />
              Copy Reference
            </button>
          </div>

          <div className="my-6 border-t border-[var(--border)]" />

          {/* Booking Status */}
          <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {booking.status === "confirmed" ? (
                  <CheckCircle2 size={21} className="text-emerald-500" />
                ) : booking.status === "expired" ||
                  booking.status === "cancelled" ? (
                  <AlertCircle size={21} className="text-red-500" />
                ) : (
                  <Clock size={21} className="text-amber-500" />
                )}

                <p className="font-semibold text-[var(--text)]">
                  Booking Status
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
                  booking.status,
                )}`}
              >
                {booking.status.replaceAll("-", " ")}
              </span>
            </div>

            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              {getStatusDescription(booking.status)}
            </p>
          </div>

          {/* Booking Creator */}
          <div className="mt-6 rounded-xl border border-[var(--border)] p-4">
            <h3 className="flex items-center gap-2 font-semibold text-[var(--text)]">
              <UserRound size={18} className="text-[var(--accent)]" />
              Booking Account
            </h3>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[var(--muted)]">Booked By</p>
                <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                  {bookedByName}
                </p>
              </div>

              <div>
                <p className="text-xs text-[var(--muted)]">Account Type</p>
                <p className="mt-1 text-sm font-semibold capitalize text-[var(--text)]">
                  {bookedByRole}
                </p>
              </div>
            </div>
          </div>

          {/* Car Details */}
          <div className="mt-7">
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-[var(--text)]">
              <CarFront size={19} />
              Vehicle Details
            </h3>

            <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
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

          {/* Contact Details */}
          <div className="mt-7">
            <h3 className="mb-4 font-semibold text-[var(--text)]">
              {isCustomerBooking
                ? "Customer Information"
                : "Booking Contact Information"}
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
                <p className="mt-1 flex items-center gap-2 text-sm font-medium text-[var(--text)]">
                  <Phone size={14} className="text-[var(--muted)]" />
                  {booking.phone}
                </p>
              </div>

              <div>
                <p className="text-xs text-[var(--muted)]">Email Address</p>
                <p className="mt-1 flex items-center gap-2 break-all text-sm font-medium text-[var(--text)]">
                  <Mail size={14} className="shrink-0 text-[var(--muted)]" />
                  {booking.email || "Not provided"}
                </p>
              </div>

              <div>
                <p className="text-xs text-[var(--muted)]">Dealer / Showroom</p>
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

          {/* Expiry */}
          {booking.status !== "cancelled" && booking.status !== "expired" && (
            <div className="mt-7 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-500">
                <Hourglass size={17} />
                Booking Expiry
              </h3>

              <p className="mt-2 text-sm text-[var(--muted)]">
                {formatDate(
                  booking.expiresAt ||
                    new Date(
                      new Date(booking.createdAt).getTime() +
                        24 * 60 * 60 * 1000,
                    ).toISOString(),
                )}
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                This demo booking is valid for 24 hours from its creation.
              </p>
            </div>
          )}

          {/* Cancellation Information */}
          {booking.cancellationRequest && (
            <div className="mt-7 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <h3 className="flex items-center gap-2 font-semibold text-[var(--text)]">
                <ShieldCheck size={18} className="text-[var(--accent)]" />
                Cancellation Request
              </h3>

              <p className="mt-3 text-sm text-[var(--muted)]">
                <span className="font-semibold text-[var(--text)]">
                  Reason:
                </span>{" "}
                {booking.cancellationRequest.reason}
              </p>

              <p className="mt-2 text-xs text-[var(--muted)]">
                Requested by: {booking.cancellationRequest.requestedByName} (
                {booking.cancellationRequest.requestedByRole})
              </p>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Requested on:{" "}
                {formatDate(booking.cancellationRequest.requestedAt)}
              </p>

              {booking.cancellationRequest.status === "pending" && (
                <p className="mt-3 text-sm font-medium text-orange-500">
                  Waiting for Admin approval.
                </p>
              )}

              {booking.cancellationRequest.status === "approved" && (
                <p className="mt-3 text-sm font-medium text-blue-500">
                  Admin approved the cancellation request.
                </p>
              )}

              {booking.cancellationRequest.status === "rejected" && (
                <p className="mt-3 text-sm font-medium text-red-500">
                  Cancellation request was rejected.
                </p>
              )}

              {booking.cancellationRequest.reviewNote && (
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Admin Note: {booking.cancellationRequest.reviewNote}
                </p>
              )}

              {booking.cancellationRequest.finalCancelledAt && (
                <p className="mt-2 text-xs text-[var(--muted)]">
                  Final cancellation:{" "}
                  {formatDate(booking.cancellationRequest.finalCancelledAt)}
                </p>
              )}
            </div>
          )}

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
