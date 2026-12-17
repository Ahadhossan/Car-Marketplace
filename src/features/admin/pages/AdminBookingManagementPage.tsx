import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  CalendarDays,
  CarFront,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  UserRound,
  Building2,
  Eye,
  X,
  RefreshCw,
  Filter,
  ClipboardList,
  Ban,
  Check,
  Sparkles,
  RotateCcw,
  Store,
  LoaderCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { useBookingStore } from "../../../store/bookingStore";
import { useAdminAuthStore } from "../../../store/adminAuthStore";
import type { CarBooking, BookingStatus } from "../../../types/booking";

type BookingFilter =
  | "all"
  | "pending"
  | "confirmed"
  | "cancellation-requested"
  | "cancellation-approved"
  | "expired"
  | "cancelled";

type ReviewDecision = "approved" | "rejected";
type ConfirmationAction = "approve" | "cancel" | "reactivate";
type ModalType = "details" | "review" | "confirmation" | null;

const MAX_REVIEW_NOTE_LENGTH = 500;

function safeText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function formatPrice(price: number) {
  return `৳${Number(price || 0).toLocaleString("en-BD")}`;
}

function formatDate(date?: string) {
  if (!date) return "N/A";

  // Date-only values should not shift to the previous day.
  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00+06:00`)
    : new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleString("en-BD", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateOnly(date?: string) {
  if (!date) return "N/A";

  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00+06:00`)
    : new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-BD", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusLabel(status: BookingStatus) {
  const labels: Record<BookingStatus, string> = {
    pending: "Pending",
    confirmed: "Confirmed",
    expired: "Expired",
    "cancellation-requested": "Cancellation Requested",
    "cancellation-approved": "Cancellation Approved",
    cancelled: "Cancelled",
  };

  return labels[status] ?? status;
}

function getStatusStyle(status: BookingStatus) {
  const styles: Record<BookingStatus, string> = {
    pending: "bg-amber-500/10 text-amber-500",
    confirmed: "bg-blue-500/10 text-blue-500",
    expired: "bg-gray-500/10 text-gray-400",
    "cancellation-requested": "bg-orange-500/10 text-orange-500",
    "cancellation-approved": "bg-purple-500/10 text-purple-500",
    cancelled: "bg-red-500/10 text-red-500",
  };

  return styles[status] ?? "bg-gray-500/10 text-gray-400";
}

function getRequesterIcon(role?: string) {
  if (role === "customer") return UserRound;
  if (role === "showroom") return Store;
  if (role === "dealer") return Building2;
  return UserRound;
}

function getBookingSearchText(booking: CarBooking) {
  return [
    booking.reference,
    booking.customerName,
    booking.phone,
    booking.carTitle,
    booking.dealerName,
    booking.email,
    booking.variant,
    booking.id,
  ]
    .map(safeText)
    .join(" ")
    .toLowerCase();
}

