import { useMemo, useState } from "react";
import {
  Search,
  KeyRound,
  Clock,
  CheckCircle2,
  Users,
  Trash2,
  CalendarDays,
  Mail,
  UserRound,
  Building2,
  Store,
  X,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  useAdminPasswordResetHistoryStore,
  type PasswordResetAccountType,
  type PasswordResetHistory,
} from "../../../store/adminPasswordResetHistoryStore";

type AccountFilter = "all" | PasswordResetAccountType;
type StatusFilter = "all" | "pending" | "completed";

const accountTypeLabels: Record<PasswordResetAccountType, string> = {
  customer: "Customer",
  "authorized-dealer": "Authorized Dealer",
  "registered-showroom": "Registered Showroom",
};

const accountTypeIcons: Record<PasswordResetAccountType, typeof UserRound> = {
  customer: UserRound,
  "authorized-dealer": Building2,
  "registered-showroom": Store,
};

function formatDate(date: string | null) {
  if (!date) return "Not changed yet";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Invalid date";

  return parsedDate.toLocaleString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: number;
  icon: typeof KeyRound;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[var(--muted)]">{title}</p>
          <p className="mt-3 text-3xl font-bold tabular-nums">{value}</p>
          <p className="mt-2 text-xs text-[var(--muted)]">{description}</p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: "pending" | "completed" }) {
  const isCompleted = status === "completed";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
        isCompleted
          ? "bg-green-500/10 text-green-500"
          : "bg-amber-500/10 text-amber-500"
      }`}
    >
      {isCompleted ? <CheckCircle2 size={13} /> : <Clock size={13} />}
      {isCompleted ? "Completed" : "Pending"}
    </span>
  );
}

function AccountTypeBadge({
  accountType,
}: {
  accountType: PasswordResetAccountType;
}) {
  const Icon = accountTypeIcons[accountType];

  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--surface-secondary)] px-2.5 py-1.5 text-xs font-medium text-[var(--muted)]">
      <Icon size={13} />
      {accountTypeLabels[accountType]}
    </span>
  );
}

function HistoryRow({ item }: { item: PasswordResetHistory }) {
  return (
    <tr className="transition hover:bg-[var(--surface-secondary)]/50">
      <td className="px-5 py-4">
        <div className="flex min-w-[190px] items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
            {(() => {
              const Icon = accountTypeIcons[item.accountType];
              return <Icon size={19} />;
            })()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{item.accountName}</p>
            <p className="mt-1 flex items-center gap-1 truncate text-xs text-[var(--muted)]">
              <Mail size={12} />
              {item.accountEmail}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <AccountTypeBadge accountType={item.accountType} />
      </td>

      <td className="px-5 py-4">
        <div className="flex min-w-[150px] items-center gap-2 text-xs text-[var(--muted)]">
          <CalendarDays size={14} className="shrink-0" />
          {formatDate(item.resetAt)}
        </div>
      </td>

      <td className="px-5 py-4">
        <div className="min-w-[150px] text-xs text-[var(--muted)]">
          {item.passwordChangedAt ? (
            <div className="flex items-center gap-2">
              <CheckCircle2 size={14} className="shrink-0 text-green-500" />
              {formatDate(item.passwordChangedAt)}
            </div>
          ) : (
            <span className="text-amber-500">Not changed yet</span>
          )}
        </div>
      </td>

      <td className="px-5 py-4">
        <StatusBadge status={item.status} />
      </td>
    </tr>
  );
}

function AdminPasswordResetHistoryPage() {
  const history = useAdminPasswordResetHistoryStore((state) => state.history);

  const clearHistory = useAdminPasswordResetHistoryStore(
    (state) => state.clearHistory,
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [accountFilter, setAccountFilter] = useState<AccountFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showClearModal, setShowClearModal] = useState(false);

  const totalResets = history.length;

  const pendingCount = history.filter(
    (item) => item.status === "pending",
  ).length;

  const completedCount = history.filter(
    (item) => item.status === "completed",
  ).length;

  const filteredHistory = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return history.filter((item) => {
      const matchesSearch =
        !normalizedSearch ||
        item.accountName.toLowerCase().includes(normalizedSearch) ||
        item.accountEmail.toLowerCase().includes(normalizedSearch);

      const matchesAccount =
        accountFilter === "all" || item.accountType === accountFilter;

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesAccount && matchesStatus;
    });
  }, [history, searchTerm, accountFilter, statusFilter]);

  const handleClearHistory = () => {
    clearHistory();
    setShowClearModal(false);
    setSearchTerm("");
    setAccountFilter("all");
    setStatusFilter("all");
    toast.success("Password reset history cleared successfully.");
  };

  const resetFilters = () => {
    setSearchTerm("");
    setAccountFilter("all");
    setStatusFilter("all");
  };

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[var(--muted)]">
            <ShieldCheck size={16} />
            <span>Admin Management</span>
            <span>/</span>
            <span className="text-[var(--text)]">Password Reset History</span>
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Password Reset History
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Monitor password resets and password change activity across all
            accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowClearModal(true)}
          disabled={history.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/20 px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 size={17} />
          Clear History
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Resets"
          value={totalResets}
          icon={KeyRound}
          description="All recorded password resets"
        />

        <StatCard
          title="Pending Changes"
          value={pendingCount}
          icon={Clock}
          description="Temporary password not replaced yet"
        />

        <StatCard
          title="Completed Changes"
          value={completedCount}
          icon={CheckCircle2}
          description="New password successfully created"
        />
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold">Reset Records</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {filteredHistory.length} of {history.length} records shown
            </p>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 self-start text-xs font-semibold text-[var(--accent)] hover:underline sm:self-auto"
          >
            <RefreshCw size={13} />
            Reset Filters
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {/* Search */}
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search name or email..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[var(--accent)]"
            />
          </div>

          {/* Account Type */}
          <select
            value={accountFilter}
            onChange={(event) =>
              setAccountFilter(event.target.value as AccountFilter)
            }
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
          >
            <option value="all">All Account Types</option>
            <option value="customer">Customers</option>
            <option value="authorized-dealer">Authorized Dealers</option>
            <option value="registered-showroom">Registered Showrooms</option>
          </select>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)]"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* History Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-[var(--accent)]" />
            <h2 className="font-semibold">Password Reset Records</h2>
          </div>

          <span className="rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)]">
            {filteredHistory.length} Records
          </span>
        </div>

        {filteredHistory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-[var(--surface-secondary)]">
                <tr className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  <th className="px-5 py-4">Account</th>
                  <th className="px-5 py-4">Account Type</th>
                  <th className="px-5 py-4">Reset Date</th>
                  <th className="px-5 py-4">Password Changed</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--border)]">
                {filteredHistory.map((item) => (
                  <HistoryRow key={item.id} item={item} />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--muted)]">
              {history.length === 0 ? (
                <KeyRound size={28} />
              ) : (
                <Search size={28} />
              )}
            </div>

            <h3 className="mt-5 text-lg font-semibold">
              {history.length === 0
                ? "No Password Reset History"
                : "No Matching Records"}
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--muted)]">
              {history.length === 0
                ? "Password reset activities will appear here when an administrator resets an account password."
                : "Try changing your search term or filters to find the records you are looking for."}
            </p>

            {history.length > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition hover:brightness-95"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Clear History Confirmation Modal */}
      {showClearModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setShowClearModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-history-title"
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                <Trash2 size={23} />
              </div>

              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)]"
                aria-label="Close confirmation"
              >
                <X size={19} />
              </button>
            </div>

            <h3 id="clear-history-title" className="mt-5 text-xl font-bold">
              Clear Password Reset History?
            </h3>

            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              This will permanently remove all {history.length} password reset
              records from this browser's stored history. This action cannot be
              undone.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowClearModal(false)}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold transition hover:bg-[var(--surface-secondary)]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleClearHistory}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
              >
                <Trash2 size={16} />
                Clear All History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPasswordResetHistoryPage;
