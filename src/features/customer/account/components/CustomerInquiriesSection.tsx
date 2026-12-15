import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  MessageCircle,
  CarFront,
  CalendarDays,
  ArrowRight,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Send,
  UserRound,
  Hash,
  ChevronDown,
  ChevronUp,
  Inbox,
  Search,
  SlidersHorizontal,
  MessageSquareText,
  ExternalLink,
} from "lucide-react";

import { useCustomerAuthStore } from "../../../../store/customerAuthStore";
import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useInquiryStore } from "../../../../store/inquiryStore";
import type { CarInquiry, InquiryStatus } from "../../../../types/inquiry";

type FilterType = "all" | InquiryStatus;

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Dhaka",
  });
}

const formatPrice = (price: number) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

function getStatusDetails(status: InquiryStatus) {
  const details = {
    new: {
      label: "New",
      className: "border-blue-500/20 bg-blue-500/10 text-blue-500",
      dotClass: "bg-blue-500",
      icon: AlertCircle,
    },
    contacted: {
      label: "Contacted",
      className: "border-purple-500/20 bg-purple-500/10 text-purple-500",
      dotClass: "bg-purple-500",
      icon: MessageCircle,
    },
    "follow-up": {
      label: "Follow-up",
      className: "border-yellow-500/20 bg-yellow-500/10 text-yellow-600",
      dotClass: "bg-yellow-500",
      icon: Clock3,
    },
    resolved: {
      label: "Resolved",
      className: "border-green-500/20 bg-green-500/10 text-green-600",
      dotClass: "bg-green-500",
      icon: CheckCircle2,
    },
    closed: {
      label: "Closed",
      className: "border-gray-500/20 bg-gray-500/10 text-gray-500",
      dotClass: "bg-gray-500",
      icon: XCircle,
    },
  };

  return details[status];
}

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: number;
  description: string;
  icon: typeof MessageCircle;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted)]">{title}</p>

          <p className="mt-2 text-2xl font-bold text-[var(--text)]">{value}</p>

          <p className="mt-1 text-xs text-[var(--muted)]">{description}</p>
        </div>

        <div className={`rounded-lg p-3 ${iconClass}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function InquiryCard({ inquiry }: { inquiry: CarInquiry }) {
  const [expanded, setExpanded] = useState(false);

  const status = getStatusDetails(inquiry.status);

  return (
    <article className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--muted)]">
                <Hash size={13} />
                {inquiry.referenceNumber}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${status.className}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`}
                />
                {status.label}
              </span>
            </div>

            <h3 className="text-lg font-bold text-[var(--text)]">
              {inquiry.carTitle}
            </h3>

            <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--muted)]">
              <CalendarDays size={13} />
              Submitted {formatDate(inquiry.createdAt)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((previous) => !previous)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-secondary)]"
          >
            {expanded ? "Less Details" : "View Details"}

            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </div>

        {/* Vehicle information */}
        <div className="mt-4 flex flex-col gap-4 rounded-lg bg-[var(--surface-secondary)] p-3 sm:flex-row sm:items-center">
          <div className="h-32 w-full shrink-0 overflow-hidden rounded-lg bg-[var(--surface)] sm:h-24 sm:w-36">
            {inquiry.carImage ? (
              <img
                src={inquiry.carImage}
                alt={inquiry.carTitle}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <CarFront size={36} className="text-[var(--muted)]" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs text-[var(--muted)]">Inquiry sent to</p>

            <p className="mt-1 truncate text-sm font-bold text-[var(--text)]">
              {inquiry.dealerName}
            </p>

            {inquiry.subject && (
              <p className="mt-2 line-clamp-1 text-xs text-[var(--muted)]">
                Subject: {inquiry.subject}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Link
                to={`/new-cars/${inquiry.carSlug}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                View Car
                <ExternalLink size={13} />
              </Link>

              <span className="text-xs text-[var(--muted)]">
                {formatPrice(inquiry.carPrice)}
              </span>
            </div>
          </div>

          <div className="hidden h-12 w-px bg-[var(--border)] sm:block" />

          <div className="shrink-0 sm:text-right">
            <p className="text-xs text-[var(--muted)]">Last updated</p>

            <p className="mt-1 text-xs font-semibold text-[var(--text)]">
              {formatDate(inquiry.updatedAt)}
            </p>
          </div>
        </div>

        {/* Expanded inquiry details */}
        {expanded && (
          <div className="mt-5 space-y-5 border-t border-[var(--border)] pt-5">
            {/* Customer message */}
            <div>
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--text)]">
                <MessageSquareText size={17} className="text-[var(--accent)]" />
                Your Inquiry Message
              </h4>

              <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
                {inquiry.subject && (
                  <p className="mb-2 text-sm font-semibold text-[var(--text)]">
                    {inquiry.subject}
                  </p>
                )}

                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[var(--muted)]">
                  {inquiry.message}
                </p>
              </div>
            </div>

            {/* Dealer response */}
            <div>
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--text)]">
                <Send size={17} className="text-[var(--accent)]" />
                Dealer Response
              </h4>

              {inquiry.dealerResponse ? (
                <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[var(--text)]">
                        {inquiry.dealerResponse.respondedByName}
                      </p>

                      <p className="mt-0.5 text-xs text-[var(--muted)]">
                        Dealer representative
                      </p>
                    </div>

                    <span className="rounded-lg bg-green-500/10 px-2.5 py-1.5 text-xs text-green-600">
                      Responded {formatDate(inquiry.dealerResponse.respondedAt)}
                    </span>
                  </div>

                  <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-[var(--muted)]">
                    {inquiry.dealerResponse.message}
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-3 rounded-lg border border-dashed border-[var(--border)] p-4">
                  <Clock3
                    size={19}
                    className="mt-0.5 shrink-0 text-yellow-500"
                  />

                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">
                      Waiting for dealer response
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                      The dealer has not responded yet. Please check back later.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Dealer and reference information */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-[var(--border)] p-4">
                <p className="text-xs text-[var(--muted)]">Dealer</p>

                <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                  <UserRound size={15} className="text-[var(--accent)]" />
                  {inquiry.dealerName}
                </p>
              </div>

              <div className="rounded-lg border border-[var(--border)] p-4">
                <p className="text-xs text-[var(--muted)]">Inquiry Reference</p>

                <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                  <Hash size={15} className="text-[var(--accent)]" />
                  {inquiry.referenceNumber}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {inquiry.dealerResponse && (
        <div className="flex items-center gap-2 border-t border-green-500/15 bg-green-500/5 px-4 py-3 text-xs font-medium text-green-600">
          <CheckCircle2 size={15} />
          Dealer has responded to this inquiry
        </div>
      )}
    </article>
  );
}

function CustomerInquiriesSection() {
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const isCustomerAuthenticated = useCustomerAuthStore((state) =>
    state.isAuthenticated(),
  );

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  // Subscribe to the store array for reactive updates.
  const inquiries = useInquiryStore((state) => state.inquiries);

  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const customerId = currentCustomer?.id;

  const hasValidCustomerSession =
    Boolean(currentCustomer) &&
    Boolean(customerId) &&
    isCustomerAuthenticated &&
    !currentDealer;

  // Only retrieve inquiries belonging to the authenticated customer.
  // The store getter applies the same ownership rule.
  const myInquiries = useMemo(() => {
    if (!hasValidCustomerSession || !customerId) {
      return [];
    }

    return useInquiryStore
      .getState()
      .getInquiriesByCustomerId(customerId)
      .filter((inquiry) => inquiry.customerId === customerId);
  }, [inquiries, customerId, hasValidCustomerSession]);

  // Latest inquiries appear first.
  const sortedInquiries = useMemo(
    () =>
      [...myInquiries].sort((a, b) => {
        const firstDate = new Date(a.createdAt).getTime();
        const secondDate = new Date(b.createdAt).getTime();

        return (
          (Number.isFinite(secondDate) ? secondDate : 0) -
          (Number.isFinite(firstDate) ? firstDate : 0)
        );
      }),
    [myInquiries],
  );

  // Apply status and search filters.
  const filteredInquiries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return sortedInquiries.filter((inquiry) => {
      const matchesFilter =
        activeFilter === "all" || inquiry.status === activeFilter;

      const matchesSearch =
        !query ||
        inquiry.referenceNumber.toLowerCase().includes(query) ||
        inquiry.carTitle.toLowerCase().includes(query) ||
        inquiry.dealerName.toLowerCase().includes(query) ||
        (inquiry.subject ?? "").toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [sortedInquiries, activeFilter, searchQuery]);

  // Never expose customer inquiry data to guests or dealer sessions.
  if (!hasValidCustomerSession) {
    return null;
  }

  const responseCount = sortedInquiries.filter((inquiry) =>
    Boolean(inquiry.dealerResponse),
  ).length;

  const pendingCount = sortedInquiries.filter((inquiry) =>
    ["new", "contacted", "follow-up"].includes(inquiry.status),
  ).length;

  const filters: { label: string; value: FilterType }[] = [
    { label: "All Inquiries", value: "all" },
    { label: "New", value: "new" },
    { label: "Contacted", value: "contacted" },
    { label: "Follow-up", value: "follow-up" },
    { label: "Resolved", value: "resolved" },
    { label: "Closed", value: "closed" },
  ];

  return (
    <section>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-[var(--text)]">My Inquiries</h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Track your car inquiries, dealer updates and conversations.
          </p>
        </div>

        <Link
          to="/new-cars"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] hover:opacity-90"
        >
          Explore New Cars
          <ArrowRight size={17} />
        </Link>
      </div>

      {/* Inquiry summary */}
      <div className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          title="Total Inquiries"
          value={sortedInquiries.length}
          description="All your submitted inquiries"
          icon={MessageCircle}
          iconClass="bg-[var(--accent)]/10 text-[var(--accent)]"
        />

        <SummaryCard
          title="Awaiting Progress"
          value={pendingCount}
          description="Inquiries still being processed"
          icon={Clock3}
          iconClass="bg-yellow-500/10 text-yellow-500"
        />

        <SummaryCard
          title="Dealer Responses"
          value={responseCount}
          description="Inquiries with dealer replies"
          icon={CheckCircle2}
          iconClass="bg-green-500/10 text-green-500"
        />
      </div>

      {/* Inquiry history */}
      <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h3 className="text-lg font-bold text-[var(--text)]">
                Inquiry History
              </h3>

              <p className="mt-1 text-sm text-[var(--muted)]">
                {sortedInquiries.length} total{" "}
                {sortedInquiries.length === 1 ? "inquiry" : "inquiries"}
              </p>
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />

              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search inquiries..."
                aria-label="Search inquiries"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-3 pl-11 pr-4 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          {/* Status filters */}
          <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1">
            <SlidersHorizontal
              size={17}
              className="mr-1 shrink-0 text-[var(--muted)]"
            />

            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                aria-pressed={activeFilter === filter.value}
                className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold ${
                  activeFilter === filter.value
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border border-[var(--border)] text-[var(--muted)] hover:bg-[var(--surface-secondary)]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {filteredInquiries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border)] px-5 py-12 text-center">
              <Inbox size={30} className="mx-auto mb-4 text-[var(--muted)]" />

              <h3 className="text-lg font-bold text-[var(--text)]">
                {sortedInquiries.length === 0
                  ? "No inquiries yet"
                  : "No matching inquiries"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
                {sortedInquiries.length === 0
                  ? "When you send an inquiry about a car, it will appear here."
                  : "Try changing your search or selecting another status filter."}
              </p>

              {sortedInquiries.length === 0 ? (
                <Link
                  to="/new-cars"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)]"
                >
                  Browse New Cars
                  <ArrowRight size={16} />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveFilter("all");
                  }}
                  className="mt-5 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)]"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            filteredInquiries.map((inquiry) => (
              <InquiryCard key={inquiry.id} inquiry={inquiry} />
            ))
          )}
        </div>

        {filteredInquiries.length > 0 && (
          <div className="border-t border-[var(--border)] px-4 py-3">
            <p className="text-center text-xs text-[var(--muted)]">
              Showing {filteredInquiries.length} of {sortedInquiries.length}{" "}
              inquiries
            </p>
          </div>
        )}
      </div>

      {/* Privacy information */}
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
        <MessageCircle
          size={19}
          className="mt-0.5 shrink-0 text-[var(--accent)]"
        />

        <p className="text-xs leading-6 text-[var(--muted)]">
          Your inquiry history is private. Only inquiries associated with your
          authenticated customer account are displayed here.
        </p>
      </div>
    </section>
  );
}

export default CustomerInquiriesSection;
