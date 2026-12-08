import { useMemo, useState } from "react";
import {
  Search,
  Users,
  ShieldCheck,
  Store,
  MapPin,
  Phone,
  Power,
  PowerOff,
  Filter,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  useDealerAuthStore,
  type DealerAccountStatus,
  type DealerRegistrationCategory,
} from "../../../store/dealerAuthStore";

function AdminDealersPage() {
  const dealers = useDealerAuthStore((state) => state.dealers);
  const setDealerAccountStatus = useDealerAuthStore(
    (state) => state.setDealerAccountStatus,
  );

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedDealerId, setSelectedDealerId] = useState<string | null>(null);

  const approvedDealers = dealers.filter(
    (dealer) => dealer.registrationStatus === "approved",
  );

  const filteredDealers = useMemo(() => {
    return approvedDealers.filter((dealer) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        dealer.businessName.toLowerCase().includes(searchValue) ||
        dealer.email.toLowerCase().includes(searchValue) ||
        dealer.phone.includes(searchValue);

      const matchesCategory =
        categoryFilter === "all" ||
        dealer.registrationCategory === categoryFilter;

      const accountStatus: DealerAccountStatus =
        dealer.accountStatus === "inactive" ? "inactive" : "active";

      const matchesStatus =
        statusFilter === "all" || accountStatus === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [approvedDealers, search, categoryFilter, statusFilter]);

  const activeCount = approvedDealers.filter(
    (dealer) => dealer.accountStatus !== "inactive",
  ).length;

  const inactiveCount = approvedDealers.filter(
    (dealer) => dealer.accountStatus === "inactive",
  ).length;

  const handleStatusChange = (
    dealerId: string,
    status: DealerAccountStatus,
  ) => {
    const result = setDealerAccountStatus(dealerId, status);

    if (result.success) {
      toast.success(result.message);
      setSelectedDealerId(null);
    } else {
      toast.error(result.message);
    }
  };

  const selectedDealer = approvedDealers.find(
    (dealer) => dealer.id === selectedDealerId,
  );

  const getCategoryLabel = (category?: DealerRegistrationCategory) => {
    return category === "authorized-dealer"
      ? "Authorized Dealer"
      : "Registered Showroom";
  };

  const getStatusLabel = (status?: DealerAccountStatus) => {
    return status === "inactive" ? "Inactive" : "Active";
  };

  return (
    <div className="space-y-7">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Dealer Management
          </p>
          <h1 className="text-2xl font-bold sm:text-3xl">Approved Dealers</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Manage approved dealers and control their account access.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">Total Approved</p>
            <Users className="text-blue-500" size={21} />
          </div>
          <h2 className="mt-3 text-3xl font-bold">{approvedDealers.length}</h2>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">Active Accounts</p>
            <ShieldCheck className="text-green-500" size={21} />
          </div>
          <h2 className="mt-3 text-3xl font-bold">{activeCount}</h2>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">Inactive Accounts</p>
            <PowerOff className="text-red-500" size={21} />
          </div>
          <h2 className="mt-3 text-3xl font-bold">{inactiveCount}</h2>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search business, email or phone..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-10 pr-4 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="relative">
            <Filter
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-10 pr-4 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="all">All Categories</option>
              <option value="authorized-dealer">Authorized Dealer</option>
              <option value="registered-showroom">Registered Showroom</option>
            </select>
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="all">All Account Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--muted)]">
            Showing {filteredDealers.length} of {approvedDealers.length}{" "}
            approved dealers
          </p>

          {(search || categoryFilter !== "all" || statusFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategoryFilter("all");
                setStatusFilter("all");
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]"
            >
              <X size={14} />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Dealer Table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] p-5">
          <h2 className="font-bold">Dealer Accounts</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Activate or deactivate approved dealer accounts.
          </p>
        </div>

        {filteredDealers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-secondary)] text-[var(--muted)]">
              <Store size={25} />
            </div>
            <h3 className="font-semibold">No dealers found</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Approved dealers matching your filters will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-[var(--border)] text-xs text-[var(--muted)]">
                  <th className="px-5 py-4 font-medium">Dealer</th>
                  <th className="px-5 py-4 font-medium">Category</th>
                  <th className="px-5 py-4 font-medium">Contact</th>
                  <th className="px-5 py-4 font-medium">Account Status</th>
                  <th className="px-5 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--border)]">
                {filteredDealers.map((dealer) => {
                  const isActive = dealer.accountStatus !== "inactive";

                  return (
                    <tr key={dealer.id} className="text-sm">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--muted)]">
                            {dealer.registrationCategory ===
                            "authorized-dealer" ? (
                              <ShieldCheck size={19} />
                            ) : (
                              <Store size={19} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold">
                              {dealer.businessName}
                            </p>
                            <p className="mt-1 text-xs text-[var(--muted)]">
                              {dealer.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-[var(--muted)]">
                        {getCategoryLabel(dealer.registrationCategory)}
                      </td>

                      <td className="px-5 py-4">
                        <p className="inline-flex items-center gap-2 text-xs text-[var(--muted)]">
                          <Phone size={13} />
                          {dealer.phone}
                        </p>
                        <p className="mt-2 inline-flex items-center gap-2 text-xs text-[var(--muted)]">
                          <MapPin size={13} />
                          <span className="max-w-[180px] truncate">
                            {dealer.address}
                          </span>
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            isActive
                              ? "bg-green-500/10 text-green-500"
                              : "bg-red-500/10 text-red-500"
                          }`}
                        >
                          {getStatusLabel(dealer.accountStatus)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedDealerId(dealer.id)}
                          className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                            isActive
                              ? "bg-red-500/10 text-red-500 hover:bg-red-500/20"
                              : "bg-green-500/10 text-green-500 hover:bg-green-500/20"
                          }`}
                        >
                          {isActive ? (
                            <>
                              <PowerOff size={14} />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <Power size={14} />
                              Activate
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {selectedDealer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                  selectedDealer.accountStatus === "inactive"
                    ? "bg-green-500/10 text-green-500"
                    : "bg-red-500/10 text-red-500"
                }`}
              >
                {selectedDealer.accountStatus === "inactive" ? (
                  <Power size={23} />
                ) : (
                  <PowerOff size={23} />
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedDealerId(null)}
                className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-secondary)]"
                aria-label="Close confirmation"
              >
                <X size={19} />
              </button>
            </div>

            <h2 className="text-xl font-bold">
              {selectedDealer.accountStatus === "inactive"
                ? "Activate Dealer Account?"
                : "Deactivate Dealer Account?"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Are you sure you want to{" "}
              {selectedDealer.accountStatus === "inactive"
                ? "activate"
                : "deactivate"}{" "}
              <strong className="text-[var(--text)]">
                {selectedDealer.businessName}
              </strong>
              ?{" "}
              {selectedDealer.accountStatus === "inactive"
                ? "The dealer will be able to log in again."
                : "The dealer will be logged out and will no longer be able to log in."}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSelectedDealerId(null)}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold hover:bg-[var(--surface-secondary)]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() =>
                  handleStatusChange(
                    selectedDealer.id,
                    selectedDealer.accountStatus === "inactive"
                      ? "active"
                      : "inactive",
                  )
                }
                className={`rounded-xl px-5 py-3 text-sm font-semibold text-white ${
                  selectedDealer.accountStatus === "inactive"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                Confirm{" "}
                {selectedDealer.accountStatus === "inactive"
                  ? "Activation"
                  : "Deactivation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Demo Notice */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
        <p className="text-xs leading-6 text-[var(--muted)]">
          <strong className="text-[var(--text)]">Demo Notice:</strong> Account
          status changes are stored in this browser's local storage. Production
          access control must also be enforced by the backend.
        </p>
      </div>
    </div>
  );
}

export default AdminDealersPage;
