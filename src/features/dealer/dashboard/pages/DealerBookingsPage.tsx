import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  UserRound,
  Phone,
  Mail,
  UserCheck,
  Store,
  LoaderCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { useBookingStore } from "../../../../store/bookingStore";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../../store/dealerAuthStore";

type BookingTab = "active" | "history";
type BookingView = "my-bookings" | "my-car-bookings";
type ModalMode = "request" | "final" | null;

function formatPrice(price: number) {
  if (!Number.isFinite(price)) return "Price unavailable";
  return `৳${price.toLocaleString("en-BD")}`;
}

function formatDate(date?: string) {
  if (!date) return "Not available";

  // Date-only values must not shift to the previous day.
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const [year, month, day] = date.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));

    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      return "Not available";
    }

    return new Intl.DateTimeFormat("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(parsed);
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  }).format(parsed);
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

function DealerBookingsPage() {
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);
  const dealers = useDealerAuthStore((state) => state.dealers);
  const isAuthenticated = useDealerAuthStore((state) => state.isAuthenticated);

  const bookings = useBookingStore((state) => state.bookings);
  const expireBookings = useBookingStore((state) => state.expireBookings);

  const getBookingsByActor = useBookingStore(
    (state) => state.getBookingsByActor,
  );
  const getBookingsByDealerId = useBookingStore(
    (state) => state.getBookingsByDealerId,
  );
  const requestCancellation = useBookingStore(
    (state) => state.requestCancellation,
  );
  const finalCancelBooking = useBookingStore(
    (state) => state.finalCancelBooking,
  );

  const [activeTab, setActiveTab] = useState<BookingTab>("active");
  const [bookingView, setBookingView] =
    useState<BookingView>("my-car-bookings");

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [bookingToAction, setBookingToAction] = useState<string | null>(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const modalTriggerRef = useRef<HTMLElement | null>(null);
  const isSubmittingRef = useRef(false);

  const latestDealer = useMemo(() => {
    if (!currentDealer?.id) return null;

    return dealers.find((dealer) => dealer.id === currentDealer.id) ?? null;
  }, [currentDealer, dealers]);

  const hasValidDealerSession = Boolean(
    latestDealer &&
    currentDealer &&
    isAuthenticated() &&
    isDealerEligibleForPublicListings(latestDealer),
  );

  const isShowroom =
    latestDealer?.registrationCategory === "registered-showroom";

  const actorRole = isShowroom ? "showroom" : "dealer";

  useEffect(() => {
    if (hasValidDealerSession) {
      expireBookings();
    }
  }, [expireBookings, hasValidDealerSession]);

  const myBookings = useMemo(() => {
    if (!hasValidDealerSession || !latestDealer) return [];

    return getBookingsByActor(latestDealer.id, actorRole).filter(
      (booking) =>
        booking.bookedById === latestDealer.id &&
        booking.bookedByRole === actorRole,
    );
  }, [
    bookings,
    latestDealer,
    actorRole,
    getBookingsByActor,
    hasValidDealerSession,
  ]);

  const myCarBookings = useMemo(() => {
    if (!hasValidDealerSession || !latestDealer) return [];

    return getBookingsByDealerId(latestDealer.id).filter(
      (booking) =>
        booking.dealerId === latestDealer.id ||
        booking.sellerId === latestDealer.id,
    );
  }, [bookings, latestDealer, getBookingsByDealerId, hasValidDealerSession]);

  const uniqueMyCarBookings = useMemo(() => {
    if (!latestDealer) return [];

    return myCarBookings.filter(
      (booking) =>
        !(
          booking.bookedById === latestDealer.id &&
          booking.bookedByRole === actorRole
        ),
    );
  }, [myCarBookings, latestDealer, actorRole]);

  const dealerBookings =
    bookingView === "my-bookings" ? myBookings : uniqueMyCarBookings;

  const activeBookings = dealerBookings.filter((booking) =>
    [
      "pending",
      "confirmed",
      "cancellation-requested",
      "cancellation-approved",
    ].includes(booking.status),
  );

  const historyBookings = dealerBookings.filter((booking) =>
    ["cancelled", "expired"].includes(booking.status),
  );

  const cancelledBookings = dealerBookings.filter(
    (booking) => booking.status === "cancelled",
  );

  const expiredBookings = dealerBookings.filter(
    (booking) => booking.status === "expired",
  );

  const visibleBookings =
    activeTab === "active" ? activeBookings : historyBookings;

  const selectedBooking = dealerBookings.find(
    (booking) => booking.id === bookingToAction,
  );

  const closeModal = useCallback(() => {
    if (isSubmittingRef.current) return;

    setModalMode(null);
    setBookingToAction(null);
    setCancellationReason("");

    // Restore keyboard focus to the control that opened the dialog.
    window.requestAnimationFrame(() => {
      modalTriggerRef.current?.focus();
      modalTriggerRef.current = null;
    });
  }, []);

  const openRequestModal = (bookingId: string) => {
    if (!hasValidDealerSession) {
      toast.error("Your dealer account is not eligible to manage bookings.");
      return;
    }

    modalTriggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    setBookingToAction(bookingId);
    setCancellationReason("");
    setModalMode("request");
  };

  const openFinalCancelModal = (bookingId: string) => {
    if (!hasValidDealerSession) {
      toast.error("Your dealer account is not eligible to manage bookings.");
      return;
    }

    modalTriggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    setBookingToAction(bookingId);
    setCancellationReason("");
    setModalMode("final");
  };

  /**
   * Resolve the latest booking and verify ownership using the latest
   * dealer account and booking store state.
   */
  const getLatestOwnedBooking = (bookingId: string, view: BookingView) => {
    const dealerState = useDealerAuthStore.getState();
    const bookingState = useBookingStore.getState();

    const sessionDealer = dealerState.currentDealer;

    if (!sessionDealer || !dealerState.isAuthenticated()) {
      return null;
    }

    const dealer = dealerState.dealers.find(
      (item) => item.id === sessionDealer.id,
    );

    if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
      return null;
    }

    const role =
      dealer.registrationCategory === "registered-showroom"
        ? "showroom"
        : "dealer";

    if (view === "my-bookings") {
      return (
        bookingState
          .getBookingsByActor(dealer.id, role)
          .find(
            (booking) =>
              booking.id === bookingId &&
              booking.bookedById === dealer.id &&
              booking.bookedByRole === role,
          ) ?? null
      );
    }

    return (
      bookingState
        .getBookingsByDealerId(dealer.id)
        .find(
          (booking) =>
            booking.id === bookingId &&
            (booking.dealerId === dealer.id || booking.sellerId === dealer.id),
        ) ?? null
    );
  };

  const getLatestAuthorizedDealer = () => {
    const dealerState = useDealerAuthStore.getState();
    const sessionDealer = dealerState.currentDealer;

    if (!sessionDealer || !dealerState.isAuthenticated()) return null;

    const dealer = dealerState.dealers.find(
      (item) => item.id === sessionDealer.id,
    );

    if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
      return null;
    }

    return dealer;
  };

  const handleRequestCancellation = () => {
    if (isSubmittingRef.current) return;

    const dealer = getLatestAuthorizedDealer();

    if (!dealer) {
      toast.error(
        "Your dealer session is no longer eligible. Please log in again or contact Admin.",
      );
      closeModal();
      return;
    }

    if (!bookingToAction || !selectedBooking) {
      toast.error("Booking not found. Please refresh and try again.");
      closeModal();
      return;
    }

    const latestBooking = getLatestOwnedBooking(bookingToAction, bookingView);

    if (!latestBooking) {
      toast.error("You are not authorized to manage this booking.");
      closeModal();
      return;
    }

    if (
      latestBooking.status !== "pending" &&
      latestBooking.status !== "confirmed"
    ) {
      toast.error("Cancellation cannot be requested for this booking status.");
      closeModal();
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

    const role =
      dealer.registrationCategory === "registered-showroom"
        ? "showroom"
        : "dealer";

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      const success = requestCancellation(
        latestBooking.id,
        {
          id: dealer.id,
          name: dealer.businessName,
          role,
        },
        reason,
      );

      if (!success) {
        toast.error(
          "Unable to request cancellation. Check the booking status and permissions.",
        );
        return;
      }

      setModalMode(null);
      setBookingToAction(null);
      setCancellationReason("");

      toast.success("Cancellation request sent to Admin.");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleFinalCancellation = () => {
    if (isSubmittingRef.current) return;

    const dealer = getLatestAuthorizedDealer();

    if (!dealer) {
      toast.error(
        "Your dealer session is no longer eligible. Please log in again or contact Admin.",
      );
      closeModal();
      return;
    }

    if (!bookingToAction) {
      toast.error("Booking not found.");
      closeModal();
      return;
    }

    const latestBooking = getLatestOwnedBooking(bookingToAction, bookingView);

    if (!latestBooking) {
      toast.error("You are not authorized to manage this booking.");
      closeModal();
      return;
    }

    const role =
      dealer.registrationCategory === "registered-showroom"
        ? "showroom"
        : "dealer";

    const cancellation = latestBooking.cancellationRequest;

    /**
     * The Store permits final cancellation only by the original requester.
     * This applies to both bookings created by this account and bookings
     * received for this dealer's own vehicles.
     */
    const canFinalize =
      latestBooking.status === "cancellation-approved" &&
      cancellation?.status === "approved" &&
      cancellation.requestedById === dealer.id &&
      cancellation.requestedByRole === role;

    if (!canFinalize) {
      toast.error(
        "Only the original cancellation requester can complete this approved cancellation.",
      );
      closeModal();
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      const success = finalCancelBooking(latestBooking.id, {
        id: dealer.id,
        name: dealer.businessName,
        role,
      });

      if (!success) {
        toast.error("Unable to cancel this booking.");
        return;
      }

      setModalMode(null);
      setBookingToAction(null);
      setCancellationReason("");
      setActiveTab("history");

      toast.success("Booking cancelled successfully.");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleChangeView = (view: BookingView) => {
    if (isSubmittingRef.current) return;

    setBookingView(view);
    setActiveTab("active");
    setBookingToAction(null);
    setCancellationReason("");
    setModalMode(null);
  };

  // Modal keyboard handling: Escape, focus trap and focus restoration.
  useEffect(() => {
    if (!modalMode) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key !== "Tab" || !modalRef.current) return;

      const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
        "button:not(:disabled), textarea:not(:disabled), input:not(:disabled), a[href]",
      );

      if (!focusableElements.length) return;

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    const frameId = window.requestAnimationFrame(() => {
      modalRef.current
        ?.querySelector<HTMLElement>(
          "textarea:not(:disabled), button:not(:disabled)",
        )
        ?.focus();
    });

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.cancelAnimationFrame(frameId);
    };
  }, [modalMode, closeModal]);

  if (!hasValidDealerSession || !latestDealer) return null;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <span className="text-sm font-semibold tracking-wider text-[var(--accent)]">
          {isShowroom ? "SHOWROOM MANAGEMENT" : "DEALER MANAGEMENT"}
        </span>

        <h1 className="mt-2 text-2xl font-bold text-[var(--text)] sm:text-3xl">
          My Bookings
        </h1>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Manage your own bookings and bookings received for your vehicles.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)]/10">
            <ClipboardList size={23} className="text-[var(--accent)]" />
          </div>
          <div>
            <p className="text-2xl font-bold text-[var(--text)]">
              {dealerBookings.length}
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

      {/* Booking View Selector */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => handleChangeView("my-bookings")}
          className={`flex items-center gap-4 rounded-2xl border p-5 text-left transition ${
            bookingView === "my-bookings"
              ? "border-[var(--accent)] bg-[var(--accent)]/5"
              : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/40"
          }`}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10">
            <UserCheck size={23} className="text-[var(--accent)]" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-bold text-[var(--text)]">My Bookings</h2>
            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
              Vehicles booked by your own account.
            </p>
            <p className="mt-2 text-sm font-semibold text-[var(--accent)]">
              {myBookings.length} Bookings
            </p>
          </div>

          {bookingView === "my-bookings" && (
            <CheckCircle2 size={20} className="shrink-0 text-[var(--accent)]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => handleChangeView("my-car-bookings")}
          className={`flex items-center gap-4 rounded-2xl border p-5 text-left transition ${
            bookingView === "my-car-bookings"
              ? "border-[var(--accent)] bg-[var(--accent)]/5"
              : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/40"
          }`}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10">
            <Store size={23} className="text-[var(--accent)]" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-bold text-[var(--text)]">
              Bookings for My Cars
            </h2>
            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
              Bookings made by customers and other accounts.
            </p>
            <p className="mt-2 text-sm font-semibold text-[var(--accent)]">
              {uniqueMyCarBookings.length} Bookings
            </p>
          </div>

          {bookingView === "my-car-bookings" && (
            <CheckCircle2 size={20} className="shrink-0 text-[var(--accent)]" />
          )}
        </button>
      </div>

      {/* Selected View Heading */}
      <div>
        <h2 className="text-lg font-bold text-[var(--text)]">
          {bookingView === "my-bookings"
            ? "Vehicles I Booked"
            : "Bookings Received for My Vehicles"}
        </h2>

        <p className="mt-1 text-sm text-[var(--muted)]">
          {bookingView === "my-bookings"
            ? "See and manage bookings made using your Dealer or Showroom account."
            : "See and manage bookings received for vehicles listed under your account."}
        </p>
      </div>

      {/* Active / History Tabs */}
      <div className="flex flex-wrap gap-3 border-b border-[var(--border)]">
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
            {bookingView === "my-bookings"
              ? "Vehicles you book using this account will appear here."
              : "Bookings received for your listed vehicles will appear here."}
          </p>

          {activeTab === "active" && bookingView === "my-car-bookings" && (
            <Link
              to="/dealer/dashboard/inventory"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
            >
              View Inventory
              <ArrowRight size={17} />
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {visibleBookings.map((booking) => {
            const cancellation = booking.cancellationRequest;
            const isOwnBooking = bookingView === "my-bookings";

            const bookingRole =
              booking.bookedByRole === "showroom"
                ? "Registered Showroom"
                : booking.bookedByRole === "dealer"
                  ? "Authorized Dealer"
                  : booking.bookedByRole === "customer"
                    ? "Customer"
                    : "Account";

            const canFinalizeCancellation =
              booking.status === "cancellation-approved" &&
              cancellation?.status === "approved" &&
              cancellation.requestedById === latestDealer.id &&
              cancellation.requestedByRole === actorRole;

            const bookingAccountName =
              booking.bookedByName || booking.customerName;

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
                    <span className="mt-2 inline-flex rounded-full bg-[var(--accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
                      {isOwnBooking ? "Booked by Me" : "My Vehicle Booking"}
                    </span>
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
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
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
                      {formatDate(booking.preferredDate)}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-sm text-[var(--muted)]">
                      <Clock size={14} />
                      {booking.preferredTime}
                    </p>
                  </div>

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

                {/* Booking Account Information */}
                <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
                  <div className="flex flex-wrap items-center gap-2 font-semibold text-[var(--text)]">
                    <UserRound size={18} className="text-[var(--accent)]" />
                    {isOwnBooking
                      ? "Your Booking Information"
                      : "Booking Account Information"}

                    {!isOwnBooking && (
                      <span className="rounded-full bg-[var(--accent)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--accent)]">
                        {bookingRole}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-[var(--muted)]">Name</p>
                      <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                        {bookingAccountName}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[var(--muted)]">Phone</p>
                      <p className="mt-1 flex items-center gap-2 text-sm font-medium text-[var(--text)]">
                        <Phone size={14} className="text-[var(--muted)]" />
                        {booking.phone}
                      </p>
                    </div>

                    {booking.email && (
                      <div className="sm:col-span-2">
                        <p className="text-xs text-[var(--muted)]">Email</p>
                        <p className="mt-1 flex items-center gap-2 break-all text-sm font-medium text-[var(--text)]">
                          <Mail
                            size={14}
                            className="shrink-0 text-[var(--muted)]"
                          />
                          {booking.email}
                        </p>
                      </div>
                    )}
                  </div>

                  {booking.message && (
                    <div className="mt-3 border-t border-[var(--border)] pt-3">
                      <p className="text-xs text-[var(--muted)]">
                        {isOwnBooking ? "Your Message" : "Booking Message"}
                      </p>
                      <p className="mt-1 text-sm leading-6 text-[var(--text)]">
                        {booking.message}
                      </p>
                    </div>
                  )}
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
                            (booking.createdAt
                              ? new Date(
                                  new Date(booking.createdAt).getTime() +
                                    24 * 60 * 60 * 1000,
                                ).toISOString()
                              : undefined),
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
                      <ShieldCheck size={18} className="text-[var(--accent)]" />
                      Cancellation Request
                    </div>

                    <p className="mt-3 text-sm text-[var(--muted)]">
                      <span className="font-semibold text-[var(--text)]">
                        Reason:
                      </span>{" "}
                      {cancellation.reason}
                    </p>

                    <p className="mt-2 text-xs text-[var(--muted)]">
                      Requested by: {cancellation.requestedByName} (
                      {cancellation.requestedByRole})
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
                          Admin approved the cancellation request.
                        </p>

                        {cancellation.reviewNote && (
                          <p className="mt-2 text-sm text-[var(--muted)]">
                            Admin Note: {cancellation.reviewNote}
                          </p>
                        )}

                        {!canFinalizeCancellation && (
                          <p className="mt-2 text-xs text-[var(--muted)]">
                            The original cancellation requester must complete
                            the final cancellation.
                          </p>
                        )}
                      </div>
                    )}

                    {cancellation.status === "rejected" && (
                      <div className="mt-3">
                        <p className="text-sm font-medium text-red-500">
                          Cancellation request was rejected.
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
                    Booked on {formatDate(booking.createdAt)}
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
                        onClick={() => openRequestModal(booking.id)}
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Request Cancellation
                      </button>
                    )}

                    {canFinalizeCancellation && (
                      <button
                        type="button"
                        onClick={() => openFinalCancelModal(booking.id)}
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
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

      <p className="pt-2 text-center text-xs leading-5 text-[var(--muted)]">
        Demo only. Booking history is stored in this browser's localStorage.
      </p>

      {/* Cancellation Modal */}
      {modalMode && selectedBooking && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dealer-cancel-booking-title"
            aria-describedby="dealer-cancel-booking-description"
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10">
              <AlertTriangle size={27} className="text-red-500" />
            </div>

            <h2
              id="dealer-cancel-booking-title"
              className="mt-5 text-xl font-bold text-[var(--text)]"
            >
              {modalMode === "request"
                ? "Request Booking Cancellation"
                : "Confirm Final Cancellation"}
            </h2>

            <p
              id="dealer-cancel-booking-description"
              className="mt-2 text-sm leading-6 text-[var(--muted)]"
            >
              {modalMode === "request"
                ? "Your request will be sent to Admin. The booking will only be cancelled after Admin approval and final confirmation by the original cancellation requester."
                : "Admin has approved this cancellation request. Confirming will mark this booking as cancelled in this demo workflow."}
            </p>

            <div className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-4">
              <p className="text-xs text-[var(--muted)]">Booking Reference</p>
              <p className="mt-1 font-semibold text-[var(--text)]">
                {selectedBooking.reference}
              </p>
              <p className="mt-2 text-sm text-[var(--text)]">
                {selectedBooking.carTitle}
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {bookingView === "my-bookings"
                  ? "Booked by you"
                  : `Booked by: ${
                      selectedBooking.bookedByName ||
                      selectedBooking.customerName
                    }`}
              </p>
            </div>

            {modalMode === "request" && (
              <div className="mt-5">
                <label
                  htmlFor="dealer-cancellation-reason"
                  className="mb-2 block text-sm font-semibold text-[var(--text)]"
                >
                  Cancellation Reason
                </label>

                <textarea
                  id="dealer-cancellation-reason"
                  rows={4}
                  maxLength={500}
                  value={cancellationReason}
                  disabled={isSubmitting}
                  onChange={(event) =>
                    setCancellationReason(event.target.value.slice(0, 500))
                  }
                  placeholder="Please explain why you want to cancel this booking..."
                  className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60"
                />

                <p className="mt-1 text-right text-xs text-[var(--muted)]">
                  {cancellationReason.length}/500
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeModal}
                disabled={isSubmitting}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Keep Booking
              </button>

              <button
                type="button"
                onClick={
                  modalMode === "request"
                    ? handleRequestCancellation
                    : handleFinalCancellation
                }
                disabled={
                  isSubmitting ||
                  (modalMode === "request" && !cancellationReason.trim())
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Processing...
                  </>
                ) : modalMode === "request" ? (
                  <>
                    <Send size={16} />
                    Submit Request
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    Confirm Cancellation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DealerBookingsPage;
