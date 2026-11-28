import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { CarFront, Menu, X, ClipboardList, Heart, Store } from "lucide-react";

import ThemeToggle from "./ThemeToggle";
import { useBookingStore } from "../../store/bookingStore";
import { useWishlistStore } from "../../store/wishlistStore";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "New Cars", path: "/new-cars" },
  { name: "Used Cars", path: "/cars" },
  { name: "Dealers", path: "/dealers" },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const pendingBookings = useBookingStore(
    (state) =>
      state.bookings.filter((booking) => booking.status === "pending").length,
  );

  const wishlistCount = useWishlistStore((state) => state.items.length);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? "text-[var(--accent)]"
        : "text-[var(--muted)] hover:text-[var(--text)]"
    }`;

  const closeMenu = () => setIsOpen(false);

  const MyBookingsLink = ({ mobile = false }: { mobile?: boolean }) => (
    <NavLink
      to="/my-bookings"
      onClick={closeMenu}
      className={({ isActive }) =>
        `relative flex items-center gap-2 text-sm font-medium transition-colors ${
          isActive
            ? "text-[var(--accent)]"
            : "text-[var(--muted)] hover:text-[var(--text)]"
        } ${mobile ? "w-fit" : ""}`
      }
    >
      <ClipboardList size={17} />
      <span>My Bookings</span>

      {pendingBookings > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-[var(--accent-foreground)]">
          {pendingBookings > 99 ? "99+" : pendingBookings}
        </span>
      )}
    </NavLink>
  );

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

  const DealerLoginLink = ({ mobile = false }: { mobile?: boolean }) => (
    <NavLink
      to="/dealer/login"
      onClick={closeMenu}
      className={({ isActive }) =>
        `flex items-center gap-2 text-sm font-semibold transition-colors ${
          isActive
            ? "text-[var(--accent)]"
            : "text-[var(--text)] hover:text-[var(--accent)]"
        } ${mobile ? "w-fit" : ""}`
      }
    >
      <Store size={17} />
      <span>Dealer Login</span>
    </NavLink>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
            <CarFront size={24} strokeWidth={2.5} />
          </div>

          <span className="font-heading text-2xl font-extrabold tracking-tight text-[var(--text)]">
            Auto<span className="text-[var(--accent)]">Nest</span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <NavLink key={link.path} to={link.path} className={navLinkClass}>
              {link.name}
            </NavLink>
          ))}

          <WishlistLink />
          <MyBookingsLink />
        </div>

        <div className="hidden items-center gap-4 md:flex">
          <ThemeToggle />

          <DealerLoginLink />

          <Link
            to="/sell-car"
            className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-85"
          >
            Post Your Car
          </Link>
        </div>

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
            <MyBookingsLink mobile />

            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--muted)]">Appearance</span>
              <ThemeToggle />
            </div>

            <div className="flex flex-col gap-4 border-t border-[var(--border)] pt-4">
              <DealerLoginLink mobile />

              <Link
                to="/sell-car"
                onClick={closeMenu}
                className="rounded-xl bg-[var(--accent)] px-5 py-3 text-center text-sm font-bold text-[var(--accent-foreground)]"
              >
                Post Your Car
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
