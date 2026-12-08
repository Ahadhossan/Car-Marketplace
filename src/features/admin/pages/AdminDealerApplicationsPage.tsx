import { useMemo, useState } from "react";
import {
  Search,
  Store,
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Eye,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  Users,
  Filter,
  X,
  Check,
  Ban,
  Image as ImageIcon,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  useDealerAuthStore,
  type Dealer,
  type DealerRegistrationStatus,
} from "../../../store/dealerAuthStore";

type StatusFilter = "all" | DealerRegistrationStatus;

function formatDate(date?: string) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status?: DealerRegistrationStatus) {
  switch (status) {
    case "approved":
      return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
    case "rejected":
      return "bg-red-500/10 text-red-500 border-red-500/20";
    case "pending":
      return "bg-amber-500/10 text-amber-600 border-amber-500/20";
    default:
      return "bg-gray-500/10 text-gray-500 border-gray-500/20";
  }
}

function getStatusLabel(status?: DealerRegistrationStatus) {
  if (!status) return "Incomplete";

  return status.charAt(0).toUpperCase() + status.slice(1);
}

function AdminDealerApplicationsPage() {
  const dealers = useDealerAuthStore((state) => state.dealers);
  const approveDealer = useDealerAuthStore((state) => state.approveDealer);
  const rejectDealer = useDealerAuthStore((state) => state.rejectDealer);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedDealer, setSelectedDealer] = useState<Dealer | null>(null);
  const [rejectingDealer, setRejectingDealer] = useState<Dealer | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const applications = useMemo(
    () =>
      dealers.filter(
        (dealer) => dealer.registrationCategory && dealer.registrationStatus,
      ),
    [dealers],
  );

  const stats = useMemo(
    () => ({
      total: applications.length,
      pending: applications.filter(
        (dealer) => dealer.registrationStatus === "pending",
      ).length,
      approved: applications.filter(
        (dealer) => dealer.registrationStatus === "approved",
      ).length,
      rejected: applications.filter(
        (dealer) => dealer.registrationStatus === "rejected",
      ).length,
    }),
    [applications],
  );

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return applications
      .filter((dealer) => {
        const matchesSearch =
          !query ||
          dealer.businessName.toLowerCase().includes(query) ||
          dealer.email.toLowerCase().includes(query) ||
          dealer.phone.toLowerCase().includes(query) ||
          dealer.licenseNumber?.toLowerCase().includes(query);

        const matchesStatus =
          statusFilter === "all" || dealer.registrationStatus === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const statusOrder = {
          pending: 0,
          approved: 1,
          rejected: 2,
        };

        const aOrder = statusOrder[a.registrationStatus!] ?? 3;
        const bOrder = statusOrder[b.registrationStatus!] ?? 3;

        if (aOrder !== bOrder) return aOrder - bOrder;

        return (
          new Date(b.registrationCompletedAt || b.createdAt).getTime() -
          new Date(a.registrationCompletedAt || a.createdAt).getTime()
        );
      });
  }, [applications, search, statusFilter]);

  const handleApprove = (dealer: Dealer) => {
    const confirmed = window.confirm(
      `Are you sure you want to approve ${dealer.businessName}?`,
    );

    if (!confirmed) return;

    setIsProcessing(true);

    const result = approveDealer(dealer.id);

    setIsProcessing(false);

    if (result.success) {
      toast.success(result.message);
      setSelectedDealer(null);
    } else {
      toast.error(result.message);
    }
  };

  const handleReject = () => {
    if (!rejectingDealer) return;

    if (!rejectionReason.trim()) {
      toast.error("Please provide a rejection reason.");
      return;
    }

    setIsProcessing(true);

    const result = rejectDealer(rejectingDealer.id, rejectionReason.trim());

    setIsProcessing(false);

    if (result.success) {
      toast.success(result.message);
      setRejectingDealer(null);
      setSelectedDealer(null);
      setRejectionReason("");
    } else {
      toast.error(result.message);
    }
  };

  const openRejectModal = (dealer: Dealer) => {
    setRejectingDealer(dealer);
    setRejectionReason("");
  };

  const closeModals = () => {
    setSelectedDealer(null);
    setRejectingDealer(null);
    setRejectionReason("");
  };

  return (
    <div className="min-h-screen space-y-7 bg-[var(--background)] text-[var(--text)]">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
            <ShieldCheck size={16} />
            AutoNest Administration
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            Dealer Applications
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Review, approve and manage dealer registration applications.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs text-[var(--muted)]">
          <RefreshCw size={15} />
          <span>Local Demo Administration</span>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Total Applications"
          value={stats.total}
          icon={Users}
          iconClass="bg-blue-500/10 text-blue-500"
        />

        <StatCard
          label="Pending Review"
          value={stats.pending}
          icon={Clock}
          iconClass="bg-amber-500/10 text-amber-600"
        />

        <StatCard
          label="Approved Dealers"
          value={stats.approved}
          icon={CheckCircle2}
          iconClass="bg-emerald-500/10 text-emerald-600"
        />

        <StatCard
          label="Rejected Applications"
          value={stats.rejected}
          icon={XCircle}
          iconClass="bg-red-500/10 text-red-500"
        />
      </section>

      {/* Applications */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold">Registration Requests</h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                {filteredApplications.length} application(s) found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 sm:w-64">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search dealer..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[var(--accent)]"
                />
              </div>

              <div className="relative sm:w-44">
                <Filter
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as StatusFilter)
                  }
                  className="w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[var(--accent)]"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-[var(--border)] px-4 py-3 sm:px-5">
          {(
            [
              ["all", "All", stats.total],
              ["pending", "Pending", stats.pending],
              ["approved", "Approved", stats.approved],
              ["rejected", "Rejected", stats.rejected],
            ] as const
          ).map(([value, label, count]) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatusFilter(value)}
              className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                statusFilter === value
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "bg-[var(--surface-secondary)] text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              {label}
              <span className="ml-2 opacity-70">{count}</span>
            </button>
          ))}
        </div>

        {/* Application List */}
        {filteredApplications.length > 0 ? (
          <div className="divide-y divide-[var(--border)]">
            {filteredApplications.map((dealer) => (
              <div
                key={dealer.id}
                className="flex flex-col justify-between gap-4 p-4 transition hover:bg-[var(--surface-secondary)]/50 sm:p-5 xl:flex-row xl:items-center"
              >
                <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]">
                    {dealer.logo ? (
                      <img
                        src={dealer.logo}
                        alt={dealer.businessName}
                        className="h-full w-full object-cover"
                      />
                    ) : dealer.registrationCategory === "authorized-dealer" ? (
                      <Building2 size={22} className="text-[var(--muted)]" />
                    ) : (
                      <Store size={22} className="text-[var(--muted)]" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-bold sm:text-base">
                        {dealer.businessName}
                      </h3>

                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${getStatusStyle(dealer.registrationStatus)}`}
                      >
                        {getStatusLabel(dealer.registrationStatus)}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {dealer.registrationCategory === "authorized-dealer"
                        ? "Authorized Dealer"
                        : "Registered Showroom"}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                      <span className="flex items-center gap-1.5">
                        <Mail size={13} />
                        {dealer.email}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Phone size={13} />
                        {dealer.phone}
                      </span>
                    </div>

                    <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
                      <CalendarDays size={13} />
                      Submitted: {formatDate(dealer.registrationCompletedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedDealer(dealer)}
                    className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2.5 text-xs font-semibold transition hover:bg-[var(--surface-secondary)]"
                  >
                    <Eye size={15} />
                    View Details
                  </button>

                  {dealer.registrationStatus === "pending" && (
                    <>
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => handleApprove(dealer)}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <Check size={15} />
                        Approve
                      </button>

                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => openRejectModal(dealer)}
                        className="inline-flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2.5 text-xs font-semibold text-red-500 transition hover:bg-red-500/20 disabled:opacity-50"
                      >
                        <Ban size={15} />
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--muted)]">
              <Search size={25} />
            </div>

            <h3 className="mt-4 font-semibold">No applications found</h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Try changing your search or status filter.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
              }}
              className="mt-4 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      {/* Admin Notice */}
      <div className="flex gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
        <AlertCircle size={19} className="mt-0.5 shrink-0 text-blue-500" />

        <p className="text-xs leading-6 text-[var(--muted)]">
          <strong className="text-[var(--text)]">Demo Admin Panel:</strong>{" "}
          Dealer application data and approval actions are stored in browser
          localStorage. This page does not currently have server-side admin
          authentication or real document verification.
        </p>
      </div>

      {/* Dealer Details Modal */}
      {selectedDealer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModals();
          }}
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
              <div>
                <h2 className="text-lg font-bold">Application Details</h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Review dealer registration information
                </p>
              </div>

              <button
                type="button"
                onClick={closeModals}
                className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-secondary)]"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-4 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)]">
                  {selectedDealer.logo ? (
                    <img
                      src={selectedDealer.logo}
                      alt={selectedDealer.businessName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Store size={28} className="text-[var(--muted)]" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-bold">
                    {selectedDealer.businessName}
                  </h3>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {selectedDealer.registrationCategory === "authorized-dealer"
                      ? "Authorized Dealer"
                      : "Registered Showroom"}
                  </p>

                  <span
                    className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-bold ${getStatusStyle(selectedDealer.registrationStatus)}`}
                  >
                    {getStatusLabel(selectedDealer.registrationStatus)}
                  </span>
                </div>
              </div>

              <DetailSection title="Business Information">
                <DetailItem
                  icon={Building2}
                  label="Business Name"
                  value={selectedDealer.businessName}
                />
                <DetailItem
                  icon={FileText}
                  label="License Number"
                  value={selectedDealer.licenseNumber}
                />
                <DetailItem
                  icon={MapPin}
                  label="Business Address"
                  value={selectedDealer.address}
                />
                <DetailItem
                  icon={Phone}
                  label="Phone Number"
                  value={selectedDealer.phone}
                />
                <DetailItem
                  icon={Mail}
                  label="Email Address"
                  value={selectedDealer.email}
                />
                <DetailItem
                  icon={Users}
                  label="Contact Person"
                  value={selectedDealer.contactPerson}
                />
                <DetailItem
                  icon={CalendarDays}
                  label="Registration Date"
                  value={formatDate(selectedDealer.registrationCompletedAt)}
                />
              </DetailSection>

              <DetailSection title="Business Description">
                <p className="text-sm leading-7 text-[var(--muted)]">
                  {selectedDealer.description || "No description provided."}
                </p>
              </DetailSection>

              <DetailSection title="Business Specialties">
                {selectedDealer.specialties?.length ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedDealer.specialties.map((specialty) => (
                      <span
                        key={specialty}
                        className="rounded-lg bg-[var(--surface-secondary)] px-3 py-2 text-xs font-medium"
                      >
                        {specialty}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--muted)]">
                    No specialties provided.
                  </p>
                )}
              </DetailSection>

              {selectedDealer.registrationCategory === "authorized-dealer" && (
                <DetailSection title="Authorization Documents">
                  <DocumentList
                    documents={selectedDealer.authorizationDocuments}
                  />
                </DetailSection>
              )}

              {selectedDealer.registrationCategory ===
                "registered-showroom" && (
                <>
                  <DetailSection title="Business Documents">
                    <DocumentList
                      documents={selectedDealer.businessDocuments}
                    />
                  </DetailSection>

                  <DetailSection title="Showroom Photos">
                    <ImageList images={selectedDealer.showroomPhotos} />
                  </DetailSection>
                </>
              )}

              {selectedDealer.coverImage && (
                <DetailSection title="Cover Image">
                  <img
                    src={selectedDealer.coverImage}
                    alt="Business cover"
                    className="max-h-64 w-full rounded-xl border border-[var(--border)] object-cover"
                  />
                </DetailSection>
              )}

              {selectedDealer.rejectionReason && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                  <p className="text-xs font-bold text-red-500">
                    Previous Rejection Reason
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {selectedDealer.rejectionReason}
                  </p>
                </div>
              )}
            </div>

            {selectedDealer.registrationStatus === "pending" && (
              <div className="sticky bottom-0 flex flex-col gap-2 border-t border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:justify-end sm:p-5">
                <button
                  type="button"
                  onClick={() => openRejectModal(selectedDealer)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-500 hover:bg-red-500/20"
                >
                  <Ban size={16} />
                  Reject Application
                </button>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleApprove(selectedDealer)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Check size={16} />
                  Approve Dealer
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectingDealer && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <Ban size={22} />
                </div>

                <h2 className="mt-4 text-lg font-bold">Reject Application</h2>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  {rejectingDealer.businessName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRejectingDealer(null)}
                className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-secondary)]"
                aria-label="Close rejection modal"
              >
                <X size={19} />
              </button>
            </div>

            <label className="mt-6 block text-sm font-semibold">
              Rejection Reason
              <span className="ml-1 text-red-500">*</span>
            </label>

            <textarea
              rows={4}
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              placeholder="Explain why this application is being rejected..."
              className="mt-2 w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-sm outline-none transition focus:border-red-500"
            />

            <p className="mt-2 text-xs text-[var(--muted)]">
              This reason will be saved with the dealer application.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setRejectingDealer(null)}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold hover:bg-[var(--surface-secondary)]"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isProcessing || !rejectionReason.trim()}
                onClick={handleReject}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <XCircle size={16} />
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  iconClass,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--muted)]">{label}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h4 className="mb-3 border-b border-[var(--border)] pb-2 text-sm font-bold">
        {title}
      </h4>

      {children}
    </section>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value?: string;
}) {
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon size={16} className="mt-0.5 shrink-0 text-[var(--muted)]" />

      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-[var(--muted)]">{label}</p>
        <p className="mt-1 break-words text-sm font-medium">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function DocumentList({ documents }: { documents?: string[] }) {
  if (!documents?.length) {
    return (
      <p className="text-sm text-[var(--muted)]">No documents submitted.</p>
    );
  }

  return (
    <div className="space-y-2">
      {documents.map((document, index) => (
        <a
          key={`${document}-${index}`}
          href={document}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-3 text-sm transition hover:bg-[var(--surface-secondary)]"
        >
          <FileText size={18} className="shrink-0 text-[var(--accent)]" />

          <span className="min-w-0 flex-1 truncate">Document {index + 1}</span>

          <Eye size={16} className="shrink-0 text-[var(--muted)]" />
        </a>
      ))}
    </div>
  );
}

function ImageList({ images }: { images?: string[] }) {
  if (!images?.length) {
    return (
      <p className="text-sm text-[var(--muted)]">
        No showroom photos submitted.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {images.map((image, index) => (
        <a
          key={`${image}-${index}`}
          href={image}
          target="_blank"
          rel="noreferrer"
          className="group relative aspect-video overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]"
        >
          <img
            src={image}
            alt={`Showroom ${index + 1}`}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />

          <span className="absolute bottom-2 right-2 rounded-lg bg-black/60 p-1.5 text-white">
            <ImageIcon size={14} />
          </span>
        </a>
      ))}
    </div>
  );
}

export default AdminDealerApplicationsPage;
