import { useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Tag,
  Gift,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  Percent,
  Banknote,
  CarFront,
  Building2,
  Store,
  AlertTriangle,
  Check,
  Ban,
  Filter,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  usePromotionStore,
  type Promotion,
  type PromotionStatus,
  type PromotionType,
} from "../../../store/promotionStore";

type StatusFilter = "all" | PromotionStatus;

function AdminPromotionManagementPage() {
  const promotions = usePromotionStore((state) => state.promotions);
  const approvePromotion = usePromotionStore((state) => state.approvePromotion);
  const rejectPromotion = usePromotionStore((state) => state.rejectPromotion);
  const togglePromotionStatus = usePromotionStore(
    (state) => state.togglePromotionStatus,
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(
    null,
  );

  const [approvalTarget, setApprovalTarget] = useState<Promotion | null>(null);

  const [rejectionTarget, setRejectionTarget] = useState<Promotion | null>(
    null,
  );

  const [rejectionReason, setRejectionReason] = useState("");

  const [refreshing, setRefreshing] = useState(false);

  const stats = useMemo(() => {
    return {
      total: promotions.length,
      pending: promotions.filter((item) => item.status === "pending").length,
      active: promotions.filter((item) => item.status === "active").length,
      inactive: promotions.filter((item) => item.status === "inactive").length,
      rejected: promotions.filter((item) => item.status === "rejected").length,
    };
  }, [promotions]);

  const filteredPromotions = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return promotions
      .filter((promotion) => {
        const matchesStatus =
          statusFilter === "all" || promotion.status === statusFilter;

        const matchesSearch =
          !search ||
          promotion.title.toLowerCase().includes(search) ||
          promotion.dealerName.toLowerCase().includes(search) ||
          promotion.carName?.toLowerCase().includes(search) ||
          promotion.description.toLowerCase().includes(search) ||
          promotion.id.toLowerCase().includes(search);

        return matchesStatus && matchesSearch;
      })
      .sort((a, b) => {
        const priority: Record<PromotionStatus, number> = {
          pending: 0,
          active: 1,
          inactive: 2,
          rejected: 3,
        };

        const statusDifference = priority[a.status] - priority[b.status];

        if (statusDifference !== 0) return statusDifference;

        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
  }, [promotions, searchTerm, statusFilter]);

  const formatDate = (date?: string) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (price?: number) => {
    if (price === undefined || price === null) return "N/A";

    return `৳${price.toLocaleString("en-BD")}`;
  };

  const getStatusStyle = (status: PromotionStatus) => {
    switch (status) {
      case "pending":
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "active":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "inactive":
        return "bg-slate-500/10 text-slate-500 border-slate-500/20";
      case "rejected":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-slate-500/10 text-slate-500";
    }
  };

  const getStatusLabel = (status: PromotionStatus) => {
    const labels: Record<PromotionStatus, string> = {
      pending: "Pending Review",
      active: "Active",
      inactive: "Inactive",
      rejected: "Rejected",
    };

    return labels[status];
  };

  const getPromotionTypeLabel = (type: PromotionType) => {
    const labels: Record<PromotionType, string> = {
      discount: "Discount",
      "special-price": "Special Price",
      emi: "EMI Offer",
      "free-accessories": "Free Accessories",
      exchange: "Exchange Offer",
      other: "Other Offer",
    };

    return labels[type];
  };

  const getDiscountText = (promotion: Promotion) => {
    if (
      promotion.discountValue !== undefined &&
      promotion.discountType === "percentage"
    ) {
      return `${promotion.discountValue}% OFF`;
    }

    if (
      promotion.discountValue !== undefined &&
      promotion.discountType === "amount"
    ) {
      return `${formatPrice(promotion.discountValue)} OFF`;
    }

    if (promotion.discountPercentage !== undefined) {
      return `${promotion.discountPercentage}% OFF`;
    }

    if (promotion.offerPrice !== undefined) {
      return `Offer Price: ${formatPrice(promotion.offerPrice)}`;
    }

    return getPromotionTypeLabel(promotion.type);
  };

  const handleRefresh = () => {
    setRefreshing(true);

    setTimeout(() => {
      setRefreshing(false);
      toast.success("Promotion list refreshed.");
    }, 500);
  };

  const handleApprove = () => {
    if (!approvalTarget) return;

    if (approvalTarget.status !== "pending") {
      toast.error("This promotion is no longer pending.");
      setApprovalTarget(null);
      return;
    }

    approvePromotion(approvalTarget.id);

    const updatedPromotion = usePromotionStore
      .getState()
      .promotions.find((item) => item.id === approvalTarget.id);

    if (updatedPromotion?.status === "active") {
      toast.success("Promotion approved successfully.");
    } else {
      toast.error("Unable to approve this promotion.");
    }

    setApprovalTarget(null);
  };

  const handleReject = () => {
    if (!rejectionTarget) return;

    const reason = rejectionReason.trim();

    if (!reason) {
      toast.error("Please enter a rejection reason.");
      return;
    }

    if (rejectionTarget.status !== "pending") {
      toast.error("This promotion is no longer pending.");
      setRejectionTarget(null);
      setRejectionReason("");
      return;
    }

    rejectPromotion(rejectionTarget.id, reason);

    const updatedPromotion = usePromotionStore
      .getState()
      .promotions.find((item) => item.id === rejectionTarget.id);

    if (updatedPromotion?.status === "rejected") {
      toast.success("Promotion rejected successfully.");
    } else {
      toast.error("Unable to reject this promotion.");
    }

    setRejectionTarget(null);
    setRejectionReason("");
  };

  const handleToggleStatus = (promotion: Promotion) => {
    if (promotion.status !== "active" && promotion.status !== "inactive") {
      return;
    }

    togglePromotionStatus(promotion.id);

    const updatedPromotion = usePromotionStore
      .getState()
      .promotions.find((item) => item.id === promotion.id);

    if (updatedPromotion?.status !== promotion.status) {
      toast.success(
        updatedPromotion?.status === "active"
          ? "Promotion activated successfully."
          : "Promotion deactivated successfully.",
      );
    } else {
      toast.error("Unable to update promotion status.");
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
  };

  const statCards = [
    {
      label: "Total Promotions",
      value: stats.total,
      icon: Tag,
      color: "text-blue-500",
      background: "bg-blue-500/10",
    },
    {
      label: "Pending Review",
      value: stats.pending,
      icon: Clock,
      color: "text-amber-500",
      background: "bg-amber-500/10",
    },
    {
      label: "Active Promotions",
      value: stats.active,
      icon: CheckCircle2,
      color: "text-emerald-500",
      background: "bg-emerald-500/10",
    },
    {
      label: "Inactive",
      value: stats.inactive,
      icon: Ban,
      color: "text-slate-500",
      background: "bg-slate-500/10",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      icon: XCircle,
      color: "text-red-500",
      background: "bg-red-500/10",
    },
  ];

  const statusFilters: { label: string; value: StatusFilter }[] = [
    { label: "All Promotions", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
    { label: "Rejected", value: "rejected" },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
              <Tag size={21} />
            </div>

            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Promotion Management
            </h1>
          </div>

          <p className="text-sm text-[var(--text-secondary)]">
            Review and manage dealer and showroom promotions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)] disabled:opacity-60"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {card.label}
                  </p>

                  <h3 className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
                    {card.value}
                  </h3>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.background} ${card.color}`}
                >
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and Filters */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search promotion, dealer, car or ID..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-10 pr-4 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter size={17} className="text-[var(--text-secondary)]" />

            {statusFilters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setStatusFilter(filter.value)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  statusFilter === filter.value
                    ? "bg-[var(--accent)] text-black"
                    : "border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Promotion Requests
          </h2>

          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Showing {filteredPromotions.length} of {promotions.length}{" "}
            promotions
          </p>
        </div>

        {(searchTerm || statusFilter !== "all") && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium text-[var(--accent)] hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Promotion List */}
      {filteredPromotions.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-hover)] text-[var(--text-secondary)]">
            <Tag size={25} />
          </div>

          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            No Promotions Found
          </h3>

          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            There are no promotions matching your search or filter.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPromotions.map((promotion) => (
            <div
              key={promotion.id}
              className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--accent)]/40"
            >
              <div className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center">
                {/* Promotion Image */}
                <div className="h-36 w-full shrink-0 overflow-hidden rounded-xl bg-[var(--surface-hover)] sm:h-40 lg:w-52">
                  {promotion.imageUrl ? (
                    <img
                      src={promotion.imageUrl}
                      alt={promotion.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[var(--text-secondary)]">
                      <Gift size={36} />
                    </div>
                  )}
                </div>

                {/* Promotion Information */}
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        promotion.status,
                      )}`}
                    >
                      {getStatusLabel(promotion.status)}
                    </span>

                    <span className="rounded-full bg-[var(--surface-hover)] px-3 py-1 text-xs text-[var(--text-secondary)]">
                      {getPromotionTypeLabel(promotion.type)}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[var(--text-primary)]">
                    {promotion.title}
                  </h3>

                  <p className="mt-1 line-clamp-2 text-sm text-[var(--text-secondary)]">
                    {promotion.description}
                  </p>

                  <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-[var(--text-secondary)] sm:grid-cols-2 xl:grid-cols-3">
                    <div className="flex items-center gap-2">
                      <Building2 size={15} />
                      <span>{promotion.dealerName}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <CarFront size={15} />
                      <span>{promotion.carName || "General Promotion"}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <CalendarDays size={15} />
                      <span>
                        {formatDate(promotion.startDate)} -{" "}
                        {formatDate(promotion.endDate)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <span className="text-sm font-bold text-[var(--accent)]">
                      {getDiscountText(promotion)}
                    </span>

                    {promotion.originalPrice !== undefined && (
                      <span className="text-xs text-[var(--text-secondary)]">
                        Original: {formatPrice(promotion.originalPrice)}
                      </span>
                    )}

                    {promotion.offerPrice !== undefined && (
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        Offer: {formatPrice(promotion.offerPrice)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 flex-wrap items-center gap-2 lg:w-44 lg:flex-col lg:items-stretch">
                  <button
                    type="button"
                    onClick={() => setSelectedPromotion(promotion)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)] lg:flex-none"
                  >
                    <Eye size={15} />
                    View Details
                  </button>

                  {promotion.status === "pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() => setApprovalTarget(promotion)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-600 lg:flex-none"
                      >
                        <Check size={15} />
                        Approve
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setRejectionTarget(promotion);
                          setRejectionReason("");
                        }}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-500/10 px-3 py-2.5 text-xs font-semibold text-red-500 transition hover:bg-red-500/20 lg:flex-none"
                      >
                        <XCircle size={15} />
                        Reject
                      </button>
                    </>
                  )}

                  {(promotion.status === "active" ||
                    promotion.status === "inactive") && (
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(promotion)}
                      className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
                        promotion.status === "active"
                          ? "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20"
                          : "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                      }`}
                    >
                      {promotion.status === "active" ? (
                        <>
                          <Ban size={15} />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={15} />
                          Activate
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Promotion Details Modal */}
      {selectedPromotion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPromotion(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] p-5">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  Promotion Details
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Review the complete promotion information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPromotion(null)}
                className="rounded-lg p-2 text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {selectedPromotion.imageUrl && (
                <img
                  src={selectedPromotion.imageUrl}
                  alt={selectedPromotion.title}
                  className="h-52 w-full rounded-xl object-cover"
                />
              )}

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                    selectedPromotion.status,
                  )}`}
                >
                  {getStatusLabel(selectedPromotion.status)}
                </span>

                <span className="rounded-full bg-[var(--surface-hover)] px-3 py-1 text-xs text-[var(--text-secondary)]">
                  {getPromotionTypeLabel(selectedPromotion.type)}
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-[var(--text-primary)]">
                  {selectedPromotion.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                  {selectedPromotion.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border)] p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <Store size={15} />
                    Dealer / Showroom
                  </div>

                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {selectedPromotion.dealerName}
                  </p>

                  <p className="mt-1 break-all text-xs text-[var(--text-secondary)]">
                    ID: {selectedPromotion.dealerId}
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border)] p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <CarFront size={15} />
                    Car Information
                  </div>

                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {selectedPromotion.carName || "General Promotion"}
                  </p>

                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {selectedPromotion.carType
                      ? `${selectedPromotion.carType.toUpperCase()} Car`
                      : "Not specified"}
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border)] p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <Percent size={15} />
                    Offer Information
                  </div>

                  <p className="text-sm font-semibold text-[var(--accent)]">
                    {getDiscountText(selectedPromotion)}
                  </p>

                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {selectedPromotion.originalPrice !== undefined
                      ? `Original: ${formatPrice(selectedPromotion.originalPrice)}`
                      : "Original price not specified"}
                  </p>

                  {selectedPromotion.offerPrice !== undefined && (
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Offer Price: {formatPrice(selectedPromotion.offerPrice)}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-[var(--border)] p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <Banknote size={15} />
                    Price
                  </div>

                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {selectedPromotion.carPrice !== undefined
                      ? formatPrice(selectedPromotion.carPrice)
                      : "Not specified"}
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border)] p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <CalendarDays size={15} />
                    Start Date
                  </div>

                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {formatDate(selectedPromotion.startDate)}
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border)] p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <CalendarDays size={15} />
                    End Date
                  </div>

                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {formatDate(selectedPromotion.endDate)}
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border)] p-4">
                  <p className="mb-2 text-xs text-[var(--text-secondary)]">
                    Created At
                  </p>

                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {formatDate(selectedPromotion.createdAt)}
                  </p>
                </div>

                <div className="rounded-xl border border-[var(--border)] p-4">
                  <p className="mb-2 text-xs text-[var(--text-secondary)]">
                    Last Updated
                  </p>

                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {formatDate(selectedPromotion.updatedAt)}
                  </p>
                </div>
              </div>

              {selectedPromotion.rejectionReason && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                  <p className="mb-2 text-sm font-semibold text-red-500">
                    Rejection Reason
                  </p>

                  <p className="text-sm text-[var(--text-secondary)]">
                    {selectedPromotion.rejectionReason}
                  </p>
                </div>
              )}

              {selectedPromotion.reviewedAt && (
                <p className="text-xs text-[var(--text-secondary)]">
                  Reviewed on: {formatDate(selectedPromotion.reviewedAt)}
                </p>
              )}

              {selectedPromotion.status === "pending" && (
                <div className="flex flex-wrap gap-3 border-t border-[var(--border)] pt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setApprovalTarget(selectedPromotion);
                      setSelectedPromotion(null);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
                  >
                    <Check size={17} />
                    Approve Promotion
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRejectionTarget(selectedPromotion);
                      setRejectionReason("");
                      setSelectedPromotion(null);
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-500/20"
                  >
                    <XCircle size={17} />
                    Reject Promotion
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Approve Confirmation Modal */}
      {approvalTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 size={25} />
            </div>

            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Approve Promotion?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
              Are you sure you want to approve{" "}
              <strong className="text-[var(--text-primary)]">
                {approvalTarget.title}
              </strong>
              ? Once approved, it can appear on the homepage when its promotion
              dates are valid.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setApprovalTarget(null)}
                className="flex-1 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleApprove}
                className="flex-1 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
              >
                Confirm Approval
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Confirmation Modal */}
      {rejectionTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500">
              <AlertTriangle size={25} />
            </div>

            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Reject Promotion?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
              Please provide a reason for rejecting{" "}
              <strong className="text-[var(--text-primary)]">
                {rejectionTarget.title}
              </strong>
              . The reason will be saved with the promotion.
            </p>

            <textarea
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              rows={4}
              placeholder="Enter rejection reason..."
              className="mt-4 w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent)]"
            />

            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              A rejection reason is required.
            </p>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setRejectionTarget(null);
                  setRejectionReason("");
                }}
                className="flex-1 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleReject}
                disabled={!rejectionReason.trim()}
                className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPromotionManagementPage;
