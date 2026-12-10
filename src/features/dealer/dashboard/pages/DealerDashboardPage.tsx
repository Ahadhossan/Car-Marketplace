
import { Link } from "react-router-dom";
import {
  CarFront,
  Plus,
  Package,
  CheckCircle2,
  Clock,
  MessageCircle,
  ArrowRight,
  TrendingUp,
  Store,
  CalendarDays,
  ShieldCheck,
  Building2,
  Tag,
  FileText,
} from "lucide-react";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useUsedCarStore } from "../../../../store/usedCarStore";
import { useNewCarStore } from "../../../../store/newCarStore";

type DashboardStat = {
  title: string;
  value: number;
  description: string;
  icon: typeof CarFront;
};

type RecentListing = {
  id: string;
  title: string;
  price: number;
  type: string;
  date: string;
  status: string;
};

type QuickAction = {
  title: string;
  description: string;
  icon: typeof CarFront;
  to: string;
};

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-BD")}`;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatCard({ title, value, description, icon: Icon }: DashboardStat) {
  return (
    <div className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <p className="break-words text-xs text-[var(--muted)] sm:text-sm">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-[var(--text)] sm:text-3xl">
            {value}
          </h3>

          <p className="mt-2 text-[11px] leading-5 text-[var(--muted)] sm:text-xs">
            {description}
          </p>
        </div>

        <div className="shrink-0 rounded-xl bg-[var(--accent)]/10 p-2.5 sm:p-3">
          <Icon size={20} className="text-[var(--accent)] sm:size-[22px]" />
        </div>
      </div>
    </div>
  );
}

function DashboardHeader({
  businessName,
  panelLabel,
  description,
}: {
  businessName: string;
  panelLabel: string;
  description: string;
}) {
  return (
    <section className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="min-w-0">
        <p className="text-xs font-medium tracking-wider text-[var(--accent)] sm:text-sm">
          {panelLabel}
        </p>

        <h1 className="mt-2 break-words text-xl font-bold text-[var(--text)] sm:text-2xl lg:text-3xl">
          Welcome, {businessName}
        </h1>

        <p className="mt-2 max-w-xl text-xs leading-5 text-[var(--muted)] sm:text-sm">
          {description}
        </p>
      </div>

      <Link
        to="/dealer/dashboard/add-car"
        className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 sm:w-auto"
      >
        <Plus size={19} />
        Add Car
      </Link>
    </section>
  );
}

