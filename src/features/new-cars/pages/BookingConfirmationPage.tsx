import { useEffect } from "react";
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
  LockKeyhole,
  ArrowLeft,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { useBookingStore } from "../../../store/bookingStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useDealerAuthStore } from "../../../store/dealerAuthStore";

function formatPrice(price: number) {
  if (!Number.isFinite(price)) return "Not available";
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

// Date-only values must not be shifted by timezone conversion.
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
      return "Your cancellation request has been submitted and is waiting for Admin review.";

    case "cancellation-approved":
      return "Admin approved the cancellation request. The final cancellation step is still pending.";

    case "cancelled":
      return "This booking has been cancelled.";

    case "expired":
      return "This booking has expired.";

    default:
      return "Booking status information.";
  }
}

function getPageHeading(status: string) {
  switch (status) {
    case "confirmed":
      return "Booking Confirmed!";

    case "cancelled":
      return "Booking Cancelled";

    case "expired":
      return "Booking Expired";

    case "cancellation-requested":
      return "Cancellation Requested";

    case "cancellation-approved":
      return "Cancellation Approved";

    default:
      return "Booking Request Saved!";
  }
}

function getPageDescription(status: string) {
  switch (status) {
    case "confirmed":
      return "Your showroom booking has been confirmed. You can review the booking details below.";

    case "cancelled":
      return "This booking has been cancelled. You can review its details below.";

    case "expired":
      return "This booking has expired. You can review its previous details below.";

    case "cancellation-requested":
      return "Your cancellation request has been submitted and is waiting for Admin review.";

    case "cancellation-approved":
      return "Your cancellation request has been approved. The final cancellation step is still pending.";

    default:
      return "Your demo booking request has been saved in this browser. This does not mean the dealer has received or confirmed it.";
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "confirmed":
      return <CheckCircle2 size={42} className="text-emerald-500" />;

    case "cancelled":
      return <XCircle size={42} className="text-red-500" />;

    case "expired":
      return <AlertCircle size={42} className="text-gray-500" />;

    case "cancellation-requested":
      return <Clock size={42} className="text-orange-500" />;

    case "cancellation-approved":
      return <ShieldCheck size={42} className="text-blue-500" />;

    default:
      return <CalendarDays size={42} className="text-[var(--accent)]" />;
  }
}

function getStatusIconBackground(status: string) {
  switch (status) {
    case "confirmed":
      return "bg-emerald-500/10";

    case "cancelled":
      return "bg-red-500/10";

    case "expired":
      return "bg-gray-500/10";

    case "cancellation-requested":
      return "bg-orange-500/10";

    case "cancellation-approved":
      return "bg-blue-500/10";

    default:
      return "bg-[var(--accent)]/10";
  }
}

function getStatusCardIcon(status: string) {
  switch (status) {
    case "confirmed":
      return <CheckCircle2 size={21} className="text-emerald-500" />;

    case "cancelled":
      return <XCircle size={21} className="text-red-500" />;

    case "expired":
      return <AlertCircle size={21} className="text-gray-500" />;

    case "cancellation-requested":
      return <Clock size={21} className="text-orange-500" />;

    case "cancellation-approved":
      return <ShieldCheck size={21} className="text-blue-500" />;

    default:
      return <Clock size={21} className="text-amber-500" />;
  }
}

