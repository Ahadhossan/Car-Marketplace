import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CarFront,
  Bike,
  Menu,
  X,
  Heart,
  Store,
  UserRound,
  ChevronDown,
  LogOut,
  GitCompareArrows,
  UserCircle,
  LayoutDashboard,
  ClipboardList,
  UserCog,
  LogIn,
  PlusCircle,
  ArrowUpRight,
  Building2,
  Home,
  Phone,
  Languages,
  Tag,
  Check,
  Compass,
} from "lucide-react";
import toast from "react-hot-toast";

import ThemeToggle from "./ThemeToggle";

import { useWishlistStore } from "../../store/wishlistStore";
import { useCustomerAuthStore } from "../../store/customerAuthStore";
import { useDealerAuthStore } from "../../store/dealerAuthStore";
import { useNewCarStore } from "../../store/newCarStore";
import { useUsedCarStore } from "../../store/usedCarStore";

import { useLanguage } from "../../i18n/LanguageContext";

type Language = "en" | "bn";

type NavChild = {
  name: string;
  translationKey: string;
  path: string;
};

type NavItem = {
  name: string;
  translationKey: string;
  path?: string;
  icon?: typeof CarFront;
  children?: NavChild[];
};

const navItems: NavItem[] = [
  {
    name: "Home",
    translationKey: "nav.home",
    path: "/",
    icon: Home,
  },
  {
    name: "Cars",
    translationKey: "nav.cars",
    icon: CarFront,
    children: [
      {
        name: "New Cars",
        translationKey: "nav.newCars",
        path: "/new-cars",
      },
      {
        name: "Used Cars",
        translationKey: "nav.usedCars",
        path: "/cars",
      },
    ],
  },
  {
    name: "Motorcycles",
    translationKey: "nav.motorcycles",
    icon: Bike,
    children: [
      {
        name: "New Motorcycles",
        translationKey: "nav.newMotorcycles",
        path: "/new-motorcycles",
      },
      {
        name: "Used Motorcycles",
        translationKey: "nav.usedMotorcycles",
        path: "/motorcycles",
      },
    ],
  },
  {
    name: "More",
    translationKey: "nav.more",
    icon: Compass,
    children: [
      {
        name: "Dealers",
        translationKey: "nav.dealers",
        path: "/dealers",
      },
      {
        name: "Showrooms & Shops",
        translationKey: "nav.showroomsShops",
        path: "/showrooms",
      },
      {
        name: "Promotions",
        translationKey: "nav.promotions",
        path: "/promotions",
      },
    ],
  },
  {
    name: "Compare",
    translationKey: "nav.compare",
    path: "/compare",
    icon: GitCompareArrows,
  },
  {
    name: "Contact",
    translationKey: "nav.contact",
    path: "/contact",
    icon: Phone,
  },
];

const dropdownVariants = {
  hidden: {
    opacity: 0,
    y: -8,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.16,
      ease: "easeOut" as const,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.98,
    transition: {
      duration: 0.12,
      ease: "easeIn" as const,
    },
  },
};

