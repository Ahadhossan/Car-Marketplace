import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  PlusCircle,
  CarFront,
  MessageSquare,
  CalendarDays,
  UserRound,
  GitCompareArrows,
  LogOut,
  Menu,
  X,
  Store,
  ChevronRight,
} from "lucide-react";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";

const navigationItems = [
  {
    label: "Dealer Dashboard",
    path: "/dealer/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Add New Car",
    path: "/dealer/dashboard/add-car",
    icon: PlusCircle,
  },
  {
    label: "Inventory",
    path: "/dealer/dashboard/inventory",
    icon: CarFront,
  },
  {
    label: "Inquiries",
    path: "/dealer/dashboard/inquiries",
    icon: MessageSquare,
  },
  {
    label: "Test Drives",
    path: "/dealer/dashboard/test-drives",
    icon: CalendarDays,
  },
  {
    label: "My Bookings",
    path: "/my-bookings",
    icon: CalendarDays,
  },
  {
    label: "Dealer Profile",
    path: "/dealer/dashboard/profile",
    icon: UserRound,
  },
  {
    label: "Compare Cars",
    path: "/compare",
    icon: GitCompareArrows,
  },
];

function DealerDashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const logoutDealer = useDealerAuthStore((state) => state.logoutDealer);

  const handleLogout = () => {
    logoutDealer();
    setSidebarOpen(false);
    navigate("/");
  };

  const closeSidebar = () => setSidebarOpen(false);

  const sidebarContent = (
    <>
      <div className="flex h-20 items-center justify-between border-b border-[var(--border)] px-5">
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
            <p className="text-xs text-[var(--muted)]">Dealer Portal</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={closeSidebar}
          className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-secondary)] lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      <div className="border-b border-[var(--border)] p-4">
        <div className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)]">
            <Store size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {currentDealer?.businessName || "Dealer Account"}
            </p>
            <p className="truncate text-xs text-[var(--muted)]">
              {currentDealer?.email || "Dealer"}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        <p className="px-3 pb-2 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
          Management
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

      <div className="border-t border-[var(--border)] p-3">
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
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={closeSidebar}
        >
          <aside
            className="flex h-full w-[min(290px,85vw)] flex-col border-r border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="min-h-screen min-w-0 lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-[var(--surface-secondary)] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-sm font-semibold">Dealer Portal</p>
              <p className="hidden text-xs text-[var(--muted)] sm:block">
                Manage your automotive business
              </p>
            </div>
          </div>

          <Link
            to="/"
            className="text-xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--text)] sm:text-sm"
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
