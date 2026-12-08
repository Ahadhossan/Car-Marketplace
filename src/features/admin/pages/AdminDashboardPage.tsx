import { Link } from "react-router-dom";
import {
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Store,
  FileCheck2,
  ArrowRight,
  CalendarDays,
  TrendingUp,
  Activity,
  UserRoundCheck,
  UserRoundX,
  Building2,
  CarFront,
  Sparkles,
  ArrowUpRight,
  CircleDot,
  UserRound,
} from "lucide-react";

import { useDealerAuthStore } from "../../../store/dealerAuthStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";

function AdminDashboardPage() {
  const dealers = useDealerAuthStore((state) => state.dealers);
  const customers = useCustomerAuthStore((state) => state.customers);

  // Account Statistics
  const totalCustomers = customers.length;
  const totalDealers = dealers.length;
  const totalAccounts = totalCustomers + totalDealers;

  const pendingApplications = dealers.filter(
    (dealer) => dealer.registrationStatus === "pending",
  );

  const approvedDealers = dealers.filter(
    (dealer) => dealer.registrationStatus === "approved",
  );

  const rejectedApplications = dealers.filter(
    (dealer) => dealer.registrationStatus === "rejected",
  );

  const authorizedDealers = approvedDealers.filter(
    (dealer) => dealer.registrationCategory === "authorized-dealer",
  );

  const registeredShowrooms = approvedDealers.filter(
    (dealer) => dealer.registrationCategory === "registered-showroom",
  );

  const activeDealers = approvedDealers.filter(
    (dealer) => dealer.accountStatus !== "inactive",
  );

  const inactiveDealers = approvedDealers.filter(
    (dealer) => dealer.accountStatus === "inactive",
  );

  const getPercentage = (value: number, total: number) =>
    total > 0 ? Math.round((value / total) * 100) : 0;

  const customerPercentage = getPercentage(totalCustomers, totalAccounts);
  const dealerPercentage = getPercentage(
    authorizedDealers.length,
    totalAccounts,
  );
  const showroomPercentage = getPercentage(
    registeredShowrooms.length,
    totalAccounts,
  );

  const stats = [
    {
      title: "Total Marketplace Accounts",
      value: totalAccounts,
      description: "All customer and dealer accounts",
      icon: Users,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      link: "/admin/accounts/customers",
    },
    {
      title: "Customer Accounts",
      value: totalCustomers,
      description: "Registered customer accounts",
      icon: UserRound,
      color: "text-cyan-500",
      bg: "bg-cyan-500/10",
      link: "/admin/accounts/customers",
    },
    {
      title: "Authorized Dealers",
      value: authorizedDealers.length,
      description: "Approved authorized dealers",
      icon: ShieldCheck,
      color: "text-indigo-500",
      bg: "bg-indigo-500/10",
      link: "/admin/accounts/authorized-dealers",
    },
    {
      title: "Registered Showrooms",
      value: registeredShowrooms.length,
      description: "Approved registered showrooms",
      icon: Store,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
      link: "/admin/accounts/showrooms",
    },
    {
      title: "Pending Applications",
      value: pendingApplications.length,
      description: "Waiting for admin review",
      icon: Clock,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      link: "/admin/dealer-applications",
    },
    {
      title: "Rejected Applications",
      value: rejectedApplications.length,
      description: "Applications not approved",
      icon: XCircle,
      color: "text-red-500",
      bg: "bg-red-500/10",
      link: "/admin/dealer-applications",
    },
  ];

  const recentApplications = [...dealers]
    .filter((dealer) => dealer.registrationCategory)
    .sort(
      (a, b) =>
        new Date(b.registrationCompletedAt || b.createdAt).getTime() -
        new Date(a.registrationCompletedAt || a.createdAt).getTime(),
    )
    .slice(0, 5);

  const recentActivity = [...dealers]
    .filter((dealer) => dealer.createdAt || dealer.registrationCompletedAt)
    .sort(
      (a, b) =>
        new Date(b.registrationCompletedAt || b.createdAt).getTime() -
        new Date(a.registrationCompletedAt || a.createdAt).getTime(),
    )
    .slice(0, 5);

  const formatDate = (date?: string) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status?: string) => {
    switch (status) {
      case "approved":
        return "bg-emerald-500/10 text-emerald-500";
      case "rejected":
        return "bg-red-500/10 text-red-500";
      default:
        return "bg-amber-500/10 text-amber-500";
    }
  };

  const getActivityStyle = (status?: string) => {
    switch (status) {
      case "approved":
        return {
          icon: CheckCircle2,
          color: "text-emerald-500",
          bg: "bg-emerald-500/10",
          label: "Approved registration",
        };
      case "rejected":
        return {
          icon: XCircle,
          color: "text-red-500",
          bg: "bg-red-500/10",
          label: "Rejected registration",
        };
      default:
        return {
          icon: UserRoundCheck,
          color: "text-amber-500",
          bg: "bg-amber-500/10",
          label: "Dealer registration",
        };
    }
  };

  const distributionBackground =
    totalAccounts > 0
      ? `conic-gradient(
          #06b6d4 0% ${customerPercentage}%,
          #6366f1 ${customerPercentage}% ${customerPercentage + dealerPercentage}%,
          #a855f7 ${customerPercentage + dealerPercentage}% 100%
        )`
      : "var(--surface-secondary)";

  return (
    <div className="space-y-7">
      {/* Welcome Header */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[var(--accent)]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)]">
              <Sparkles size={14} />
              Admin Control Center
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Dashboard Overview
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">
              Monitor your marketplace, manage accounts and keep track of dealer
              registration activities from one place.
            </p>
          </div>

          <Link
            to="/admin/dealer-applications"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
          >
            <FileCheck2 size={17} />
            Review Applications
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="relative mt-7 flex flex-wrap gap-3 border-t border-[var(--border)] pt-5">
          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Admin dashboard active
          </div>

          <span className="hidden text-[var(--border)] sm:inline">|</span>

          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <CalendarDays size={14} />
            {new Date().toLocaleDateString("en-BD", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        </div>
      </section>

      {/* Marketplace Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold">Marketplace Overview</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Account and registration statistics from your stores
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Link
                to={stat.link}
                key={stat.title}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:-translate-y-1 hover:border-[var(--accent)]/50 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="text-[var(--muted)] transition group-hover:text-[var(--accent)]"
                  />
                </div>

                <h3 className="mt-5 text-3xl font-bold tabular-nums">
                  {stat.value}
                </h3>

                <p className="mt-1 text-sm font-semibold">{stat.title}</p>

                <p className="mt-2 text-xs text-[var(--muted)]">
                  {stat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Account Distribution and Account Health */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        {/* Account Distribution */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 xl:col-span-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-bold">Account Distribution</h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Customer and dealer account breakdown
              </p>
            </div>

            <div className="rounded-xl bg-[var(--surface-secondary)] p-2 text-[var(--accent)]">
              <TrendingUp size={19} />
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-7 sm:flex-row sm:items-center">
            <div className="flex shrink-0 justify-center">
              <div
                className="relative flex h-44 w-44 items-center justify-center rounded-full"
                style={{ background: distributionBackground }}
              >
                <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-[var(--surface)]">
                  <span className="text-3xl font-bold tabular-nums">
                    {totalAccounts}
                  </span>
                  <span className="mt-1 text-xs text-[var(--muted)]">
                    Total Accounts
                  </span>
                </div>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-5">
              {[
                {
                  label: "Customers",
                  count: totalCustomers,
                  percentage: customerPercentage,
                  color: "bg-cyan-500",
                },
                {
                  label: "Authorized Dealers",
                  count: authorizedDealers.length,
                  percentage: dealerPercentage,
                  color: "bg-indigo-500",
                },
                {
                  label: "Registered Showrooms",
                  count: registeredShowrooms.length,
                  percentage: showroomPercentage,
                  color: "bg-purple-500",
                },
              ].map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className={`h-3 w-3 rounded-sm ${item.color}`} />
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>

                    <span className="text-sm font-bold tabular-nums">
                      {item.count}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {item.percentage}% of total accounts
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Account Health */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 xl:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-bold">Account Health</h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Dealer registration and account status
              </p>
            </div>

            <ShieldCheck className="text-[var(--accent)]" size={21} />
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-emerald-500/5 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
                  <UserRoundCheck size={19} />
                </div>
                <div>
                  <p className="text-sm font-semibold">Active Dealers</p>
                  <p className="text-xs text-[var(--muted)]">
                    Approved and active
                  </p>
                </div>
              </div>
              <span className="text-xl font-bold tabular-nums">
                {activeDealers.length}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-red-500/5 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <UserRoundX size={19} />
                </div>
                <div>
                  <p className="text-sm font-semibold">Inactive Dealers</p>
                  <p className="text-xs text-[var(--muted)]">
                    Temporarily disabled
                  </p>
                </div>
              </div>
              <span className="text-xl font-bold tabular-nums">
                {inactiveDealers.length}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-amber-500/5 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                  <Clock size={19} />
                </div>
                <div>
                  <p className="text-sm font-semibold">Pending Review</p>
                  <p className="text-xs text-[var(--muted)]">
                    Awaiting approval
                  </p>
                </div>
              </div>
              <span className="text-xl font-bold tabular-nums">
                {pendingApplications.length}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-red-500/5 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <XCircle size={19} />
                </div>
                <div>
                  <p className="text-sm font-semibold">Rejected</p>
                  <p className="text-xs text-[var(--muted)]">Not approved</p>
                </div>
              </div>
              <span className="text-xl font-bold tabular-nums">
                {rejectedApplications.length}
              </span>
            </div>
          </div>

          <Link
            to="/admin/dealers"
            className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Manage Dealer Accounts
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Quick Management */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold">Quick Management</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Frequently used admin tools
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[
            {
              title: "Customer Accounts",
              description: "View and manage customer accounts",
              icon: Users,
              color: "text-cyan-500",
              bg: "bg-cyan-500/10",
              link: "/admin/accounts/customers",
            },
            {
              title: "Authorized Dealers",
              description: "Manage authorized dealer accounts",
              icon: ShieldCheck,
              color: "text-indigo-500",
              bg: "bg-indigo-500/10",
              link: "/admin/accounts/authorized-dealers",
            },
            {
              title: "Registered Showrooms",
              description: "Manage showroom accounts",
              icon: Store,
              color: "text-purple-500",
              bg: "bg-purple-500/10",
              link: "/admin/accounts/showrooms",
            },
            {
              title: "Dealer Applications",
              description: "Review and manage registrations",
              icon: FileCheck2,
              color: "text-amber-500",
              bg: "bg-amber-500/10",
              link: "/admin/dealer-applications",
            },
            {
              title: "Approved Dealers",
              description: "Manage active and inactive dealers",
              icon: Building2,
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
              link: "/admin/dealers",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                to={item.link}
                className="group flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)]/60 hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.bg} ${item.color}`}
                  >
                    <Icon size={22} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {item.description}
                    </p>
                  </div>
                </div>

                <ArrowRight
                  size={18}
                  className="shrink-0 text-[var(--muted)] transition group-hover:translate-x-1 group-hover:text-[var(--accent)]"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Activity and Applications */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        {/* Activity Timeline */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold">Recent Activity</h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Latest dealer registration records
              </p>
            </div>

            <Activity size={20} className="text-[var(--accent)]" />
          </div>

          {recentActivity.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="mb-3 rounded-full bg-[var(--surface-secondary)] p-4 text-[var(--muted)]">
                <Activity size={23} />
              </div>
              <p className="text-sm font-semibold">No activity yet</p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Dealer activity will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              {recentActivity.map((dealer, index) => {
                const activity = getActivityStyle(dealer.registrationStatus);

                const Icon = activity.icon;

                return (
                  <div key={dealer.id} className="flex gap-3">
                    <div className="relative flex flex-col items-center">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${activity.bg} ${activity.color}`}
                      >
                        <Icon size={17} />
                      </div>

                      {index !== recentActivity.length - 1 && (
                        <div className="mt-2 h-full w-px bg-[var(--border)]" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 pb-2">
                      <p className="text-sm font-semibold">{activity.label}</p>
                      <p className="mt-1 truncate text-xs text-[var(--muted)]">
                        {dealer.businessName || dealer.name}
                      </p>
                      <p className="mt-2 text-[11px] text-[var(--muted)]">
                        {formatDate(
                          dealer.registrationCompletedAt || dealer.createdAt,
                        )}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <Link
            to="/admin/dealer-applications"
            className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-4 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            View Applications
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* Recent Applications */}
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] xl:col-span-3">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] p-5">
            <div>
              <h2 className="font-bold">Recent Dealer Applications</h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Latest submitted registrations
              </p>
            </div>

            <Link
              to="/admin/dealer-applications"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-secondary)] text-[var(--muted)]">
                <CircleDot size={25} />
              </div>
              <h3 className="font-semibold">No applications yet</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                New dealer applications will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] text-left">
                <thead>
                  <tr className="border-b border-[var(--border)] text-xs text-[var(--muted)]">
                    <th className="px-5 py-4 font-medium">Business</th>
                    <th className="px-5 py-4 font-medium">Category</th>
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 text-right font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border)]">
                  {recentApplications.map((dealer) => (
                    <tr
                      key={dealer.id}
                      className="text-sm transition hover:bg-[var(--surface-secondary)]/60"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold">
                          {dealer.businessName || dealer.name}
                        </p>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {dealer.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-xs text-[var(--muted)]">
                        {dealer.registrationCategory === "authorized-dealer"
                          ? "Authorized Dealer"
                          : "Registered Showroom"}
                      </td>

                      <td className="px-5 py-4 text-xs text-[var(--muted)]">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays size={13} />
                          {formatDate(
                            dealer.registrationCompletedAt || dealer.createdAt,
                          )}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(dealer.registrationStatus)}`}
                        >
                          {dealer.registrationStatus || "pending"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <Link
                          to="/admin/dealer-applications"
                          className="font-semibold text-[var(--accent)] hover:underline"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Demo Notice */}
      <div className="flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
        <div className="mt-0.5 text-[var(--accent)]">
          <CarFront size={18} />
        </div>

        <p className="text-xs leading-6 text-[var(--muted)]">
          <strong className="text-[var(--text)]">Demo Dashboard:</strong>{" "}
          Account statistics are calculated from customer and dealer data stored
          in this browser. Recent Activity currently represents dealer
          registration records, not a separate historical audit log. This
          frontend demonstration does not use a live backend database.
        </p>
      </div>
    </div>
  );
}

export default AdminDashboardPage;
