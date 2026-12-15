import { useMemo, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import {
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  MapPin,
  Search,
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

const STATUS_OPTIONS: { label: string; value: StatusFilter }[] = [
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

const formatDate = (date?: string) => {
  if (!date) return "Not scheduled";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(parsedDate);
};

const formatDateTime = (date?: string) => {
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

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(price);

const MyTestDrivesPage = () => {
  const location = useLocation();

  const { currentCustomer, isAuthenticated } = useCustomerAuthStore();
  const { currentDealer } = useDealerAuthStore();

  const testDrives = useTestDriveStore((state) => state.testDrives);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const authenticated = isAuthenticated();
  const customerId = currentCustomer?.id ?? null;

  // All hooks must execute before conditional returns.
  const customerTestDrives = useMemo(() => {
    if (!customerId) return [];

    return testDrives
      .filter((item) => item.customerId === customerId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [testDrives, customerId]);

  const filteredTestDrives = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return customerTestDrives.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      const matchesSearch =
        !query ||
        item.referenceNumber.toLowerCase().includes(query) ||
        item.carTitle.toLowerCase().includes(query) ||
        item.dealerName.toLowerCase().includes(query);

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

  const handleCancel = (testDrive: CarTestDrive) => {
    if (testDrive.status !== "pending" && testDrive.status !== "confirmed") {
      toast.error("This request can no longer be cancelled.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel Test Drive request ${testDrive.referenceNumber}?`,
    );

    if (!confirmed) return;

    // Recheck the latest session before performing the action.
    const latestCustomerAuth = useCustomerAuthStore
      .getState()
      .isAuthenticated();

    const latestCustomer = useCustomerAuthStore.getState().currentCustomer;

    const latestDealer = useDealerAuthStore.getState().currentDealer;

    if (
      !latestCustomerAuth ||
      !latestCustomer ||
      latestCustomer.id !== testDrive.customerId ||
      latestDealer
    ) {
      toast.error("Your customer session is no longer valid.");
      return;
    }

    setCancellingId(testDrive.id);

    const actor = {
      id: latestCustomer.id,
      name: latestCustomer.fullName,
      role: "customer" as const,
    };

    const success = useTestDriveStore
      .getState()
      .cancelTestDrive(testDrive.id, actor);

    if (success) {
      toast.success("Test Drive request cancelled successfully.");
    } else {
      toast.error(
        "Unable to cancel this request. Please refresh and try again.",
      );
    }

    setCancellingId(null);
  };

  const renderStatus = (status: TestDriveStatus) => {
    const config = STATUS_CONFIG[status];

    return (
      <span
        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${config.className}`}
      >
        {config.label}
      </span>
    );
  };

  const renderTestDriveCard = (item: CarTestDrive) => {
    const canCancel = item.status === "pending" || item.status === "confirmed";

    return (
      <article
        key={item.id}
        className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--accent)]/50"
      >
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
          {/* Vehicle image */}
          <div className="h-44 w-full shrink-0 overflow-hidden rounded-xl bg-[var(--surface-secondary)] sm:h-36 sm:w-48">
            {item.carImage ? (
              <img
                src={item.carImage}
                alt={item.carTitle}
                className="h-full w-full object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[var(--muted)]">
                <CarFront size={42} />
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
                    {item.preferredTime}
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
                  <p className="mt-1 text-sm text-[var(--muted)]">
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
                  onClick={() => handleCancel(item)}
                  disabled={cancellingId === item.id}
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
          { label: "Total Requests", value: stats.total, icon: FileText },
          { label: "Pending", value: stats.pending, icon: Clock3 },
          { label: "Confirmed", value: stats.confirmed, icon: CheckCircle2 },
          { label: "Completed", value: stats.completed, icon: CarFront },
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
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-10 pr-4 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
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
    </div>
  );
};

export default MyTestDrivesPage;
