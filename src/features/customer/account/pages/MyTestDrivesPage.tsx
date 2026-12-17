import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import {
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  ImageOff,
  MapPin,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { useCustomerAuthStore } from "../../../../store/customerAuthStore";
import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useTestDriveStore } from "../../../../store/testDriveStore";

import type {
  CarTestDrive,
  TestDriveStatus,
} from "../../../../types/testDrive";

type StatusFilter = "all" | TestDriveStatus;

const STATUS_OPTIONS: {
  label: string;
  value: StatusFilter;
}[] = [
  { label: "All Requests", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Completed", value: "completed" },
  { label: "Rejected", value: "rejected" },
  { label: "Cancelled", value: "cancelled" },
];

const STATUS_CONFIG: Record<
  TestDriveStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "border-amber-500/30 bg-amber-500/10 text-amber-600",
  },
  confirmed: {
    label: "Confirmed",
    className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600",
  },
  completed: {
    label: "Completed",
    className: "border-sky-500/30 bg-sky-500/10 text-sky-600",
  },
  rejected: {
    label: "Rejected",
    className: "border-red-500/30 bg-red-500/10 text-red-500",
  },
  cancelled: {
    label: "Cancelled",
    className: "border-gray-500/30 bg-gray-500/10 text-gray-500",
  },
};

const MAX_CANCELLATION_REASON_LENGTH = 1000;

const formatDate = (date?: string): string => {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return "Not scheduled";
  }

  const [year, month, day] = date.split("-").map(Number);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  if (
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month - 1 ||
    parsedDate.getUTCDate() !== day
  ) {
    return date;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(parsedDate);
};

const formatDateTime = (date?: string): string => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  }).format(parsedDate);
};

const formatPrice = (price: number): string => {
  if (!Number.isFinite(price)) {
    return "Price unavailable";
  }

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(price);
};

const normalizeSearchValue = (value?: string): string =>
  typeof value === "string" ? value.toLowerCase() : "";