function AdminBookingManagementPage() {
  const bookings = useBookingStore((state) => state.bookings);
  const expireBookings = useBookingStore((state) => state.expireBookings);

  const [activeFilter, setActiveFilter] = useState<BookingFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [detailsBookingId, setDetailsBookingId] = useState<string | null>(null);
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [reviewDecision, setReviewDecision] = useState<ReviewDecision | null>(
    null,
  );
  const [reviewNote, setReviewNote] = useState("");

  const [confirmationBookingId, setConfirmationBookingId] = useState<
    string | null
  >(null);
  const [confirmationAction, setConfirmationAction] =
    useState<ConfirmationAction | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const actionLockRef = useRef(false);
  const modalTriggerRef = useRef<HTMLElement | null>(null);
  const modalPanelRef = useRef<HTMLDivElement | null>(null);

  const currentAdmin = useAdminAuthStore((state) => state.currentAdmin);

  const modalType: ModalType = reviewBookingId
    ? "review"
    : confirmationBookingId
      ? "confirmation"
      : detailsBookingId
        ? "details"
        : null;

  // Always derive modal content from the latest Store data.
  const detailsBooking =
    bookings.find((booking) => booking.id === detailsBookingId) ?? null;

  const reviewBooking =
    bookings.find((booking) => booking.id === reviewBookingId) ?? null;

  const confirmationBooking =
    bookings.find((booking) => booking.id === confirmationBookingId) ?? null;

  useEffect(() => {
    expireBookings();
  }, [expireBookings]);

  // Keyboard handling, focus trap and focus restoration for all modals.
  useEffect(() => {
    if (!modalType) return;

    const frame = window.requestAnimationFrame(() => {
      const panel = modalPanelRef.current;
      const firstFocusable = panel?.querySelector<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      (firstFocusable ?? panel)?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        event.preventDefault();
        closeActiveModal();
        return;
      }

      if (event.key !== "Tab") return;

      const panel = modalPanelRef.current;
      if (!panel) return;

      const focusableElements = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );

      if (!focusableElements.length) {
        event.preventDefault();
        panel.focus();
        return;
      }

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

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown);
      modalTriggerRef.current?.focus();
    };
    // closeActiveModal uses the current state setters and does not need to
    // restart the keyboard listener on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalType, isSubmitting]);

  const closeActiveModal = useCallback(() => {
    if (isSubmitting) return;

    setDetailsBookingId(null);
    setReviewBookingId(null);
    setReviewDecision(null);
    setReviewNote("");
    setConfirmationBookingId(null);
    setConfirmationAction(null);
  }, [isSubmitting]);

  const rememberTrigger = (event: React.MouseEvent<HTMLElement>) => {
    modalTriggerRef.current = event.currentTarget;
  };

  const openDetails = (
    booking: CarBooking,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    rememberTrigger(event);
    setDetailsBookingId(booking.id);
    setReviewBookingId(null);
    setReviewDecision(null);
    setConfirmationBookingId(null);
    setConfirmationAction(null);
  };

  const openReviewModal = (
    booking: CarBooking,
    decision: ReviewDecision,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    rememberTrigger(event);
    setDetailsBookingId(null);
    setReviewBookingId(booking.id);
    setReviewDecision(decision);
    setReviewNote("");
    setConfirmationBookingId(null);
    setConfirmationAction(null);
  };

  const openConfirmation = (
    booking: CarBooking,
    action: ConfirmationAction,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    rememberTrigger(event);
    setDetailsBookingId(null);
    setReviewBookingId(null);
    setReviewDecision(null);
    setConfirmationBookingId(booking.id);
    setConfirmationAction(action);
  };

  const getLatestAdmin = () => {
    const latestAdmin = useAdminAuthStore.getState().currentAdmin;

    if (!latestAdmin?.id || !latestAdmin.name) return null;

    // Prevent acting with a stale Admin snapshot.
    if (currentAdmin?.id && latestAdmin.id !== currentAdmin.id) return null;

    return {
      id: latestAdmin.id,
      name: latestAdmin.name,
      role: "admin" as const,
    };
  };

  const getLatestBooking = (bookingId: string) => {
    return useBookingStore
      .getState()
      .bookings.find((booking) => booking.id === bookingId);
  };

  const closeConfirmation = () => {
    if (isSubmitting) return;
    setConfirmationBookingId(null);
    setConfirmationAction(null);
  };

  const closeReviewModal = () => {
    if (isSubmitting) return;
    setReviewBookingId(null);
    setReviewDecision(null);
    setReviewNote("");
  };

  const handleConfirmation = () => {
    if (actionLockRef.current) return;

    if (!confirmationBookingId || !confirmationAction) {
      toast.error("Booking information not found");
      return;
    }

    const admin = getLatestAdmin();

    if (!admin) {
      toast.error("Your Admin session is unavailable. Please sign in again.");
      return;
    }

    const latestBooking = getLatestBooking(confirmationBookingId);

    if (!latestBooking) {
      toast.error("This booking no longer exists");
      closeConfirmation();
      return;
    }

    const validStatus =
      (confirmationAction === "approve" &&
        latestBooking.status === "pending") ||
      (confirmationAction === "cancel" && latestBooking.status === "pending") ||
      (confirmationAction === "reactivate" &&
        latestBooking.status === "cancelled");

    if (!validStatus) {
      toast.error("The booking status has changed. Refresh and try again.");
      closeConfirmation();
      return;
    }

    actionLockRef.current = true;
    setIsSubmitting(true);

    try {
      const store = useBookingStore.getState();
      let success = false;

      if (confirmationAction === "approve") {
        success = store.approveBooking(latestBooking.id, admin);
      } else if (confirmationAction === "cancel") {
        success = store.adminCancelBooking(latestBooking.id, admin);
      } else {
        success = store.adminReactivateBooking(latestBooking.id, admin);
      }

      if (!success) {
        const errorMessage: Record<ConfirmationAction, string> = {
          approve:
            "Unable to approve. The booking may have expired or changed.",
          cancel:
            "Unable to cancel. Only pending bookings can be directly cancelled.",
          reactivate:
            "Unable to reactivate. The booking may no longer be eligible.",
        };

        toast.error(errorMessage[confirmationAction]);
        return;
      }

      const successMessage: Record<ConfirmationAction, string> = {
        approve: "Booking confirmed successfully",
        cancel: "Booking cancelled successfully",
        reactivate: "Booking reactivated. A new expiry period has started.",
      };

      toast.success(successMessage[confirmationAction]);
      setConfirmationBookingId(null);
      setConfirmationAction(null);
    } finally {
      actionLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleReview = () => {
    if (actionLockRef.current) return;

    if (!reviewBookingId || !reviewDecision) {
      toast.error("Cancellation request information not found");
      return;
    }

    const admin = getLatestAdmin();

    if (!admin) {
      toast.error("Your Admin session is unavailable. Please sign in again.");
      return;
    }

    const latestBooking = getLatestBooking(reviewBookingId);

    if (
      !latestBooking ||
      latestBooking.status !== "cancellation-requested" ||
      !latestBooking.cancellationRequest ||
      latestBooking.cancellationRequest.status !== "pending"
    ) {
      toast.error(
        "This cancellation request has already changed or been reviewed.",
      );
      closeReviewModal();
      return;
    }

    const trimmedNote = reviewNote.trim();

    if (trimmedNote.length > MAX_REVIEW_NOTE_LENGTH) {
      toast.error(
        `Review note must be ${MAX_REVIEW_NOTE_LENGTH} characters or fewer.`,
      );
      return;
    }

    actionLockRef.current = true;
    setIsSubmitting(true);

    try {
      const success = useBookingStore
        .getState()
        .reviewCancellationRequest(
          latestBooking.id,
          admin,
          reviewDecision,
          trimmedNote,
        );

      if (!success) {
        toast.error("Unable to process this cancellation request");
        return;
      }

      if (reviewDecision === "approved") {
        toast.success(
          "Cancellation request approved. The requester must complete the final cancellation.",
        );
      } else {
        toast.success(
          "Cancellation request rejected. The booking has returned to its previous eligible status.",
        );
      }

      setReviewBookingId(null);
      setReviewDecision(null);
      setReviewNote("");
    } finally {
      actionLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const stats = useMemo(() => {
    return {
      total: bookings.length,
      pending: bookings.filter((booking) => booking.status === "pending")
        .length,
      confirmed: bookings.filter((booking) => booking.status === "confirmed")
        .length,
      requests: bookings.filter(
        (booking) => booking.status === "cancellation-requested",
      ).length,
      approved: bookings.filter(
        (booking) => booking.status === "cancellation-approved",
      ).length,
      expired: bookings.filter((booking) => booking.status === "expired")
        .length,
      cancelled: bookings.filter((booking) => booking.status === "cancelled")
        .length,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesFilter =
        activeFilter === "all" || booking.status === activeFilter;

      const matchesSearch =
        !query || getBookingSearchText(booking).includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [bookings, activeFilter, searchQuery]);

  const tabs: {
    label: string;
    value: BookingFilter;
    count?: number;
  }[] = [
    { label: "All Bookings", value: "all", count: stats.total },
    { label: "Pending", value: "pending", count: stats.pending },
    { label: "Confirmed", value: "confirmed", count: stats.confirmed },
    {
      label: "Cancellation Requests",
      value: "cancellation-requested",
      count: stats.requests,
    },
    {
      label: "Approved",
      value: "cancellation-approved",
      count: stats.approved,
    },
    { label: "Expired", value: "expired", count: stats.expired },
    { label: "Cancelled", value: "cancelled", count: stats.cancelled },
  ];

  const statCards = [
    {
      label: "Total Bookings",
      value: stats.total,
      icon: ClipboardList,
      color: "text-[var(--text)]",
      bg: "bg-[var(--surface-secondary)]",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      label: "Confirmed",
      value: stats.confirmed,
      icon: CheckCircle2,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Cancellation Requests",
      value: stats.requests,
      icon: AlertTriangle,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
    {
      label: "Expired",
      value: stats.expired,
      icon: Clock,
      color: "text-gray-400",
      bg: "bg-gray-500/10",
    },
    {
      label: "Cancelled",
      value: stats.cancelled,
      icon: XCircle,
      color: "text-red-500",
      bg: "bg-red-500/10",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[var(--muted)]">
            <ShieldCheck size={16} />
            Admin Management
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">Booking Management</h1>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Manage marketplace bookings and cancellation requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            expireBookings();
            toast.success("Booking information refreshed");
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold transition hover:bg-[var(--surface-secondary)]"
        >
          <RefreshCw size={16} />
          Refresh Bookings
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <div
                className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
              >
                <Icon size={20} />
              </div>

              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                {stat.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Cancellation Request Alert */}
      {stats.requests > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-orange-500/20 bg-orange-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-orange-500/10 p-2 text-orange-500">
              <AlertTriangle size={20} />
            </div>
            <div>
              <p className="font-semibold">
                {stats.requests} Cancellation Request
                {stats.requests > 1 ? "s" : ""} Awaiting Review
              </p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Review the requests and approve or reject them.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveFilter("cancellation-requested")}
            className="shrink-0 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Review Requests
          </button>
        </div>
      )}

      {/* Approved Cancellation Information */}
      {stats.approved > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-purple-500/20 bg-purple-500/5 p-4">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-purple-500" />
          <div>
            <p className="font-semibold">
              {stats.approved} cancellation approval
              {stats.approved > 1 ? "s" : ""} awaiting final action
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Admin approval does not complete cancellation. The original
              requester must perform the final cancellation.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter("cancellation-approved")}
              className="mt-2 text-sm font-semibold text-purple-500"
            >
              View approved requests
            </button>
          </div>
        </div>
      )}

      {/* Filters and Booking List */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold">All Bookings</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Search and filter all customer booking records.
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />

              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search reference, customer, car..."
                aria-label="Search bookings"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveFilter(tab.value)}
                aria-pressed={activeFilter === tab.value}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                  activeFilter === tab.value
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "bg-[var(--surface-secondary)] text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {tab.label}

                {tab.count !== undefined && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                      activeFilter === tab.value
                        ? "bg-black/10"
                        : "bg-[var(--background)]"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Booking List */}
        <div className="divide-y divide-[var(--border)]">
          {filteredBookings.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--muted)]">
                <Filter size={25} />
              </div>

              <h3 className="font-semibold">No Bookings Found</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {searchQuery
                  ? "Try another search term."
                  : "There are no bookings in this category yet."}
              </p>

              {(searchQuery || activeFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveFilter("all");
                  }}
                  className="mt-4 text-sm font-semibold text-[var(--accent)]"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            filteredBookings.map((booking) => {
              const request = booking.cancellationRequest;
              const RequesterIcon = getRequesterIcon(request?.requestedByRole);

              return (
                <div
                  key={booking.id}
                  className="p-4 transition hover:bg-[var(--surface-secondary)]/40 sm:p-5"
                >
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold">
                          {safeText(booking.reference) || "No reference"}
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusStyle(
                            booking.status,
                          )}`}
                        >
                          {getStatusLabel(booking.status)}
                        </span>

                        <span className="rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-[10px] font-semibold text-[var(--muted)]">
                          {booking.carType === "used" ? "Used Car" : "New Car"}
                        </span>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--muted)]">
                          <CarFront size={24} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-semibold">
                            {safeText(booking.carTitle) || "Untitled vehicle"}
                          </h3>
                          <p className="mt-1 text-sm text-[var(--muted)]">
                            {safeText(booking.variant) || "N/A"}
                          </p>
                          <p className="mt-2 font-bold text-[var(--accent)]">
                            {formatPrice(booking.price)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-3 text-xs text-[var(--muted)] sm:grid-cols-2 xl:grid-cols-3">
                        <div className="flex items-center gap-2">
                          <UserRound size={15} />
                          <span className="truncate">
                            {safeText(booking.customerName) || "N/A"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Building2 size={15} />
                          <span className="truncate">
                            {safeText(booking.dealerName) ||
                              "Individual Seller"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          <span>{formatDate(booking.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                      <button
                        type="button"
                        onClick={(event) => openDetails(booking, event)}
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-2.5 text-xs font-semibold transition hover:bg-[var(--surface-secondary)]"
                      >
                        <Eye size={15} />
                        Details
                      </button>

                      {booking.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={(event) =>
                              openConfirmation(booking, "approve", event)
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-600"
                          >
                            <CheckCircle2 size={15} />
                            Approve Booking
                          </button>

                          <button
                            type="button"
                            onClick={(event) =>
                              openConfirmation(booking, "cancel", event)
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-600"
                          >
                            <Ban size={15} />
                            Cancel Booking
                          </button>
                        </>
                      )}

                      {booking.status === "cancelled" && (
                        <button
                          type="button"
                          onClick={(event) =>
                            openConfirmation(booking, "reactivate", event)
                          }
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                        >
                          <RotateCcw size={15} />
                          Re-activate
                        </button>
                      )}

                      {booking.status === "cancellation-requested" && (
                        <>
                          <button
                            type="button"
                            onClick={(event) =>
                              openReviewModal(booking, "approved", event)
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-600"
                          >
                            <Check size={15} />
                            Approve Request
                          </button>

                          <button
                            type="button"
                            onClick={(event) =>
                              openReviewModal(booking, "rejected", event)
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-600"
                          >
                            <X size={15} />
                            Reject Request
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Cancellation Request Preview */}
                  {request && (
                    <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <AlertTriangle
                            size={16}
                            className="text-orange-500"
                          />
                          Cancellation Request
                        </div>

                        <span className="text-[11px] text-[var(--muted)]">
                          {formatDate(request.requestedAt)}
                        </span>
                      </div>

                      <p className="mt-2 text-sm text-[var(--muted)]">
                        {safeText(request.reason) || "No reason provided."}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                        <RequesterIcon size={14} />
                        <span>
                          Requested by:{" "}
                          <strong className="text-[var(--text)]">
                            {safeText(request.requestedByName) || "Unknown"}
                          </strong>
                        </span>

                        <span className="rounded-md bg-[var(--surface-secondary)] px-2 py-1 capitalize">
                          {safeText(request.requestedByRole) || "Unknown"}
                        </span>
                      </div>

                      {request.reviewedByName && (
                        <div className="mt-3 border-t border-[var(--border)] pt-3 text-xs text-[var(--muted)]">
                          <p>
                            Reviewed by:{" "}
                            <strong className="text-[var(--text)]">
                              {request.reviewedByName}
                            </strong>
                          </p>

                          {request.reviewNote && (
                            <p className="mt-1">
                              Admin Note: {request.reviewNote}
                            </p>
                          )}

                          {request.finalCancelledAt && (
                            <p className="mt-1 text-emerald-500">
                              Final cancellation:{" "}
                              {formatDate(request.finalCancelledAt)}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {booking.status === "cancellation-approved" && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-purple-500/5 p-3 text-xs text-purple-500">
                      <ShieldCheck size={16} className="shrink-0" />
                      <p>
                        Cancellation approved. The original requester must
                        complete the final cancellation.
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-[var(--border)] px-4 py-4 text-xs text-[var(--muted)] sm:px-5">
          Showing {filteredBookings.length} of {bookings.length} bookings
        </div>
      </div>

      {/* Booking Details Modal */}
      {detailsBooking && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeActiveModal();
          }}
        >
          <div
            ref={modalPanelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-details-title"
            tabIndex={-1}
            className="my-auto w-full max-w-2xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl outline-none"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
              <div>
                <h2 id="booking-details-title" className="text-lg font-bold">
                  Booking Details
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {detailsBooking.reference}
                </p>
              </div>

              <button
                type="button"
                onClick={closeActiveModal}
                className="rounded-lg p-2 hover:bg-[var(--surface-secondary)]"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[var(--muted)]">Booking Status</p>
                  <span
                    className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                      detailsBooking.status,
                    )}`}
                  >
                    {getStatusLabel(detailsBooking.status)}
                  </span>
                </div>

                <div className="text-right">
                  <p className="text-xs text-[var(--muted)]">Booking Amount</p>
                  <p className="mt-1 text-xl font-bold text-[var(--accent)]">
                    {formatPrice(detailsBooking.price)}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["Vehicle", detailsBooking.carTitle],
                  ["Variant", detailsBooking.variant],
                  ["Customer", detailsBooking.customerName],
                  ["Phone", detailsBooking.phone],
                  ["Email", detailsBooking.email],
                  ["Dealer / Seller", detailsBooking.dealerName],
                  [
                    "Preferred Date",
                    formatDateOnly(detailsBooking.preferredDate),
                  ],
                  ["Preferred Time", detailsBooking.preferredTime],
                  ["Created At", formatDate(detailsBooking.createdAt)],
                  ["Expires At", formatDate(detailsBooking.expiresAt)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl bg-[var(--surface-secondary)] p-3"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      {label}
                    </p>
                    <p className="mt-1 break-words text-sm font-medium">
                      {safeText(value) || "N/A"}
                    </p>
                  </div>
                ))}
              </div>

              {detailsBooking.message && (
                <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                  <p className="text-xs font-semibold text-[var(--muted)]">
                    Customer Message
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm">
                    {detailsBooking.message}
                  </p>
                </div>
              )}

              {detailsBooking.cancellationRequest && (
                <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-4">
                  <h3 className="flex items-center gap-2 font-semibold">
                    <AlertTriangle size={17} className="text-orange-500" />
                    Cancellation Information
                  </h3>

                  <p className="mt-3 whitespace-pre-wrap text-sm">
                    {detailsBooking.cancellationRequest.reason}
                  </p>

                  <div className="mt-3 space-y-1 text-xs text-[var(--muted)]">
                    <p>
                      Requester:{" "}
                      {detailsBooking.cancellationRequest.requestedByName}
                    </p>
                    <p>
                      Role: {detailsBooking.cancellationRequest.requestedByRole}
                    </p>
                    <p>
                      Requested:{" "}
                      {formatDate(
                        detailsBooking.cancellationRequest.requestedAt,
                      )}
                    </p>
                    <p>
                      Request Status:{" "}
                      {detailsBooking.cancellationRequest.status}
                    </p>
                    {detailsBooking.cancellationRequest.reviewedByName && (
                      <p>
                        Reviewed by:{" "}
                        {detailsBooking.cancellationRequest.reviewedByName}
                      </p>
                    )}
                    {detailsBooking.cancellationRequest.reviewNote && (
                      <p>
                        Admin Note:{" "}
                        {detailsBooking.cancellationRequest.reviewNote}
                      </p>
                    )}
                    {detailsBooking.cancellationRequest.finalCancelledAt && (
                      <p className="text-emerald-500">
                        Final cancellation:{" "}
                        {formatDate(
                          detailsBooking.cancellationRequest.finalCancelledAt,
                        )}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-[var(--border)] p-4">
              <button
                type="button"
                onClick={closeActiveModal}
                className="w-full rounded-xl bg-[var(--surface-secondary)] px-4 py-3 text-sm font-semibold transition hover:opacity-80"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancellation Review Modal */}
      {reviewBooking && reviewDecision && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeReviewModal();
          }}
        >
          <div
            ref={modalPanelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-modal-title"
            tabIndex={-1}
            className="my-auto w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl outline-none"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
              <div>
                <h2 id="review-modal-title" className="text-lg font-bold">
                  {reviewDecision === "approved"
                    ? "Approve Cancellation"
                    : "Reject Cancellation"}
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {reviewBooking.reference}
                </p>
              </div>

              <button
                type="button"
                onClick={closeReviewModal}
                disabled={isSubmitting}
                className="rounded-lg p-2 hover:bg-[var(--surface-secondary)] disabled:opacity-50"
                aria-label="Close review modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div
                className={`rounded-xl p-4 ${
                  reviewDecision === "approved"
                    ? "bg-emerald-500/5"
                    : "bg-red-500/5"
                }`}
              >
                <div className="flex items-start gap-3">
                  {reviewDecision === "approved" ? (
                    <CheckCircle2
                      size={21}
                      className="shrink-0 text-emerald-500"
                    />
                  ) : (
                    <Ban size={21} className="shrink-0 text-red-500" />
                  )}

                  <div>
                    <p className="text-sm font-semibold">
                      {reviewDecision === "approved"
                        ? "You are approving this cancellation request."
                        : "You are rejecting this cancellation request."}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                      {reviewDecision === "approved"
                        ? "The booking will move to Cancellation Approved. The original requester must complete the final cancellation."
                        : "The booking will return to its previous Pending or Confirmed status, if it remains eligible."}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold">Cancellation Reason</p>
                <div className="mt-2 rounded-xl bg-[var(--surface-secondary)] p-3 text-sm text-[var(--muted)]">
                  {reviewBooking.cancellationRequest?.reason || "N/A"}
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-review-note"
                  className="mb-2 block text-sm font-semibold"
                >
                  Admin Review Note{" "}
                  <span className="font-normal text-[var(--muted)]">
                    (Optional)
                  </span>
                </label>

                <textarea
                  id="admin-review-note"
                  rows={4}
                  maxLength={MAX_REVIEW_NOTE_LENGTH}
                  value={reviewNote}
                  disabled={isSubmitting}
                  onChange={(event) => setReviewNote(event.target.value)}
                  placeholder="Write a note for this decision..."
                  className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-sm outline-none transition focus:border-[var(--accent)] disabled:opacity-60"
                />

                <p className="mt-1 text-right text-xs text-[var(--muted)]">
                  {reviewNote.length}/{MAX_REVIEW_NOTE_LENGTH}
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-[var(--border)] p-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeReviewModal}
                disabled={isSubmitting}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
              >
                Go Back
              </button>

              <button
                type="button"
                onClick={handleReview}
                disabled={isSubmitting}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  reviewDecision === "approved"
                    ? "bg-emerald-500 hover:bg-emerald-600"
                    : "bg-red-500 hover:bg-red-600"
                }`}
              >
                {isSubmitting ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : reviewDecision === "approved" ? (
                  <CheckCircle2 size={17} />
                ) : (
                  <XCircle size={17} />
                )}
                {isSubmitting
                  ? "Processing..."
                  : reviewDecision === "approved"
                    ? "Approve Request"
                    : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approve / Cancel / Reactivate Confirmation Modal */}
      {confirmationBooking && confirmationAction && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeConfirmation();
          }}
        >
          <div
            ref={modalPanelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-confirmation-title"
            tabIndex={-1}
            className="my-auto w-full max-w-md overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl outline-none"
          >
            <div
              className={`relative overflow-hidden px-6 pb-6 pt-7 ${
                confirmationAction === "approve"
                  ? "bg-emerald-500/5"
                  : confirmationAction === "reactivate"
                    ? "bg-blue-500/5"
                    : "bg-red-500/5"
              }`}
            >
              <button
                type="button"
                onClick={closeConfirmation}
                disabled={isSubmitting}
                className="absolute right-4 top-4 rounded-xl p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
                aria-label="Close confirmation"
              >
                <X size={19} />
              </button>

              <div
                className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${
                  confirmationAction === "approve"
                    ? "bg-emerald-500/10 text-emerald-500"
                    : confirmationAction === "reactivate"
                      ? "bg-blue-500/10 text-blue-500"
                      : "bg-red-500/10 text-red-500"
                }`}
              >
                {confirmationAction === "approve" ? (
                  <ShieldCheck size={28} />
                ) : confirmationAction === "reactivate" ? (
                  <RotateCcw size={28} />
                ) : (
                  <AlertTriangle size={28} />
                )}
              </div>

              <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
                Admin Confirmation
              </p>

              <h2 id="booking-confirmation-title" className="text-xl font-bold">
                {confirmationAction === "approve"
                  ? "Approve this booking?"
                  : confirmationAction === "reactivate"
                    ? "Re-activate this booking?"
                    : "Cancel this booking?"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                {confirmationAction === "approve"
                  ? "The booking status will change to Confirmed after approval."
                  : confirmationAction === "reactivate"
                    ? "This cancelled booking will return to Pending. A fresh 24-hour expiry period will start, subject to current inventory and slot availability."
                    : "This action directly cancels this pending booking. Confirmed bookings must follow the cancellation request workflow."}
              </p>
            </div>

            <div className="space-y-4 p-6">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--muted)]">
                      Booking Reference
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold">
                      {confirmationBooking.reference}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusStyle(
                      confirmationBooking.status,
                    )}`}
                  >
                    {getStatusLabel(confirmationBooking.status)}
                  </span>
                </div>

                <div className="my-3 border-t border-[var(--border)]" />

                <p className="font-semibold">{confirmationBooking.carTitle}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {confirmationBooking.variant}
                </p>

                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-[var(--muted)]">Customer</span>
                  <span className="font-medium">
                    {confirmationBooking.customerName}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-[var(--muted)]">Booking Amount</span>
                  <span className="font-bold text-[var(--accent)]">
                    {formatPrice(confirmationBooking.price)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={closeConfirmation}
                  disabled={isSubmitting}
                  className="flex-1 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
                >
                  Go Back
                </button>

                <button
                  type="button"
                  onClick={handleConfirmation}
                  disabled={isSubmitting}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    confirmationAction === "approve"
                      ? "bg-emerald-500 hover:bg-emerald-600"
                      : confirmationAction === "reactivate"
                        ? "bg-blue-600 hover:bg-blue-700"
                        : "bg-red-500 hover:bg-red-600"
                  }`}
                >
                  {isSubmitting ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : confirmationAction === "approve" ? (
                    <CheckCircle2 size={17} />
                  ) : confirmationAction === "reactivate" ? (
                    <RotateCcw size={17} />
                  ) : (
                    <Ban size={17} />
                  )}

                  {isSubmitting
                    ? "Processing..."
                    : confirmationAction === "approve"
                      ? "Yes, Approve"
                      : confirmationAction === "reactivate"
                        ? "Yes, Re-activate"
                        : "Yes, Cancel"}
                </button>
              </div>

              <p className="flex items-center justify-center gap-1.5 text-[10px] text-[var(--muted)]">
                <Sparkles size={12} />
                The latest booking status is checked before this action.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminBookingManagementPage;
