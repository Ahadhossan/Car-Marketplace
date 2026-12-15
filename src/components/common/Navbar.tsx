import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  CarFront,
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
} from "lucide-react";
import toast from "react-hot-toast";

import ThemeToggle from "./ThemeToggle";

import { useWishlistStore } from "../../store/wishlistStore";
import { useCustomerAuthStore } from "../../store/customerAuthStore";
import { useDealerAuthStore } from "../../store/dealerAuthStore";
import { useNewCarStore } from "../../store/newCarStore";
import { useUsedCarStore } from "../../store/usedCarStore";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "New Cars", path: "/new-cars" },
  { name: "Used Cars", path: "/cars" },
  { name: "Dealers", path: "/dealers" },
  { name: "Showrooms", path: "/showrooms" },
  { name: "Compare", path: "/compare" },
  { name: "Contact", path: "/contact" },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const navbarRef = useRef<HTMLElement>(null);

  // Customer Authentication
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const customers = useCustomerAuthStore((state) => state.customers);

  const isCustomerAuthenticated = useCustomerAuthStore((state) =>
    state.isAuthenticated(),
  );

  const logoutCustomer = useCustomerAuthStore((state) => state.logoutCustomer);

  // Dealer Authentication
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const logoutDealer = useDealerAuthStore((state) => state.logoutDealer);

  // Wishlist Store
  const wishlistItems = useWishlistStore((state) => state.items);

  // New and Used Car Inventory
  const newCars = useNewCarStore((state) => state.cars);

  const usedCars = useUsedCarStore((state) => state.cars);

  // Current active customer ID
  const currentCustomerId = useMemo(() => {
    if (!isCustomerAuthenticated || !currentCustomer) {
      return null;
    }

    const customer = customers.find((item) => item.id === currentCustomer.id);

    return customer?.accountStatus === "active" ? currentCustomer.id : null;
  }, [isCustomerAuthenticated, currentCustomer, customers]);

  // Wishlist Count
  // Only count current owner's available vehicles.
  const wishlistCount = useMemo(() => {
    return wishlistItems.filter((item) => {
      // Guest and customer wishlist separation
      if ((item.customerId ?? null) !== currentCustomerId) {
        return false;
      }

      // New Car availability
      if (item.type === "new") {
        const car = newCars.find((car) => car.id === item.carId);

        if (!car) {
          return false;
        }

        const isActiveListing =
          !car.listingStatus || car.listingStatus === "active";

        const hasStock = Number.isInteger(car.stock) && car.stock > 0;

        return isActiveListing && hasStock;
      }

      // Used Car availability
      const car = usedCars.find((car) => car.id === item.carId);

      return !!car && car.status === "available";
    }).length;
  }, [wishlistItems, currentCustomerId, newCars, usedCars]);

  const isDealer = Boolean(currentDealer);
  const isCustomer = Boolean(currentCustomer) && !isDealer;
  const isLoggedIn = isDealer || isCustomer;

  // Current Route
  const currentPath = location.pathname;

  // Dealer and Showroom have independent routes.
  const isDealerRoute =
    currentPath === "/dealers" || currentPath.startsWith("/dealers/");

  const isShowroomRoute =
    currentPath === "/showrooms" || currentPath.startsWith("/showrooms/");

  const closeMenu = () => {
    setIsOpen(false);
    setIsProfileOpen(false);
    setIsLoginOpen(false);
  };

  // Outside Click and Escape Key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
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

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Login Navigation
  const handleLogin = (accountType: "customer" | "dealer") => {
    closeMenu();

    navigate(accountType === "customer" ? "/customer/login" : "/dealer/login");
  };

  // Sell Your Car
  const handleSellYourCar = () => {
    closeMenu();

    const destination = "/sell-car/create";

    if (isCustomer) {
      navigate(destination);
      return;
    }

    if (isDealer) {
      navigate("/dealer/dashboard");
      return;
    }

    navigate("/customer/login", {
      state: { from: destination },
    });
  };

  // Logout
  const handleLogout = () => {
    logoutCustomer();
    logoutDealer();

    closeMenu();
    navigate("/", { replace: true });

    toast.success("Logged out successfully.");
  };

  // Navigation Active State
  const getNavLinkActive = (linkName: string, isActive: boolean) => {
    if (linkName === "Dealers") {
      return isDealerRoute;
    }

    if (linkName === "Showrooms") {
      return isShowroomRoute;
    }

    return isActive;
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative flex items-center whitespace-nowrap text-sm font-semibold transition-all duration-200 ${
      isActive
        ? "text-[var(--accent)]"
        : "text-[var(--muted)] hover:text-[var(--text)]"
    }`;

  // Wishlist Link
  const WishlistLink = ({ mobile = false }: { mobile?: boolean }) => (
    <NavLink
      to="/wishlist"
      onClick={closeMenu}
      className={({ isActive }) =>
        `relative flex items-center gap-2 text-sm font-semibold transition-colors ${
          isActive
            ? "text-[var(--accent)]"
            : "text-[var(--muted)] hover:text-[var(--text)]"
        } ${mobile ? "w-fit" : ""}`
      }
    >
      <span className="relative">
        <Heart
          size={19}
          strokeWidth={1.9}
          fill={wishlistCount > 0 ? "currentColor" : "none"}
        />

        {wishlistCount > 0 && (
          <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
            {wishlistCount > 99 ? "99+" : wishlistCount}
          </span>
        )}
      </span>

      <span>Wishlist</span>
    </NavLink>
  );

  // Customer Only: My Bookings
  const MyBookingsLink = ({ mobile = false }: { mobile?: boolean }) => (
    <NavLink
      to="/my-bookings"
      onClick={closeMenu}
      className={({ isActive }) =>
        `flex items-center gap-2 text-sm font-semibold transition-colors ${
          isActive
            ? "text-[var(--accent)]"
            : "text-[var(--muted)] hover:text-[var(--text)]"
        } ${mobile ? "w-fit" : ""}`
      }
    >
      <ClipboardList size={18} />
      <span>My Bookings</span>
    </NavLink>
  );

  // Login Dropdown
  const LoginMenu = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`relative ${mobile ? "w-full" : ""}`}>
      <button
        type="button"
        onClick={() => {
          setIsLoginOpen((prev) => !prev);
          setIsProfileOpen(false);
        }}
        aria-expanded={isLoginOpen}
        aria-haspopup="true"
        className={`flex items-center gap-2 rounded-xl text-sm font-semibold text-[var(--text)] transition-all hover:text-[var(--accent)] ${
          mobile
            ? "w-full justify-between border border-[var(--border)] p-3.5"
            : "px-3 py-2.5"
        }`}
      >
        <span className="flex items-center gap-2">
          <LogIn size={18} />
          Login
        </span>

        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${
            isLoginOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isLoginOpen && (
        <div
          className={`z-[60] animate-in fade-in slide-in-from-top-2 duration-200 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl ${
            mobile ? "mt-2 w-full" : "absolute right-0 top-full mt-3 w-72"
          }`}
        >
          <div className="px-3 py-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Welcome to AutoNest
            </p>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Choose how you want to continue
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleLogin("customer")}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[var(--surface-secondary)]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 transition group-hover:bg-blue-500 group-hover:text-white">
              <UserRound size={21} />
            </span>

            <span className="flex-1">
              <span className="block text-sm font-semibold text-[var(--text)]">
                Customer Login
              </span>

              <span className="mt-0.5 block text-xs text-[var(--muted)]">
                Explore and book your favorite cars
              </span>
            </span>

            <ArrowUpRight
              size={16}
              className="text-[var(--muted)] transition group-hover:text-[var(--accent)]"
            />
          </button>

          <button
            type="button"
            onClick={() => handleLogin("dealer")}
            className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[var(--surface-secondary)]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500 transition group-hover:bg-purple-500 group-hover:text-white">
              <Store size={21} />
            </span>

            <span className="flex-1">
              <span className="block text-sm font-semibold text-[var(--text)]">
                Dealer / Showroom
              </span>

              <span className="mt-0.5 block text-xs text-[var(--muted)]">
                Manage your dealership
              </span>
            </span>

            <ArrowUpRight
              size={16}
              className="text-[var(--muted)] transition group-hover:text-[var(--accent)]"
            />
          </button>
        </div>
      )}
    </div>
  );

  // Customer / Dealer Profile Menu
  const ProfileMenu = ({ mobile = false }: { mobile?: boolean }) => {
    const profileName = isDealer
      ? currentDealer?.businessName
      : currentCustomer?.fullName;

    const profileEmail = isDealer
      ? currentDealer?.email
      : currentCustomer?.email;

    return (
      <div className={`relative ${mobile ? "w-full" : ""}`}>
        <button
          type="button"
          onClick={() => {
            setIsProfileOpen((prev) => !prev);
            setIsLoginOpen(false);
          }}
          aria-label="Profile menu"
          aria-expanded={isProfileOpen}
          aria-haspopup="true"
          className={`flex items-center gap-2 rounded-xl border border-[var(--border)] p-2 text-[var(--text)] transition hover:border-[var(--accent)]/50 hover:bg-[var(--surface-secondary)] ${
            mobile ? "w-full justify-between p-3" : ""
          }`}
        >
          <span className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)]">
              {isDealer ? <Store size={19} /> : <UserRound size={19} />}
            </span>

            {!mobile && (
              <span className="hidden max-w-24 truncate text-sm font-semibold 2xl:block">
                {profileName || "My Account"}
              </span>
            )}

            {mobile && (
              <span className="text-sm font-semibold">
                {profileName || "My Account"}
              </span>
            )}
          </span>

          <ChevronDown
            size={16}
            className={`transition-transform duration-200 ${
              isProfileOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isProfileOpen && (
          <div
            className={`z-[60] animate-in fade-in slide-in-from-top-2 duration-200 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl ${
              mobile ? "mt-2 w-full" : "absolute right-0 top-full mt-3 w-64"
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
                {isDealer ? "Dealer Account" : "Customer Account"}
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
                    My Account
                  </NavLink>

                  <NavLink
                    to="/my-bookings"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                  >
                    <ClipboardList size={18} />
                    My Bookings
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
                    Dealer Dashboard
                  </NavLink>

                  <NavLink
                    to="/dealer/dashboard/add-car"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                  >
                    <PlusCircle size={18} />
                    Add New Car
                  </NavLink>

                  <NavLink
                    to="/dealer/dashboard/inventory"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                  >
                    <CarFront size={18} />
                    My Inventory
                  </NavLink>

                  <NavLink
                    to="/dealer/dashboard/profile"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                  >
                    <UserCog size={18} />
                    Business Profile
                  </NavLink>
                </>
              )}

              <NavLink
                to="/compare"
                onClick={closeMenu}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
              >
                <GitCompareArrows size={18} />
                Compare Cars
              </NavLink>
            </div>

            <div className="border-t border-[var(--border)] pt-2">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <header
      ref={navbarRef}
      className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/85 shadow-sm backdrop-blur-2xl"
    >
      <nav
        className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 xl:px-8"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="group flex shrink-0 items-center gap-2.5"
          aria-label="AutoNest Home"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm transition duration-300 group-hover:rotate-[-5deg] group-hover:scale-105">
            <CarFront size={25} strokeWidth={2.5} />
          </div>

          <span className="font-heading text-2xl font-extrabold tracking-tight text-[var(--text)]">
            Auto<span className="text-[var(--accent)]">Nest</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-5 2xl:gap-6 xl:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                navLinkClass({
                  isActive: getNavLinkActive(link.name, isActive),
                })
              }
            >
              {({ isActive }) => {
                const active = getNavLinkActive(link.name, isActive);

                return (
                  <span className="relative py-3">
                    {link.name}

                    <span
                      className={`absolute -bottom-0.5 left-0 h-0.5 rounded-full bg-[var(--accent)] transition-all duration-300 ${
                        active ? "w-full" : "w-0"
                      }`}
                    />
                  </span>
                );
              }}
            </NavLink>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 xl:flex">
          <WishlistLink />

          <div className="mx-1 h-7 w-px bg-[var(--border)]" />

          <ThemeToggle />

          {!isLoggedIn ? <LoginMenu /> : <ProfileMenu />}

          {!isDealer && (
            <button
              type="button"
              onClick={handleSellYourCar}
              className="flex items-center gap-2 whitespace-nowrap rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[var(--accent)]/20"
            >
              <PlusCircle size={17} />
              Sell Your Car
            </button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => {
            setIsOpen((prev) => !prev);
            setIsLoginOpen(false);
            setIsProfileOpen(false);
          }}
          className="rounded-xl border border-[var(--border)] p-2.5 text-[var(--text)] transition hover:border-[var(--accent)]/50 hover:bg-[var(--surface-secondary)] xl:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div
          id="mobile-navigation"
          className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-[var(--border)] bg-[var(--surface)] px-5 py-5 shadow-xl xl:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-5">
            {/* Main Links */}
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === "/"}
                  onClick={closeMenu}
                  className={({ isActive }) => {
                    const active = getNavLinkActive(link.name, isActive);

                    return `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      active
                        ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                        : "text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
                    }`;
                  }}
                >
                  {({ isActive }) => {
                    const active = getNavLinkActive(link.name, isActive);

                    return (
                      <>
                        {link.name}

                        {active && (
                          <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                        )}
                      </>
                    );
                  }}
                </NavLink>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <WishlistLink mobile />

              {isCustomer && <MyBookingsLink mobile />}

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[var(--muted)]">
                  Appearance
                </span>

                <ThemeToggle />
              </div>
            </div>

            {/* Account Actions */}
            <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-4">
              {!isLoggedIn ? <LoginMenu mobile /> : <ProfileMenu mobile />}

              {!isDealer && (
                <button
                  type="button"
                  onClick={handleSellYourCar}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-bold text-[var(--accent-foreground)] shadow-sm transition hover:opacity-90"
                >
                  <PlusCircle size={18} />
                  Sell Your Car
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
