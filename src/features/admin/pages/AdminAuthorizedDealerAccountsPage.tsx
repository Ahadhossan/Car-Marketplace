import { useMemo, useState } from "react";
import {
  Building2,
  Search,
  Mail,
  Phone,
  CalendarDays,
  MapPin,
  X,
  Info,
  ShieldCheck,
  ShieldAlert,
  UserRound,
  Power,
  CheckCircle2,
  AlertTriangle,
  Filter,
  KeyRound,
  Eye,
  EyeOff,
  LockKeyhole,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  useDealerAuthStore,
  type Dealer,
} from "../../../store/dealerAuthStore";
import { useAdminPasswordResetHistoryStore } from "../../../store/adminPasswordResetHistoryStore";

type StatusFilter = "all" | "active" | "inactive";

function AdminAuthorizedDealerAccountsPage() {
  const dealers = useDealerAuthStore((state) => state.dealers);

  const setDealerAccountStatus = useDealerAuthStore(
    (state) => state.setDealerAccountStatus,
  );

  const resetDealerPasswordByAdmin = useDealerAuthStore(
    (state) => state.resetDealerPasswordByAdmin,
  );

  const recordPasswordReset = useAdminPasswordResetHistoryStore(
    (state) => state.recordPasswordReset,
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [selectedDealer, setSelectedDealer] = useState<Dealer | null>(null);
  const [dealerToUpdate, setDealerToUpdate] = useState<Dealer | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Password reset states
  const [dealerToReset, setDealerToReset] = useState<Dealer | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [showTemporaryPassword, setShowTemporaryPassword] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // Only approved authorized dealers
  const authorizedDealers = useMemo(
    () =>
      dealers.filter(
        (dealer) =>
          dealer.registrationCategory === "authorized-dealer" &&
          dealer.registrationStatus === "approved",
      ),
    [dealers],
  );

  const activeDealers = authorizedDealers.filter(
    (dealer) => dealer.accountStatus !== "inactive",
  ).length;

  const inactiveDealers = authorizedDealers.filter(
    (dealer) => dealer.accountStatus === "inactive",
  ).length;

  const filteredDealers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return authorizedDealers.filter((dealer) => {
      const matchesSearch =
        !search ||
        dealer.businessName.toLowerCase().includes(search) ||
        dealer.email.toLowerCase().includes(search) ||
        dealer.phone.toLowerCase().includes(search) ||
        (dealer.contactPerson ?? "").toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && dealer.accountStatus !== "inactive") ||
        (statusFilter === "inactive" && dealer.accountStatus === "inactive");

      return matchesSearch && matchesStatus;
    });
  }, [authorizedDealers, searchTerm, statusFilter]);

  const formatDate = (date?: string | null) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getInitials = (name: string) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");

  const isInactive = (dealer: Dealer) => dealer.accountStatus === "inactive";

  const handleStatusUpdate = () => {
    if (!dealerToUpdate || isUpdating) return;

    setIsUpdating(true);

    const nextStatus = isInactive(dealerToUpdate) ? "active" : "inactive";

    const result = setDealerAccountStatus(dealerToUpdate.id, nextStatus);

    if (result.success) {
      toast.success(result.message);

      setSelectedDealer((current) =>
        current?.id === dealerToUpdate.id
          ? { ...current, accountStatus: nextStatus }
          : current,
      );

      setDealerToUpdate(null);
    } else {
      toast.error(result.message);
    }

    setIsUpdating(false);
  };

  const openPasswordReset = (dealer: Dealer) => {
    if (isInactive(dealer)) {
      toast.error(
        "Activate this dealer account before resetting its password.",
      );
      return;
    }

    setSelectedDealer(null);
    setDealerToReset(dealer);
    setTemporaryPassword("");
    setShowTemporaryPassword(false);
  };

  const closePasswordReset = () => {
    if (isResetting) return;

    setDealerToReset(null);
    setTemporaryPassword("");
    setShowTemporaryPassword(false);
  };

  const handlePasswordReset = () => {
    if (!dealerToReset || isResetting) return;

    if (isInactive(dealerToReset)) {
      toast.error("Inactive dealer accounts cannot have their password reset.");
      return;
    }

    if (temporaryPassword.trim().length < 8) {
      toast.error("Temporary password must be at least 8 characters.");
      return;
    }

    setIsResetting(true);

    const result = resetDealerPasswordByAdmin(
      dealerToReset.id,
      temporaryPassword,
    );

    if (result.success) {
      // Record password reset in admin history
      recordPasswordReset({
        accountId: dealerToReset.id,
        accountName: dealerToReset.businessName,
        accountEmail: dealerToReset.email,
        accountType: "authorized-dealer",
      });

      toast.success(result.message || "Dealer password reset successfully.");

      setSelectedDealer((current) =>
        current?.id === dealerToReset.id
          ? {
              ...current,
              mustChangePassword: true,
              passwordResetAt: new Date().toISOString(),
            }
          : current,
      );

      setDealerToReset(null);
      setTemporaryPassword("");
      setShowTemporaryPassword(false);
    } else {
      toast.error(result.message || "Unable to reset dealer password.");
    }

    setIsResetting(false);
  };

  return (
    <div className="space-y-7">
      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[var(--muted)]">
            <span>Accounts Overview</span>
            <span>/</span>
            <span className="text-[var(--accent)]">Authorized Dealers</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Authorized Dealer Accounts
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Manage approved brand-authorized dealership accounts.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
          <ShieldCheck size={17} className="text-[var(--accent)]" />
          <span className="text-sm font-medium">Verified Dealers</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">
                Total Authorized Dealers
              </p>
              <h2 className="mt-3 text-3xl font-bold tabular-nums">
                {authorizedDealers.length}
              </h2>
              <p className="mt-2 text-xs text-[var(--muted)]">
                Approved dealer accounts
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
              <Building2 size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">Active Dealers</p>
              <h2 className="mt-3 text-3xl font-bold tabular-nums">
                {activeDealers}
              </h2>
              <p className="mt-2 text-xs text-[var(--muted)]">
                Accounts allowed to log in
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
              <ShieldCheck size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">Inactive Dealers</p>
              <h2 className="mt-3 text-3xl font-bold tabular-nums">
                {inactiveDealers}
              </h2>
              <p className="mt-2 text-xs text-[var(--muted)]">
                Accounts currently restricted
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
              <ShieldAlert size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Dealer Directory */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-col gap-4 border-b border-[var(--border)] p-5 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold">Authorized Dealer Directory</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Search and manage approved authorized dealers
              </p>
            </div>

            <span className="w-fit rounded-lg bg-[var(--surface-secondary)] px-3 py-2 text-xs font-semibold text-[var(--muted)]">
              {filteredDealers.length} Results
            </span>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search business, email, phone..."
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] pl-10 pr-4 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Filter size={16} className="text-[var(--muted)]" />

              {(
                [
                  { value: "all", label: "All Accounts" },
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setStatusFilter(option.value)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    statusFilter === option.value
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "border border-[var(--border)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dealer Table */}
        {filteredDealers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1200px] text-left">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-secondary)]/60">
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Business
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Approved On
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Account Status
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Password
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--border)]">
                {filteredDealers.map((dealer) => {
                  const inactive = isInactive(dealer);

                  return (
                    <tr
                      key={dealer.id}
                      className="transition hover:bg-[var(--surface-secondary)]/50"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--accent)]/15 text-sm font-bold text-[var(--accent)]">
                            {dealer.logo ? (
                              <img
                                src={dealer.logo}
                                alt={dealer.businessName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              getInitials(dealer.businessName)
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold">
                              {dealer.businessName}
                            </p>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                              ID: {dealer.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="space-y-1.5">
                          <p className="flex items-center gap-2 text-sm">
                            <Mail
                              size={14}
                              className="shrink-0 text-[var(--muted)]"
                            />
                            {dealer.email}
                          </p>
                          <p className="flex items-center gap-2 text-sm text-[var(--muted)]">
                            <Phone size={14} className="shrink-0" />
                            {dealer.phone}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <p className="flex items-center gap-2 text-sm text-[var(--muted)]">
                          <CalendarDays size={16} />
                          {formatDate(dealer.registrationCompletedAt)}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            inactive
                              ? "bg-red-500/10 text-red-500"
                              : "bg-emerald-500/10 text-emerald-500"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              inactive ? "bg-red-500" : "bg-emerald-500"
                            }`}
                          />
                          {inactive ? "Inactive" : "Active"}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        {dealer.mustChangePassword ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-500">
                            <KeyRound size={13} />
                            Reset Required
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-500">
                            <CheckCircle2 size={13} />
                            Normal
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedDealer(dealer)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold transition hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 hover:text-[var(--accent)]"
                          >
                            <UserRound size={14} />
                            Details
                          </button>

                          <button
                            type="button"
                            disabled={inactive}
                            onClick={() => openPasswordReset(dealer)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-500 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <KeyRound size={14} />
                            Reset Password
                          </button>

                          <button
                            type="button"
                            onClick={() => setDealerToUpdate(dealer)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                              inactive
                                ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                                : "bg-red-500/10 text-red-500 hover:bg-red-500/20"
                            }`}
                          >
                            <Power size={14} />
                            {inactive ? "Activate" : "Deactivate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--muted)]">
              {authorizedDealers.length === 0 ? (
                <Building2 size={28} />
              ) : (
                <Search size={28} />
              )}
            </div>

            <h3 className="text-base font-semibold">
              {authorizedDealers.length === 0
                ? "No Authorized Dealers Yet"
                : "No Matching Dealers"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
              {authorizedDealers.length === 0
                ? "Approved authorized dealer accounts will appear here."
                : "Try another search term or account status filter."}
            </p>

            {(searchTerm || statusFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                }}
                className="mt-4 text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </section>

      {/* Information Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <Info size={19} className="mt-0.5 shrink-0 text-[var(--accent)]" />
        <p className="text-xs leading-6 text-[var(--muted)]">
          <span className="font-semibold text-[var(--text)]">
            Authorized Dealer Management:
          </span>{" "}
          This directory includes only approved authorized dealers. Admin can
          activate or deactivate accounts and reset dealer passwords. Inactive
          dealers cannot log in. Dealers must change their temporary password
          after their next login.
        </p>
      </div>

      {/* Dealer Details Modal */}
      {selectedDealer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedDealer(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dealer-details-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] p-5">
              <div>
                <h2 id="dealer-details-title" className="text-lg font-bold">
                  Authorized Dealer Details
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Business and account information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDealer(null)}
                aria-label="Close dealer details"
                className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5">
              <div className="flex flex-col items-center rounded-xl bg-[var(--surface-secondary)] p-6 text-center">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-[var(--accent)]/15 text-2xl font-bold text-[var(--accent)]">
                  {selectedDealer.logo ? (
                    <img
                      src={selectedDealer.logo}
                      alt={selectedDealer.businessName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitials(selectedDealer.businessName)
                  )}
                </div>

                <h3 className="mt-3 text-lg font-bold">
                  {selectedDealer.businessName}
                </h3>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  Dealer ID: {selectedDealer.id}
                </p>

                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-500">
                    Authorized Dealer
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      isInactive(selectedDealer)
                        ? "bg-red-500/10 text-red-500"
                        : "bg-emerald-500/10 text-emerald-500"
                    }`}
                  >
                    {isInactive(selectedDealer) ? "Inactive" : "Active"}
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {[
                  {
                    label: "Email Address",
                    value: selectedDealer.email,
                    icon: Mail,
                  },
                  {
                    label: "Phone Number",
                    value: selectedDealer.phone,
                    icon: Phone,
                  },
                  {
                    label: "Contact Person",
                    value: selectedDealer.contactPerson || "Not provided",
                    icon: UserRound,
                  },
                  {
                    label: "Business Address",
                    value: selectedDealer.address,
                    icon: MapPin,
                  },
                  {
                    label: "License Number",
                    value: selectedDealer.licenseNumber || "Not provided",
                    icon: ShieldCheck,
                  },
                  {
                    label: "Registration Submitted",
                    value: formatDate(selectedDealer.registrationCompletedAt),
                    icon: CalendarDays,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.label} className="flex items-start gap-3">
                      <div className="rounded-lg bg-[var(--surface-secondary)] p-2.5 text-[var(--muted)]">
                        <Icon size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-[var(--muted)]">
                          {item.label}
                        </p>
                        <p className="mt-1 break-words text-sm font-medium">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  );
                })}

                {/* Password Information */}
                <div className="rounded-xl border border-[var(--border)] p-4">
                  <div className="flex items-center gap-2">
                    <LockKeyhole size={17} className="text-[var(--muted)]" />
                    <p className="text-sm font-semibold">Password Status</p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {selectedDealer.mustChangePassword ? (
                      <span className="rounded-full bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-500">
                        Password Change Required
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-500">
                        Normal
                      </span>
                    )}
                  </div>

                  {selectedDealer.passwordResetAt && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-[var(--muted)]">
                      <Clock size={14} />
                      Last reset: {formatDate(selectedDealer.passwordResetAt)}
                    </div>
                  )}
                </div>

                {selectedDealer.description && (
                  <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                    <p className="text-xs text-[var(--muted)]">
                      Business Description
                    </p>
                    <p className="mt-2 text-sm leading-6">
                      {selectedDealer.description}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] p-5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isInactive(selectedDealer)}
                  onClick={() => openPasswordReset(selectedDealer)}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-500 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <KeyRound size={16} />
                  Reset Password
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDealerToUpdate(selectedDealer);
                    setSelectedDealer(null);
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isInactive(selectedDealer)
                      ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                      : "bg-red-500/10 text-red-500 hover:bg-red-500/20"
                  }`}
                >
                  <Power size={16} />
                  {isInactive(selectedDealer) ? "Activate" : "Deactivate"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDealer(null)}
                className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Confirmation Modal */}
      {dealerToUpdate && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => !isUpdating && setDealerToUpdate(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dealer-status-confirmation-title"
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                isInactive(dealerToUpdate)
                  ? "bg-emerald-500/10 text-emerald-500"
                  : "bg-red-500/10 text-red-500"
              }`}
            >
              {isInactive(dealerToUpdate) ? (
                <CheckCircle2 size={27} />
              ) : (
                <AlertTriangle size={27} />
              )}
            </div>

            <div className="mt-4 text-center">
              <h2
                id="dealer-status-confirmation-title"
                className="text-xl font-bold"
              >
                {isInactive(dealerToUpdate)
                  ? "Activate Dealer?"
                  : "Deactivate Dealer?"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                {isInactive(dealerToUpdate)
                  ? `Are you sure you want to activate ${dealerToUpdate.businessName}? The dealer will be able to log in again.`
                  : `Are you sure you want to deactivate ${dealerToUpdate.businessName}? The dealer will no longer be able to log in.`}
              </p>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => setDealerToUpdate(null)}
                className="flex-1 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isUpdating}
                onClick={handleStatusUpdate}
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold text-white transition disabled:opacity-50 ${
                  isInactive(dealerToUpdate)
                    ? "bg-emerald-500 hover:bg-emerald-600"
                    : "bg-red-500 hover:bg-red-600"
                }`}
              >
                {isUpdating
                  ? "Updating..."
                  : isInactive(dealerToUpdate)
                    ? "Yes, Activate"
                    : "Yes, Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {dealerToReset && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={closePasswordReset}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dealer-password-reset-title"
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                  <KeyRound size={21} />
                </div>

                <div>
                  <h2
                    id="dealer-password-reset-title"
                    className="text-lg font-bold"
                  >
                    Reset Password
                  </h2>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Set a temporary dealer password
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closePasswordReset}
                disabled={isResetting}
                aria-label="Close password reset"
                className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text)] disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                <p className="text-sm font-semibold">
                  {dealerToReset.businessName}
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {dealerToReset.email}
                </p>
              </div>

              <div>
                <label
                  htmlFor="dealer-temporary-password"
                  className="mb-2 block text-sm font-semibold"
                >
                  Temporary Password
                </label>

                <div className="relative">
                  <input
                    id="dealer-temporary-password"
                    type={showTemporaryPassword ? "text" : "password"}
                    value={temporaryPassword}
                    onChange={(event) =>
                      setTemporaryPassword(event.target.value)
                    }
                    placeholder="Enter temporary password"
                    autoComplete="new-password"
                    className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 pr-12 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowTemporaryPassword((current) => !current)
                    }
                    aria-label={
                      showTemporaryPassword
                        ? "Hide temporary password"
                        : "Show temporary password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--muted)] transition hover:text-[var(--text)]"
                  >
                    {showTemporaryPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                <p className="mt-2 text-xs text-[var(--muted)]">
                  Password must contain at least 8 characters.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                <Info size={18} className="mt-0.5 shrink-0 text-amber-500" />
                <p className="text-xs leading-5 text-[var(--muted)]">
                  The dealer will be required to change this temporary password
                  after the next login. Share the temporary password securely
                  with the dealer.
                </p>
              </div>
            </div>

            <div className="flex gap-3 border-t border-[var(--border)] p-5">
              <button
                type="button"
                disabled={isResetting}
                onClick={closePasswordReset}
                className="flex-1 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isResetting || temporaryPassword.trim().length < 8}
                onClick={handlePasswordReset}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <KeyRound size={16} />
                {isResetting ? "Resetting..." : "Reset Password"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminAuthorizedDealerAccountsPage;
