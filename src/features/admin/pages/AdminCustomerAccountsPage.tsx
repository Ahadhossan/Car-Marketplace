import { useMemo, useState } from "react";
import {
  Users,
  Search,
  Mail,
  Phone,
  CalendarDays,
  UserRound,
  MapPin,
  X,
  Info,
  UserCheck,
  ShieldCheck,
  ShieldAlert,
  Power,
  CheckCircle2,
  AlertTriangle,
  Filter,
  KeyRound,
  LockKeyhole,
  Eye,
  EyeOff,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";

import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useAdminPasswordResetHistoryStore } from "../../../store/adminPasswordResetHistoryStore";

type StatusFilter = "all" | "active" | "inactive";

function AdminCustomerAccountsPage() {
  const customers = useCustomerAuthStore((state) => state.customers);

  const setCustomerAccountStatus = useCustomerAuthStore(
    (state) => state.setCustomerAccountStatus,
  );

  const resetCustomerPasswordByAdmin = useCustomerAuthStore(
    (state) => state.resetCustomerPasswordByAdmin,
  );

  const recordPasswordReset = useAdminPasswordResetHistoryStore(
    (state) => state.recordPasswordReset,
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [selectedCustomer, setSelectedCustomer] = useState<
    (typeof customers)[number] | null
  >(null);

  const [customerToUpdate, setCustomerToUpdate] = useState<
    (typeof customers)[number] | null
  >(null);

  const [customerToReset, setCustomerToReset] = useState<
    (typeof customers)[number] | null
  >(null);

  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [showTemporaryPassword, setShowTemporaryPassword] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const activeCustomers = customers.filter(
    (customer) => customer.accountStatus !== "inactive",
  ).length;

  const inactiveCustomers = customers.filter(
    (customer) => customer.accountStatus === "inactive",
  ).length;

  const filteredCustomers = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return customers.filter((customer) => {
      const matchesSearch =
        !search ||
        customer.fullName.toLowerCase().includes(search) ||
        customer.email.toLowerCase().includes(search) ||
        customer.phone.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && customer.accountStatus !== "inactive") ||
        (statusFilter === "inactive" && customer.accountStatus === "inactive");

      return matchesSearch && matchesStatus;
    });
  }, [customers, searchTerm, statusFilter]);

  const formatDate = (date?: string | null) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getInitials = (name: string) => {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  const getCustomerStatus = (status?: string) => {
    return status === "inactive" ? "inactive" : "active";
  };

  const isCustomerInactive = (customer: (typeof customers)[number]) =>
    getCustomerStatus(customer.accountStatus) === "inactive";

  const handleStatusUpdate = () => {
    if (!customerToUpdate || isUpdating) return;

    setIsUpdating(true);

    const nextStatus =
      customerToUpdate.accountStatus === "inactive" ? "active" : "inactive";

    const success = setCustomerAccountStatus(customerToUpdate.id, nextStatus);

    if (success) {
      toast.success(
        nextStatus === "active"
          ? "Customer account activated successfully."
          : "Customer account deactivated successfully.",
      );

      setCustomerToUpdate(null);

      setSelectedCustomer((current) =>
        current?.id === customerToUpdate.id
          ? { ...current, accountStatus: nextStatus }
          : current,
      );
    } else {
      toast.error("Unable to update customer account status.");
    }

    setIsUpdating(false);
  };

  const openResetModal = (customer: (typeof customers)[number]) => {
    setCustomerToReset(customer);
    setTemporaryPassword("");
    setShowTemporaryPassword(false);
  };

  const closeResetModal = () => {
    if (isResetting) return;

    setCustomerToReset(null);
    setTemporaryPassword("");
    setShowTemporaryPassword(false);
  };

  const handlePasswordReset = () => {
    if (!customerToReset || isResetting) return;

    if (temporaryPassword.trim().length < 8) {
      toast.error("Temporary password must be at least 8 characters.");
      return;
    }

    setIsResetting(true);

    const success = resetCustomerPasswordByAdmin(
      customerToReset.id,
      temporaryPassword,
    );

    if (success) {
      // Save password reset information in admin history
      recordPasswordReset({
        accountId: customerToReset.id,
        accountName: customerToReset.fullName,
        accountEmail: customerToReset.email,
        accountType: "customer",
      });

      toast.success(
        "Password reset successfully. Customer must change it after login.",
      );

      setCustomerToReset(null);
      setTemporaryPassword("");
      setShowTemporaryPassword(false);

      setSelectedCustomer((current) =>
        current?.id === customerToReset.id
          ? {
              ...current,
              mustChangePassword: true,
              passwordResetAt: new Date().toISOString(),
            }
          : current,
      );
    } else {
      toast.error("Unable to reset customer password.");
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
            <span className="text-[var(--accent)]">Customers</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Customer Accounts
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            View and manage all registered AutoNest customer accounts.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
          <UserCheck size={17} className="text-[var(--accent)]" />
          <span className="text-sm font-medium">Customer Directory</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">
                Total Customer Accounts
              </p>
              <h2 className="mt-3 text-3xl font-bold tabular-nums">
                {customers.length}
              </h2>
              <p className="mt-2 text-xs text-[var(--muted)]">
                All registered customers
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">Active Customers</p>
              <h2 className="mt-3 text-3xl font-bold tabular-nums">
                {activeCustomers}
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
              <p className="text-sm text-[var(--muted)]">Inactive Customers</p>
              <h2 className="mt-3 text-3xl font-bold tabular-nums">
                {inactiveCustomers}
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

      {/* Customer Directory */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-col gap-4 border-b border-[var(--border)] p-5 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold">Customer Directory</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Search, view and manage customer accounts
              </p>
            </div>

            <span className="w-fit rounded-lg bg-[var(--surface-secondary)] px-3 py-2 text-xs font-semibold text-[var(--muted)]">
              {filteredCustomers.length} Results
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
                placeholder="Search name, email or phone..."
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

        {/* Customer Table */}
        {filteredCustomers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-secondary)]/60">
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Registered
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
                {filteredCustomers.map((customer) => {
                  const inactive = isCustomerInactive(customer);

                  return (
                    <tr
                      key={customer.id}
                      className="transition hover:bg-[var(--surface-secondary)]/50"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 text-sm font-bold text-[var(--accent)]">
                            {getInitials(customer.fullName)}
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold">{customer.fullName}</p>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                              ID: {customer.id.slice(0, 8)}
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
                            {customer.email}
                          </p>

                          <p className="flex items-center gap-2 text-sm text-[var(--muted)]">
                            <Phone size={14} className="shrink-0" />
                            {customer.phone}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <p className="flex items-center gap-2 text-sm text-[var(--muted)]">
                          <CalendarDays size={16} />
                          {formatDate(customer.createdAt)}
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
                        {customer.mustChangePassword ? (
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
                            onClick={() => setSelectedCustomer(customer)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold transition hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 hover:text-[var(--accent)]"
                          >
                            <UserRound size={14} />
                            Details
                          </button>

                          <button
                            type="button"
                            onClick={() => openResetModal(customer)}
                            disabled={inactive}
                            title={
                              inactive
                                ? "Activate this account before resetting its password"
                                : "Reset customer password"
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-500 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <KeyRound size={14} />
                            Reset
                          </button>

                          <button
                            type="button"
                            onClick={() => setCustomerToUpdate(customer)}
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
              {customers.length === 0 ? (
                <Users size={28} />
              ) : (
                <Search size={28} />
              )}
            </div>

            <h3 className="text-base font-semibold">
              {customers.length === 0
                ? "No Customer Accounts Yet"
                : "No Matching Customers"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
              {customers.length === 0
                ? "Registered customer accounts will appear here."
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
            Account Management:
          </span>{" "}
          Admin can activate or deactivate customer accounts and reset their
          passwords. Inactive customers cannot log in. After an admin password
          reset, the customer must change the temporary password. Existing
          bookings and listings are not deleted.
        </p>
      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-details-title"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
              <div>
                <h2 id="customer-details-title" className="text-lg font-bold">
                  Customer Details
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Registered customer information
                </p>
              </div>
            </div>

            <div className="p-5">
              <div className="flex flex-col items-center rounded-xl bg-[var(--surface-secondary)] p-6 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--accent)]/15 text-2xl font-bold text-[var(--accent)]">
                  {getInitials(selectedCustomer.fullName)}
                </div>

                <h3 className="mt-3 text-lg font-bold">
                  {selectedCustomer.fullName}
                </h3>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  Customer ID: {selectedCustomer.id}
                </p>

                <span
                  className={`mt-3 rounded-full px-3 py-1 text-xs font-semibold ${
                    isCustomerInactive(selectedCustomer)
                      ? "bg-red-500/10 text-red-500"
                      : "bg-emerald-500/10 text-emerald-500"
                  }`}
                >
                  {isCustomerInactive(selectedCustomer) ? "Inactive" : "Active"}
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[var(--surface-secondary)] p-2.5 text-[var(--muted)]">
                    <Mail size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--muted)]">Email Address</p>
                    <p className="mt-1 break-all text-sm font-medium">
                      {selectedCustomer.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[var(--surface-secondary)] p-2.5 text-[var(--muted)]">
                    <Phone size={17} />
                  </div>
                  <div>
                    <p className="text-xs text-[var(--muted)]">Phone Number</p>
                    <p className="mt-1 text-sm font-medium">
                      {selectedCustomer.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[var(--surface-secondary)] p-2.5 text-[var(--muted)]">
                    <CalendarDays size={17} />
                  </div>
                  <div>
                    <p className="text-xs text-[var(--muted)]">
                      Registration Date
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {formatDate(selectedCustomer.createdAt)}
                    </p>
                  </div>
                </div>

                {selectedCustomer.address && (
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-[var(--surface-secondary)] p-2.5 text-[var(--muted)]">
                      <MapPin size={17} />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--muted)]">Address</p>
                      <p className="mt-1 text-sm font-medium">
                        {selectedCustomer.address}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-[var(--surface-secondary)] p-2.5 text-[var(--muted)]">
                    <LockKeyhole size={17} />
                  </div>
                  <div>
                    <p className="text-xs text-[var(--muted)]">
                      Password Status
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      {selectedCustomer.mustChangePassword
                        ? "Password change required"
                        : "Normal"}
                    </p>
                  </div>
                </div>

                {selectedCustomer.passwordResetAt && (
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-[var(--surface-secondary)] p-2.5 text-[var(--muted)]">
                      <Clock size={17} />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--muted)]">
                        Last Password Reset
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {formatDate(selectedCustomer.passwordResetAt)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-3 border-t border-[var(--border)] p-5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isCustomerInactive(selectedCustomer)}
                  onClick={() => openResetModal(selectedCustomer)}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-500 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <KeyRound size={16} />
                  Reset Password
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCustomerToUpdate(selectedCustomer);
                    setSelectedCustomer(null);
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isCustomerInactive(selectedCustomer)
                      ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                      : "bg-red-500/10 text-red-500 hover:bg-red-500/20"
                  }`}
                >
                  <Power size={16} />
                  {isCustomerInactive(selectedCustomer)
                    ? "Activate"
                    : "Deactivate"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {customerToReset && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={closeResetModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="password-reset-title"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                  <KeyRound size={21} />
                </div>
                <div>
                  <h2 id="password-reset-title" className="text-lg font-bold">
                    Reset Customer Password
                  </h2>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Set a temporary password
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isResetting}
                onClick={closeResetModal}
                aria-label="Close password reset"
                className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                <p className="text-xs text-[var(--muted)]">Customer</p>
                <p className="mt-1 font-semibold">{customerToReset.fullName}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {customerToReset.email}
                </p>
              </div>

              <div>
                <label
                  htmlFor="temporary-customer-password"
                  className="mb-2 block text-sm font-semibold"
                >
                  Temporary Password
                </label>

                <div className="relative">
                  <input
                    id="temporary-customer-password"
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[var(--muted)] hover:text-[var(--text)]"
                  >
                    {showTemporaryPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>

                <p className="mt-2 text-xs text-[var(--muted)]">
                  Use at least 8 characters. Share this temporary password
                  securely with the customer.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                <Info size={18} className="mt-0.5 shrink-0 text-amber-500" />
                <p className="text-xs leading-5 text-[var(--muted)]">
                  After this reset, the customer will be required to change
                  their password. The temporary password will not be displayed
                  again after closing this window.
                </p>
              </div>
            </div>

            <div className="flex gap-3 border-t border-[var(--border)] p-5">
              <button
                type="button"
                disabled={isResetting}
                onClick={closeResetModal}
                className="flex-1 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isResetting || temporaryPassword.trim().length < 8}
                onClick={handlePasswordReset}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <KeyRound size={16} />
                {isResetting ? "Resetting..." : "Reset Password"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Confirmation Modal */}
      {customerToUpdate && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => !isUpdating && setCustomerToUpdate(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="status-confirmation-title"
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                isCustomerInactive(customerToUpdate)
                  ? "bg-emerald-500/10 text-emerald-500"
                  : "bg-red-500/10 text-red-500"
              }`}
            >
              {isCustomerInactive(customerToUpdate) ? (
                <CheckCircle2 size={27} />
              ) : (
                <AlertTriangle size={27} />
              )}
            </div>

            <div className="mt-4 text-center">
              <h2 id="status-confirmation-title" className="text-xl font-bold">
                {isCustomerInactive(customerToUpdate)
                  ? "Activate Customer?"
                  : "Deactivate Customer?"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                {isCustomerInactive(customerToUpdate)
                  ? `Are you sure you want to activate ${customerToUpdate.fullName}'s account? They will be able to log in again.`
                  : `Are you sure you want to deactivate ${customerToUpdate.fullName}'s account? They will no longer be able to log in.`}
              </p>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => setCustomerToUpdate(null)}
                className="flex-1 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isUpdating}
                onClick={handleStatusUpdate}
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-50 ${
                  isCustomerInactive(customerToUpdate)
                    ? "bg-emerald-500 text-white hover:bg-emerald-600"
                    : "bg-red-500 text-white hover:bg-red-600"
                }`}
              >
                {isUpdating
                  ? "Updating..."
                  : isCustomerInactive(customerToUpdate)
                    ? "Yes, Activate"
                    : "Yes, Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCustomerAccountsPage;
