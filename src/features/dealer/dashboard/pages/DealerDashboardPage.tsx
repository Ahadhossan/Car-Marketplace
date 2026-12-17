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
  Bike,
  AlertCircle,
  Archive,
} from "lucide-react";

import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../../store/dealerAuthStore";
import { useUsedCarStore } from "../../../../store/usedCarStore";
import { useNewCarStore } from "../../../../store/newCarStore";
import { useMotorcycleStore } from "../../../../store/motorcycleStore";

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

type ListingStatusData = {
  listingStatus?: string;
  status?: string;
  availability?: string;
};

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-BD")}`;
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
}

function getListingStatus(listing: ListingStatusData) {
  const publicationStatus = listing.listingStatus;

  if (publicationStatus === "pending") return "Pending Approval";
  if (publicationStatus === "inactive") return "Inactive";
  if (publicationStatus === "suspended") return "Suspended";
  if (publicationStatus === "rejected") return "Rejected";

  const availability = listing.status ?? listing.availability;

  if (availability === "sold") return "Sold";
  if (availability === "out-of-stock") return "Out of Stock";

  if (publicationStatus === "active" && availability === "available") {
    return "Available";
  }

  return publicationStatus || availability || "Unknown";
}

function isAvailableListing(listing: ListingStatusData) {
  return listing.listingStatus === "active" && listing.status === "available";
}

function isPendingListing(listing: ListingStatusData) {
  return listing.listingStatus === "pending";
}

function StatCard({ title, value, description, icon: Icon }: DashboardStat) {
  return (
    <div className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words text-xs text-[var(--muted)] sm:text-sm">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-[var(--text)] sm:text-3xl">
            {value}
          </h3>

          <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
            {description}
          </p>
        </div>

        <div className="shrink-0 rounded-xl bg-[var(--accent)]/10 p-3">
          <Icon size={22} className="text-[var(--accent)]" />
        </div>
      </div>
    </div>
  );
}

