import { useCallback, useEffect, useMemo, useState } from "react";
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
  Bike,
} from "lucide-react";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useLanguage } from "../../../../i18n/useLanguage";

type NavigationItem = {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
};

function DealerDashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useLanguage();

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);
  const isAuthenticated = useDealerAuthStore((state) => state.isAuthenticated);
  const logoutDealer = useDealerAuthStore((state) => state.logoutDealer);

  const isBangla = language === "bn";

  const copy = useMemo(
    () => ({
      portal: {
        authorized: isBangla
          ? "অনুমোদিত ডিলার পোর্টাল"
          : "Authorized Dealer Portal",
        showroom: isBangla ? "শোরুম পোর্টাল" : "Showroom Portal",
        dealer: isBangla ? "ডিলার পোর্টাল" : "Dealer Portal",
      },

      common: {
        autoNest: "AutoNest",
        logout: isBangla ? "লগআউট" : "Logout",
        visitWebsite: isBangla ? "ওয়েবসাইট দেখুন" : "Visit Website",
        businessName: isBangla ? "ব্যবসার নাম" : "Business Name",
        email: isBangla ? "ইমেইল" : "Email",
        accountType: isBangla ? "অ্যাকাউন্টের ধরন" : "Account Type",
        status: isBangla ? "অবস্থা" : "Status",
        dealerInformation: isBangla ? "ডিলারের তথ্য" : "Dealer Information",
        authorizedDealer: isBangla ? "অনুমোদিত ডিলার" : "Authorized Dealer",
        registeredShowroom: isBangla ? "নিবন্ধিত শোরুম" : "Registered Showroom",
        notSelected: isBangla ? "নির্বাচন করা হয়নি" : "Not Selected",
        dealerAccount: isBangla ? "ডিলার অ্যাকাউন্ট" : "Dealer Account",
        dealer: isBangla ? "ডিলার" : "Dealer",
        closeSidebar: isBangla ? "সাইডবার বন্ধ করুন" : "Close sidebar",
        openNavigation: isBangla
          ? "নেভিগেশন মেনু খুলুন"
          : "Open navigation menu",
        businessManagement: isBangla
          ? "ব্যবসা ব্যবস্থাপনা"
          : "Business Management",
        manageBusiness: isBangla
          ? "আপনার অটোমোটিভ ব্যবসা পরিচালনা করুন"
          : "Manage your automotive business",
        registrationSystem: isBangla
          ? "AutoNest ডিলার নিবন্ধন ও যাচাইকরণ ব্যবস্থা"
          : "AutoNest Dealer Registration & Verification System",
      },

      navigation: {
        overview: isBangla ? "ওভারভিউ" : "Overview",
        addNewCar: isBangla ? "নতুন গাড়ি যোগ করুন" : "Add New Car",
        carInventory: isBangla ? "গাড়ির তালিকা" : "Car Inventory",
        addNewMotorcycle: isBangla
          ? "নতুন মোটরসাইকেল যোগ করুন"
          : "Add New Motorcycle",
        motorcycleListings: isBangla
          ? "মোটরসাইকেলের তালিকা"
          : "Motorcycle Listings",
        addNewBicycle: isBangla ? "নতুন সাইকেল যোগ করুন" : "Add New Bicycle",
        bicycleListings: isBangla ? "সাইকেলের তালিকা" : "Bicycle Listings",
        inquiries: isBangla ? "লিড ও অনুসন্ধান" : "Leads & Inquiries",
        carOffers: isBangla ? "গাড়ির অফার" : "Car Offers",
        testDrives: isBangla ? "টেস্ট ড্রাইভ" : "Test Drives",
        bookings: isBangla ? "বুকিং" : "Bookings",
        authorization: isBangla ? "ব্র্যান্ড অনুমোদন" : "Brand Authorization",
        documents: isBangla ? "ব্যবসার নথিপত্র" : "Business Documents",
        promotions: isBangla ? "প্রমোশন" : "Promotions",
        showroomProfile: isBangla ? "শোরুম প্রোফাইল" : "Showroom Profile",
        businessProfile: isBangla ? "ব্যবসার প্রোফাইল" : "Business Profile",
      },

      registration: {
        pendingTitle: isBangla
          ? "নিবন্ধন পর্যালোচনাধীন"
          : "Registration Under Review",
        pendingDescription: isBangla
          ? "আপনার ডিলার নিবন্ধন সফলভাবে জমা হয়েছে। আমাদের প্রশাসনিক দল আপনার ব্যবসার তথ্য ও নথিপত্র পর্যালোচনা করছে।"
          : "Your dealer registration has been submitted successfully. Our administration team is reviewing your business information and documents.",
        pendingBadge: isBangla ? "অনুমোদনের অপেক্ষায়" : "Pending Approval",
        rejectedTitle: isBangla
          ? "নিবন্ধন অনুমোদিত হয়নি"
          : "Registration Not Approved",
        rejectedDescription: isBangla
          ? "দুঃখিত, আপনার ডিলার নিবন্ধন অনুমোদিত হয়নি। আবেদন সম্পর্কে আরও তথ্যের জন্য AutoNest সাপোর্টে যোগাযোগ করুন।"
          : "Unfortunately, your dealer registration has not been approved. Please contact AutoNest support for more information about your application.",
        rejectedBadge: isBangla
          ? "নিবন্ধন প্রত্যাখ্যাত"
          : "Registration Rejected",
        suspendedTitle: isBangla
          ? "অ্যাকাউন্ট স্থগিত করা হয়েছে"
          : "Account Suspended",
        suspendedDescription: isBangla
          ? "আপনার ডিলার অ্যাকাউন্ট বর্তমানে স্থগিত রয়েছে। অ্যাকাউন্ট পুনরায় চালু করার বিষয়ে AutoNest প্রশাসনের সঙ্গে যোগাযোগ করুন।"
          : "Your dealer account is currently suspended. Please contact AutoNest administration regarding account reactivation.",
        suspendedBadge: isBangla ? "অ্যাকাউন্ট স্থগিত" : "Account Suspended",
        incompleteTitle: isBangla
          ? "নিবন্ধন সম্পন্ন করুন"
          : "Complete Your Registration",
        incompleteDescription: isBangla
          ? "আপনার ডিলার অ্যাকাউন্টের নিবন্ধন অসম্পূর্ণ। ডিলার পোর্টালে প্রবেশের আগে ব্যবসার নিবন্ধন সম্পন্ন করুন।"
          : "Your dealer account registration is incomplete. Please complete your business registration before accessing the Dealer Portal.",
        incompleteBadge: isBangla
          ? "নিবন্ধন অসম্পূর্ণ"
          : "Registration Incomplete",
        pendingNotice: isBangla
          ? "AutoNest প্রশাসনিক দল আপনার নিবন্ধন অনুমোদন করার পর ডিলার ড্যাশবোর্ডে প্রবেশ করতে পারবেন।"
          : "You will receive access to your Dealer Dashboard after your registration is approved by the AutoNest administration team.",
        rejectedNotice: isBangla
          ? "আপনার ড্যাশবোর্ডে প্রবেশাধিকার সীমাবদ্ধ। প্রত্যাখ্যানের কারণ ও পরবর্তী পদক্ষেপ জানতে প্রশাসনের সঙ্গে যোগাযোগ করুন।"
          : "Your dashboard access is currently restricted. Contact the administration team to understand the rejection and the next steps.",
        completeRegistration: isBangla
          ? "নিবন্ধন সম্পন্ন করুন"
          : "Complete Registration",
        categoryRequired: isBangla
          ? "অ্যাকাউন্টের ধরন নির্বাচন প্রয়োজন"
          : "Account Category Required",
        categoryDescription: isBangla
          ? "আপনার অ্যাকাউন্টে বৈধ ডিলার বা শোরুম ক্যাটাগরি নেই। অনুগ্রহ করে AutoNest প্রশাসনের সঙ্গে যোগাযোগ করুন।"
          : "Your account does not have a valid dealer or showroom category. Please contact AutoNest administration.",
      },
    }),
    [isBangla],
  );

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

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen, closeSidebar]);

  useEffect(() => {
    closeSidebar();
  }, [location.pathname, closeSidebar]);

  const handleLogout = () => {
    logoutDealer();
    closeSidebar();
    navigate("/", { replace: true });
  };

  if (!currentDealer || !isAuthenticated()) {
    return <Navigate to="/dealer/login" replace />;
  }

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
  const isSuspended = registrationStatus === "suspended";

  const isCompletingRegistration =
    registrationStatus == null &&
    location.pathname.startsWith("/dealer/dashboard/complete-registration");

  const portalTitle = isAuthorizedDealer
    ? copy.portal.authorized
    : isRegisteredShowroom
      ? copy.portal.showroom
      : copy.portal.dealer;

  const getStatusInfo = () => {
    if (isPending) {
      return {
        icon: Clock,
        title: copy.registration.pendingTitle,
        description: copy.registration.pendingDescription,
        badge: copy.registration.pendingBadge,
        badgeClass: "bg-amber-500/10 text-amber-600",
        iconClass: "bg-amber-500/10 text-amber-600",
      };
    }

    if (isRejected) {
      return {
        icon: XCircle,
        title: copy.registration.rejectedTitle,
        description: copy.registration.rejectedDescription,
        badge: copy.registration.rejectedBadge,
        badgeClass: "bg-red-500/10 text-red-500",
        iconClass: "bg-red-500/10 text-red-500",
      };
    }

    if (isSuspended) {
      return {
        icon: AlertCircle,
        title: copy.registration.suspendedTitle,
        description: copy.registration.suspendedDescription,
        badge: copy.registration.suspendedBadge,
        badgeClass: "bg-red-500/10 text-red-500",
        iconClass: "bg-red-500/10 text-red-500",
      };
    }

    return {
      icon: AlertCircle,
      title: copy.registration.incompleteTitle,
      description: copy.registration.incompleteDescription,
      badge: copy.registration.incompleteBadge,
      badgeClass: "bg-blue-500/10 text-blue-600",
      iconClass: "bg-blue-500/10 text-blue-600",
    };
  };

  if (!isApproved && !isCompletingRegistration) {
    const statusInfo = getStatusInfo();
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
                {copy.common.autoNest}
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
                {copy.common.dealerInformation}
              </p>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[var(--muted)]">
                    {copy.common.businessName}
                  </span>

                  <span className="text-right font-semibold">
                    {currentDealer.businessName}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[var(--muted)]">
                    {copy.common.email}
                  </span>

                  <span className="break-all text-right font-medium">
                    {currentDealer.email}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[var(--muted)]">
                    {copy.common.accountType}
                  </span>

                  <span className="text-right font-semibold">
                    {isAuthorizedDealer
                      ? copy.common.authorizedDealer
                      : isRegisteredShowroom
                        ? copy.common.registeredShowroom
                        : copy.common.notSelected}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[var(--muted)]">
                    {copy.common.status}
                  </span>

                  <span className="font-semibold">{statusInfo.badge}</span>
                </div>
              </div>
            </div>

            {isPending && (
              <div className="mt-6 flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-left">
                <Clock className="mt-0.5 shrink-0 text-amber-600" size={20} />

                <p className="text-sm leading-6 text-[var(--muted)]">
                  {copy.registration.pendingNotice}
                </p>
              </div>
            )}

            {isRejected && (
              <div className="mt-6 flex gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-left">
                <XCircle className="mt-0.5 shrink-0 text-red-500" size={20} />

                <p className="text-sm leading-6 text-[var(--muted)]">
                  {copy.registration.rejectedNotice}
                </p>
              </div>
            )}

            {registrationStatus == null && (
              <Link
                to="/dealer/dashboard/complete-registration"
                className="mt-6 inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                {copy.registration.completeRegistration}
              </Link>
            )}

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/"
                className="rounded-xl border border-[var(--border)] px-6 py-3 text-sm font-semibold transition hover:bg-[var(--surface-secondary)]"
              >
                {copy.common.visitWebsite}
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
              >
                <LogOut size={17} />
                {copy.common.logout}
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-[var(--muted)]">
            {copy.common.registrationSystem}
          </p>
        </div>
      </div>
    );
  }

  if (isApproved && !hasValidCategory) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 text-[var(--text)]">
        <div className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <AlertCircle size={40} className="mx-auto text-amber-500" />

          <h1 className="mt-4 text-xl font-bold">
            {copy.registration.categoryRequired}
          </h1>

          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            {copy.registration.categoryDescription}
          </p>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-6 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
          >
            {copy.common.logout}
          </button>
        </div>
      </div>
    );
  }

  /*
   * Category-based route protection.
   *
   * Authorized Dealer:
   * - Can access Business Profile.
   * - Cannot access Showroom Profile.
   *
   * Registered Showroom:
   * - Can access Showroom Profile.
   * - Cannot access Brand Authorization or Business Profile.
   */
  if (isApproved && isRegisteredShowroom) {
    const showroomForbiddenRoutes = [
      "/dealer/dashboard/authorization",
      "/dealer/dashboard/profile",
    ];

    const isForbiddenRoute = showroomForbiddenRoutes.some(
      (route) =>
        location.pathname === route ||
        location.pathname.startsWith(`${route}/`),
    );

    if (isForbiddenRoute) {
      return <Navigate to="/dealer/dashboard/showroom-profile" replace />;
    }
  }

  if (
    isApproved &&
    isAuthorizedDealer &&
    (location.pathname === "/dealer/dashboard/showroom-profile" ||
      location.pathname.startsWith("/dealer/dashboard/showroom-profile/"))
  ) {
    return <Navigate to="/dealer/dashboard/profile" replace />;
  }

  /*
   * Permission policy:
   *
   * Authorized Dealer:
   * - New and Used Cars
   * - New and Used Motorcycles
   * - New and Used Bicycles
   *
   * Registered Showroom:
   * - New Cars
   * - New Motorcycles
   * - New Bicycles
   *
   * Used inventory management is not exposed to Showrooms.
   */
  const navigationItems: NavigationItem[] = [
    {
      label: copy.navigation.overview,
      path: "/dealer/dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: copy.navigation.addNewCar,
      path: "/dealer/dashboard/add-new-car",
      icon: PlusCircle,
    },
    {
      label: copy.navigation.carInventory,
      path: "/dealer/dashboard/inventory",
      icon: CarFront,
    },
    {
      label: copy.navigation.addNewMotorcycle,
      path: "/dealer/dashboard/add-motorcycle",
      icon: Bike,
    },
    {
      label: copy.navigation.motorcycleListings,
      path: "/dealer/dashboard/motorcycles",
      icon: Bike,
    },
    {
      label: copy.navigation.addNewBicycle,
      path: "/dealer/dashboard/add-bicycle",
      icon: PlusCircle,
    },
    {
      label: copy.navigation.bicycleListings,
      path: "/dealer/dashboard/bicycles",
      icon: Bike,
    },
    {
      label: copy.navigation.inquiries,
      path: "/dealer/dashboard/inquiries",
      icon: MessageSquare,
    },
    {
      label: copy.navigation.carOffers,
      path: "/dealer/dashboard/car-offers",
      icon: Tag,
    },
    {
      label: copy.navigation.testDrives,
      path: "/dealer/dashboard/test-drives",
      icon: CalendarDays,
    },
    {
      label: copy.navigation.bookings,
      path: "/dealer/dashboard/bookings",
      icon: CalendarDays,
    },
    ...(isAuthorizedDealer
      ? [
          {
            label: copy.navigation.authorization,
            path: "/dealer/dashboard/authorization",
            icon: ShieldCheck,
          },
        ]
      : []),
    ...(isRegisteredShowroom
      ? [
          {
            label: copy.navigation.documents,
            path: "/dealer/dashboard/documents",
            icon: FileText,
          },
        ]
      : []),
    {
      label: copy.navigation.promotions,
      path: "/dealer/dashboard/promotions",
      icon: Tag,
    },
    {
      label: isRegisteredShowroom
        ? copy.navigation.showroomProfile
        : copy.navigation.businessProfile,
      path: isRegisteredShowroom
        ? "/dealer/dashboard/showroom-profile"
        : "/dealer/dashboard/profile",
      icon: isRegisteredShowroom ? Store : UserRound,
    },
  ];

  const sidebarContent = (
    <>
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
            <h2 className="text-lg font-bold tracking-tight">
              {copy.common.autoNest}
            </h2>

            <p className="text-xs text-[var(--muted)]">{portalTitle}</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={closeSidebar}
          className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] lg:hidden"
          aria-label={copy.common.closeSidebar}
        >
          <X size={20} />
        </button>
      </div>

      <div className="shrink-0 border-b border-[var(--border)] p-4">
        <div className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)]">
            <Store size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {currentDealer.businessName || copy.common.dealerAccount}
            </p>

            <p className="truncate text-xs text-[var(--muted)]">
              {currentDealer.email || copy.common.dealer}
            </p>

            <p className="mt-1 truncate text-[10px] font-medium text-[var(--accent)]">
              {isAuthorizedDealer
                ? copy.common.authorizedDealer
                : copy.common.registeredShowroom}
            </p>
          </div>
        </div>
      </div>

      <nav
        id="mobile-dealer-navigation"
        aria-label={copy.navigation.overview}
        className="flex-1 space-y-1 overflow-y-auto p-3"
      >
        <p className="px-3 pb-2 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
          {copy.common.businessManagement}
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

      <div className="shrink-0 border-t border-[var(--border)] p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/10"
        >
          <LogOut size={19} />
          {copy.common.logout}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] lg:flex">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] lg:hidden"
          onClick={closeSidebar}
        >
          <aside
            id="mobile-dealer-navigation-panel"
            className="flex h-full w-[min(290px,85vw)] flex-col border-r border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
            aria-label={copy.navigation.overview}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="min-h-screen min-w-0 lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 transition hover:bg-[var(--surface-secondary)] lg:hidden"
              aria-label={copy.common.openNavigation}
              aria-expanded={sidebarOpen}
              aria-controls="mobile-dealer-navigation-panel"
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{portalTitle}</p>

              <p className="hidden text-xs text-[var(--muted)] sm:block">
                {copy.common.manageBusiness}
              </p>
            </div>
          </div>

          <Link
            to="/"
            className="shrink-0 text-xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--text)] sm:text-sm"
          >
            {copy.common.visitWebsite}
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