function BookingConfirmationPage() {
  const { reference } = useParams<{ reference: string }>();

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

  // Booking lookup.
  // bookingStore also enforces authenticated customer ownership.
  const booking = useBookingStore((state) =>
    state.getBookingByReference(reference || ""),
  );

  const expireBookings = useBookingStore((state) => state.expireBookings);

  // Only an authenticated customer session may trigger
  // the booking expiry update from this page.
  useEffect(() => {
    if (!isCustomerLoggedIn) return;

    expireBookings();
  }, [expireBookings, isCustomerLoggedIn]);

  // Dealer and showroom accounts cannot access customer confirmations.
  if (isDealerAccount) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 text-center shadow-xl sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
            <LockKeyhole size={30} />
          </div>

          <h1 className="mt-6 text-2xl font-bold text-[var(--text)]">
            Customer Access Only
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[var(--muted)]">
            Booking confirmations are private and can only be accessed by the
            customer who created the booking. Dealer and showroom accounts
            cannot access customer booking confirmations.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/new-cars"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
            >
              <ArrowLeft size={16} />
              Explore Cars
            </Link>

            <Link
              to="/dealer/dashboard"
              className="inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
            >
              Dealer Dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Guests and inactive customer sessions must authenticate first.
  if (!isCustomerLoggedIn || !currentCustomer) {
    return (
      <Navigate
        to="/customer/login"
        replace
        state={{
          from: `/booking/confirmation/${reference}`,
          accountType: "customer",
        }}
      />
    );
  }

  // Missing or inaccessible references do not reveal booking information.
  if (!booking) {
    return <Navigate to="/my-bookings" replace />;
  }

  // Verify that the booking belongs to the authenticated customer.
  // Legacy records are accepted only when bookedByRole and bookedById
  // are both absent and customerId matches the current customer.
  const isBookingOwner =
    booking.bookedByRole === "customer"
      ? booking.bookedById === currentCustomer.id &&
        booking.customerId === currentCustomer.id
      : booking.bookedByRole === undefined &&
        !booking.bookedById &&
        booking.customerId === currentCustomer.id;

  if (!isBookingOwner) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 text-center shadow-xl sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
            <ShieldCheck size={30} />
          </div>

          <h1 className="mt-6 text-2xl font-bold text-[var(--text)]">
            Booking Access Restricted
          </h1>

          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            This booking does not belong to your customer account. For privacy
            and security, you can only view bookings created through your own
            account.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/my-bookings"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
            >
              My Bookings
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/new-cars"
              className="inline-flex items-center justify-center rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
            >
              Explore Cars
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const bookedByName =
    booking.bookedByName || booking.customerName || "Not available";

  const copyReference = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }

      await navigator.clipboard.writeText(booking.reference);

      toast.success("Reference number copied!");
    } catch {
      toast.error("Unable to copy reference number.");
    }
  };

  const parsedCreatedAt = new Date(booking.createdAt);

  const expiryDate = booking.expiresAt
    ? booking.expiresAt
    : !Number.isNaN(parsedCreatedAt.getTime())
      ? new Date(parsedCreatedAt.getTime() + 24 * 60 * 60 * 1000).toISOString()
      : undefined;

  const showExpiry =
    (booking.status === "pending" || booking.status === "confirmed") &&
    Boolean(expiryDate);

  return (
    <main className="min-h-screen bg-[var(--background)] px-4 py-12">
      <div className="mx-auto max-w-3xl">
        {/* Status Header */}
        <div className="mb-8 text-center">
          <div
            className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full ${getStatusIconBackground(
              booking.status,
            )}`}
          >
            {getStatusIcon(booking.status)}
          </div>

          <span className="text-sm font-semibold tracking-wider text-[var(--accent)]">
            AUTONEST BOOKING
          </span>

          <h1 className="mt-3 text-3xl font-bold text-[var(--text)] sm:text-4xl">
            {getPageHeading(booking.status)}
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">
            {getPageDescription(booking.status)}
          </p>
        </div>

        {/* Reference Card */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-[var(--muted)]">Booking Reference</p>

              <h2 className="mt-1 text-2xl font-bold tracking-wider text-[var(--text)]">
                {booking.reference}
              </h2>

              <p className="mt-2 text-xs text-[var(--muted)]">
                Created: {formatDate(booking.createdAt)}
              </p>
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
                {getStatusCardIcon(booking.status)}

                <p className="font-semibold text-[var(--text)]">
                  Booking Status
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
                  booking.status,
                )}`}
              >
                {booking.status.replace(/-/g, " ")}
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

                <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                  Customer
                </p>
              </div>
            </div>
          </div>

          {/* Vehicle Details */}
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

          {/* Customer Information */}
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
                    {formatPreferredDate(booking.preferredDate)}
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
              <span>{booking.dealerName}</span>
            </div>
          </div>

          {/* Expiry */}
          {showExpiry && expiryDate && (
            <div className="mt-7 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-500">
                <Hourglass size={17} />
                Booking Expiry
              </h3>

              <p className="mt-2 text-sm text-[var(--muted)]">
                {formatDate(expiryDate)}
              </p>

              <p className="mt-1 text-xs text-[var(--muted)]">
                This demo booking normally expires 24 hours after creation,
                unless a different expiry time is recorded.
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
                  Admin approved the cancellation request. Final cancellation is
                  still pending.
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

          {/* Additional Message */}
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

          {/* Action Buttons */}
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <Link
              to="/new-cars"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
            >
              Explore Cars
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/my-bookings"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-4 py-3 text-sm font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/20"
            >
              <CalendarDays size={17} />
              My Bookings
            </Link>

            <Link
              to={`/new-cars/${booking.carSlug}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
            >
              <CarFront size={17} />
              View Car
            </Link>
          </div>
        </section>

        <p className="mt-5 text-center text-xs leading-5 text-[var(--muted)]">
          Demo environment: booking information is stored only in your
          browser&apos;s localStorage.
        </p>
      </div>
    </main>
  );
}

export default BookingConfirmationPage;