function RegistrationCard({
  isAuthorizedDealer,
  registrationCompleted,
  registrationStatus,
  businessType,
  registrationCategory,
}: {
  isAuthorizedDealer: boolean;
  registrationCompleted: boolean;
  registrationStatus?: string;
  businessType: string;
  registrationCategory?: string;
}) {
  const registrationBadge = !registrationCompleted
    ? {
        label: "Not Completed",
        className: "bg-amber-500/10 text-amber-600",
      }
    : registrationStatus === "approved"
      ? {
          label: "Approved",
          className: "bg-emerald-500/10 text-emerald-600",
        }
      : registrationStatus === "rejected"
        ? {
            label: "Rejected",
            className: "bg-red-500/10 text-red-600",
          }
        : {
            label: "Pending Review",
            className: "bg-amber-500/10 text-amber-600",
          };

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--accent)]/30 bg-[var(--surface)]">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-start gap-3 sm:gap-4">
          <div className="shrink-0 rounded-xl bg-[var(--accent)]/10 p-3">
            {isAuthorizedDealer ? (
              <ShieldCheck size={25} className="text-[var(--accent)]" />
            ) : (
              <Building2 size={25} className="text-[var(--accent)]" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-[var(--text)] sm:text-lg">
                {isAuthorizedDealer
                  ? "Brand Authorization"
                  : "Showroom Registration"}
              </h2>

              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${registrationBadge.className}`}
              >
                {registrationBadge.label}
              </span>
            </div>

            <p className="mt-2 max-w-2xl text-xs leading-6 text-[var(--muted)] sm:text-sm">
              {!registrationCompleted
                ? "Complete your business registration to establish your business identity on AutoNest."
                : registrationStatus === "approved"
                  ? "Your business registration has been approved."
                  : registrationStatus === "rejected"
                    ? "Your registration requires correction. Please review your submitted information."
                    : "Your registration information has been submitted and is waiting for review."}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--text)]">
                {businessType}
              </span>

              {registrationCategory && (
                <span className="rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--text)]">
                  {isAuthorizedDealer
                    ? "Authorized Brand"
                    : "Registered Showroom"}
                </span>
              )}
            </div>
          </div>
        </div>

        {!registrationCompleted && (
          <Link
            to="/dealer/dashboard/complete-registration"
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:brightness-95 sm:w-auto"
          >
            Complete Registration
            <ArrowRight size={17} />
          </Link>
        )}
      </div>
    </section>
  );
}

function OverviewSection({
  title,
  description,
  stats,
}: {
  title: string;
  description: string;
  stats: DashboardStat[];
}) {
  return (
    <section className="min-w-0">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-bold text-[var(--text)]">{title}</h2>

        <span className="text-xs text-[var(--muted)]">{description}</span>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-3">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>
    </section>
  );
}

function QuickActionCard({ action }: { action: QuickAction }) {
  const Icon = action.icon;

  return (
    <Link
      to={action.to}
      className="group flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-[var(--accent)] sm:p-5"
    >
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <div className="shrink-0 rounded-xl bg-[var(--accent)]/10 p-2.5 sm:p-3">
          <Icon size={22} className="text-[var(--accent)]" />
        </div>

        <div className="min-w-0">
          <h3 className="break-words text-sm font-semibold text-[var(--text)] sm:text-base">
            {action.title}
          </h3>

          <p className="mt-1 text-xs leading-5 text-[var(--muted)] sm:text-sm">
            {action.description}
          </p>
        </div>
      </div>

      <ArrowRight
        size={19}
        className="shrink-0 text-[var(--muted)] transition group-hover:translate-x-1"
      />
    </Link>
  );
}

function QuickActions({ actions }: { actions: QuickAction[] }) {
  return (
    <section className="min-w-0">
      <h2 className="mb-4 text-lg font-bold text-[var(--text)]">
        Quick Actions
      </h2>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        {actions.map((action) => (
          <QuickActionCard key={action.title} action={action} />
        ))}
      </div>
    </section>
  );
}

function RecentListings({ listings }: { listings: RecentListing[] }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex flex-col gap-3 border-b border-[var(--border)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-[var(--text)]">
            Recent Listings
          </h2>

          <p className="mt-1 text-xs text-[var(--muted)] sm:text-sm">
            Your latest listed vehicles
          </p>
        </div>

        <Link
          to="/dealer/dashboard/inventory"
          className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-[var(--accent)] sm:text-sm"
        >
          View Inventory
          <ArrowRight size={16} />
        </Link>
      </div>

      {listings.length > 0 ? (
        <div className="divide-y divide-[var(--border)]">
          {listings.map((car) => (
            <div
              key={`${car.type}-${car.id}`}
              className="flex min-w-0 flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="min-w-0">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <h3 className="min-w-0 break-words text-sm font-semibold text-[var(--text)] sm:text-base">
                    {car.title}
                  </h3>

                  <span className="shrink-0 rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-[10px] text-[var(--muted)] sm:text-xs">
                    {car.type}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-[var(--muted)] sm:text-xs">
                  <span className="flex items-center gap-1">
                    <CalendarDays size={13} />
                    {formatDate(car.date)}
                  </span>

                  <span>{car.status}</span>
                </div>
              </div>

              <p className="text-sm font-bold text-[var(--text)] sm:shrink-0 sm:text-base">
                {formatPrice(car.price)}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="px-4 py-10 text-center sm:px-5 sm:py-12">
          <CarFront size={38} className="mx-auto text-[var(--muted)]" />

          <h3 className="mt-4 text-sm font-semibold text-[var(--text)] sm:text-base">
            No Listings Yet
          </h3>

          <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-[var(--muted)] sm:text-sm">
            You have not added any cars to your inventory.
          </p>

          <Link
            to="/dealer/dashboard/add-car"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-xs font-semibold text-[var(--accent-foreground)] sm:text-sm"
          >
            <Plus size={17} />
            Add Your First Car
          </Link>
        </div>
      )}
    </section>
  );
}

function DemoNotice() {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3 sm:p-4">
      <TrendingUp size={19} className="mt-0.5 shrink-0 text-[var(--accent)]" />

      <div className="min-w-0">
        <p className="text-sm font-semibold text-[var(--text)]">
          Demo Dashboard
        </p>

        <p className="mt-1 break-words text-[11px] leading-5 text-[var(--muted)] sm:text-xs">
          Dashboard statistics are based on locally stored demo data. Inquiry
          statistics will be connected when the inquiry management feature is
          implemented.
        </p>
      </div>
    </div>
  );
}

function AuthorizedDealerDashboard({
  businessName,
  registrationCompleted,
  registrationStatus,
  businessType,
  registrationCategory,
  stats,
  recentListings,
}: {
  businessName: string;
  registrationCompleted: boolean;
  registrationStatus?: string;
  businessType: string;
  registrationCategory?: string;
  stats: DashboardStat[];
  recentListings: RecentListing[];
}) {
  const quickActions: QuickAction[] = [
    {
      title: "Add Car",
      description: "Add a new or used car listing",
      icon: Plus,
      to: "/dealer/dashboard/add-car",
    },
    {
      title: "Manage Inventory",
      description: "Manage your dealership vehicles",
      icon: CarFront,
      to: "/dealer/dashboard/inventory",
    },
    {
      title: "Brand Authorization",
      description: "Manage your brand authorization details",
      icon: ShieldCheck,
      to: "/dealer/dashboard/authorization",
    },
    {
      title: "Offers & Promotions",
      description: "Create and manage dealership offers",
      icon: Tag,
      to: "/dealer/dashboard/promotions",
    },
    {
      title: "Customer Inquiries",
      description: "View customer inquiries",
      icon: MessageCircle,
      to: "/dealer/dashboard/inquiries",
    },
    {
      title: "Test Drive Requests",
      description: "Review and manage customer test drive requests",
      icon: CalendarDays,
      to: "/dealer/dashboard/test-drives",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-6 overflow-x-hidden sm:space-y-8">
      <DashboardHeader
        businessName={businessName}
        panelLabel="AUTHORIZED DEALER PANEL"
        description="Manage your authorized brand inventory, customer inquiries, promotions and dealership activities."
      />

      <RegistrationCard
        isAuthorizedDealer
        registrationCompleted={registrationCompleted}
        registrationStatus={registrationStatus}
        businessType={businessType}
        registrationCategory={registrationCategory}
      />

      <OverviewSection
        title="Dealership Overview"
        description="Your authorized dealership statistics"
        stats={stats}
      />

      <QuickActions actions={quickActions} />

      <RecentListings listings={recentListings} />

      <DemoNotice />
    </div>
  );
}

function ShowroomDashboard({
  businessName,
  registrationCompleted,
  registrationStatus,
  businessType,
  registrationCategory,
  stats,
  recentListings,
}: {
  businessName: string;
  registrationCompleted: boolean;
  registrationStatus?: string;
  businessType: string;
  registrationCategory?: string;
  stats: DashboardStat[];
  recentListings: RecentListing[];
}) {
  const quickActions: QuickAction[] = [
    {
      title: "Add Car",
      description: "Add a new or used car listing",
      icon: Plus,
      to: "/dealer/dashboard/add-car",
    },
    {
      title: "Manage Inventory",
      description: "View and manage showroom vehicles",
      icon: CarFront,
      to: "/dealer/dashboard/inventory",
    },
    {
      title: "Business Documents",
      description: "Manage showroom business documents",
      icon: FileText,
      to: "/dealer/dashboard/documents",
    },
    {
      title: "Offers & Promotions",
      description: "Create and manage showroom offers",
      icon: Tag,
      to: "/dealer/dashboard/promotions",
    },
    {
      title: "Customer Inquiries",
      description: "View customer inquiries",
      icon: MessageCircle,
      to: "/dealer/dashboard/inquiries",
    },
    {
      title: "Test Drive Requests",
      description: "Review and manage customer test drive requests",
      icon: CalendarDays,
      to: "/dealer/dashboard/test-drives",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-6 overflow-x-hidden sm:space-y-8">
      <DashboardHeader
        businessName={businessName}
        panelLabel="SHOWROOM MANAGEMENT PANEL"
        description="Manage your showroom inventory, business documents, customer inquiries and promotions."
      />

      <RegistrationCard
        isAuthorizedDealer={false}
        registrationCompleted={registrationCompleted}
        registrationStatus={registrationStatus}
        businessType={businessType}
        registrationCategory={registrationCategory}
      />

      <OverviewSection
        title="Showroom Overview"
        description="Your showroom business statistics"
        stats={stats}
      />

      <QuickActions actions={quickActions} />

      <RecentListings listings={recentListings} />

      <DemoNotice />
    </div>
  );
}

export default function DealerDashboardPage() {
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const usedCars = useUsedCarStore((state) => state.cars);
  const newCars = useNewCarStore((state) => state.cars);

  if (!currentDealer) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <Store size={40} className="mx-auto text-[var(--muted)]" />

          <h2 className="mt-4 text-xl font-semibold text-[var(--text)]">
            Dealer account required
          </h2>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Please login with your dealer account to continue.
          </p>

          <Link
            to="/customer/login"
            state={{ accountType: "dealer" }}
            className="mt-5 inline-flex max-w-full items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
          >
            Dealer Login
          </Link>
        </div>
      </div>
    );
  }

  const isAuthorizedDealer =
    currentDealer.registrationCategory === "authorized-dealer";

  const isRegisteredShowroom =
    currentDealer.registrationCategory === "registered-showroom";

  const registrationCompleted = Boolean(currentDealer.registrationCompletedAt);

  const registrationStatus = currentDealer.registrationStatus;

  const businessType = isAuthorizedDealer
    ? "Authorized Dealership"
    : isRegisteredShowroom
      ? "Registered Showroom"
      : "Dealer Account";

  const dealerNewCars = newCars.filter(
    (car) => car.dealerId === currentDealer.id,
  );

  const dealerUsedCars = usedCars.filter(
    (car) => car.sellerId === currentDealer.id,
  );

  const totalListings = dealerNewCars.length + dealerUsedCars.length;

  const activeNewCars = dealerNewCars.filter(
    (car) => car.status === "available",
  );

  const activeUsedCars = dealerUsedCars.filter(
    (car) => car.status === "available",
  );

  const pendingUsedCars = dealerUsedCars.filter(
    (car) => car.status === "pending",
  );

  const activeListings = activeNewCars.length + activeUsedCars.length;

  const pendingListings = pendingUsedCars.length;

  const recentNewCars: RecentListing[] = dealerNewCars.map((car) => ({
    id: car.id,
    title: car.title,
    price: car.price,
    type: "New Car",
    date: car.createdAt,
    status: car.status === "available" ? "Available" : "Out of Stock",
  }));

  const recentUsedCars: RecentListing[] = dealerUsedCars.map((car) => ({
    id: car.id,
    title: car.title,
    price: car.price,
    type: "Used Car",
    date: car.createdAt,
    status:
      car.status === "available"
        ? "Available"
        : car.status === "pending"
          ? "Pending"
          : "Sold",
  }));

  const recentListings = [...recentNewCars, ...recentUsedCars]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const stats: DashboardStat[] = [
    {
      title: "Total Listings",
      value: totalListings,
      description: "All your car listings",
      icon: Package,
    },
    {
      title: "New Car Listings",
      value: dealerNewCars.length,
      description: "Your new car inventory",
      icon: CarFront,
    },
    {
      title: "Used Car Listings",
      value: dealerUsedCars.length,
      description: "Your used car inventory",
      icon: Store,
    },
    {
      title: "Active Listings",
      value: activeListings,
      description: "Currently available cars",
      icon: CheckCircle2,
    },
    {
      title: "Pending Approval",
      value: pendingListings,
      description: "Used cars awaiting approval",
      icon: Clock,
    },
    {
      title: "Total Inquiries",
      value: 0,
      description: "Customer inquiries received",
      icon: MessageCircle,
    },
  ];

  if (isAuthorizedDealer) {
    return (
      <AuthorizedDealerDashboard
        businessName={currentDealer.businessName}
        registrationCompleted={registrationCompleted}
        registrationStatus={registrationStatus}
        businessType={businessType}
        registrationCategory={currentDealer.registrationCategory}
        stats={stats}
        recentListings={recentListings}
      />
    );
  }

  if (isRegisteredShowroom) {
    return (
      <ShowroomDashboard
        businessName={currentDealer.businessName}
        registrationCompleted={registrationCompleted}
        registrationStatus={registrationStatus}
        businessType={businessType}
        registrationCategory={currentDealer.registrationCategory}
        stats={stats}
        recentListings={recentListings}
      />
    );
  }

  return (
    <div className="w-full min-w-0 space-y-6 overflow-x-hidden sm:space-y-8">
      <DashboardHeader
        businessName={currentDealer.businessName}
        panelLabel="DEALER PANEL"
        description="Complete your dealer registration to access your business dashboard."
      />

      <RegistrationCard
        isAuthorizedDealer={false}
        registrationCompleted={registrationCompleted}
        registrationStatus={registrationStatus}
        businessType={businessType}
        registrationCategory={currentDealer.registrationCategory}
      />

      <OverviewSection
        title="Business Overview"
        description="Your business statistics"
        stats={stats}
      />

      <RecentListings listings={recentListings} />

      <DemoNotice />
    </div>
  );
}
