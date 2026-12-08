import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  FileCheck2,
  Users,
  UserCircle,
  LogOut,
  Menu,
  X,
  CarFront,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  UserRound,
  Store,
  Building2,
  PanelLeftClose,
  PanelLeftOpen,
  KeyRound,
  CalendarDays,
  Tag,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAdminAuthStore } from "../../../store/adminAuthStore";

function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [accountsOpen, setAccountsOpen] = useState(
    location.pathname.startsWith("/admin/accounts"),
  );

  const currentAdmin = useAdminAuthStore((state) => state.currentAdmin);
  const logoutAdmin = useAdminAuthStore((state) => state.logoutAdmin);

  useEffect(() => {
    if (location.pathname.startsWith("/admin/accounts")) {
      setAccountsOpen(true);
    }
  }, [location.pathname]);

  const navigation = [
    {
      title: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Booking Management",
      path: "/admin/bookings",
      icon: CalendarDays,
    },
    {
      title: "Promotion Management",
      path: "/admin/promotions",
      icon: Tag,
    },
    {
      title: "Dealer Applications",
      path: "/admin/dealer-applications",
      icon: FileCheck2,
    },
    {
      title: "Approved Dealers",
      path: "/admin/dealers",
      icon: Users,
    },
    {
      title: "Password Reset History",
      path: "/admin/password-reset-history",
      icon: KeyRound,
    },
    {
      title: "Admin Profile",
      path: "/admin/profile",
      icon: UserCircle,
    },
  ];

  const accountNavigation = [
    {
      title: "Customer Accounts",
      path: "/admin/accounts/customers",
      icon: UserRound,
    },
    {
      title: "Authorized Dealer Accounts",
      path: "/admin/accounts/authorized-dealers",
      icon: Building2,
    },
    {
      title: "Registered Showroom Accounts",
      path: "/admin/accounts/showrooms",
      icon: Store,
    },
  ];

  const handleLogout = () => {
    logoutAdmin();
    toast.success("Logged out successfully");
    navigate("/admin/login", { replace: true });
  };

  const closeMobileSidebar = () => {
    setSidebarOpen(false);
  };

  const toggleCollapse = () => {
    setSidebarCollapsed((previous) => !previous);
    setAccountsOpen(false);
  };

  const renderNavigationItem = (item: (typeof navigation)[number]) => {
    const Icon = item.icon;

    return (
      <NavLink
        key={item.path}
        to={item.path}
        end
        onClick={closeMobileSidebar}
        title={sidebarCollapsed ? item.title : undefined}
        className={({ isActive }) =>
          `group flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition ${
            isActive
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
          } ${sidebarCollapsed ? "lg:justify-center" : ""}`
        }
      >
        <span className="flex min-w-0 items-center gap-3">
          <Icon size={19} className="shrink-0" />
          {!sidebarCollapsed && <span className="truncate">{item.title}</span>}
        </span>

        {!sidebarCollapsed && <ChevronRight size={15} />}
      </NavLink>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 lg:hidden">
        <Link to="/admin/dashboard" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
            <CarFront size={21} />
          </div>
          <span className="text-lg font-bold">AutoNest Admin</span>
        </Link>

        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-lg border border-[var(--border)] p-2"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={closeMobileSidebar}
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
        />
      )}

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-all duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
            sidebarCollapsed ? "w-72 lg:w-20" : "w-72"
          } ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          {/* Logo */}
          <div
            className={`hidden h-20 shrink-0 items-center border-b border-[var(--border)] lg:flex ${
              sidebarCollapsed ? "justify-center px-3" : "gap-3 px-6"
            }`}
          >
            <Link
              to="/admin/dashboard"
              className="flex items-center gap-3"
              title="AutoNest Admin"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                <CarFront size={25} />
              </div>

              {!sidebarCollapsed && (
                <div>
                  <h1 className="text-lg font-bold">AutoNest</h1>
                  <p className="text-xs text-[var(--muted)]">Administration</p>
                </div>
              )}
            </Link>
          </div>

          {/* Mobile Sidebar Heading */}
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border)] px-5 lg:hidden">
            <span className="font-bold">Admin Menu</span>

            <button
              type="button"
              onClick={closeMobileSidebar}
              aria-label="Close menu"
              className="rounded-lg p-2 hover:bg-[var(--surface-secondary)]"
            >
              <X size={19} />
            </button>
          </div>

          {/* Admin Information */}
          <div
            className={`shrink-0 border-b border-[var(--border)] ${
              sidebarCollapsed ? "p-3" : "p-5"
            }`}
          >
            <div
              className={`flex items-center rounded-xl bg-[var(--surface-secondary)] ${
                sidebarCollapsed ? "justify-center p-2" : "gap-3 p-3"
              }`}
              title={
                sidebarCollapsed
                  ? `${currentAdmin?.name || "Administrator"}`
                  : undefined
              }
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)]">
                <ShieldCheck size={21} />
              </div>

              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {currentAdmin?.name || "Administrator"}
                  </p>
                  <p className="truncate text-xs text-[var(--muted)]">
                    {currentAdmin?.email || "Admin Account"}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <nav
            className={`flex-1 space-y-2 overflow-y-auto ${
              sidebarCollapsed ? "p-3" : "p-4"
            }`}
          >
            {!sidebarCollapsed && (
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
                Main Menu
              </p>
            )}

            {/* Dashboard */}
            {navigation.slice(0, 1).map(renderNavigationItem)}

            {/* Accounts Overview */}
            <div>
              <button
                type="button"
                onClick={() => {
                  if (sidebarCollapsed) {
                    setSidebarCollapsed(false);
                    setAccountsOpen(true);
                  } else {
                    setAccountsOpen((previous) => !previous);
                  }
                }}
                title={sidebarCollapsed ? "Accounts Overview" : undefined}
                aria-expanded={accountsOpen}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition ${
                  location.pathname.startsWith("/admin/accounts")
                    ? "bg-[var(--accent)]/10 text-[var(--accent)]"
                    : "text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
                } ${sidebarCollapsed ? "lg:justify-center" : ""}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Users size={19} className="shrink-0" />

                  {!sidebarCollapsed && (
                    <span className="truncate">Accounts Overview</span>
                  )}
                </span>

                {!sidebarCollapsed && (
                  <ChevronDown
                    size={16}
                    className={`shrink-0 transition-transform duration-200 ${
                      accountsOpen ? "rotate-180" : ""
                    }`}
                  />
                )}
              </button>

              {/* Account Submenu */}
              {accountsOpen && !sidebarCollapsed && (
                <div className="ml-4 mt-2 space-y-1 border-l border-[var(--border)] pl-3">
                  {accountNavigation.map((item) => {
                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={closeMobileSidebar}
                        className={({ isActive }) =>
                          `flex items-start gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition ${
                            isActive
                              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                              : "text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
                          }`
                        }
                      >
                        <Icon size={16} className="mt-0.5 shrink-0" />
                        <span className="leading-5">{item.title}</span>
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Other Navigation */}
            {navigation.slice(1).map(renderNavigationItem)}
          </nav>

          {/* Sidebar Footer */}
          <div
            className={`shrink-0 border-t border-[var(--border)] ${
              sidebarCollapsed ? "p-3" : "p-4"
            }`}
          >
            {/* Desktop Collapse Toggle */}
            <button
              type="button"
              onClick={toggleCollapse}
              title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              aria-label={
                sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
              className={`mb-3 hidden w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text)] lg:flex ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen size={19} />
              ) : (
                <>
                  <PanelLeftClose size={19} />
                  <span>Collapse Sidebar</span>
                </>
              )}
            </button>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              title={sidebarCollapsed ? "Logout" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-500/10 ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
            >
              <LogOut size={18} />
              {!sidebarCollapsed && "Logout"}
            </button>

            {!sidebarCollapsed && (
              <p className="mt-4 text-center text-[10px] text-[var(--muted)]">
                AutoNest Admin Panel
              </p>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">
          <header className="hidden h-20 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-8 lg:flex">
            <div>
              <h2 className="text-lg font-bold">Admin Panel</h2>
              <p className="text-xs text-[var(--muted)]">
                Manage your AutoNest marketplace
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-secondary)]">
                <ShieldCheck size={19} />
              </div>

              <div>
                <p className="text-sm font-semibold">
                  {currentAdmin?.name || "Administrator"}
                </p>
                <p className="text-xs text-[var(--muted)]">Super Admin</p>
              </div>
            </div>
          </header>

          <div className="p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
