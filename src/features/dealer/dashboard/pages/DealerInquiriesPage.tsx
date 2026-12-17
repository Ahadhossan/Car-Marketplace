import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CarFront,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  UserRound,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useInquiryStore } from "../../../../store/inquiryStore";

import type { CarInquiry, InquiryStatus } from "../../../../types/inquiry";

type InquiryActorRole = "customer" | "dealer" | "showroom" | "admin";

interface InquiryActor {
  id: string;
  name: string;
  role: InquiryActorRole;
}

type StatusFilter = "all" | InquiryStatus;
type ModalMode = "respond" | "close" | null;

const STATUS_FILTERS: { label: string; value: StatusFilter }[] = [
  { label: "All Inquiries", value: "all" },
  { label: "New", value: "new" },
  { label: "Contacted", value: "contacted" },
  { label: "Follow-up", value: "follow-up" },
  { label: "Resolved", value: "resolved" },
  { label: "Closed", value: "closed" },
];

const STATUS_STYLES: Record<InquiryStatus, string> = {
  new: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  contacted: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  "follow-up": "bg-purple-500/10 text-purple-600 border-purple-500/20",
  resolved: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  closed: "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

const formatDateTime = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(price);

function StatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {status === "follow-up"
        ? "Follow-up"
        : status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function EmptyState({ filter }: { filter: StatusFilter }) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-14 text-center dark:border-white/10 dark:bg-white/[0.02]">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500 dark:bg-white/5 dark:text-gray-400">
        <MessageCircle size={25} />
      </div>

      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        No inquiries found
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
        {filter === "all"
          ? "You haven't received any customer inquiries yet. New inquiries will appear here."
          : `There are currently no ${filter} inquiries.`}
      </p>
    </div>
  );
}

