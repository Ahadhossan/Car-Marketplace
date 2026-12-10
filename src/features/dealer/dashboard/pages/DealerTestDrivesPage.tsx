import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock,
  MessageCircle,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useTestDriveStore } from "../../../../store/testDriveStore";

import type {
  CarTestDrive,
  TestDriveActor,
  TestDriveActorRole,
  TestDriveStatus,
} from "../../../../types/testDrive";

type StatusFilter = "all" | TestDriveStatus;
type ModalMode = "confirm" | "reject" | "cancel" | null;

const STATUS_FILTERS: { label: string; value: StatusFilter }[] = [
  { label: "All Requests", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Completed", value: "completed" },
  { label: "Rejected", value: "rejected" },
  { label: "Cancelled", value: "cancelled" },
];

const STATUS_STYLES: Record<TestDriveStatus, string> = {
  pending: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  confirmed: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  completed: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  rejected: "bg-red-500/10 text-red-600 border-red-500/20",
  cancelled: "bg-gray-500/10 text-gray-500 border-gray-500/20",
};

const formatDate = (value?: string) => {
  if (!value) return "Not scheduled";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const formatTime = (value?: string) => {
  if (!value) return "Not scheduled";

  const [hours, minutes] = value.split(":").map(Number);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return value;
  }

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return new Intl.DateTimeFormat("en-BD", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
};

const formatCreatedAt = (value: string) => {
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

function StatusBadge({ status }: { status: TestDriveStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
        STATUS_STYLES[status]
      }`}
    >
      {status}
    </span>
  );
}

function EmptyState({ filter }: { filter: StatusFilter }) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-14 text-center dark:border-white/10 dark:bg-white/[0.02]">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500 dark:bg-white/5 dark:text-gray-400">
        <CalendarDays size={25} />
      </div>

      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        No test drive requests found
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
        {filter === "all"
          ? "You haven't received any test drive requests yet. New customer requests will appear here."
          : `There are currently no ${filter} test drive requests.`}
      </p>
    </div>
  );
}

function ActionModal({
  mode,
  request,
  onClose,
  onConfirm,
  onReject,
  onCancel,
}: {
  mode: Exclude<ModalMode, null>;
  request: CarTestDrive;
  onClose: () => void;
  onConfirm: (date: string, time: string, message: string) => void;
  onReject: (reason: string) => void;
  onCancel: (reason: string) => void;
}) {
  const [scheduledDate, setScheduledDate] = useState(
    request.preferredDate || "",
  );
  const [scheduledTime, setScheduledTime] = useState(
    request.preferredTime || "",
  );
  const [message, setMessage] = useState("");
  const [reason, setReason] = useState("");

  const today = new Date().toLocaleDateString("en-CA");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (mode === "confirm") {
      if (!scheduledDate || !scheduledTime) {
        toast.error("Please select a scheduled date and time.");
        return;
      }

      if (scheduledDate < today) {
        toast.error("Scheduled date cannot be in the past.");
        return;
      }

      onConfirm(scheduledDate, scheduledTime, message.trim());
      return;
    }

    if (!reason.trim()) {
      toast.error(
        mode === "reject"
          ? "Please provide a rejection reason."
          : "Please provide a cancellation reason.",
      );
      return;
    }

    if (reason.trim().length > 1000) {
      toast.error("Reason cannot exceed 1000 characters.");
      return;
    }

    if (mode === "reject") {
      onReject(reason.trim());
    } else {
      onCancel(reason.trim());
    }
  };

  const title =
    mode === "confirm"
      ? "Confirm Test Drive"
      : mode === "reject"
        ? "Reject Test Drive Request"
        : "Cancel Test Drive";

  const description =
    mode === "confirm"
      ? "Choose a suitable date and time for the customer's test drive."
      : mode === "reject"
        ? "Please provide a reason for rejecting this request."
        : "Please provide a reason for cancelling this test drive.";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="my-auto w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#171717] sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {title}
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-white/10"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-5 rounded-xl bg-gray-50 p-3 dark:bg-white/5">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">
            {request.carTitle}
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Reference: {request.referenceNumber}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "confirm" ? (
            <>
              <div>
                <label
                  htmlFor="scheduledDate"
                  className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Scheduled Date
                </label>
                <input
                  id="scheduledDate"
                  type="date"
                  min={today}
                  value={scheduledDate}
                  onChange={(event) => setScheduledDate(event.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[var(--accent)] dark:border-white/10 dark:bg-[#202020] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="scheduledTime"
                  className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Scheduled Time
                </label>
                <input
                  id="scheduledTime"
                  type="time"
                  value={scheduledTime}
                  onChange={(event) => setScheduledTime(event.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[var(--accent)] dark:border-white/10 dark:bg-[#202020] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="confirmationMessage"
                  className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Message to Customer{" "}
                  <span className="font-normal text-gray-400">(Optional)</span>
                </label>
                <textarea
                  id="confirmationMessage"
                  rows={3}
                  maxLength={2000}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Add any instructions or additional information..."
                  className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[var(--accent)] dark:border-white/10 dark:bg-[#202020] dark:text-white"
                />
              </div>
            </>
          ) : (
            <div>
              <label
                htmlFor="requestReason"
                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                {mode === "reject" ? "Rejection Reason" : "Cancellation Reason"}
              </label>
              <textarea
                id="requestReason"
                rows={4}
                maxLength={1000}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required
                placeholder={
                  mode === "reject"
                    ? "Explain why this request cannot be accepted..."
                    : "Explain why this test drive is being cancelled..."
                }
                className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[var(--accent)] dark:border-white/10 dark:bg-[#202020] dark:text-white"
              />
              <p className="mt-1 text-right text-xs text-gray-400">
                {reason.length}/1000
              </p>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
            >
              Go Back
            </button>

            <button
              type="submit"
              className={`rounded-xl px-5 py-3 text-sm font-semibold text-white transition ${
                mode === "reject" || mode === "cancel"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-[var(--accent)] text-black hover:opacity-90"
              }`}
            >
              {mode === "confirm"
                ? "Confirm Test Drive"
                : mode === "reject"
                  ? "Reject Request"
                  : "Cancel Test Drive"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TestDriveCard({
  request,
  onAction,
}: {
  request: CarTestDrive;
  onAction: (mode: Exclude<ModalMode, null>, request: CarTestDrive) => void;
}) {
  const canConfirm = request.status === "pending";
  const canComplete = request.status === "confirmed";
  const canCancel = ["pending", "confirmed"].includes(request.status);

  const handleComplete = () => {
    onAction("confirm", request);
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:border-gray-300 dark:border-white/10 dark:bg-[#171717] dark:hover:border-white/20">
      <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row">
        <div className="h-44 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-white/5 sm:h-36 lg:w-48">
          {request.carImage ? (
            <img
              src={request.carImage}
              alt={request.carTitle}
              className="h-full w-full object-cover"
              loading="lazy"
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
                {request.carTitle}
              </h3>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Ref: {request.referenceNumber}
              </p>
            </div>

            <StatusBadge status={request.status} />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2 text-sm">
              <CalendarDays
                size={17}
                className="mt-0.5 shrink-0 text-gray-400"
              />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Customer Preferred Date
                </p>
                <p className="mt-0.5 font-medium text-gray-800 dark:text-gray-200">
                  {formatDate(request.preferredDate)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-sm">
              <Clock size={17} className="mt-0.5 shrink-0 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Preferred Time
                </p>
                <p className="mt-0.5 font-medium text-gray-800 dark:text-gray-200">
                  {formatTime(request.preferredTime)}
                </p>
              </div>
            </div>

            {request.scheduledDate && (
              <div className="flex items-start gap-2 text-sm">
                <CheckCircle2
                  size={17}
                  className="mt-0.5 shrink-0 text-emerald-500"
                />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Confirmed Date & Time
                  </p>
                  <p className="mt-0.5 font-medium text-gray-800 dark:text-gray-200">
                    {formatDate(request.scheduledDate)} ·{" "}
                    {formatTime(request.scheduledTime)}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-2 text-sm">
              <Clock size={17} className="mt-0.5 shrink-0 text-gray-400" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Requested On
                </p>
                <p className="mt-0.5 font-medium text-gray-800 dark:text-gray-200">
                  {formatCreatedAt(request.createdAt)}
                </p>
              </div>
            </div>
          </div>

          {request.message && (
            <div className="mt-4 rounded-xl bg-gray-50 p-3 dark:bg-white/5">
              <p className="mb-1 flex items-center gap-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                <MessageCircle size={14} />
                Customer Message
              </p>
              <p className="whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-400">
                {request.message}
              </p>
            </div>
          )}

          {request.dealerResponse?.message && (
            <div className="mt-3 rounded-xl bg-blue-500/5 p-3">
              <p className="mb-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                Your Response
              </p>
              <p className="whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-400">
                {request.dealerResponse.message}
              </p>
            </div>
          )}

          {request.cancellation?.reason && (
            <div className="mt-3 rounded-xl bg-red-500/5 p-3">
              <p className="mb-1 text-xs font-semibold text-red-600">
                Cancellation Reason
              </p>
              <p className="whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-400">
                {request.cancellation.reason}
              </p>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {canConfirm && (
              <>
                <button
                  type="button"
                  onClick={() => onAction("confirm", request)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-black transition hover:opacity-90"
                >
                  <CheckCircle2 size={15} />
                  Confirm Request
                </button>

                <button
                  type="button"
                  onClick={() => onAction("reject", request)}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-500/20 dark:hover:bg-red-500/10"
                >
                  <XCircle size={15} />
                  Reject
                </button>
              </>
            )}

            {canComplete && (
              <button
                type="button"
                onClick={() => onAction("cancel", request)}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
              >
                <CheckCircle2 size={15} />
                Mark Completed
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                onClick={() => onAction("cancel", request)}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
              >
                <X size={15} />
                Cancel
              </button>
            )}
          </div>

          {request.status === "completed" && (
            <p className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-600">
              <CheckCircle2 size={14} />
              This test drive has been completed.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function DealerTestDrivesPage() {
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const testDrives = useTestDriveStore((state) => state.testDrives);
  const confirmTestDrive = useTestDriveStore((state) => state.confirmTestDrive);
  const rejectTestDrive = useTestDriveStore((state) => state.rejectTestDrive);
  const cancelTestDrive = useTestDriveStore((state) => state.cancelTestDrive);
  const completeTestDrive = useTestDriveStore(
    (state) => state.completeTestDrive,
  );

  const [activeFilter, setActiveFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedRequest, setSelectedRequest] = useState<CarTestDrive | null>(
    null,
  );

  const actorRole: TestDriveActorRole =
    currentDealer?.registrationCategory === "registered-showroom"
      ? "showroom"
      : "dealer";

  const actor: TestDriveActor | null = currentDealer
    ? {
        id: currentDealer.id,
        name: currentDealer.businessName,
        role: actorRole,
      }
    : null;

  const dealerRequests = useMemo(() => {
    if (!currentDealer) return [];

    return testDrives
      .filter((request) => request.dealerId === currentDealer.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [testDrives, currentDealer]);

  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return dealerRequests.filter((request) => {
      const matchesStatus =
        activeFilter === "all" || request.status === activeFilter;

      const matchesSearch =
        !query ||
        [
          request.referenceNumber,
          request.carTitle,
          request.customerName,
          request.customerEmail,
          request.customerPhone,
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));

      return matchesStatus && matchesSearch;
    });
  }, [dealerRequests, activeFilter, searchQuery]);

  const counts = useMemo(() => {
    return {
      all: dealerRequests.length,
      pending: dealerRequests.filter((item) => item.status === "pending")
        .length,
      confirmed: dealerRequests.filter((item) => item.status === "confirmed")
        .length,
      completed: dealerRequests.filter((item) => item.status === "completed")
        .length,
      rejected: dealerRequests.filter((item) => item.status === "rejected")
        .length,
      cancelled: dealerRequests.filter((item) => item.status === "cancelled")
        .length,
    };
  }, [dealerRequests]);

  const openAction = (
    mode: Exclude<ModalMode, null>,
    request: CarTestDrive,
  ) => {
    setSelectedRequest(request);
    setModalMode(mode);
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedRequest(null);
  };

  const handleConfirm = (date: string, time: string, message: string) => {
    if (!actor || !selectedRequest) return;

    const success = confirmTestDrive(
      selectedRequest.id,
      actor,
      date,
      time,
      message || undefined,
    );

    if (success) {
      toast.success("Test drive request confirmed.");
      closeModal();
    } else {
      toast.error("Unable to confirm this request. It may have changed.");
    }
  };

  const handleReject = (reason: string) => {
    if (!actor || !selectedRequest) return;

    const success = rejectTestDrive(selectedRequest.id, actor, reason);

    if (success) {
      toast.success("Test drive request rejected.");
      closeModal();
    } else {
      toast.error("Unable to reject this request. It may have changed.");
    }
  };

  const handleCancel = (reason: string) => {
    if (!actor || !selectedRequest) return;

    // The store's cancellation action is intended for pending/confirmed
    // requests. Completed requests must use completeTestDrive instead.
    if (selectedRequest.status === "confirmed") {
      const success = completeTestDrive(selectedRequest.id, actor);

      if (success) {
        toast.success("Test drive marked as completed.");
        closeModal();
      } else {
        toast.error("Unable to complete this test drive.");
      }

      return;
    }

    const success = cancelTestDrive(selectedRequest.id, actor, reason);

    if (success) {
      toast.success("Test drive request cancelled.");
      closeModal();
    } else {
      toast.error("Unable to cancel this request. It may have changed.");
    }
  };

  if (!currentDealer) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-white/10 dark:bg-[#171717]">
          <ShieldCheck size={38} className="mx-auto mb-4 text-gray-400" />
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Dealer Login Required
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Please log in with your dealer account to manage test drive
            requests.
          </p>
          <Link
            to="/customer/login"
            state={{ accountType: "dealer" }}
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
      {/* Page Header */}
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
            Test Drive Requests
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Manage customer test drive requests for your listed vehicles.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#171717]">
          <CalendarDays size={19} className="text-[var(--accent)]" />
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Total Requests
            </p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {counts.all}
            </p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          {
            label: "Pending",
            count: counts.pending,
            color: "text-amber-600",
            bg: "bg-amber-500/10",
            icon: Clock,
          },
          {
            label: "Confirmed",
            count: counts.confirmed,
            color: "text-blue-600",
            bg: "bg-blue-500/10",
            icon: CheckCircle2,
          },
          {
            label: "Completed",
            count: counts.completed,
            color: "text-emerald-600",
            bg: "bg-emerald-500/10",
            icon: ShieldCheck,
          },
          {
            label: "Rejected",
            count: counts.rejected,
            color: "text-red-600",
            bg: "bg-red-500/10",
            icon: XCircle,
          },
          {
            label: "Cancelled",
            count: counts.cancelled,
            color: "text-gray-500",
            bg: "bg-gray-500/10",
            icon: X,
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

      {/* Search and Filters */}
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

      {/* Request List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {activeFilter === "all"
              ? "All Requests"
              : `${activeFilter.charAt(0).toUpperCase()}${activeFilter.slice(1)} Requests`}
          </h2>

          <p className="text-xs text-gray-500 dark:text-gray-400">
            {filteredRequests.length}{" "}
            {filteredRequests.length === 1 ? "request" : "requests"}
          </p>
        </div>

        {filteredRequests.length === 0 ? (
          <EmptyState filter={activeFilter} />
        ) : (
          filteredRequests.map((request) => (
            <TestDriveCard
              key={request.id}
              request={request}
              onAction={openAction}
            />
          ))
        )}
      </div>

      {/* Customer Contact Information */}
      {/*
        Customer email and phone are available in each request record.
        They are displayed in the dedicated contact section below each card.
      */}

      {modalMode && selectedRequest && (
        <ActionModal
          mode={modalMode}
          request={selectedRequest}
          onClose={closeModal}
          onConfirm={handleConfirm}
          onReject={handleReject}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
}
