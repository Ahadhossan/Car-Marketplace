import { useCallback, useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  PlusCircle,
  CarFront,
  MessageSquare,
  CalendarDays,
  UserRound,
  LogOut,
  Menu,
  X,
  Store,
  ChevronRight,
  ShieldCheck,
  FileText,
  Tag,
  Clock,
  XCircle,
  AlertCircle,
  Package,
  Bike,
} from "lucide-react";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";

function DealerDashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);
  const isAuthenticated = useDealerAuthStore((state) => state.isAuthenticated);
  const logoutDealer = useDealerAuthStore((state) => state.logoutDealer);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeSidebar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen, closeSidebar]);

  useEffect(() => {
    closeSidebar();
  }, [location.pathname, closeSidebar]);

  // Authentication protection.
  if (!currentDealer || !isAuthenticated()) {
    return <Navigate to="/dealer/login" replace />;
  }

  // Force password change after an admin password reset.
  if (
    currentDealer.mustChangePassword &&
    location.pathname !== "/dealer/change-password"
  ) {
    return <Navigate to="/dealer/change-password" replace />;
  }

  const registrationCategory = currentDealer.registrationCategory;
  const registrationStatus = currentDealer.registrationStatus;

  const isAuthorizedDealer = registrationCategory === "authorized-dealer";
  const isRegisteredShowroom = registrationCategory === "registered-showroom";

  const hasValidCategory = isAuthorizedDealer || isRegisteredShowroom;

  const isApproved = registrationStatus === "approved";
  const isPending = registrationStatus === "pending";
  const isRejected = registrationStatus === "rejected";

  const isCompletingRegistration =
    registrationStatus == null &&
    location.pathname.startsWith("/dealer/dashboard/complete-registration");

  const portalTitle = isAuthorizedDealer
    ? "Authorized Dealer Portal"
    : isRegisteredShowroom
      ? "Showroom Portal"
      : "Dealer Portal";

  const handleLogout = () => {
    logoutDealer();
    closeSidebar();
    navigate("/", { replace: true });
  };

  // Registration status protection.
  if (!isApproved && !isCompletingRegistration) {
    const statusInfo = isPending
      ? {
          icon: Clock,
          title: "Registration Under Review",
          description:
            "Your dealer registration has been submitted successfully. Our administration team is reviewing your business information and documents.",
          badge: "Pending Approval",
          badgeClass: "bg-amber-500/10 text-amber-600",
          iconClass: "bg-amber-500/10 text-amber-600",
        }
      : isRejected
        ? {
            icon: XCircle,
            title: "Registration Not Approved",
            description:
              "Unfortunately, your dealer registration has not been approved. Please contact AutoNest support for more information about your application.",
            badge: "Registration Rejected",
            badgeClass: "bg-red-500/10 text-red-500",
            iconClass: "bg-red-500/10 text-red-500",
          }
        : {
            icon: AlertCircle,
            title: "Complete Your Registration",
            description:
              "Your dealer account registration is incomplete. Please complete your business registration before accessing the Dealer Portal.",
            badge: "Registration Incomplete",
            badgeClass: "bg-blue-500/10 text-blue-600",
            iconClass: "bg-blue-500/10 text-blue-600",
          };

    const StatusIcon = statusInfo.icon;

    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-12 text-[var(--text)]">
        <div className="w-full max-w-2xl">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-sm sm:p-10">
            <Link
              to="/"
              className="mb-8 inline-flex items-center justify-center gap-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                <CarFront size={24} />
              </div>
              <span className="text-2xl font-bold tracking-tight">
                AutoNest
              </span>
            </Link>

            <div
              className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${statusInfo.iconClass}`}
            >
              <StatusIcon size={36} />
            </div>

            <div className="mt-6">
              <span
                className={`inline-flex rounded-full px-4 py-2 text-xs font-bold ${statusInfo.badgeClass}`}
              >
                {statusInfo.badge}
              </span>

              <h1 className="mt-5 text-2xl font-bold sm:text-3xl">
                {statusInfo.title}
              </h1>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[var(--muted)]">
                {statusInfo.description}
              </p>
            </div>

            <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5 text-left">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Dealer Information
              </p>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[var(--muted)]">Business Name</span>
                  <span className="text-right font-semibold">
                    {currentDealer.businessName}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[var(--muted)]">Email</span>
                  <span className="break-all text-right font-medium">
                    {currentDealer.email}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[var(--muted)]">Account Type</span>
                  <span className="text-right font-semibold">
                    {isAuthorizedDealer
                      ? "Authorized Dealer"
                      : isRegisteredShowroom
                        ? "Registered Showroom"
                        : "Not Selected"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[var(--muted)]">Status</span>
                  <span className="font-semibold">{statusInfo.badge}</span>
                </div>
              </div>
            </div>

            {isPending && (
              <div className="mt-6 flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-left">
                <Clock className="mt-0.5 shrink-0 text-amber-600" size={20} />
                <p className="text-sm leading-6 text-[var(--muted)]">
                  You will receive access to your Dealer Dashboard after your
                  registration is approved by the AutoNest administration team.
                </p>
              </div>
            )}

            {isRejected && (
              <div className="mt-6 flex gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-left">
                <XCircle className="mt-0.5 shrink-0 text-red-500" size={20} />
                <p className="text-sm leading-6 text-[var(--muted)]">
                  Your dashboard access is currently restricted. Contact the
                  administration team to understand the rejection and the next
                  steps.
                </p>
              </div>
            )}

            {registrationStatus == null && (
              <Link
                to="/dealer/dashboard/complete-registration"
                className="mt-6 inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                Complete Registration
              </Link>
            )}

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/"
                className="rounded-xl border border-[var(--border)] px-6 py-3 text-sm font-semibold transition hover:bg-[var(--surface-secondary)]"
              >
                Visit Website
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-[var(--muted)]">
            AutoNest Dealer Registration & Verification System
          </p>
        </div>
      </div>
    );
  }

  // Approved registration must have a recognized account category.
  if (isApproved && !hasValidCategory) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 text-[var(--text)]">
        <div className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <AlertCircle size={40} className="mx-auto text-amber-500" />

          <h1 className="mt-4 text-xl font-bold">Account Category Required</h1>

          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            Your account does not have a valid dealer or showroom category.
            Please contact AutoNest administration.
          </p>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-6 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  // Only expose implemented navigation routes.
  const navigationItems = [
    {
      label: "Overview",
      path: "/dealer/dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: "Add New Car",
      path: "/dealer/dashboard/add-new-car",
      icon: PlusCircle,
    },
    {
      label: "Car Inventory",
      path: "/dealer/dashboard/inventory",
      icon: CarFront,
    },
    {
      label: "Add New Motorcycle",
      path: "/dealer/dashboard/add-motorcycle",
      icon: Bike,
    },
    {
      label: "Motorcycle Listings",
      path: "/dealer/dashboard/motorcycles",
      icon: Bike,
    },
    {
      label: "Leads & Inquiries",
      path: "/dealer/dashboard/inquiries",
      icon: MessageSquare,
    },
    {
      label: "Car Offers",
      path: "/dealer/dashboard/car-offers",
      icon: Tag,
    },
    {
      label: "Test Drives",
      path: "/dealer/dashboard/test-drives",
      icon: CalendarDays,
    },
    {
      label: "Bookings",
      path: "/dealer/dashboard/bookings",
      icon: CalendarDays,
    },
    ...(isAuthorizedDealer
      ? [
          {
            label: "Brand Authorization",
            path: "/dealer/dashboard/authorization",
            icon: ShieldCheck,
          },
        ]
      : []),
    ...(isRegisteredShowroom
      ? [
          {
            label: "Business Documents",
            path: "/dealer/dashboard/documents",
            icon: FileText,
          },
        ]
      : []),
    {
      label: "Promotions",
      path: "/dealer/dashboard/promotions",
      icon: Tag,
    },
    {
      label: isRegisteredShowroom ? "Showroom Profile" : "Business Profile",
      path: isRegisteredShowroom
        ? "/dealer/dashboard/showroom-profile"
        : "/dealer/dashboard/profile",
      icon: isRegisteredShowroom ? Store : UserRound,
    },
  ];

  const sidebarContent = (
    <>
      {/* Brand */}
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-[var(--border)] px-5">
        <Link
          to="/dealer/dashboard"
          onClick={closeSidebar}
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
            <CarFront size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold tracking-tight">AutoNest</h2>
            <p className="text-xs text-[var(--muted)]">{portalTitle}</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={closeSidebar}
          className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      {/* Dealer Information */}
      <div className="shrink-0 border-b border-[var(--border)] p-4">
        <div className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)]">
            <Store size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {currentDealer.businessName || "Dealer Account"}
            </p>

            <p className="truncate text-xs text-[var(--muted)]">
              {currentDealer.email || "Dealer"}
            </p>

            <p className="mt-1 truncate text-[10px] font-medium text-[var(--accent)]">
              {isAuthorizedDealer ? "Authorized Dealer" : "Registered Showroom"}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Dealer dashboard navigation"
        className="flex-1 space-y-1 overflow-y-auto p-3"
      >
        <p className="px-3 pb-2 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
          Business Management
        </p>

        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={closeSidebar}
              className={({ isActive }) =>
                `group flex items-center justify-between gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm"
                    : "text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon size={19} className="shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {isActive && <ChevronRight size={16} />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="shrink-0 border-t border-[var(--border)] p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/10"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] lg:flex">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] lg:hidden"
          onClick={closeSidebar}
        >
          <aside
            className="flex h-full w-[min(290px,85vw)] flex-col border-r border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
            aria-label="Mobile dealer navigation"
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="min-h-screen min-w-0 lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 transition hover:bg-[var(--surface-secondary)] lg:hidden"
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
              aria-controls="mobile-dealer-navigation"
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{portalTitle}</p>
              <p className="hidden text-xs text-[var(--muted)] sm:block">
                Manage your automotive business
              </p>
            </div>
          </div>

          <Link
            to="/"
            className="shrink-0 text-xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--text)] sm:text-sm"
          >
            Visit Website
          </Link>
        </header>

        <main className="w-full min-w-0 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DealerDashboardLayout;