function InquiryActionModal({
  mode,
  inquiry,
  onClose,
  onRespond,
  onConfirmClose,
}: {
  mode: Exclude<ModalMode, null>;
  inquiry: CarInquiry;
  onClose: () => void;
  onRespond: (message: string) => void;
  onConfirmClose: () => void;
}) {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) return;

    if (mode === "respond") {
      const trimmedMessage = message.trim();

      if (!trimmedMessage) {
        toast.error("Please enter a response message.");
        return;
      }

      if (trimmedMessage.length > 3000) {
        toast.error("Response cannot exceed 3000 characters.");
        return;
      }

      setIsSubmitting(true);

      try {
        onRespond(trimmedMessage);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setIsSubmitting(true);

      try {
        onConfirmClose();
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        className="my-auto w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#171717] sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="inquiry-modal-title"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2
              id="inquiry-modal-title"
              className="text-xl font-bold text-gray-900 dark:text-white"
            >
              {mode === "respond" ? "Respond to Inquiry" : "Close Inquiry"}
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {mode === "respond"
                ? "Write a message to the customer about their inquiry."
                : "Are you sure you want to close this inquiry?"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-white/10"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-5 rounded-xl bg-gray-50 p-3 dark:bg-white/5">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            {inquiry.carTitle}
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Reference: {inquiry.referenceNumber}
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Customer: {inquiry.customerName}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "respond" ? (
            <div>
              <label
                htmlFor="inquiryResponse"
                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Your Response
              </label>

              <textarea
                id="inquiryResponse"
                rows={5}
                maxLength={3000}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Write your response to the customer..."
                required
                disabled={isSubmitting}
                className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[var(--accent)] disabled:opacity-60 dark:border-white/10 dark:bg-[#202020] dark:text-white"
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {message.length}/3000
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Closing this inquiry will prevent further dealer responses. This
                action cannot be reversed from the current workflow.
              </p>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
            >
              Go Back
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                mode === "close"
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-[var(--accent)] text-black hover:opacity-90"
              }`}
            >
              {isSubmitting
                ? "Please wait..."
                : mode === "respond"
                  ? "Send Response"
                  : "Close Inquiry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function InquiryCard({
  inquiry,
  onAction,
  onStatusChange,
}: {
  inquiry: CarInquiry;
  onAction: (mode: Exclude<ModalMode, null>, inquiry: CarInquiry) => void;
  onStatusChange: (inquiry: CarInquiry, status: InquiryStatus) => void;
}) {
  const canRespond = ["new", "contacted", "follow-up"].includes(inquiry.status);

  const canFollowUp =
    inquiry.status === "contacted" || inquiry.status === "follow-up";

  const canResolve =
    inquiry.status === "contacted" || inquiry.status === "follow-up";

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:border-gray-300 dark:border-white/10 dark:bg-[#171717] dark:hover:border-white/20">
      <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row">
        <div className="h-44 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-white/5 sm:h-36 lg:w-48">
          {inquiry.carImage ? (
            <img
              src={inquiry.carImage}
              alt={inquiry.carTitle}
              className="h-full w-full object-cover"
              loading="lazy"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">
              <CarFront size={42} />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                {inquiry.carTitle}
              </h3>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Ref: {inquiry.referenceNumber}
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-800 dark:text-gray-200">
                {formatPrice(inquiry.carPrice)}
              </p>
            </div>

            <StatusBadge status={inquiry.status} />
          </div>

          <div className="mt-4 rounded-xl bg-gray-50 p-3 dark:bg-white/5">
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
              <UserRound size={15} />
              Customer Information
            </p>

            <p className="text-sm font-semibold text-gray-900 dark:text-white">
              {inquiry.customerName}
            </p>

            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-4">
              <a
                href={`tel:${inquiry.customerPhone}`}
                className="inline-flex items-center gap-2 text-xs text-gray-600 transition hover:text-[var(--accent)] dark:text-gray-400"
              >
                <Phone size={14} />
                {inquiry.customerPhone}
              </a>

              <a
                href={`mailto:${inquiry.customerEmail}`}
                className="inline-flex items-center gap-2 break-all text-xs text-gray-600 transition hover:text-[var(--accent)] dark:text-gray-400"
              >
                <Mail size={14} />
                {inquiry.customerEmail}
              </a>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2 text-sm">
              <Clock size={17} className="mt-0.5 shrink-0 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Received On
                </p>
                <p className="mt-0.5 font-medium text-gray-800 dark:text-gray-200">
                  {formatDateTime(inquiry.createdAt)}
                </p>
              </div>
            </div>

            {inquiry.respondedAt && (
              <div className="flex items-start gap-2 text-sm">
                <CheckCircle2
                  size={17}
                  className="mt-0.5 shrink-0 text-emerald-500"
                />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Last Response
                  </p>
                  <p className="mt-0.5 font-medium text-gray-800 dark:text-gray-200">
                    {formatDateTime(inquiry.respondedAt)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {inquiry.subject && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                Subject
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-800 dark:text-gray-200">
                {inquiry.subject}
              </p>
            </div>
          )}

          <div className="mt-4 rounded-xl border border-gray-200 p-3 dark:border-white/10">
            <p className="mb-1 flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
              <MessageCircle size={14} />
              Customer Message
            </p>

            <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-600 dark:text-gray-400">
              {inquiry.message}
            </p>
          </div>

          {inquiry.dealerResponse && (
            <div className="mt-3 rounded-xl bg-blue-500/5 p-3">
              <p className="mb-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                Your Response
              </p>

              <p className="whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-400">
                {inquiry.dealerResponse.message}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                Responded by {inquiry.dealerResponse.respondedByName} ·{" "}
                {formatDateTime(inquiry.dealerResponse.respondedAt)}
              </p>
            </div>
          )}

          {inquiry.closedAt && (
            <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
              Closed on: {formatDateTime(inquiry.closedAt)}
            </p>
          )}

          {inquiry.status === "closed" ? (
            <p className="mt-4 flex items-center gap-2 text-xs font-medium text-gray-500">
              <XCircle size={14} />
              This inquiry has been closed.
            </p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {canRespond && (
                <button
                  type="button"
                  onClick={() => onAction("respond", inquiry)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-black transition hover:opacity-90"
                >
                  <MessageCircle size={15} />
                  {inquiry.dealerResponse ? "Update Response" : "Respond"}
                </button>
              )}

              {canFollowUp && inquiry.status !== "follow-up" && (
                <button
                  type="button"
                  onClick={() => onStatusChange(inquiry, "follow-up")}
                  className="inline-flex items-center gap-2 rounded-lg border border-purple-200 px-4 py-2.5 text-xs font-semibold text-purple-600 transition hover:bg-purple-50 dark:border-purple-500/20 dark:hover:bg-purple-500/10"
                >
                  <Clock size={15} />
                  Mark Follow-up
                </button>
              )}

              {canResolve && (
                <button
                  type="button"
                  onClick={() => onStatusChange(inquiry, "resolved")}
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-50 dark:border-emerald-500/20 dark:hover:bg-emerald-500/10"
                >
                  <CheckCircle2 size={15} />
                  Mark Resolved
                </button>
              )}

              <button
                type="button"
                onClick={() => onAction("close", inquiry)}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-500/20 dark:hover:bg-red-500/10"
              >
                <X size={15} />
                Close Inquiry
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function DealerInquiriesPage() {
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);
  const isAuthenticated = useDealerAuthStore((state) => state.isAuthenticated);

  const inquiries = useInquiryStore((state) => state.inquiries);
  const getInquiriesByDealerId = useInquiryStore(
    (state) => state.getInquiriesByDealerId,
  );
  const respondToInquiry = useInquiryStore((state) => state.respondToInquiry);
  const updateInquiryStatus = useInquiryStore(
    (state) => state.updateInquiryStatus,
  );
  const closeInquiry = useInquiryStore((state) => state.closeInquiry);

  const [activeFilter, setActiveFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedInquiry, setSelectedInquiry] = useState<CarInquiry | null>(
    null,
  );

  const hasValidDealerSession = Boolean(currentDealer && isAuthenticated());

  const actorRole: InquiryActorRole =
    currentDealer?.registrationCategory === "registered-showroom"
      ? "showroom"
      : "dealer";

  const actor: InquiryActor | null =
    hasValidDealerSession && currentDealer
      ? {
          id: currentDealer.id,
          name: currentDealer.businessName,
          role: actorRole,
        }
      : null;

  const dealerInquiries = useMemo(() => {
    if (!currentDealer || !hasValidDealerSession) return [];

    return getInquiriesByDealerId(currentDealer.id).sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [inquiries, currentDealer, hasValidDealerSession, getInquiriesByDealerId]);

  const filteredInquiries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return dealerInquiries.filter((inquiry) => {
      const matchesStatus =
        activeFilter === "all" || inquiry.status === activeFilter;

      const searchableValues = [
        inquiry.referenceNumber,
        inquiry.carTitle,
        inquiry.customerName,
        inquiry.customerEmail,
        inquiry.customerPhone,
        inquiry.subject || "",
        inquiry.message,
      ];

      const matchesSearch =
        !query ||
        searchableValues.some((value) => value.toLowerCase().includes(query));

      return matchesStatus && matchesSearch;
    });
  }, [dealerInquiries, activeFilter, searchQuery]);

  const counts = useMemo(() => {
    return {
      all: dealerInquiries.length,
      new: dealerInquiries.filter((item) => item.status === "new").length,
      contacted: dealerInquiries.filter((item) => item.status === "contacted")
        .length,
      "follow-up": dealerInquiries.filter((item) => item.status === "follow-up")
        .length,
      resolved: dealerInquiries.filter((item) => item.status === "resolved")
        .length,
      closed: dealerInquiries.filter((item) => item.status === "closed").length,
    };
  }, [dealerInquiries]);

  const openAction = (mode: Exclude<ModalMode, null>, inquiry: CarInquiry) => {
    if (!hasValidDealerSession) {
      toast.error("Your dealer session is no longer valid.");
      return;
    }

    setSelectedInquiry(inquiry);
    setModalMode(mode);
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedInquiry(null);
  };

  const isOwnedInquiry = (inquiry: CarInquiry) => {
    return Boolean(
      currentDealer &&
      hasValidDealerSession &&
      inquiry.dealerId === currentDealer.id &&
      getInquiriesByDealerId(currentDealer.id).some(
        (item) => item.id === inquiry.id,
      ),
    );
  };

  const handleRespond = (message: string) => {
    if (!actor || !selectedInquiry || !isOwnedInquiry(selectedInquiry)) {
      toast.error("You no longer have access to this inquiry.");
      closeModal();
      return;
    }

    const success = respondToInquiry(selectedInquiry.id, actor, message);

    if (success) {
      toast.success("Your response has been sent.");
      closeModal();
    } else {
      toast.error("Unable to send response. This inquiry may have changed.");
    }
  };

  const handleStatusChange = (inquiry: CarInquiry, status: InquiryStatus) => {
    if (!actor || !isOwnedInquiry(inquiry)) {
      toast.error("You no longer have access to this inquiry.");
      return;
    }

    const success = updateInquiryStatus(inquiry.id, actor, status);

    if (success) {
      toast.success(
        status === "follow-up"
          ? "Inquiry marked for follow-up."
          : "Inquiry marked as resolved.",
      );
    } else {
      toast.error(
        "Unable to update inquiry status. Please check its current status.",
      );
    }
  };

  const handleCloseInquiry = () => {
    if (!actor || !selectedInquiry || !isOwnedInquiry(selectedInquiry)) {
      toast.error("You no longer have access to this inquiry.");
      closeModal();
      return;
    }

    const success = closeInquiry(selectedInquiry.id, actor);

    if (success) {
      toast.success("Inquiry closed successfully.");
      closeModal();
    } else {
      toast.error("Unable to close this inquiry. It may have already changed.");
    }
  };

  if (!hasValidDealerSession || !currentDealer) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-white/10 dark:bg-[#171717]">
          <ShieldCheck size={38} className="mx-auto mb-4 text-gray-400" />

          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Dealer Login Required
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Please log in with your dealer account to manage customer inquiries.
          </p>

          <Link
            to="/dealer/login"
            className="mt-6 inline-flex rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-black transition hover:opacity-90"
          >
            Dealer Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/dealer/dashboard"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
            Customer Inquiries
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Manage customer questions and respond to inquiries about your listed
            vehicles.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#171717]">
          <MessageCircle size={19} className="text-[var(--accent)]" />

          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Total Inquiries
            </p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {counts.all}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          {
            label: "New",
            count: counts.new,
            color: "text-amber-600",
            bg: "bg-amber-500/10",
            icon: MessageCircle,
          },
          {
            label: "Contacted",
            count: counts.contacted,
            color: "text-blue-600",
            bg: "bg-blue-500/10",
            icon: CheckCircle2,
          },
          {
            label: "Follow-up",
            count: counts["follow-up"],
            color: "text-purple-600",
            bg: "bg-purple-500/10",
            icon: Clock,
          },
          {
            label: "Resolved",
            count: counts.resolved,
            color: "text-emerald-600",
            bg: "bg-emerald-500/10",
            icon: ShieldCheck,
          },
          {
            label: "Closed",
            count: counts.closed,
            color: "text-gray-500",
            bg: "bg-gray-500/10",
            icon: XCircle,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#171717]"
            >
              <div
                className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${item.bg} ${item.color}`}
              >
                <Icon size={18} />
              </div>

              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {item.count}
              </p>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {item.label}
              </p>
            </div>
          );
        })}
      </div>

      <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#171717] sm:p-5">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by car, customer, phone or reference..."
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-900 outline-none transition focus:border-[var(--accent)] dark:border-white/10 dark:bg-white/[0.03] dark:text-white"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                activeFilter === filter.value
                  ? "bg-[var(--accent)] text-black"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10"
              }`}
            >
              {filter.label}
              <span className="ml-2 opacity-70">{counts[filter.value]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {activeFilter === "all"
              ? "All Inquiries"
              : `${activeFilter.charAt(0).toUpperCase()}${activeFilter.slice(1)} Inquiries`}
          </h2>

          <p className="text-xs text-gray-500 dark:text-gray-400">
            {filteredInquiries.length}{" "}
            {filteredInquiries.length === 1 ? "inquiry" : "inquiries"}
          </p>
        </div>

        {filteredInquiries.length === 0 ? (
          <EmptyState filter={activeFilter} />
        ) : (
          filteredInquiries.map((inquiry) => (
            <InquiryCard
              key={inquiry.id}
              inquiry={inquiry}
              onAction={openAction}
              onStatusChange={handleStatusChange}
            />
          ))
        )}
      </div>

      {modalMode && selectedInquiry && (
        <InquiryActionModal
          mode={modalMode}
          inquiry={selectedInquiry}
          onClose={closeModal}
          onRespond={handleRespond}
          onConfirmClose={handleCloseInquiry}
        />
      )}
    </div>
  );
}
