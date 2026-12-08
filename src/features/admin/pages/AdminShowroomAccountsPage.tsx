import { useMemo, useState } from "react";
import type { ReactNode } from "react";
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
} from "lucide-react";
import toast from "react-hot-toast";

import {
  useDealerAuthStore,
  type Dealer,
  type DealerAccountStatus,
} from "../../../store/dealerAuthStore";
import { useAdminPasswordResetHistoryStore } from "../../../store/adminPasswordResetHistoryStore";

type StatusFilter = "all" | "active" | "inactive";

function AdminShowroomAccountsPage() {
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
  const [selectedShowroom, setSelectedShowroom] = useState<Dealer | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showroomToUpdate, setShowroomToUpdate] = useState<Dealer | null>(null);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showroomToReset, setShowroomToReset] = useState<Dealer | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [showTemporaryPassword, setShowTemporaryPassword] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const showrooms = useMemo(
    () =>
      dealers.filter(
        (dealer) =>
          dealer.registrationCategory === "registered-showroom" &&
          dealer.registrationStatus === "approved",
      ),
    [dealers],
  );

  const activeCount = showrooms.filter(
    (showroom) => showroom.accountStatus !== "inactive",
  ).length;

  const inactiveCount = showrooms.filter(
    (showroom) => showroom.accountStatus === "inactive",
  ).length;

  const filteredShowrooms = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return showrooms.filter((showroom) => {
      const matchesSearch =
        !normalizedSearch ||
        showroom.businessName.toLowerCase().includes(normalizedSearch) ||
        showroom.email.toLowerCase().includes(normalizedSearch) ||
        showroom.phone.includes(normalizedSearch) ||
        (showroom.contactPerson ?? "").toLowerCase().includes(normalizedSearch);

      const status = showroom.accountStatus ?? "active";
      const matchesStatus = statusFilter === "all" || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [showrooms, searchTerm, statusFilter]);

  const handleStatusChange = () => {
    if (!showroomToUpdate) return;

    const nextStatus: DealerAccountStatus =
      showroomToUpdate.accountStatus === "inactive" ? "active" : "inactive";

    const result = setDealerAccountStatus(showroomToUpdate.id, nextStatus);

    if (result.success) {
      toast.success(result.message);

      if (selectedShowroom?.id === showroomToUpdate.id) {
        setSelectedShowroom({
          ...selectedShowroom,
          accountStatus: nextStatus,
        });
      }
    } else {
      toast.error(result.message);
    }

    setShowConfirmModal(false);
    setShowroomToUpdate(null);
  };

  const openStatusConfirmation = (showroom: Dealer) => {
    setShowroomToUpdate(showroom);
    setShowConfirmModal(true);
  };

  const openPasswordReset = (showroom: Dealer) => {
    setShowroomToReset(showroom);
    setTemporaryPassword("");
    setShowTemporaryPassword(false);
    setShowPasswordModal(true);
  };

  const closePasswordReset = () => {
    if (isResetting) return;

    setShowPasswordModal(false);
    setShowroomToReset(null);
    setTemporaryPassword("");
    setShowTemporaryPassword(false);
  };

  const handlePasswordReset = () => {
    if (!showroomToReset || isResetting) return;

    if (temporaryPassword.trim().length < 8) {
      toast.error("Temporary password must be at least 8 characters.");
      return;
    }

    setIsResetting(true);

    const result = resetDealerPasswordByAdmin(
      showroomToReset.id,
      temporaryPassword,
    );

    if (result.success) {
      // Save showroom password reset history.
      // Temporary password is intentionally not stored.
      recordPasswordReset({
        accountId: showroomToReset.id,
        accountName: showroomToReset.businessName,
        accountEmail: showroomToReset.email,
        accountType: "registered-showroom",
      });

      toast.success(result.message);

      if (selectedShowroom?.id === showroomToReset.id) {
        setSelectedShowroom({
          ...selectedShowroom,
          mustChangePassword: true,
          passwordResetAt: new Date().toISOString(),
        });
      }

      setShowPasswordModal(false);
      setShowroomToReset(null);
      setTemporaryPassword("");
      setShowTemporaryPassword(false);
    } else {
      toast.error(result.message);
    }

    setIsResetting(false);
  };

  const formatDate = (date?: string | null) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Not available";

    return parsedDate.toLocaleDateString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const isActive = (showroom: Dealer) => showroom.accountStatus !== "inactive";

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[var(--muted)]">
            <Building2 size={16} />
            <span>Accounts Overview</span>
            <span>/</span>
            <span className="text-[var(--text)]">Registered Showrooms</span>
          </div>

          <h1 className="text-2xl font-bold text-[var(--text)] sm:text-3xl">
            Registered Showroom Accounts
          </h1>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Manage approved registered showroom accounts and their access.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--muted)]">
          <Building2 size={17} />
          <span>Showroom Management</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Showrooms"
          value={showrooms.length}
          icon={<Building2 size={21} />}
          iconClass="bg-blue-500/10 text-blue-500"
        />

        <StatCard
          title="Active Showrooms"
          value={activeCount}
          icon={<ShieldCheck size={21} />}
          iconClass="bg-emerald-500/10 text-emerald-500"
        />

        <StatCard
          title="Inactive Showrooms"
          value={inactiveCount}
          icon={<ShieldAlert size={21} />}
          iconClass="bg-red-500/10 text-red-500"
        />
      </div>

      {/* Search and Filters */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search showroom, email, phone..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-11 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
              <Filter size={16} />
              <span>Status:</span>
            </div>

            {(["all", "active", "inactive"] as StatusFilter[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold capitalize transition ${
                  statusFilter === status
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border border-[var(--border)] text-[var(--muted)] hover:bg-[var(--background)]"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-4 text-sm">
          <p className="text-[var(--muted)]">
            Showing{" "}
            <span className="font-semibold text-[var(--text)]">
              {filteredShowrooms.length}
            </span>{" "}
            of {showrooms.length} showrooms
          </p>

          {(searchTerm || statusFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
              }}
              className="font-medium text-[var(--accent)] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Showroom Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[var(--text)]">
              Showroom Directory
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Approved registered showroom accounts
            </p>
          </div>

          <span className="rounded-lg bg-[var(--background)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)]">
            {filteredShowrooms.length} Results
          </span>
        </div>

        {filteredShowrooms.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--background)] text-xs uppercase tracking-wide text-[var(--muted)]">
                  <th className="px-5 py-4 font-semibold">Showroom</th>
                  <th className="px-5 py-4 font-semibold">Contact</th>
                  <th className="px-5 py-4 font-semibold">Approved Date</th>
                  <th className="px-5 py-4 font-semibold">Account Status</th>
                  <th className="px-5 py-4 font-semibold">Password Status</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--border)]">
                {filteredShowrooms.map((showroom) => (
                  <tr
                    key={showroom.id}
                    className="transition hover:bg-[var(--background)]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--background)] text-[var(--accent)]">
                          <Building2 size={21} />
                        </div>

                        <div>
                          <p className="font-semibold text-[var(--text)]">
                            {showroom.businessName}
                          </p>
                          <p className="mt-1 text-xs text-[var(--muted)]">
                            ID: {showroom.id.slice(-10)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-[var(--text)]">
                        {showroom.email}
                      </p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {showroom.phone}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-[var(--muted)]">
                      {formatDate(showroom.registrationCompletedAt)}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge active={isActive(showroom)} />
                    </td>

                    <td className="px-5 py-4">
                      <PasswordStatusBadge
                        resetRequired={Boolean(showroom.mustChangePassword)}
                      />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedShowroom(showroom)}
                          title="View details"
                          className="rounded-lg border border-[var(--border)] p-2.5 text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <Info size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openPasswordReset(showroom)}
                          disabled={!isActive(showroom)}
                          title="Reset password"
                          className="rounded-lg border border-amber-500/20 p-2.5 text-amber-500 transition hover:bg-amber-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <KeyRound size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openStatusConfirmation(showroom)}
                          title={
                            isActive(showroom)
                              ? "Deactivate showroom"
                              : "Activate showroom"
                          }
                          className={`rounded-lg border p-2.5 transition ${
                            isActive(showroom)
                              ? "border-red-500/20 text-red-500 hover:bg-red-500/10"
                              : "border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/10"
                          }`}
                        >
                          <Power size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--background)] text-[var(--muted)]">
              <Building2 size={29} />
            </div>

            <h3 className="font-semibold text-[var(--text)]">
              No Showrooms Found
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
              {showrooms.length === 0
                ? "There are no approved registered showroom accounts yet."
                : "No showrooms match your current search or status filter."}
            </p>
          </div>
        )}
      </div>

      {/* Demo Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
        <Info size={19} className="mt-0.5 shrink-0 text-blue-500" />
        <p className="text-xs leading-5 text-[var(--muted)]">
          <span className="font-semibold text-[var(--text)]">
            Demo Environment:
          </span>{" "}
          Showroom account information, password resets and status changes are
          currently managed through browser localStorage. Production access
          control must also be enforced by a secure backend.
        </p>
      </div>

      {/* Showroom Details Modal */}
      {selectedShowroom && (
        <Modal onClose={() => setSelectedShowroom(null)}>
          <div className="mb-5 flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                Showroom Details
              </span>
              <h2 className="mt-1 text-xl font-bold text-[var(--text)]">
                {selectedShowroom.businessName}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setSelectedShowroom(null)}
              className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--background)]"
            >
              <X size={19} />
            </button>
          </div>

          <div className="mb-5 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-xl bg-[var(--background)] p-4">
              <div>
                <p className="text-xs text-[var(--muted)]">Account Status</p>
                <div className="mt-2">
                  <StatusBadge active={isActive(selectedShowroom)} />
                </div>
              </div>
              <Building2 size={26} className="text-[var(--accent)]" />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[var(--background)] p-4">
              <div>
                <p className="text-xs text-[var(--muted)]">Password Status</p>
                <div className="mt-2">
                  <PasswordStatusBadge
                    resetRequired={Boolean(selectedShowroom.mustChangePassword)}
                  />
                </div>
              </div>
              <LockKeyhole size={25} className="text-[var(--accent)]" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <DetailItem
              icon={<Mail size={17} />}
              label="Email Address"
              value={selectedShowroom.email}
            />

            <DetailItem
              icon={<Phone size={17} />}
              label="Phone Number"
              value={selectedShowroom.phone}
            />

            <DetailItem
              icon={<UserRound size={17} />}
              label="Contact Person"
              value={selectedShowroom.contactPerson || "Not provided"}
            />

            <DetailItem
              icon={<CalendarDays size={17} />}
              label="Registration Date"
              value={formatDate(selectedShowroom.createdAt)}
            />

            <DetailItem
              icon={<CalendarDays size={17} />}
              label="Approved Date"
              value={formatDate(selectedShowroom.registrationCompletedAt)}
            />

            <DetailItem
              icon={<Info size={17} />}
              label="Business License"
              value={selectedShowroom.licenseNumber || "Not provided"}
            />

            <DetailItem
              icon={<CalendarDays size={17} />}
              label="Last Password Reset"
              value={formatDate(selectedShowroom.passwordResetAt)}
            />

            <DetailItem
              icon={<MapPin size={17} />}
              label="Business Address"
              value={selectedShowroom.address || "Not provided"}
              fullWidth
            />
          </div>

          {selectedShowroom.description && (
            <div className="mt-5 rounded-xl bg-[var(--background)] p-4">
              <p className="mb-2 text-xs font-semibold text-[var(--muted)]">
                Business Description
              </p>
              <p className="text-sm leading-6 text-[var(--text)]">
                {selectedShowroom.description}
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:justify-end">
            <button
              type="button"
              onClick={() => setSelectedShowroom(null)}
              className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] hover:bg-[var(--background)]"
            >
              Close
            </button>

            <button
              type="button"
              disabled={!isActive(selectedShowroom)}
              onClick={() => openPasswordReset(selectedShowroom)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/30 px-5 py-3 text-sm font-semibold text-amber-500 transition hover:bg-amber-500/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <KeyRound size={16} />
              Reset Password
            </button>

            <button
              type="button"
              onClick={() => openStatusConfirmation(selectedShowroom)}
              className={`rounded-xl px-5 py-3 text-sm font-semibold ${
                isActive(selectedShowroom)
                  ? "bg-red-500 text-white hover:bg-red-600"
                  : "bg-emerald-600 text-white hover:bg-emerald-700"
              }`}
            >
              {isActive(selectedShowroom)
                ? "Deactivate Showroom"
                : "Activate Showroom"}
            </button>
          </div>
        </Modal>
      )}

      {/* Password Reset Modal */}
      {showPasswordModal && showroomToReset && (
        <Modal onClose={closePasswordReset}>
          <div className="mb-5 flex items-start justify-between">
            <div>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                <KeyRound size={23} />
              </div>

              <h2 className="text-xl font-bold text-[var(--text)]">
                Reset Showroom Password
              </h2>

              <p className="mt-1 text-sm text-[var(--muted)]">
                Set a temporary password for this showroom account.
              </p>
            </div>

            <button
              type="button"
              onClick={closePasswordReset}
              disabled={isResetting}
              className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--background)]"
            >
              <X size={19} />
            </button>
          </div>

          <div className="mb-5 rounded-xl bg-[var(--background)] p-4">
            <p className="text-xs text-[var(--muted)]">Showroom Account</p>
            <p className="mt-1 font-semibold text-[var(--text)]">
              {showroomToReset.businessName}
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {showroomToReset.email}
            </p>
          </div>

          <div>
            <label
              htmlFor="showroom-temporary-password"
              className="mb-2 block text-sm font-semibold text-[var(--text)]"
            >
              Temporary Password
            </label>

            <div className="relative">
              <input
                id="showroom-temporary-password"
                type={showTemporaryPassword ? "text" : "password"}
                value={temporaryPassword}
                onChange={(event) => setTemporaryPassword(event.target.value)}
                placeholder="Enter temporary password"
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 pr-12 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />

              <button
                type="button"
                onClick={() =>
                  setShowTemporaryPassword((previous) => !previous)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--muted)] hover:text-[var(--text)]"
                title={
                  showTemporaryPassword ? "Hide password" : "Show password"
                }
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

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
            <AlertTriangle
              size={18}
              className="mt-0.5 shrink-0 text-amber-500"
            />
            <p className="text-xs leading-5 text-[var(--muted)]">
              The showroom will be required to change this temporary password
              after the next successful login. Share the temporary password
              securely with the showroom owner.
            </p>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closePasswordReset}
              disabled={isResetting}
              className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] hover:bg-[var(--background)] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handlePasswordReset}
              disabled={isResetting || temporaryPassword.trim().length < 8}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <KeyRound size={16} />
              {isResetting ? "Resetting..." : "Reset Password"}
            </button>
          </div>
        </Modal>
      )}

      {/* Status Confirmation Modal */}
      {showConfirmModal && showroomToUpdate && (
        <Modal onClose={() => setShowConfirmModal(false)}>
          <div className="text-center">
            <div
              className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${
                isActive(showroomToUpdate)
                  ? "bg-red-500/10 text-red-500"
                  : "bg-emerald-500/10 text-emerald-500"
              }`}
            >
              <AlertTriangle size={27} />
            </div>

            <h2 className="text-xl font-bold text-[var(--text)]">
              {isActive(showroomToUpdate)
                ? "Deactivate Showroom?"
                : "Activate Showroom?"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Are you sure you want to{" "}
              {isActive(showroomToUpdate) ? "deactivate" : "activate"}{" "}
              <span className="font-semibold text-[var(--text)]">
                {showroomToUpdate.businessName}
              </span>
              ?
              {isActive(showroomToUpdate)
                ? " This showroom will no longer be able to log in."
                : " This showroom will be able to log in again."}
            </p>
          </div>

          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => {
                setShowConfirmModal(false);
                setShowroomToUpdate(null);
              }}
              className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] hover:bg-[var(--background)]"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleStatusChange}
              className={`rounded-xl px-5 py-3 text-sm font-semibold text-white ${
                isActive(showroomToUpdate)
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              Confirm {isActive(showroomToUpdate) ? "Deactivate" : "Activate"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  iconClass,
}: {
  title: string;
  value: number;
  icon: ReactNode;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--muted)]">{title}</p>
        <div className={`rounded-xl p-3 ${iconClass}`}>{icon}</div>
      </div>

      <p className="mt-4 text-3xl font-bold text-[var(--text)]">{value}</p>
    </div>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
        active
          ? "bg-emerald-500/10 text-emerald-600"
          : "bg-red-500/10 text-red-500"
      }`}
    >
      {active ? <CheckCircle2 size={13} /> : <ShieldAlert size={13} />}
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function PasswordStatusBadge({ resetRequired }: { resetRequired: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
        resetRequired
          ? "bg-amber-500/10 text-amber-600"
          : "bg-emerald-500/10 text-emerald-600"
      }`}
    >
      {resetRequired ? <AlertTriangle size={13} /> : <CheckCircle2 size={13} />}
      {resetRequired ? "Reset Required" : "Normal"}
    </span>
  );
}

function DetailItem({
  icon,
  label,
  value,
  fullWidth = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? "sm:col-span-2" : ""}>
      <div className="mb-1.5 flex items-center gap-2 text-xs text-[var(--muted)]">
        {icon}
        <span>{label}</span>
      </div>
      <p className="break-words text-sm font-medium text-[var(--text)]">
        {value}
      </p>
    </div>
  );
}

function Modal({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:p-7">
        {children}
      </div>
    </div>
  );
}

export default AdminShowroomAccountsPage;
