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
} from "lucide-react";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useUsedCarStore } from "../../../../store/usedCarStore";
import { newCars } from "../../../../data/newCars";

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

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: typeof CarFront;
}) {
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

export default function DealerDashboardPage() {
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const usedCars = useUsedCarStore((state) => state.cars);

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
    (car) => car.status === "approved",
  );

  const pendingUsedCars = dealerUsedCars.filter(
    (car) => car.status === "pending",
  );

  const activeListings = activeNewCars.length + activeUsedCars.length;
  const pendingListings = pendingUsedCars.length;

  const recentNewCars = dealerNewCars.map((car) => ({
    id: car.id,
    title: car.title,
    price: car.price,
    type: "New Car",
    date: car.createdAt,
    status: car.status === "available" ? "Active" : "Unavailable",
  }));

  const recentUsedCars = dealerUsedCars.map((car) => ({
    id: car.id,
    title: car.title,
    price: car.price,
    type: "Used Car",
    date: car.createdAt,
    status:
      car.status === "approved"
        ? "Active"
        : car.status === "pending"
          ? "Pending"
          : car.status === "sold"
            ? "Sold"
            : "Rejected",
  }));

  const recentListings = [...recentNewCars, ...recentUsedCars]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const stats = [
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
      description: "Waiting for approval",
      icon: Clock,
    },
    {
      title: "Total Inquiries",
      value: 0,
      description: "Customer inquiries received",
      icon: MessageCircle,
    },
  ];

  const registrationCompleted = Boolean(currentDealer.registrationCompletedAt);

  const registrationStatus = currentDealer.registrationStatus;

  const registrationCategory =
    currentDealer.registrationCategory === "authorized-dealer"
      ? "Authorized Dealer"
      : currentDealer.registrationCategory === "registered-showroom"
        ? "Registered Showroom"
        : null;

  return (
    <div className="w-full min-w-0 space-y-6 overflow-x-hidden sm:space-y-8">
      {/* Welcome Header */}
      <section className="flex min-w-0 flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wider text-[var(--accent)] sm:text-sm">
            DEALER PANEL
          </p>

          <h1 className="mt-2 break-words text-xl font-bold text-[var(--text)] sm:text-2xl lg:text-3xl">
            Welcome, {currentDealer.businessName}
          </h1>

          <p className="mt-2 max-w-xl text-xs leading-5 text-[var(--muted)] sm:text-sm">
            Manage your inventory and monitor your dealership activity.
          </p>
        </div>

        <Link
          to="/dealer/dashboard/add-car"
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 sm:w-auto"
        >
          <Plus size={19} />
          Add New Car
        </Link>
      </section>

      {/* Complete Dealer Registration */}
      <section className="overflow-hidden rounded-2xl border border-[var(--accent)]/30 bg-[var(--surface)]">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-start gap-3 sm:gap-4">
            <div className="shrink-0 rounded-xl bg-[var(--accent)]/10 p-3">
              <Store size={25} className="text-[var(--accent)]" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[var(--text)] sm:text-lg">
                  Dealer Registration
                </h2>

                {!registrationCompleted ? (
                  <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold text-amber-600">
                    Not Completed
                  </span>
                ) : registrationStatus === "approved" ? (
                  <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-600">
                    Approved
                  </span>
                ) : registrationStatus === "rejected" ? (
                  <span className="rounded-full bg-red-500/10 px-2.5 py-1 text-[10px] font-semibold text-red-600">
                    Rejected
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold text-amber-600">
                    Pending Review
                  </span>
                )}
              </div>

              <p className="mt-2 max-w-2xl text-xs leading-6 text-[var(--muted)] sm:text-sm">
                {!registrationCompleted
                  ? "Complete your dealer profile to establish your business identity on AutoNest. Choose your registration category and provide the required business information."
                  : "Your dealer registration information has been submitted. Your registration status will be updated after document review."}
              </p>

              {registrationCategory && (
                <div className="mt-3">
                  <span className="rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--text)]">
                    {registrationCategory}
                  </span>
                </div>
              )}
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

      {/* Statistics */}
      <section className="min-w-0">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-bold text-[var(--text)]">Overview</h2>

          <span className="text-xs text-[var(--muted)]">
            Your dealership statistics
          </span>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-3 sm:gap-4">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="min-w-0">
        <h2 className="mb-4 text-lg font-bold text-[var(--text)]">
          Quick Actions
        </h2>

        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <Link
            to="/dealer/dashboard/add-car"
            className="group flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-[var(--accent)] sm:p-5"
          >
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <div className="shrink-0 rounded-xl bg-[var(--accent)]/10 p-2.5 sm:p-3">
                <Plus size={22} className="text-[var(--accent)]" />
              </div>

              <div className="min-w-0">
                <h3 className="break-words text-sm font-semibold text-[var(--text)] sm:text-base">
                  Add New Car
                </h3>

                <p className="mt-1 text-xs leading-5 text-[var(--muted)] sm:text-sm">
                  Create a new car listing
                </p>
              </div>
            </div>

            <ArrowRight
              size={19}
              className="shrink-0 text-[var(--muted)] transition group-hover:translate-x-1"
            />
          </Link>

          <Link
            to="/dealer/dashboard/inventory"
            className="group flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-[var(--accent)] sm:p-5"
          >
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <div className="shrink-0 rounded-xl bg-[var(--accent)]/10 p-2.5 sm:p-3">
                <CarFront size={22} className="text-[var(--accent)]" />
              </div>

              <div className="min-w-0">
                <h3 className="break-words text-sm font-semibold text-[var(--text)] sm:text-base">
                  Manage Inventory
                </h3>

                <p className="mt-1 text-xs leading-5 text-[var(--muted)] sm:text-sm">
                  View and manage your cars
                </p>
              </div>
            </div>

            <ArrowRight
              size={19}
              className="shrink-0 text-[var(--muted)] transition group-hover:translate-x-1"
            />
          </Link>
        </div>
      </section>

      {/* Recent Listings */}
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

        {recentListings.length > 0 ? (
          <div className="divide-y divide-[var(--border)]">
            {recentListings.map((car) => (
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

      {/* Demo Notice */}
      <div className="flex min-w-0 items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3 sm:p-4">
        <TrendingUp
          size={19}
          className="mt-0.5 shrink-0 text-[var(--accent)]"
        />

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
    </div>
  );
}