const MyTestDrivesPage = () => {
  const location = useLocation();

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const isAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const testDrives = useTestDriveStore((state) => state.testDrives);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const [selectedCancellation, setSelectedCancellation] =
    useState<CarTestDrive | null>(null);

  const [cancellationReason, setCancellationReason] = useState("");

  const [imageErrors, setImageErrors] = useState<string[]>([]);

  const modalRef = useRef<HTMLDivElement>(null);
  const reasonInputRef = useRef<HTMLTextAreaElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const cancellationLockRef = useRef(false);

  const authenticated = Boolean(
    currentCustomer &&
    currentCustomer.accountStatus === "active" &&
    isAuthenticated(),
  );

  const customerId = currentCustomer?.id ?? null;

  const customerTestDrives = useMemo(() => {
    if (!customerId || !Array.isArray(testDrives)) {
      return [];
    }

    return testDrives
      .filter(
        (item) =>
          item && item.customerId === customerId && typeof item.id === "string",
      )
      .sort((a, b) => {
        const aTime = new Date(a.createdAt).getTime();
        const bTime = new Date(b.createdAt).getTime();

        const safeA = Number.isFinite(aTime) ? aTime : 0;
        const safeB = Number.isFinite(bTime) ? bTime : 0;

        return safeB - safeA;
      });
  }, [testDrives, customerId]);

  const filteredTestDrives = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return customerTestDrives.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      const searchableText = [
        item.referenceNumber,
        item.carTitle,
        item.dealerName,
      ]
        .map(normalizeSearchValue)
        .join(" ");

      const matchesSearch = !query || searchableText.includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [customerTestDrives, searchQuery, statusFilter]);

  const stats = useMemo(
    () => ({
      total: customerTestDrives.length,
      pending: customerTestDrives.filter((item) => item.status === "pending")
        .length,
      confirmed: customerTestDrives.filter(
        (item) => item.status === "confirmed",
      ).length,
      completed: customerTestDrives.filter(
        (item) => item.status === "completed",
      ).length,
    }),
    [customerTestDrives],
  );

  // Modal accessibility: focus, Escape and keyboard navigation.
  useEffect(() => {
    if (!selectedCancellation) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      reasonInputRef.current?.focus();
    }, 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeCancellationModal();
        return;
      }

      if (event.key !== "Tab" || !modalRef.current) {
        return;
      }

      const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
        "button:not([disabled]), textarea:not([disabled]), [href], input:not([disabled]), select:not([disabled])",
      );

      const elements = Array.from(focusableElements);

      if (elements.length === 0) {
        return;
      }

      const firstElement = elements[0];
      const lastElement = elements[elements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;

      previousFocusRef.current?.focus();
    };
    // Modal lifecycle is controlled by selectedCancellation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(selectedCancellation)]);

  const closeCancellationModal = () => {
    if (cancellationLockRef.current) {
      return;
    }

    setSelectedCancellation(null);
    setCancellationReason("");
  };

  const openCancellationModal = (testDrive: CarTestDrive) => {
    if (
      cancellationLockRef.current ||
      (testDrive.status !== "pending" && testDrive.status !== "confirmed")
    ) {
      toast.error("This request can no longer be cancelled.");
      return;
    }

    setCancellationReason("");
    setSelectedCancellation(testDrive);
  };

  const handleCancel = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedCancellation || cancellationLockRef.current) {
      return;
    }

    const testDrive = selectedCancellation;

    if (testDrive.status !== "pending" && testDrive.status !== "confirmed") {
      toast.error("This request can no longer be cancelled.");
      closeCancellationModal();
      return;
    }

    const reason = cancellationReason.trim();

    if (reason.length > MAX_CANCELLATION_REASON_LENGTH) {
      toast.error("Cancellation reason is too long.");
      return;
    }

    // Recheck the latest customer session and ownership.
    const latestCustomerState = useCustomerAuthStore.getState();
    const latestDealer = useDealerAuthStore.getState().currentDealer;

    const latestCustomer = latestCustomerState.currentCustomer;

    if (
      latestDealer ||
      !latestCustomer ||
      latestCustomer.id !== testDrive.customerId ||
      latestCustomer.accountStatus !== "active" ||
      !latestCustomerState.isAuthenticated()
    ) {
      toast.error("Your customer session is no longer valid.");
      closeCancellationModal();
      return;
    }

    // Recheck the latest request status.
    const latestTestDrive = useTestDriveStore
      .getState()
      .testDrives.find((item) => item.id === testDrive.id);

    if (
      !latestTestDrive ||
      latestTestDrive.customerId !== latestCustomer.id ||
      (latestTestDrive.status !== "pending" &&
        latestTestDrive.status !== "confirmed")
    ) {
      toast.error("This request has already changed and cannot be cancelled.");
      closeCancellationModal();
      return;
    }

    cancellationLockRef.current = true;
    setCancellingId(testDrive.id);

    try {
      const actor = {
        id: latestCustomer.id,
        name: latestCustomer.fullName,
        role: "customer" as const,
      };

      const success = useTestDriveStore
        .getState()
        .cancelTestDrive(testDrive.id, actor, reason || undefined);

      if (success) {
        toast.success("Test Drive request cancelled successfully.");
        setSelectedCancellation(null);
        setCancellationReason("");
      } else {
        toast.error(
          "Unable to cancel this request. Please refresh and try again.",
        );
      }
    } catch {
      toast.error("Something went wrong while cancelling your request.");
    } finally {
      cancellationLockRef.current = false;
      setCancellingId(null);
    }
  };

  const renderStatus = (status: TestDriveStatus) => {
    const config = STATUS_CONFIG[status];

    if (!config) {
      return null;
    }

    return (
      <span
        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${config.className}`}
      >
        {config.label}
      </span>
    );
  };

  const markImageFailed = (id: string) => {
    setImageErrors((previous) =>
      previous.includes(id) ? previous : [...previous, id],
    );
  };

  const renderTestDriveCard = (item: CarTestDrive) => {
    const canCancel = item.status === "pending" || item.status === "confirmed";

    const imageFailed = imageErrors.includes(item.id);

    return (
      <article
        key={item.id}
        className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--accent)]/50"
      >
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
          {/* Vehicle image */}
          <div className="flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--surface-secondary)] sm:h-36 sm:w-48">
            {item.carImage && !imageFailed ? (
              <img
                src={item.carImage}
                alt={item.carTitle}
                className="h-full w-full object-cover"
                loading="lazy"
                onError={() => markImageFailed(item.id)}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-[var(--muted)]">
                {imageFailed ? <ImageOff size={36} /> : <CarFront size={42} />}
                <span className="text-xs">
                  {imageFailed ? "Image unavailable" : "No vehicle image"}
                </span>
              </div>
            )}
          </div>

          {/* Main information */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--muted)]">
                  Reference: {item.referenceNumber}
                </p>

                <h3 className="mt-1 text-lg font-bold text-[var(--text)]">
                  {item.carTitle}
                </h3>

                <p className="mt-1 text-sm font-semibold text-[var(--accent)]">
                  {formatPrice(item.carPrice)}
                </p>
              </div>

              {renderStatus(item.status)}
            </div>

            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2 text-[var(--muted)]">
                <CalendarDays size={16} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs">Preferred Date</p>
                  <p className="font-medium text-[var(--text)]">
                    {formatDate(item.preferredDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 text-[var(--muted)]">
                <Clock3 size={16} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs">Preferred Time</p>
                  <p className="font-medium text-[var(--text)]">
                    {item.preferredTime || "—"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 text-[var(--muted)]">
                <MapPin size={16} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs">Dealer / Showroom</p>
                  <p className="font-medium text-[var(--text)]">
                    {item.dealerName}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 text-[var(--muted)]">
                <FileText size={16} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs">Request Submitted</p>
                  <p className="font-medium text-[var(--text)]">
                    {formatDateTime(item.createdAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Dealer confirmed schedule */}
            {item.status === "confirmed" && (
              <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
                  <CheckCircle2 size={16} />
                  Dealer Confirmed Schedule
                </div>

                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--text)]">
                  <span>
                    Date: <strong>{formatDate(item.scheduledDate)}</strong>
                  </span>
                  <span>
                    Time: <strong>{item.scheduledTime || "—"}</strong>
                  </span>
                </div>
              </div>
            )}

            {/* Dealer response */}
            {item.dealerResponse && (
              <div className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-3">
                <p className="text-xs font-semibold text-[var(--text)]">
                  Dealer Response
                </p>

                <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--muted)]">
                  {item.dealerResponse.message}
                </p>

                <p className="mt-2 text-xs text-[var(--muted)]">
                  Responded by {item.dealerResponse.respondedByName}
                  {" · "}
                  {formatDateTime(item.dealerResponse.respondedAt)}
                </p>
              </div>
            )}

            {/* Cancellation information */}
            {item.cancellation && (
              <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 p-3">
                <p className="text-sm font-semibold text-red-500">
                  Cancellation Details
                </p>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  Cancelled by {item.cancellation.cancelledByName}
                </p>

                {item.cancellation.reason && (
                  <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--muted)]">
                    Reason: {item.cancellation.reason}
                  </p>
                )}

                <p className="mt-1 text-xs text-[var(--muted)]">
                  {formatDateTime(item.cancellation.cancelledAt)}
                </p>
              </div>
            )}

            {/* Customer message */}
            {item.message && (
              <div className="mt-4">
                <p className="text-xs font-semibold text-[var(--text)]">
                  Your Message
                </p>

                <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--muted)]">
                  {item.message}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to={`/new-cars/${item.carSlug}`}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
              >
                <Eye size={16} />
                View Car
              </Link>

              {canCancel && (
                <button
                  type="button"
                  onClick={() => openCancellationModal(item)}
                  disabled={
                    cancellingId === item.id || cancellationLockRef.current
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <XCircle size={16} />
                  {cancellingId === item.id
                    ? "Cancelling..."
                    : "Cancel Request"}
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  };

  // Dealer / showroom accounts cannot access customer test drives.
  if (currentDealer) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-red-500">
          <XCircle size={28} />
        </div>

        <h2 className="text-xl font-bold text-[var(--text)]">
          Customer Account Required
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
          Test Drive history is only available through a customer account.
          Please switch to your customer account to continue.
        </p>

        <Link
          to="/customer/login"
          state={{
            from: location,
            accountType: "customer",
          }}
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-black transition hover:opacity-90"
        >
          Customer Login
        </Link>
      </div>
    );
  }

  if (!authenticated || !currentCustomer) {
    return (
      <Navigate
        to="/customer/login"
        replace
        state={{
          from: location,
          accountType: "customer",
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-sm font-medium text-[var(--accent)]">
          Customer Dashboard
        </p>

        <h1 className="mt-1 text-2xl font-bold text-[var(--text)] sm:text-3xl">
          My Test Drives
        </h1>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Track your test drive requests, dealer responses and confirmed
          schedules.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: "Total Requests",
            value: stats.total,
            icon: FileText,
          },
          {
            label: "Pending",
            value: stats.pending,
            icon: Clock3,
          },
          {
            label: "Confirmed",
            value: stats.confirmed,
            icon: CheckCircle2,
          },
          {
            label: "Completed",
            value: stats.completed,
            icon: CarFront,
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[var(--muted)] sm:text-sm">
                  {stat.label}
                </p>
                <Icon size={18} className="shrink-0 text-[var(--accent)]" />
              </div>

              <p className="mt-3 text-2xl font-bold text-[var(--text)]">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Search and filters */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />

            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by reference, car or dealer..."
              aria-label="Search test drive requests"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-10 pr-4 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            aria-label="Filter test drive requests by status"
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)] md:w-52"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Test Drive list */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[var(--text)]">
            Test Drive History
          </h2>

          <p className="text-sm text-[var(--muted)]">
            {filteredTestDrives.length}{" "}
            {filteredTestDrives.length === 1 ? "request" : "requests"} found
          </p>
        </div>

        {filteredTestDrives.length > 0 ? (
          filteredTestDrives.map(renderTestDriveCard)
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--surface-secondary)] text-[var(--muted)]">
              <CarFront size={32} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-[var(--text)]">
              {customerTestDrives.length === 0
                ? "No Test Drive Requests Yet"
                : "No Matching Requests"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
              {customerTestDrives.length === 0
                ? "You have not submitted any test drive requests. Explore available cars and book a test drive."
                : "Try changing your search keyword or selected status filter."}
            </p>

            {customerTestDrives.length === 0 && (
              <Link
                to="/new-cars"
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-black transition hover:opacity-90"
              >
                Explore New Cars
              </Link>
            )}

            {(searchQuery || statusFilter !== "all") &&
              customerTestDrives.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                  }}
                  className="mt-5 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
                >
                  Clear Filters
                </button>
              )}
          </div>
        )}
      </div>

      {/* Cancellation reason modal */}
      {selectedCancellation && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeCancellationModal();
            }
          }}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-test-drive-title"
            aria-describedby="cancel-test-drive-description"
            className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <XCircle size={20} />
                </div>

                <div>
                  <h3
                    id="cancel-test-drive-title"
                    className="font-bold text-[var(--text)]"
                  >
                    Cancel Test Drive
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    Request {selectedCancellation.referenceNumber}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCancellationModal}
                disabled={cancellingId !== null}
                aria-label="Close cancellation dialog"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text)] disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCancel}>
              <div className="space-y-4 p-5">
                <div
                  id="cancel-test-drive-description"
                  className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4"
                >
                  <div className="flex items-start gap-3">
                    <ShieldCheck
                      size={18}
                      className="mt-0.5 shrink-0 text-amber-500"
                    />
                    <p className="text-sm leading-6 text-[var(--muted)]">
                      Are you sure you want to cancel this test drive request?
                      This action will update its status to Cancelled.
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cancellation-reason"
                    className="mb-2 block text-sm font-semibold text-[var(--text)]"
                  >
                    Cancellation Reason{" "}
                    <span className="font-normal text-[var(--muted)]">
                      (Optional)
                    </span>
                  </label>

                  <textarea
                    ref={reasonInputRef}
                    id="cancellation-reason"
                    value={cancellationReason}
                    onChange={(event) =>
                      setCancellationReason(
                        event.target.value.slice(
                          0,
                          MAX_CANCELLATION_REASON_LENGTH,
                        ),
                      )
                    }
                    rows={4}
                    maxLength={MAX_CANCELLATION_REASON_LENGTH}
                    placeholder="Tell us why you want to cancel..."
                    className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10"
                  />

                  <p className="mt-2 text-right text-xs text-[var(--muted)]">
                    {cancellationReason.length}/{MAX_CANCELLATION_REASON_LENGTH}
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] bg-[var(--surface-secondary)]/50 p-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeCancellationModal}
                  disabled={cancellingId !== null}
                  className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Keep Request
                </button>

                <button
                  type="submit"
                  disabled={cancellingId !== null}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cancellingId !== null ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Cancelling...
                    </>
                  ) : (
                    <>
                      <XCircle size={16} />
                      Confirm Cancellation
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyTestDrivesPage;
