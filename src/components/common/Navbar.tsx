import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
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
  PlusCircle,
  Headset,
  UserCog,
  LogIn,
} from "lucide-react";
import toast from "react-hot-toast";

import ThemeToggle from "./ThemeToggle";
import { useWishlistStore } from "../../store/wishlistStore";
import { useCustomerAuthStore } from "../../store/customerAuthStore";
import { useDealerAuthStore } from "../../store/dealerAuthStore";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "New Cars", path: "/new-cars" },
  { name: "Used Cars", path: "/cars" },
  { name: "Dealers", path: "/dealers" },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const navigate = useNavigate();

  // Customer Authentication
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );
  const logoutCustomer = useCustomerAuthStore((state) => state.logoutCustomer);

  // Dealer Authentication
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);
  const logoutDealer = useDealerAuthStore((state) => state.logoutDealer);

  const wishlistCount = useWishlistStore((state) => state.items.length);

  const isDealer = Boolean(currentDealer);
  const isCustomer = Boolean(currentCustomer) && !isDealer;
  const isLoggedIn = isDealer || isCustomer;

  const closeMenu = () => {
    setIsOpen(false);
    setIsProfileOpen(false);
  };

  // Common Login
  const handleLogin = () => {
    closeMenu();
    navigate("/customer/login");
  };

  // Customer: Post Your Car
  const handlePostYourCar = () => {
    closeMenu();

    const destination = "/sell-car/create";

    if (isCustomer) {
      navigate(destination);
      return;
    }

    if (isDealer) {
      toast.error("Dealers can add new cars from their Dealer Dashboard.");
      return;
    }

    navigate("/customer/login", {
      state: { from: destination, accountType: "customer" },
    });
  };

  // Logout
  const handleLogout = () => {
    logoutCustomer();
    logoutDealer();

    closeMenu();
    navigate("/", { replace: true });
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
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
        `relative flex items-center gap-2 text-sm font-medium transition-colors ${
          isActive
            ? "text-[var(--accent)]"
            : "text-[var(--muted)] hover:text-[var(--text)]"
        } ${mobile ? "w-fit" : ""}`
      }
    >
      <Heart size={17} fill={wishlistCount > 0 ? "currentColor" : "none"} />
      <span>Wishlist</span>

      {wishlistCount > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
          {wishlistCount > 99 ? "99+" : wishlistCount}
        </span>
      )}
    </NavLink>
  );

  // Customer Only: My Bookings
  const MyBookingsLink = ({ mobile = false }: { mobile?: boolean }) => (
    <NavLink
      to="/my-bookings"
      onClick={closeMenu}
      className={({ isActive }) =>
        `flex items-center gap-2 text-sm font-medium transition-colors ${
          isActive
            ? "text-[var(--accent)]"
            : "text-[var(--muted)] hover:text-[var(--text)]"
        } ${mobile ? "w-fit" : ""}`
      }
    >
      <ClipboardList size={17} />
      <span>My Bookings</span>
    </NavLink>
  );

  // Common Login Link
  const LoginLink = ({ mobile = false }: { mobile?: boolean }) => (
    <button
      type="button"
      onClick={handleLogin}
      className={`flex items-center gap-2 text-sm font-semibold text-[var(--text)] transition-colors hover:text-[var(--accent)] ${
        mobile ? "w-fit" : ""
      }`}
    >
      <LogIn size={17} />
      Login
    </button>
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
          onClick={() => setIsProfileOpen((prev) => !prev)}
          className={`flex items-center gap-2 rounded-xl border border-[var(--border)] p-2 text-[var(--text)] transition hover:bg-[var(--surface-secondary)] ${
            mobile ? "w-full justify-between" : ""
          }`}
          aria-label="Profile menu"
          aria-expanded={isProfileOpen}
        >
          <span className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)]">
              {isDealer ? <Store size={19} /> : <UserRound size={19} />}
            </span>

            {mobile && (
              <span className="text-sm font-semibold">{profileName}</span>
            )}
          </span>

          <ChevronDown
            size={16}
            className={`transition-transform ${
              isProfileOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isProfileOpen && (
          <div
            className={`z-50 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-xl ${
              mobile ? "mt-3 w-full" : "absolute right-0 top-full mt-3 w-64"
            }`}
          >
            {!mobile && (
              <div className="border-b border-[var(--border)] px-3 py-3">
                <p className="truncate text-sm font-bold text-[var(--text)]">
                  {profileName}
                </p>

                <p className="truncate text-xs text-[var(--muted)]">
                  {profileEmail}
                </p>

                <span className="mt-2 inline-flex rounded-full bg-[var(--accent)]/10 px-2 py-1 text-[10px] font-semibold text-[var(--accent)]">
                  {isDealer ? "Dealer Account" : "Customer Account"}
                </span>
              </div>
            )}

            <div className="flex flex-col gap-1 py-1">
              {isCustomer && (
                <NavLink
                  to="/account"
                  onClick={closeMenu}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                >
                  <UserCircle size={17} />
                  My Account
                </NavLink>
              )}

              {isDealer && (
                <>
                  <NavLink
                    to="/dealer/dashboard"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                  >
                    <LayoutDashboard size={17} />
                    Dealer Dashboard
                  </NavLink>

                  <NavLink
                    to="/dealer/dashboard/add-car"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                  >
                    <PlusCircle size={17} />
                    Add New Car
                  </NavLink>

                  <NavLink
                    to="/dealer/dashboard/inventory"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                  >
                    <CarFront size={17} />
                    Inventory
                  </NavLink>

                  <NavLink
                    to="/dealer/dashboard/inquiries"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                  >
                    <Headset size={17} />
                    Inquiries
                  </NavLink>

                  <NavLink
                    to="/dealer/dashboard/test-drives"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                  >
                    <ClipboardList size={17} />
                    Test Drives
                  </NavLink>

                  <NavLink
                    to="/dealer/dashboard/profile"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                  >
                    <UserCog size={17} />
                    Dealer Profile
                  </NavLink>
                </>
              )}

              <NavLink
                to="/compare"
                onClick={closeMenu}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
              >
                <GitCompareArrows size={17} />
                Compare Cars
              </NavLink>
            </div>

            <div className="border-t border-[var(--border)] pt-1">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
            <CarFront size={24} strokeWidth={2.5} />
          </div>

          <span className="font-heading text-2xl font-extrabold tracking-tight text-[var(--text)]">
            Auto<span className="text-[var(--accent)]">Nest</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <NavLink key={link.path} to={link.path} className={navLinkClass}>
              {link.name}
            </NavLink>
          ))}

          <WishlistLink />

          {isCustomer && <MyBookingsLink />}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-4 md:flex">
          <ThemeToggle />

          {!isLoggedIn ? (
            <LoginLink />
          ) : (
            <>
              {isCustomer && (
                <button
                  type="button"
                  onClick={handlePostYourCar}
                  className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-85"
                >
                  Post Your Car
                </button>
              )}

              <ProfileMenu />
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 text-[var(--text)] hover:bg-[var(--hover)] lg:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--surface)] px-5 py-5 lg:hidden">
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={closeMenu}
                className={navLinkClass}
              >
                {link.name}
              </NavLink>
            ))}

            <WishlistLink mobile />

            {isCustomer && <MyBookingsLink mobile />}

            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--muted)]">Appearance</span>
              <ThemeToggle />
            </div>

            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              {!isLoggedIn ? (
                <LoginLink mobile />
              ) : (
                <>
                  {isCustomer && (
                    <button
                      type="button"
                      onClick={handlePostYourCar}
                      className="rounded-xl bg-[var(--accent)] px-5 py-3 text-center text-sm font-bold text-[var(--accent-foreground)]"
                    >
                      Post Your Car
                    </button>
                  )}

                  <ProfileMenu mobile />
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