function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const isBangla = language === "bn";
  const shouldReduceMotion = useReducedMotion();

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [openDesktopDropdown, setOpenDesktopDropdown] = useState<string | null>(
    null,
  );
  const [openMobileDropdown, setOpenMobileDropdown] = useState<string | null>(
    null,
  );

  const navigate = useNavigate();
  const location = useLocation();
  const navbarRef = useRef<HTMLElement>(null);

  // Customer authentication
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );
  const customers = useCustomerAuthStore((state) => state.customers);
  const isCustomerAuthenticated = useCustomerAuthStore((state) =>
    state.isAuthenticated(),
  );
  const logoutCustomer = useCustomerAuthStore((state) => state.logoutCustomer);

  // Dealer authentication
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);
  const isDealerAuthenticated = useDealerAuthStore((state) =>
    state.isAuthenticated(),
  );
  const logoutDealer = useDealerAuthStore((state) => state.logoutDealer);

  // Marketplace stores
  const wishlistItems = useWishlistStore((state) => state.items);
  const newCars = useNewCarStore((state) => state.cars);
  const usedCars = useUsedCarStore((state) => state.cars);

  // Validate customer account
  const currentCustomerId = useMemo(() => {
    if (!isCustomerAuthenticated || !currentCustomer) {
      return null;
    }

    const customer = customers.find((item) => item.id === currentCustomer.id);

    return customer?.accountStatus === "active" ? currentCustomer.id : null;
  }, [isCustomerAuthenticated, currentCustomer, customers]);

  const isDealer = Boolean(currentDealer && isDealerAuthenticated);

  const isCustomer = Boolean(
    !isDealer &&
    currentCustomer &&
    isCustomerAuthenticated &&
    currentCustomerId,
  );

  const isLoggedIn = isDealer || isCustomer;

  const isRegisteredShowroom =
    currentDealer?.registrationCategory === "registered-showroom";

  const dealerProfilePath = isRegisteredShowroom
    ? "/dealer/dashboard/showroom-profile"
    : "/dealer/dashboard/profile";

  // Wishlist count
  const wishlistCount = useMemo(() => {
    if (!currentCustomerId) return 0;

    return wishlistItems.filter((item) => {
      if ((item.customerId ?? null) !== currentCustomerId) {
        return false;
      }

      if (item.type === "new") {
        const car = newCars.find((itemCar) => itemCar.id === item.carId);

        if (!car) return false;

        const active = !car.listingStatus || car.listingStatus === "active";

        return active && Number.isInteger(car.stock) && car.stock > 0;
      }

      const car = usedCars.find((itemCar) => itemCar.id === item.carId);

      return Boolean(car && car.status === "available");
    }).length;
  }, [wishlistItems, currentCustomerId, newCars, usedCars]);

  const currentPath = location.pathname;

  const isCarsRoute =
    currentPath === "/new-cars" ||
    currentPath.startsWith("/new-cars/") ||
    currentPath === "/cars" ||
    currentPath.startsWith("/cars/");

  const isMotorcyclesRoute =
    currentPath === "/new-motorcycles" ||
    currentPath.startsWith("/new-motorcycles/") ||
    currentPath === "/motorcycles" ||
    currentPath.startsWith("/motorcycles/");

  const isDealersRoute =
    currentPath === "/dealers" || currentPath.startsWith("/dealers/");

  const isShowroomsRoute =
    currentPath === "/showrooms" || currentPath.startsWith("/showrooms/");

  const isPromotionsRoute =
    currentPath === "/promotions" || currentPath.startsWith("/promotions/");

  const isCompareRoute =
    currentPath === "/compare" || currentPath.startsWith("/compare/");

  const isContactRoute =
    currentPath === "/contact" || currentPath.startsWith("/contact/");

  const isMoreRoute = isDealersRoute || isShowroomsRoute || isPromotionsRoute;

  // Close menus
  const closeMenu = () => {
    setIsMobileOpen(false);
    setIsProfileOpen(false);
    setIsLoginOpen(false);
    setOpenDesktopDropdown(null);
    setOpenMobileDropdown(null);
  };

  useEffect(() => {
    closeMenu();
  }, [location.pathname]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target as Node)
      ) {
        closeMenu();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const translated = (key: string) => {
    const customTranslations: Record<string, { en: string; bn: string }> = {
      "nav.motorcycles": {
        en: "Motorcycles",
        bn: "মোটরসাইকেল",
      },
      "nav.newMotorcycles": {
        en: "New Motorcycles",
        bn: "নতুন মোটরসাইকেল",
      },
      "nav.usedMotorcycles": {
        en: "Used Motorcycles",
        bn: "ব্যবহৃত মোটরসাইকেল",
      },
      "nav.more": {
        en: "More",
        bn: "আরও",
      },
      "nav.promotions": {
        en: "Promotions",
        bn: "প্রমোশন",
      },
    };

    const custom = customTranslations[key];

    if (custom) {
      return isBangla ? custom.bn : custom.en;
    }

    return t(key as Parameters<typeof t>[0]);
  };

  const handleLanguageChange = (nextLanguage: Language) => {
    setLanguage(nextLanguage);
  };

  const handleLogin = (accountType: "customer" | "dealer") => {
    closeMenu();

    navigate(accountType === "customer" ? "/customer/login" : "/dealer/login");
  };

  // Car selling action
  const handleSellYourCar = () => {
    closeMenu();

    if (isDealer) {
      navigate("/dealer/dashboard/add-new-car");
      return;
    }

    const destination = "/sell-car/create";

    if (isCustomer) {
      navigate(destination);
      return;
    }

    navigate("/customer/login", {
      state: {
        from: destination,
        accountType: "customer",
      },
    });
  };

  const handleLogout = () => {
    logoutCustomer();
    logoutDealer();

    closeMenu();
    navigate("/", { replace: true });

    toast.success(
      isBangla ? "সফলভাবে লগআউট হয়েছে।" : "Logged out successfully.",
    );
  };

  const isItemActive = (item: NavItem) => {
    if (item.name === "Cars") return isCarsRoute;
    if (item.name === "Motorcycles") return isMotorcyclesRoute;
    if (item.name === "More") return isMoreRoute;

    if (item.path === "/") return currentPath === "/";

    if (item.path === "/compare") return isCompareRoute;
    if (item.path === "/contact") return isContactRoute;

    return Boolean(
      item.path &&
      (currentPath === item.path || currentPath.startsWith(`${item.path}/`)),
    );
  };

  const animationProps = shouldReduceMotion
    ? {
        initial: false as const,
        animate: undefined,
        exit: undefined,
      }
    : {};

  // Language switcher

  const LanguageSwitcher = ({ mobile = false }: { mobile?: boolean }) => {
    const [isLanguageOpen, setIsLanguageOpen] = useState(false);
    const languageRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const handleOutsideClick = (event: MouseEvent) => {
        if (
          languageRef.current &&
          !languageRef.current.contains(event.target as Node)
        ) {
          setIsLanguageOpen(false);
        }
      };

      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setIsLanguageOpen(false);
        }
      };

      document.addEventListener("mousedown", handleOutsideClick);
      document.addEventListener("keydown", handleEscape);

      return () => {
        document.removeEventListener("mousedown", handleOutsideClick);
        document.removeEventListener("keydown", handleEscape);
      };
    }, []);

    return (
      <div
        ref={languageRef}
        className={`relative ${mobile ? "w-full" : "shrink-0"}`}
      >
        <button
          type="button"
          onClick={() => setIsLanguageOpen((previous) => !previous)}
          aria-expanded={isLanguageOpen}
          aria-haspopup="true"
          aria-label={isBangla ? "ভাষা নির্বাচন" : "Select language"}
          className={`flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)]/50 hover:bg-[var(--surface-secondary)] ${
            mobile ? "w-full justify-between" : ""
          }`}
        >
          <span className="flex items-center gap-2">
            <Languages size={17} />
            {language === "bn" ? "বাংলা" : "English"}
          </span>

          <ChevronDown
            size={15}
            className={`transition-transform ${
              isLanguageOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence>
          {isLanguageOpen && (
            <motion.div
              {...animationProps}
              variants={dropdownVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className={`absolute top-full z-[80] mt-2 w-44 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl ${
                mobile ? "left-0" : "right-0"
              }`}
            >
              <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                {isBangla ? "ভাষা নির্বাচন" : "Choose Language"}
              </p>

              {(
                [
                  { value: "en", label: "English" },
                  { value: "bn", label: "বাংলা" },
                ] as const
              ).map((item) => {
                const active = language === item.value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      handleLanguageChange(item.value);
                      setIsLanguageOpen(false);
                    }}
                    aria-pressed={active}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                        : "text-[var(--text)] hover:bg-[var(--surface-secondary)]"
                    }`}
                  >
                    {item.label}

                    {active && <Check size={16} />}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  // Wishlist
  const WishlistLink = ({ mobile = false }: { mobile?: boolean }) => (
    <NavLink
      to="/wishlist"
      onClick={closeMenu}
      aria-label={isBangla ? "পছন্দের তালিকা" : "Wishlist"}
      className={({ isActive }) =>
        `relative flex items-center gap-2 rounded-xl text-sm font-semibold transition ${
          isActive
            ? "text-[var(--accent)]"
            : "text-[var(--muted)] hover:text-[var(--text)]"
        } ${mobile ? "w-fit px-2 py-2" : "shrink-0 px-2 py-2"}`
      }
    >
      <span className="relative">
        <Heart size={19} fill={wishlistCount > 0 ? "currentColor" : "none"} />

        {wishlistCount > 0 && (
          <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
            {wishlistCount > 99 ? "99+" : wishlistCount}
          </span>
        )}
      </span>

      <span>{translated("nav.wishlist")}</span>
    </NavLink>
  );

  // Login dropdown
  const LoginMenu = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`relative ${mobile ? "w-full" : "shrink-0"}`}>
      <button
        type="button"
        onClick={() => {
          setIsLoginOpen((previous) => !previous);
          setIsProfileOpen(false);
        }}
        aria-expanded={isLoginOpen}
        aria-haspopup="true"
        className={`flex items-center gap-2 rounded-xl text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] ${
          mobile
            ? "w-full justify-between border border-[var(--border)] p-3.5"
            : "whitespace-nowrap px-3 py-2.5"
        }`}
      >
        <span className="flex items-center gap-2">
          <LogIn size={18} />
          {translated("nav.login")}
        </span>

        <ChevronDown
          size={16}
          className={`transition-transform ${isLoginOpen ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {isLoginOpen && (
          <motion.div
            {...animationProps}
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`z-[70] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl ${
              mobile
                ? "relative mt-2 w-full"
                : "absolute right-0 top-full mt-3 w-72"
            }`}
          >
            <div className="px-3 py-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                {isBangla ? "AutoNest-এ স্বাগতম" : "Welcome to AutoNest"}
              </p>

              <p className="mt-1 text-xs text-[var(--muted)]">
                {isBangla
                  ? "কীভাবে এগোতে চান নির্বাচন করুন"
                  : "Choose how you want to continue"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleLogin("customer")}
              className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[var(--surface-secondary)]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                <UserRound size={21} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[var(--text)]">
                  {isBangla ? "কাস্টমার লগইন" : "Customer Login"}
                </span>
                <span className="mt-0.5 block text-xs text-[var(--muted)]">
                  {isBangla
                    ? "গাড়ি খুঁজুন এবং বুক করুন"
                    : "Explore and book vehicles"}
                </span>
              </span>

              <ArrowUpRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => handleLogin("dealer")}
              className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[var(--surface-secondary)]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500">
                <Store size={21} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[var(--text)]">
                  {isBangla ? "ডিলার / শোরুম" : "Dealer / Showroom"}
                </span>
                <span className="mt-0.5 block text-xs text-[var(--muted)]">
                  {isBangla
                    ? "আপনার ব্যবসা পরিচালনা করুন"
                    : "Manage your business"}
                </span>
              </span>

              <ArrowUpRight size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  // Profile dropdown
  const ProfileMenu = ({ mobile = false }: { mobile?: boolean }) => {
    const profileName = isDealer
      ? currentDealer?.businessName
      : currentCustomer?.fullName;

    const profileEmail = isDealer
      ? currentDealer?.email
      : currentCustomer?.email;

    return (
      <div className={`relative ${mobile ? "w-full" : "shrink-0"}`}>
        <button
          type="button"
          onClick={() => {
            setIsProfileOpen((previous) => !previous);
            setIsLoginOpen(false);
          }}
          aria-label={isBangla ? "প্রোফাইল মেনু" : "Profile menu"}
          aria-expanded={isProfileOpen}
          aria-haspopup="true"
          className={`flex items-center gap-2 rounded-xl border border-[var(--border)] p-2 text-[var(--text)] transition hover:border-[var(--accent)]/50 hover:bg-[var(--surface-secondary)] ${
            mobile ? "w-full justify-between p-3" : "max-w-48"
          }`}
        >
          <span className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)]">
              {isDealer ? <Store size={20} /> : <UserRound size={20} />}
            </span>
          </span>

          <ChevronDown
            size={16}
            className={`shrink-0 transition-transform ${
              isProfileOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence>
          {isProfileOpen && (
            <motion.div
              {...animationProps}
              variants={dropdownVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className={`z-[70] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl ${
                mobile
                  ? "relative mt-2 w-full"
                  : "absolute right-0 top-full mt-3 w-64"
              }`}
            >
              <div className="border-b border-[var(--border)] px-3 py-3">
                <p className="truncate text-sm font-bold text-[var(--text)]">
                  {profileName || "AutoNest Account"}
                </p>

                <p className="mt-1 truncate text-xs text-[var(--muted)]">
                  {profileEmail}
                </p>

                <span className="mt-2 inline-flex rounded-full bg-[var(--accent)]/10 px-2.5 py-1 text-[10px] font-bold text-[var(--accent)]">
                  {isDealer
                    ? isBangla
                      ? "ডিলার অ্যাকাউন্ট"
                      : "Dealer Account"
                    : isBangla
                      ? "কাস্টমার অ্যাকাউন্ট"
                      : "Customer Account"}
                </span>
              </div>

              <div className="flex flex-col gap-1 py-2">
                {isCustomer && (
                  <>
                    <NavLink
                      to="/account"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                    >
                      <UserCircle size={18} />
                      {translated("nav.myAccount")}
                    </NavLink>

                    <NavLink
                      to="/my-bookings"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                    >
                      <ClipboardList size={18} />
                      {isBangla ? "আমার বুকিং" : "My Bookings"}
                    </NavLink>

                    <NavLink
                      to="/account/my-listings"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                    >
                      <CarFront size={18} />
                      {isBangla ? "আমার গাড়ির লিস্টিং" : "My Car Listings"}
                    </NavLink>

                    <NavLink
                      to="/account/my-motorcycle-listings"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                    >
                      <Bike size={18} />
                      {isBangla
                        ? "আমার মোটরসাইকেল লিস্টিং"
                        : "My Motorcycle Listings"}
                    </NavLink>
                    <NavLink
                      to="/account?tab=test-drives"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                    >
                      <ClipboardList size={18} />
                      {isBangla ? "আমার টেস্ট ড্রাইভ" : "My Test Drives"}
                    </NavLink>
                  </>
                )}

                {isDealer && (
                  <>
                    <NavLink
                      to="/dealer/dashboard"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                    >
                      <LayoutDashboard size={18} />
                      {isBangla ? "ডিলার ড্যাশবোর্ড" : "Dealer Dashboard"}
                    </NavLink>

                    <NavLink
                      to="/dealer/dashboard/add-new-car"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                    >
                      <PlusCircle size={18} />
                      {isBangla ? "নতুন গাড়ি যোগ করুন" : "Add New Car"}
                    </NavLink>

                    <NavLink
                      to="/dealer/dashboard/inventory"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                    >
                      <CarFront size={18} />
                      {isBangla ? "আমার ইনভেন্টরি" : "My Inventory"}
                    </NavLink>

                    <NavLink
                      to={dealerProfilePath}
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                    >
                      <UserCog size={18} />
                      {isBangla ? "ব্যবসায়িক প্রোফাইল" : "Business Profile"}
                    </NavLink>
                  </>
                )}

                <NavLink
                  to="/compare"
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                >
                  <GitCompareArrows size={18} />
                  {isBangla ? "তুলনা করুন" : "Compare"}
                </NavLink>
              </div>

              <div className="border-t border-[var(--border)] pt-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
                >
                  <LogOut size={18} />
                  {translated("nav.logout")}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  // Desktop navigation item
  const DesktopNavItem = ({ item }: { item: NavItem }) => {
    const active = isItemActive(item);
    const hasChildren = Boolean(item.children?.length);

    if (hasChildren) {
      const isDropdownOpen = openDesktopDropdown === item.name;

      return (
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              setOpenDesktopDropdown((previous) =>
                previous === item.name ? null : item.name,
              );
              setIsProfileOpen(false);
              setIsLoginOpen(false);
            }}
            aria-expanded={isDropdownOpen}
            aria-haspopup="true"
            className={`relative flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-3 text-[13px] font-semibold transition-colors ${
              active
                ? "text-[var(--accent)]"
                : "text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            {translated(item.translationKey)}

            <ChevronDown
              size={14}
              className={`transition-transform ${
                isDropdownOpen ? "rotate-180" : ""
              }`}
            />

            <span
              className={`absolute bottom-1 left-2.5 right-2.5 h-0.5 rounded-full bg-[var(--accent)] transition-transform ${
                active ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </button>

          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div
                {...animationProps}
                variants={dropdownVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="absolute left-0 top-full z-[70] mt-2 w-60 origin-top-left rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl"
              >
                {item.children?.map((child) => (
                  <NavLink
                    key={child.path}
                    to={child.path}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${
                        isActive
                          ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                          : "text-[var(--text)] hover:bg-[var(--surface-secondary)]"
                      }`
                    }
                  >
                    {translated(child.translationKey)}
                    <ArrowUpRight size={15} />
                  </NavLink>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    }

    return (
      <NavLink
        to={item.path!}
        end={item.path === "/"}
        onClick={closeMenu}
        className={() =>
          `relative flex shrink-0 items-center whitespace-nowrap rounded-lg px-2.5 py-3 text-[13px] font-semibold transition-colors ${
            active
              ? "text-[var(--accent)]"
              : "text-[var(--muted)] hover:text-[var(--text)]"
          }`
        }
      >
        {translated(item.translationKey)}

        <span
          className={`absolute bottom-1 left-2.5 right-2.5 h-0.5 rounded-full bg-[var(--accent)] transition-transform ${
            active ? "scale-x-100" : "scale-x-0"
          }`}
        />
      </NavLink>
    );
  };

  return (
    <header
      ref={navbarRef}
      className="sticky top-0 z-50 w-full border-b border-[var(--border)] bg-[var(--background)]/95 shadow-sm backdrop-blur-2xl"
    >
      <nav
        className="mx-auto flex min-h-[68px] w-full max-w-[1920px] items-center justify-between gap-3 px-3 py-2 sm:px-5 lg:px-6 2xl:px-8"
        aria-label={isBangla ? "প্রধান নেভিগেশন" : "Main navigation"}
      >
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="group flex shrink-0 items-center gap-2"
          aria-label="AutoNest Home"
        >
          <motion.div
            whileHover={
              shouldReduceMotion ? undefined : { rotate: -5, scale: 1.05 }
            }
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm sm:h-11 sm:w-11"
          >
            <CarFront size={24} strokeWidth={2.5} />
          </motion.div>

          <span className="font-heading text-xl font-extrabold tracking-tight text-[var(--text)] sm:text-2xl">
            Auto<span className="text-[var(--accent)]">Nest</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden min-w-0 flex-1 items-center justify-center gap-0 xl:flex 2xl:gap-1">
          {navItems.map((item) => (
            <DesktopNavItem key={item.name} item={item} />
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden shrink-0 items-center gap-1.5 xl:flex 2xl:gap-2">
          <WishlistLink />

          <div className="mx-1 h-7 w-px shrink-0 bg-[var(--border)]" />

          <div className="hidden 2xl:block">
            <LanguageSwitcher />
          </div>

          <ThemeToggle />

          {!isLoggedIn ? <LoginMenu /> : <ProfileMenu />}

          <motion.button
            type="button"
            onClick={handleSellYourCar}
            whileHover={shouldReduceMotion ? undefined : { y: -2 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[var(--accent)] px-3 py-3 text-sm font-bold text-[var(--accent-foreground)] shadow-sm transition-shadow hover:shadow-lg hover:shadow-[var(--accent)]/20 2xl:px-4"
          >
            <PlusCircle size={17} />

            <span className="hidden 2xl:inline">
              {isBangla
                ? isDealer
                  ? "নতুন গাড়ি যোগ করুন"
                  : "গাড়ি বিক্রি করুন"
                : isDealer
                  ? "Add New Car"
                  : "Sell Vehicle"}
            </span>

            <span className="2xl:hidden">{isBangla ? "বিক্রি" : "Sell"}</span>
          </motion.button>
        </div>

        {/* Tablet and mobile actions */}
        <div className="flex shrink-0 items-center gap-2 xl:hidden">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>

          <button
            type="button"
            onClick={() => {
              setIsMobileOpen((previous) => !previous);
              setIsLoginOpen(false);
              setIsProfileOpen(false);
              setOpenDesktopDropdown(null);
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition hover:border-[var(--accent)]/50 hover:bg-[var(--surface-secondary)]"
            aria-label={
              isMobileOpen
                ? isBangla
                  ? "মেনু বন্ধ করুন"
                  : "Close menu"
                : isBangla
                  ? "মেনু খুলুন"
                  : "Open menu"
            }
            aria-expanded={isMobileOpen}
            aria-controls="mobile-navigation"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isMobileOpen ? "close" : "open"}
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, rotate: -45, scale: 0.7 }
                }
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={
                  shouldReduceMotion
                    ? undefined
                    : { opacity: 0, rotate: 45, scale: 0.7 }
                }
                transition={{ duration: 0.15 }}
              >
                {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </nav>

      {/* Mobile / Tablet navigation */}
      <AnimatePresence initial={false}>
        {isMobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[var(--border)] bg-[var(--surface)] shadow-xl xl:hidden"
          >
            <div
              id="mobile-navigation"
              className="max-h-[calc(100dvh-68px)] overflow-y-auto px-4 py-5 sm:px-6"
            >
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
                {/* Mobile language */}
                <div className="sm:hidden">
                  <LanguageSwitcher mobile />
                </div>

                {/* Main navigation */}
                <div className="flex flex-col gap-1">
                  {navItems.map((item) => {
                    const active = isItemActive(item);
                    const hasChildren = Boolean(item.children?.length);
                    const Icon = item.icon;

                    if (hasChildren) {
                      const expanded = openMobileDropdown === item.name;

                      return (
                        <div key={item.name}>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMobileDropdown((previous) =>
                                previous === item.name ? null : item.name,
                              )
                            }
                            aria-expanded={expanded}
                            className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold transition-colors ${
                              active
                                ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                                : "text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              {Icon && <Icon size={19} />}
                              {translated(item.translationKey)}
                            </span>

                            <ChevronDown
                              size={17}
                              className={`transition-transform ${
                                expanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>

                          <AnimatePresence>
                            {expanded && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                              >
                                <div className="ml-5 mt-1 flex flex-col gap-1 border-l-2 border-[var(--border)] py-1 pl-3">
                                  {item.children?.map((child) => (
                                    <NavLink
                                      key={child.path}
                                      to={child.path}
                                      onClick={closeMenu}
                                      className={({ isActive }) =>
                                        `rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                                          isActive
                                            ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                                            : "text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
                                        }`
                                      }
                                    >
                                      {translated(child.translationKey)}
                                    </NavLink>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    }

                    return (
                      <NavLink
                        key={item.path}
                        to={item.path!}
                        end={item.path === "/"}
                        onClick={closeMenu}
                        className={() =>
                          `flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold transition-colors ${
                            active
                              ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                              : "text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
                          }`
                        }
                      >
                        <span className="flex items-center gap-3">
                          {Icon && <Icon size={19} />}
                          {translated(item.translationKey)}
                        </span>

                        {active && (
                          <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                        )}
                      </NavLink>
                    );
                  })}
                </div>

                {/* Quick actions */}
                <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-4">
                  <WishlistLink mobile />

                  {isCustomer && (
                    <NavLink
                      to="/my-bookings"
                      onClick={closeMenu}
                      className="flex w-fit items-center gap-2 rounded-xl px-2 py-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--accent)]"
                    >
                      <ClipboardList size={18} />
                      {isBangla ? "আমার বুকিং" : "My Bookings"}
                    </NavLink>
                  )}

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] px-3 py-3">
                    <span className="text-sm font-medium text-[var(--muted)]">
                      {isBangla ? "থিম" : "Appearance"}
                    </span>
                    <ThemeToggle />
                  </div>
                </div>

                {/* Account actions */}
                <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-4">
                  {!isLoggedIn ? <LoginMenu mobile /> : <ProfileMenu mobile />}

                  <button
                    type="button"
                    onClick={handleSellYourCar}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-bold text-[var(--accent-foreground)] shadow-sm transition hover:shadow-lg hover:shadow-[var(--accent)]/20"
                  >
                    <PlusCircle size={18} />

                    {isBangla
                      ? isDealer
                        ? "নতুন গাড়ি যোগ করুন"
                        : "আপনার গাড়ি বিক্রি করুন"
                      : isDealer
                        ? "Add New Car"
                        : "Sell Your Vehicle"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navbar;