function DashboardHeader({
  businessName,
  panelLabel,
  description,
  canAddCar,
  canAddMotorcycle,
}: {
  businessName: string;
  panelLabel: string;
  description: string;
  canAddCar: boolean;
  canAddMotorcycle: boolean;
}) {
  return (
    <section className="flex min-w-0 flex-col justify-between gap-4 lg:flex-row lg:items-center">
      <div className="min-w-0">
        <p className="text-xs font-medium tracking-wider text-[var(--accent)] sm:text-sm">
          {panelLabel}
        </p>

        <h1 className="mt-2 break-words text-xl font-bold text-[var(--text)] sm:text-2xl lg:text-3xl">
          Welcome, {businessName}
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--muted)]">
          {description}
        </p>
      </div>

      {(canAddCar || canAddMotorcycle) && (
        <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
          {canAddCar && (
            <Link
              to="/dealer/dashboard/add-new-car"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
            >
              <Plus size={18} />
              Add Car
            </Link>
          )}

          {canAddMotorcycle && (
            <Link
              to="/dealer/dashboard/add-motorcycle"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              <Bike size={18} />
              Add Motorcycle
            </Link>
          )}
        </div>
      )}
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
        : registrationStatus === "suspended"
          ? {
              label: "Suspended",
              className: "bg-red-500/10 text-red-600",
            }
          : {
              label: "Pending Review",
              className: "bg-amber-500/10 text-amber-600",
            };

  const registrationMessage = !registrationCompleted
    ? "Complete your business registration to establish your business identity on AutoNest."
    : registrationStatus === "approved"
      ? "Your business registration has been approved."
      : registrationStatus === "rejected"
        ? "Your registration requires correction. Please review your submitted information."
        : registrationStatus === "suspended"
          ? "Your business registration is suspended. Contact the platform administrator for assistance."
          : "Your registration information has been submitted and is waiting for review.";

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
              {registrationMessage}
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
        <div className="shrink-0 rounded-xl bg-[var(--accent)]/10 p-3">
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
        <div>
          <h2 className="text-lg font-bold text-[var(--text)]">
            Recent Listings
          </h2>

          <p className="mt-1 text-xs text-[var(--muted)] sm:text-sm">
            Your latest vehicle listings
          </p>
        </div>

        <Link
          to="/dealer/dashboard/inventory"
          className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-[var(--accent)] sm:text-sm"
        >
          View All Inventory
          <ArrowRight size={16} />
        </Link>
      </div>

      {listings.length > 0 ? (
        <div className="divide-y divide-[var(--border)]">
          {listings.map((listing) => (
            <div
              key={`${listing.type}-${listing.id}`}
              className="flex min-w-0 flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="min-w-0">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <h3 className="min-w-0 break-words text-sm font-semibold text-[var(--text)] sm:text-base">
                    {listing.title}
                  </h3>

                  <span className="shrink-0 rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-[10px] text-[var(--muted)] sm:text-xs">
                    {listing.type}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[var(--muted)]">
                  <span className="flex items-center gap-1">
                    <CalendarDays size={13} />
                    {formatDate(listing.date)}
                  </span>

                  <span>{listing.status}</span>
                </div>
              </div>

              <p className="text-sm font-bold text-[var(--text)] sm:shrink-0 sm:text-base">
                {formatPrice(listing.price)}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="px-4 py-10 text-center sm:px-5 sm:py-12">
          <Package size={38} className="mx-auto text-[var(--muted)]" />

          <h3 className="mt-4 text-sm font-semibold text-[var(--text)] sm:text-base">
            No Listings Yet
          </h3>

          <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-[var(--muted)] sm:text-sm">
            Your vehicle listings will appear here after you add them.
          </p>

          <Link
            to="/dealer/dashboard/inventory"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-xs font-semibold text-[var(--accent-foreground)] sm:text-sm"
          >
            <Package size={17} />
            Open Inventory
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

        <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
          Statistics are calculated from locally stored inventory. Inquiry,
          order and service statistics will appear when their respective
          management workflows are connected.
        </p>
      </div>
    </div>
  );
}

function buildQuickActions(
  isAuthorizedDealer: boolean,
  canManageInventory: boolean,
): QuickAction[] {
  const actions: QuickAction[] = [];

  if (canManageInventory) {
    actions.push(
      {
        title: "Unified Inventory",
        description: "Manage your cars and motorcycles in one place",
        icon: Package,
        to: "/dealer/dashboard/inventory",
      },
      {
        title: "Add New Car",
        description: "Create a car listing",
        icon: CarFront,
        to: "/dealer/dashboard/add-new-car",
      },
      {
        title: "Add Motorcycle",
        description: "Create a motorcycle listing",
        icon: Bike,
        to: "/dealer/dashboard/add-motorcycle",
      },
    );
  }

  if (isAuthorizedDealer) {
    actions.push({
      title: "Brand Authorization",
      description: "Manage your brand authorization details",
      icon: ShieldCheck,
      to: "/dealer/dashboard/authorization",
    });
  } else {
    actions.push({
      title: "Business Documents",
      description: "Manage showroom business documents",
      icon: FileText,
      to: "/dealer/dashboard/documents",
    });
  }

  actions.push(
    {
      title: "Offers & Promotions",
      description: "Create and manage business offers",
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
  );

  return actions;
}

function BusinessDashboard({
  businessName,
  isAuthorizedDealer,
  registrationCompleted,
  registrationStatus,
  businessType,
  registrationCategory,
  canAddCar,
  canAddMotorcycle,
  stats,
  recentListings,
}: {
  businessName: string;
  isAuthorizedDealer: boolean;
  registrationCompleted: boolean;
  registrationStatus?: string;
  businessType: string;
  registrationCategory?: string;
  canAddCar: boolean;
  canAddMotorcycle: boolean;
  stats: DashboardStat[];
  recentListings: RecentListing[];
}) {
  const quickActions = buildQuickActions(
    isAuthorizedDealer,
    canAddCar || canAddMotorcycle,
  );

  return (
    <div className="w-full min-w-0 space-y-6 overflow-x-hidden sm:space-y-8">
      <DashboardHeader
        businessName={businessName}
        panelLabel={
          isAuthorizedDealer
            ? "AUTHORIZED DEALER PANEL"
            : "SHOWROOM MANAGEMENT PANEL"
        }
        description={
          isAuthorizedDealer
            ? "Manage your authorized brand inventory, customer inquiries, promotions and dealership activities."
            : "Manage your showroom inventory, business documents, customer inquiries and promotions."
        }
        canAddCar={canAddCar}
        canAddMotorcycle={canAddMotorcycle}
      />

      <RegistrationCard
        isAuthorizedDealer={isAuthorizedDealer}
        registrationCompleted={registrationCompleted}
        registrationStatus={registrationStatus}
        businessType={businessType}
        registrationCategory={registrationCategory}
      />

      <OverviewSection
        title={isAuthorizedDealer ? "Dealership Overview" : "Showroom Overview"}
        description="Your business inventory statistics"
        stats={stats}
      />

      {quickActions.length > 0 && <QuickActions actions={quickActions} />}

      <RecentListings listings={recentListings} />

      <DemoNotice />
    </div>
  );
}

export default function DealerDashboardPage() {
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const dealers = useDealerAuthStore((state) => state.dealers);

  const usedCars = useUsedCarStore((state) => state.cars);
  const newCars = useNewCarStore((state) => state.cars);

  const motorcycles = useMotorcycleStore((state) => state.motorcycles);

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
            to="/dealer/login"
            className="mt-5 inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
          >
            Dealer Login
          </Link>
        </div>
      </div>
    );
  }

  const latestDealer = dealers.find((dealer) => dealer.id === currentDealer.id);

  if (
    !latestDealer ||
    latestDealer.accountStatus === "inactive" ||
    latestDealer.registrationStatus === "suspended"
  ) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
          <AlertCircle size={38} className="mx-auto text-amber-500" />

          <h2 className="mt-4 text-lg font-bold text-[var(--text)]">
            Account Access Restricted
          </h2>

          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Your dealer account is currently inactive, suspended or unavailable.
            Please contact the administrator for assistance.
          </p>
        </div>
      </div>
    );
  }

  const isAuthorizedDealer =
    latestDealer.registrationCategory === "authorized-dealer";

  const isRegisteredShowroom =
    latestDealer.registrationCategory === "registered-showroom";

  const registrationCompleted = Boolean(latestDealer.registrationCompletedAt);

  const registrationStatus = latestDealer.registrationStatus;

  const isEligible = isDealerEligibleForPublicListings(latestDealer);

  const canManageInventory =
    isEligible && (isAuthorizedDealer || isRegisteredShowroom);

  const canAddCar = canManageInventory;
  const canAddMotorcycle = canManageInventory;

  const businessType = isAuthorizedDealer
    ? "Authorized Dealership"
    : isRegisteredShowroom
      ? "Registered Showroom"
      : "Dealer Account";

  // Authorized dealers can manage both new and used cars.
  // Registered showrooms can manage new cars only.
  const dealerNewCars = newCars.filter(
    (car) => car.dealerId === latestDealer.id,
  );

  const dealerUsedCars = isAuthorizedDealer
    ? usedCars.filter(
        (car) =>
          car.sellerId === latestDealer.id && car.sellerType === "dealer",
      )
    : [];

  // Motorcycle store permits new motorcycles for both dealer categories,
  // while used motorcycles are restricted to authorized dealers.
  const dealerMotorcycles = motorcycles.filter(
    (motorcycle) =>
      motorcycle.sellerId === latestDealer.id &&
      (motorcycle.listingType === "new" ||
        (isAuthorizedDealer && motorcycle.listingType === "used")),
  );

  const newMotorcycles = dealerMotorcycles.filter(
    (motorcycle) => motorcycle.listingType === "new",
  );

  const usedMotorcycles = dealerMotorcycles.filter(
    (motorcycle) => motorcycle.listingType === "used",
  );

  const allDealerListings = [
    ...dealerNewCars,
    ...dealerUsedCars,
    ...dealerMotorcycles,
  ];

  const activeListings = allDealerListings.filter(isAvailableListing).length;

  const pendingListings = allDealerListings.filter(isPendingListing).length;

  const recentListings: RecentListing[] = allDealerListings
    .map((listing) => {
      let type = "Vehicle";

      if ("listingType" in listing) {
        type =
          listing.listingType === "new" ? "New Motorcycle" : "Used Motorcycle";
      } else if ("sellerType" in listing) {
        type = "Used Car";
      } else {
        type = "New Car";
      }

      return {
        id: listing.id,
        title: listing.title,
        price: listing.price,
        type,
        date: listing.createdAt,
        status: getListingStatus(listing),
      };
    })
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();

      return (
        (Number.isNaN(dateB) ? 0 : dateB) - (Number.isNaN(dateA) ? 0 : dateA)
      );
    })
    .slice(0, 5);

  const stats: DashboardStat[] = [
    {
      title: "Total Listings",
      value: allDealerListings.length,
      description: "All eligible vehicle inventory",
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
      title: "New Motorcycle Listings",
      value: newMotorcycles.length,
      description: "Your new motorcycle inventory",
      icon: Bike,
    },
    {
      title: "Used Motorcycle Listings",
      value: usedMotorcycles.length,
      description: "Your used motorcycle inventory",
      icon: Bike,
    },
    {
      title: "Active Listings",
      value: activeListings,
      description: "Published and available vehicles",
      icon: CheckCircle2,
    },
    {
      title: "Pending Approval",
      value: pendingListings,
      description: "Listings awaiting publication review",
      icon: Clock,
    },
  ];

  if (isAuthorizedDealer || isRegisteredShowroom) {
    return (
      <BusinessDashboard
        businessName={latestDealer.businessName}
        isAuthorizedDealer={isAuthorizedDealer}
        registrationCompleted={registrationCompleted}
        registrationStatus={registrationStatus}
        businessType={businessType}
        registrationCategory={latestDealer.registrationCategory}
        canAddCar={canAddCar}
        canAddMotorcycle={canAddMotorcycle}
        stats={stats}
        recentListings={recentListings}
      />
    );
  }

  return (
    <div className="w-full min-w-0 space-y-6 overflow-x-hidden sm:space-y-8">
      <DashboardHeader
        businessName={latestDealer.businessName}
        panelLabel="DEALER PANEL"
        description="Complete your dealer registration to access your business dashboard."
        canAddCar={false}
        canAddMotorcycle={false}
      />

      <RegistrationCard
        isAuthorizedDealer={false}
        registrationCompleted={registrationCompleted}
        registrationStatus={registrationStatus}
        businessType={businessType}
        registrationCategory={latestDealer.registrationCategory}
      />

      <OverviewSection
        title="Business Overview"
        description="Your business statistics"
        stats={[]}
      />

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-center">
        <Archive size={32} className="mx-auto text-[var(--muted)]" />

        <h3 className="mt-3 font-semibold text-[var(--text)]">
          Complete Registration to Manage Inventory
        </h3>

        <p className="mt-1 text-sm text-[var(--muted)]">
          Your inventory management access will become available after your
          business registration is approved.
        </p>
      </div>

      <DemoNotice />
    </div>
  );
}
