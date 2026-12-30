import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Armchair,
  BadgeCheck,
  BarChart3,
  BatteryCharging,
  Bell,
  Bike,
  Bookmark,
  Building2,
  CalendarCheck,
  CarFront,
  ChevronDown,
  ChevronRight,
  CircleDot,
  ClipboardCheck,
  Cog,
  Disc,
  Droplets,
  FileText,
  Flashlight,
  Frame,
  Gauge,
  GitCompareArrows,
  Grip,
  Hammer,
  HandCoins,
  HardHat,
  Heart,
  History,
  Home,
  Info,
  Languages,
  LayoutDashboard,
  LayoutGrid,
  Lightbulb,
  Link2,
  LockKeyhole,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Package,
  PaintBucket,
  Phone,
  PlusCircle,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Siren,
  Sparkles,
  Store,
  Tag,
  UserRound,
  Wrench,
  X,
  Zap,
  Snowflake,
  Paintbrush,
  PanelsTopLeft,
} from "lucide-react";

import ThemeToggle from "./ThemeToggle";
import { useWishlistStore } from "../../store/wishlistStore";
import { useCustomerAuthStore } from "../../store/customerAuthStore";
import { useDealerAuthStore } from "../../store/dealerAuthStore";
import { useLanguage } from "../../i18n/useLanguage";

type NavIcon = ComponentType<{
  size?: number | string;
  className?: string;
}>;

type NavNode = {
  id: string;
  label: string;
  path?: string;
  icon?: NavIcon;
  comingSoon?: boolean;
  exact?: boolean;
  children?: NavNode[];
};

type NavMenu = {
  id: string;
  label: string;
  icon: NavIcon;
  children: NavNode[];
};

type VehicleType = "car" | "motorcycle" | "bicycle";

const MotorcycleIcon: NavIcon = ({ size = 24, className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="m18 14-1-3" />
    <path d="m3 9 6 2a2 2 0 0 1 2-2h2a2 2 0 0 1 1.99 1.81" />
    <path d="M8 17h3a1 1 0 0 0 1-1 6 6 0 0 1 6-6 1 1 0 0 0 1-1v-.75A5 5 0 0 0 17 5" />
    <circle cx="19" cy="17" r="3" />
    <circle cx="5" cy="17" r="3" />
  </svg>
);

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-0";

const iconButton = `relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-[var(--text)] ${focusRing}`;

const panelBase =
  "nav-panel absolute top-full z-[100] mt-2 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--background)] p-2 shadow-2xl ring-1 ring-black/5";

const navLinkClass = (active: boolean) =>
  `flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${focusRing} ${
    active
      ? "bg-[var(--accent)]/15 text-[var(--text)]"
      : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]"
  }`;

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();

  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<string[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string[]>([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navbarRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);

  const wishlistItems = useWishlistStore((state) => state.items);

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );
  const customers = useCustomerAuthStore((state) => state.customers);
  const customerIsAuthenticated = useCustomerAuthStore((state) =>
    state.isAuthenticated(),
  );
  const logoutCustomer = useCustomerAuthStore((state) => state.logoutCustomer);

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);
  const dealerIsAuthenticated = useDealerAuthStore((state) =>
    state.isAuthenticated(),
  );
  const logoutDealer = useDealerAuthStore((state) => state.logoutDealer);

  const isBangla = language === "bn";

  const localText = (en: string, bn: string) => (isBangla ? bn : en);

  const isCustomerActive = Boolean(
    customerIsAuthenticated &&
    currentCustomer &&
    customers.some(
      (customer) =>
        customer.id === currentCustomer.id &&
        customer.accountStatus === "active",
    ),
  );

  const isDealerActive = Boolean(dealerIsAuthenticated && currentDealer);

  const isAuthorizedDealer = Boolean(
    isDealerActive &&
    currentDealer?.registrationCategory === "authorized-dealer",
  );

  const isRegisteredShowroom = Boolean(
    isDealerActive &&
    currentDealer?.registrationCategory === "registered-showroom",
  );

  const isLoggedIn = isCustomerActive || isDealerActive;

  const wishlistCount = useMemo(() => {
    if (!isCustomerActive || !currentCustomer) return 0;

    return wishlistItems.filter(
      (item) => item.customerId === currentCustomer.id,
    ).length;
  }, [wishlistItems, currentCustomer, isCustomerActive]);

  const soonLabel = localText("Soon", "শীঘ্রই");

  const closeMenus = () => {
    setActiveMenu(null);
    setExpandedNodes([]);
    setProfileOpen(false);
  };

  const closeAllNavigation = () => {
    closeMenus();
    setMobileOpen(false);
    setMobileExpanded([]);
  };

  useEffect(() => {
    closeAllNavigation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target as Node)
      ) {
        closeMenus();
        setMobileOpen(false);
        setMobileExpanded([]);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeAllNavigation();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);

    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
        setMobileExpanded([]);
      }
    };

    window.addEventListener("resize", onResize);

    return () => window.removeEventListener("resize", onResize);
  }, []);

  const node = (
    id: string,
    en: string,
    bn: string,
    options: {
      path?: string;
      icon?: NavIcon;
      comingSoon?: boolean;
      exact?: boolean;
      children?: NavNode[];
    } = {},
  ): NavNode => ({
    id,
    label: localText(en, bn),
    ...options,
  });

  // Main navbar links
  const homeNode: NavNode = {
    id: "nav-home",
    label: t("nav.home"),
    path: "/",
    icon: Home,
    exact: true,
  };

  const primaryItems: NavNode[] = [
    node("nav-promotions", "Promotions", "প্রমোশন", {
      path: "/promotions",
      icon: Tag,
    }),
    node("nav-compare", "Compare Vehicles", "যানবাহন তুলনা", {
      path: "/compare",
      icon: GitCompareArrows,
    }),
    node("nav-about", "About Us", "আমাদের সম্পর্কে", {
      path: "/about",
      icon: Info,
    }),
    node("nav-contact", "Contact", "যোগাযোগ", {
      path: "/contact",
      icon: Phone,
    }),
  ];

  const [visibleCount, setVisibleCount] = useState(primaryItems.length);

  const dropdownButtonClass = (isOpen: boolean, hasActive: boolean) =>
    `flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${focusRing} ${
      isOpen
        ? "bg-[var(--accent)] text-black"
        : hasActive
          ? "bg-[var(--accent)]/15 text-[var(--text)]"
          : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]"
    }`;

  useLayoutEffect(() => {
    const compute = () => {
      const nav = navRef.current;
      const measure = measureRef.current;

      if (!nav || !measure) return;

      const widths = Array.from(
        measure.querySelectorAll<HTMLElement>("[data-measure]"),
      ).map((el) => el.offsetWidth);

      const GAP = 4;
      const home = widths[0] ?? 0;
      const more = widths[widths.length - 1] ?? 0;
      const items = widths.slice(1, -1);
      const available = nav.clientWidth;

      for (let k = items.length; k >= 0; k--) {
        let total = home;

        for (let i = 0; i < k; i++) {
          total += GAP + items[i];
        }

        if (k < items.length) {
          total += GAP + more;
        }

        if (total <= available) {
          setVisibleCount(k);
          return;
        }
      }

      setVisibleCount(0);
    };

    compute();

    const nav = navRef.current;

    const observer =
      typeof ResizeObserver !== "undefined" && nav
        ? new ResizeObserver(compute)
        : null;

    if (observer && nav) {
      observer.observe(nav);
    }

    window.addEventListener("resize", compute);

    document.fonts?.ready.then(compute).catch(() => undefined);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", compute);
    };
  }, [language]);

  const overflowItems = primaryItems.slice(visibleCount);

  const moreMenu: NavMenu = {
    id: "more",
    label: localText("More", "আরও"),
    icon: MoreHorizontal,
    children: overflowItems,
  };

  // Category routes
  const partsRoutes: Record<string, string> = {
    "car-engine": "/parts/car/engine-mechanical",
    "car-electrical": "/parts/car/electrical-electronics",
    "car-exterior": "/parts/car/exterior-body-parts",
    "car-interior": "/parts/car/interior-comfort",
    "car-wheels": "/parts/car/wheels-tyres",
    "car-brakes": "/parts/car/brakes-suspension",
    "car-lubricants": "/parts/car/lubricants-care",
    "car-safety": "/parts/car/safety-accessories",

    "bike-engine": "/parts/motorcycle/engine-mechanical",
    "bike-electrical": "/parts/motorcycle/electrical-lighting",
    "bike-body": "/parts/motorcycle/body-exterior",
    "bike-wheels": "/parts/motorcycle/tyres-wheels-brakes",
    "bike-gear": "/parts/motorcycle/helmets-riding-gear",
    "bike-care": "/parts/motorcycle/lubricants-accessories",

    "cycle-frames": "/parts/bicycle/frames-forks",
    "cycle-gears": "/parts/bicycle/chains-gears-pedals",
    "cycle-brakes": "/parts/bicycle/brakes-wheels",
    "cycle-saddles": "/parts/bicycle/saddles-handlebars",
    "cycle-safety": "/parts/bicycle/lights-safety",
    "cycle-tools": "/parts/bicycle/repair-tools-kits",
  };

  const serviceRoutes: Record<string, string> = {
    inspection: "/services/vehicle-inspection",
    repair: "/services/vehicle-repair",
    "engine-diagnostics": "/services/engine-diagnostics",
    "electrical-services": "/services/electrical-services",
    "ac-services": "/services/ac-services",
    "body-paint": "/services/body-paint",
    maintenance: "/services/vehicle-maintenance",
    detailing: "/services/detailing",
    "car-wash": "/services/car-wash",
    "glass-services": "/services/glass-services",
    "motorcycle-service": "/services/motorcycle-services",
    "bicycle-service": "/services/bicycle-services",
    "tyre-service": "/services/tyre-wheel-services",
    "battery-service": "/services/battery-services",
    "accessories-installation": "/services/accessories-installation",
    "motorcycle-services": "/services/motorcycle-services",
    "bicycle-services": "/services/bicycle-services",
  };

  // Category menus

  const categoryMenus: NavMenu[] = [
    {
      id: "cars",
      label: t("nav.cars"),
      icon: CarFront,
      children: [
        node("new-cars", "New Cars", "নতুন গাড়ি", {
          path: "/new-cars",
          icon: Sparkles,
        }),
        node("used-cars", "Used Cars", "ব্যবহৃত গাড়ি", {
          path: "/cars",
          icon: History,
        }),
      ],
    },
    {
      id: "motorcycles",
      label: t("nav.motorcycles"),
      icon: MotorcycleIcon,
      children: [
        node("new-motorcycles", "New Motorcycles", "নতুন মোটরসাইকেল", {
          path: "/new-motorcycles",
          icon: Sparkles,
        }),
        node("used-motorcycles", "Used Motorcycles", "ব্যবহৃত মোটরসাইকেল", {
          path: "/motorcycles",
          icon: History,
        }),
      ],
    },
    {
      id: "bicycles",
      label: t("nav.bicycles"),
      icon: Bike,
      children: [
        node("new-bicycles", "New Bicycles", "নতুন সাইকেল", {
          path: "/new-bicycles",
          icon: Sparkles,
        }),
        node("used-bicycles", "Used Bicycles", "ব্যবহৃত সাইকেল", {
          path: "/bicycles",
          icon: History,
        }),
      ],
    },
    {
      id: "parts",
      label: t("nav.partsAccessories"),
      icon: Cog,
      children: [
        // Car Parts & Accessories
        node(
          "car-parts",
          "Car Parts & Accessories",
          "গাড়ির পার্টস ও এক্সেসরিজ",
          {
            icon: CarFront,
            children: [
              node(
                "car-engine",
                "Engine & Mechanical",
                "ইঞ্জিন ও মেকানিক্যাল",
                {
                  path: partsRoutes["car-engine"],
                  icon: Cog,
                },
              ),
              node(
                "car-electrical",
                "Electrical & Electronics",
                "ইলেকট্রিক্যাল ও ইলেকট্রনিক্স",
                {
                  path: partsRoutes["car-electrical"],
                  icon: Zap,
                },
              ),
              node(
                "car-exterior",
                "Exterior & Body Parts",
                "এক্সটেরিয়র ও বডি পার্টস",
                {
                  path: partsRoutes["car-exterior"],
                  icon: PaintBucket,
                },
              ),
              node(
                "car-interior",
                "Interior & Comfort",
                "ইন্টেরিয়র ও কমফোর্ট",
                {
                  path: partsRoutes["car-interior"],
                  icon: Armchair,
                },
              ),
              node("car-wheels", "Wheels & Tyres", "চাকা ও টায়ার", {
                path: partsRoutes["car-wheels"],
                icon: CircleDot,
              }),
              node("car-brakes", "Brakes & Suspension", "ব্রেক ও সাসপেনশন", {
                path: partsRoutes["car-brakes"],
                icon: Disc,
              }),
              node(
                "car-lubricants",
                "Lubricants & Care",
                "লুব্রিকেন্ট ও কেয়ার",
                {
                  path: partsRoutes["car-lubricants"],
                  icon: Droplets,
                },
              ),
              node(
                "car-safety",
                "Safety & Accessories",
                "নিরাপত্তা ও এক্সেসরিজ",
                {
                  path: partsRoutes["car-safety"],
                  icon: ShieldCheck,
                },
              ),
            ],
          },
        ),

        // Motorcycle Parts & Accessories
        node(
          "motorcycle-parts",
          "Motorcycle Parts & Accessories",
          "মোটরসাইকেলের পার্টস ও এক্সেসরিজ",
          {
            icon: MotorcycleIcon,
            children: [
              node(
                "bike-engine",
                "Engine & Mechanical",
                "ইঞ্জিন ও মেকানিক্যাল",
                {
                  path: partsRoutes["bike-engine"],
                  icon: Cog,
                },
              ),
              node(
                "bike-electrical",
                "Electrical & Lighting",
                "ইলেকট্রিক্যাল ও লাইটিং",
                {
                  path: partsRoutes["bike-electrical"],
                  icon: Lightbulb,
                },
              ),
              node("bike-body", "Body & Exterior", "বডি ও এক্সটেরিয়র", {
                path: partsRoutes["bike-body"],
                icon: PaintBucket,
              }),
              node(
                "bike-wheels",
                "Tyres, Wheels & Brakes",
                "টায়ার, চাকা ও ব্রেক",
                {
                  path: partsRoutes["bike-wheels"],
                  icon: CircleDot,
                },
              ),
              node(
                "bike-gear",
                "Helmets & Riding Gear",
                "হেলমেট ও রাইডিং গিয়ার",
                {
                  path: partsRoutes["bike-gear"],
                  icon: HardHat,
                },
              ),
              node(
                "bike-care",
                "Lubricants & Accessories",
                "লুব্রিকেন্ট ও এক্সেসরিজ",
                {
                  path: partsRoutes["bike-care"],
                  icon: Droplets,
                },
              ),
            ],
          },
        ),

        // Bicycle Parts & Accessories
        node(
          "bicycle-parts",
          "Bicycle Parts & Accessories",
          "সাইকেলের পার্টস ও এক্সেসরিজ",
          {
            icon: Bike,
            children: [
              node("cycle-frames", "Frames & Forks", "ফ্রেম ও ফর্ক", {
                path: partsRoutes["cycle-frames"],
                icon: Frame,
              }),
              node(
                "cycle-gears",
                "Chains, Gears & Pedals",
                "চেইন, গিয়ার ও প্যাডেল",
                {
                  path: partsRoutes["cycle-gears"],
                  icon: Link2,
                },
              ),
              node("cycle-brakes", "Brakes & Wheels", "ব্রেক ও চাকা", {
                path: partsRoutes["cycle-brakes"],
                icon: Disc,
              }),
              node(
                "cycle-saddles",
                "Saddles & Handlebars",
                "স্যাডল ও হ্যান্ডেলবার",
                {
                  path: partsRoutes["cycle-saddles"],
                  icon: Grip,
                },
              ),
              node("cycle-safety", "Lights & Safety", "লাইট ও নিরাপত্তা", {
                path: partsRoutes["cycle-safety"],
                icon: Flashlight,
              }),
              node(
                "cycle-tools",
                "Repair Tools & Kits",
                "মেরামতের টুলস ও কিট",
                {
                  path: partsRoutes["cycle-tools"],
                  icon: Wrench,
                },
              ),
            ],
          },
        ),

        // Tools & Workshop Equipment
        node(
          "tools-equipment",
          "Tools & Workshop Equipment",
          "টুলস ও ওয়ার্কশপ সরঞ্জাম",
          {
            path: "/parts/tools",
            icon: Hammer,
          },
        ),
      ],
    },
    {
      id: "shops",
      label: t("nav.showroomsShops"),
      icon: Store,
      children: [
        node("car-showrooms", "Car Showrooms", "গাড়ির শোরুম", {
          path: "/showrooms",
          icon: Building2,
        }),
        node("authorized-dealers", "Authorized Dealers", "অনুমোদিত ডিলার", {
          path: "/dealers",
          icon: BadgeCheck,
        }),
        node(
          "motorcycle-showrooms",
          "Motorcycle Showrooms",
          "মোটরসাইকেল শোরুম",
          {
            path: "/shops/motorcycle-showrooms",
            icon: Building2,
          },
        ),
        node("bicycle-shops", "Bicycle Shops", "সাইকেলের দোকান", {
          path: "/shops/bicycle-shops",
          icon: Store,
        }),
        node("parts-shops", "Parts Shops", "পার্টসের দোকান", {
          path: "/shops/parts",
          icon: ShoppingBag,
        }),
        node("multi-shops", "Multi-category Shops", "মাল্টি-ক্যাটাগরি দোকান", {
          path: "/shops/multi-category",
          icon: LayoutGrid,
        }),
      ],
    },
    {
      id: "services",
      label: t("nav.services"),
      icon: Wrench,
      children: [
        node("inspection", "Vehicle Inspection", "যানবাহন পরিদর্শন", {
          path: serviceRoutes.inspection,
          icon: ClipboardCheck,
        }),
        node("repair", "Repair & Workshop", "মেরামত ও ওয়ার্কশপ", {
          path: serviceRoutes.repair,
          icon: Wrench,
        }),
        node(
          "engine-diagnostics",
          "Engine Diagnostics",
          "ইঞ্জিন ডায়াগনস্টিকস",
          {
            path: serviceRoutes["engine-diagnostics"],
            icon: Gauge,
          },
        ),
        node(
          "electrical-services",
          "Electrical Services",
          "ইলেকট্রিক্যাল সার্ভিস",
          {
            path: serviceRoutes["electrical-services"],
            icon: Zap,
          },
        ),
        node("ac-services", "AC Services", "এসি সার্ভিস", {
          path: serviceRoutes["ac-services"],
          icon: Snowflake,
        }),
        node("body-paint", "Body & Paint", "বডি ও পেইন্ট সার্ভিস", {
          path: serviceRoutes["body-paint"],
          icon: Paintbrush,
        }),
        node("car-wash", "Car Wash", "কার ওয়াশ", {
          path: serviceRoutes["car-wash"],
          icon: Droplets,
        }),
        node(
          "maintenance",
          "Maintenance & Servicing",
          "রক্ষণাবেক্ষণ ও সার্ভিসিং",
          {
            path: serviceRoutes.maintenance,
            icon: Settings,
          },
        ),
        node("detailing", "Car Care & Detailing", "কার কেয়ার ও ডিটেইলিং", {
          path: serviceRoutes.detailing,
          icon: Sparkles,
        }),
        node(
          "motorcycle-service",
          "Motorcycle Services",
          "মোটরসাইকেল সার্ভিস",
          {
            path: serviceRoutes["motorcycle-service"],
            icon: MotorcycleIcon,
          },
        ),
        node("bicycle-service", "Bicycle Services", "সাইকেল সার্ভিস", {
          path: serviceRoutes["bicycle-service"],
          icon: Bike,
        }),
        node("tyre-service", "Tyre & Wheel Services", "টায়ার ও হুইল সার্ভিস", {
          path: serviceRoutes["tyre-service"],
          icon: CircleDot,
        }),
        node("glass-services", "Glass Services", "গ্লাস সার্ভিস", {
          path: serviceRoutes["glass-services"],
          icon: PanelsTopLeft,
        }),
        node("battery-service", "Battery Service", "ব্যাটারি ও ইলেকট্রিক্যাল", {
          path: serviceRoutes["battery-service"],
          icon: BatteryCharging,
        }),
        node(
          "motorcycle-services",
          "Motorcycle Services",
          "মোটরসাইকেল সার্ভিস",
          {
            path: serviceRoutes["motorcycle-services"],
            icon: Bike,
          },
        ),
        node(
          "accessories-installation",
          "Accessories Installation",
          "অ্যাক্সেসরিজ ইনস্টলেশন",
          {
            path: serviceRoutes["accessories-installation"],
            icon: Wrench,
          },
        ),
        node("bicycle-services", "Bicycle Services", "সাইকেল সার্ভিস", {
          path: serviceRoutes["bicycle-services"],
          icon: Bike,
        }),
      ],
    },
  ];

  // Route helpers
  const isRouteActive = (path?: string, exact = false) => {
    if (!path) return false;

    const [pathname, search] = path.split("?");

    if (pathname === "/") {
      return location.pathname === "/";
    }

    if (exact) {
      if (location.pathname !== pathname) return false;
    } else if (
      location.pathname !== pathname &&
      !location.pathname.startsWith(`${pathname}/`)
    ) {
      return false;
    }

    if (!search) {
      return exact ? location.search === "" : true;
    }

    const expectedParams = new URLSearchParams(search);
    const currentParams = new URLSearchParams(location.search);

    return [...expectedParams.entries()].every(
      ([key, value]) => currentParams.get(key) === value,
    );
  };

  const containsActiveRoute = (items: NavNode[]): boolean =>
    items.some(
      (item) =>
        isRouteActive(item.path, item.exact) ||
        (item.children ? containsActiveRoute(item.children) : false),
    );

  const toggleExpanded = (id: string, mobile = false) => {
    const setter = mobile ? setMobileExpanded : setExpandedNodes;

    setter((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

  const toggleMenu = (id: string) => {
    setActiveMenu((current) => (current === id ? null : id));
    setExpandedNodes([]);
    setProfileOpen(false);
  };

  // Authentication actions
  const handleLogin = () => {
    closeAllNavigation();
    navigate("/customer/login");
  };

  const handleLogout = () => {
    if (isCustomerActive) {
      logoutCustomer();
    }

    if (isDealerActive) {
      logoutDealer();
    }

    closeAllNavigation();
    navigate("/");
  };

  // Vehicle listing entry points
  const handleSellVehicle = (type: VehicleType) => {
    const customerPaths: Record<VehicleType, string> = {
      car: "/sell-car/create",
      motorcycle: "/sell-motorcycle",
      bicycle: "/sell-bicycle",
    };

    const dealerPaths: Record<VehicleType, string> = {
      car: "/dealer/dashboard/add-new-car",
      motorcycle: "/dealer/dashboard/add-motorcycle",
      bicycle: "/dealer/dashboard/add-bicycle",
    };

    const customerPath = customerPaths[type];

    // Individual customers can create used listings.
    if (isCustomerActive && !isDealerActive) {
      closeAllNavigation();
      navigate(customerPath);
      return;
    }

    // Authorized dealers and registered showrooms use business entry points.
    if (isAuthorizedDealer || isRegisteredShowroom) {
      closeAllNavigation();
      navigate(dealerPaths[type]);
      return;
    }

    // No valid active account.
    closeAllNavigation();

    navigate("/customer/login", {
      state: { from: customerPath },
    });
  };

  // Role-aware account links
  const dealerAccountLinks: NavNode[] = [
    node("account-dashboard", "Dashboard", "ড্যাশবোর্ড", {
      path: "/dealer/dashboard",
      icon: LayoutDashboard,
      exact: true,
    }),
    node("account-inventory", "Inventory & Listings", "ইনভেন্টরি ও লিস্টিং", {
      path: "/dealer/dashboard/inventory",
      icon: Package,
      exact: true,
    }),
    node("account-bookings", "Bookings", "বুকিং", {
      path: "/dealer/dashboard/bookings",
      icon: CalendarCheck,
      exact: true,
    }),
    node("account-inquiries", "Inquiries & Leads", "ইনকোয়ারি ও লিড", {
      path: "/dealer/dashboard/inquiries",
      icon: MessageSquare,
      exact: true,
    }),
    node("account-offers", "Offers", "অফার", {
      path: "/dealer/dashboard/car-offers",
      icon: Tag,
      exact: true,
    }),
    node("account-promotions", "Promotions", "প্রমোশন", {
      path: "/dealer/dashboard/promotions",
      icon: Sparkles,
      exact: true,
    }),
    node("account-authorization", "Brand Authorization", "ব্র্যান্ড অনুমোদন", {
      path: "/dealer/dashboard/authorization",
      icon: BadgeCheck,
      exact: true,
    }),
    node("account-documents", "Business Documents", "ব্যবসায়িক ডকুমেন্ট", {
      path: "/dealer/dashboard/documents",
      icon: FileText,
      exact: true,
    }),
    node("account-test-drives", "Test Drives", "টেস্ট ড্রাইভ", {
      path: "/dealer/dashboard/test-drives",
      icon: Gauge,
      exact: true,
    }),
    node("account-profile", "Business Profile", "ব্যবসায়িক প্রোফাইল", {
      path: "/dealer/dashboard/profile",
      icon: Store,
      exact: true,
    }),
    node("account-showroom-profile", "Showroom Profile", "শোরুম প্রোফাইল", {
      path: "/dealer/dashboard/showroom-profile",
      icon: Building2,
      exact: true,
    }),
    node("account-team", "Team & Analytics", "টিম ও অ্যানালিটিক্স", {
      comingSoon: true,
      icon: BarChart3,
    }),
  ];

  const showroomAccountLinks: NavNode[] = [
    node("account-dashboard", "Dashboard", "ড্যাশবোর্ড", {
      path: "/dealer/dashboard",
      icon: LayoutDashboard,
      exact: true,
    }),
    node("account-inventory", "Inventory & Listings", "ইনভেন্টরি ও লিস্টিং", {
      path: "/dealer/dashboard/inventory",
      icon: Package,
      exact: true,
    }),
    node("account-bookings", "Bookings", "বুকিং", {
      path: "/dealer/dashboard/bookings",
      icon: CalendarCheck,
      exact: true,
    }),
    node("account-inquiries", "Inquiries & Leads", "ইনকোয়ারি ও লিড", {
      path: "/dealer/dashboard/inquiries",
      icon: MessageSquare,
      exact: true,
    }),
    node("account-promotions", "Promotions", "প্রমোশন", {
      path: "/dealer/dashboard/promotions",
      icon: Sparkles,
      exact: true,
    }),
    node("account-documents", "Business Documents", "ব্যবসায়িক ডকুমেন্ট", {
      path: "/dealer/dashboard/documents",
      icon: FileText,
      exact: true,
    }),
    node("account-showroom-profile", "Showroom Profile", "শোরুম প্রোফাইল", {
      path: "/dealer/dashboard/showroom-profile",
      icon: Building2,
      exact: true,
    }),
  ];

  const customerAccountLinks: NavNode[] = [
    node("account-profile", "My Profile", "আমার প্রোফাইল", {
      path: "/account",
      icon: UserRound,
      exact: true,
    }),
    node("account-bookings", "My Bookings", "আমার বুকিং", {
      path: "/account?tab=bookings",
      icon: CalendarCheck,
      exact: true,
    }),
    node("account-inquiries", "My Inquiries", "আমার ইনকোয়ারি", {
      path: "/account?tab=inquiries",
      icon: MessageSquare,
      exact: true,
    }),
    node("account-car-listings", "My Car Listings", "আমার গাড়ির লিস্টিং", {
      path: "/account/my-listings",
      icon: CarFront,
      exact: true,
    }),
    node(
      "account-motorcycle-listings",
      "My Motorcycle Listings",
      "আমার মোটরসাইকেল লিস্টিং",
      {
        path: "/account/my-motorcycle-listings",
        icon: MotorcycleIcon,
        exact: true,
      },
    ),
    node(
      "account-bicycle-listings",
      "My Bicycle Listings",
      "আমার সাইকেল লিস্টিং",
      {
        path: "/account/my-bicycle-listings",
        icon: Bike,
        exact: true,
      },
    ),
    node("account-test-drives", "My Test Drives", "আমার টেস্ট ড্রাইভ", {
      path: "/account?tab=test-drives",
      icon: Gauge,
      exact: true,
    }),
    node("account-offers", "My Offers", "আমার অফার", {
      path: "/account?tab=offers",
      icon: Tag,
      exact: true,
    }),
    node("account-seller-offers", "Manage Car Offers", "গাড়ির অফার পরিচালনা", {
      path: "/account?tab=seller-offers",
      icon: HandCoins,
      exact: true,
    }),
    node("account-saved-searches", "Saved Searches", "সেভ করা সার্চ", {
      path: "/account/saved-searches",
      icon: Bookmark,
      exact: true,
    }),
    node(
      "account-service-appointments",
      "Service Appointments",
      "সার্ভিস অ্যাপয়েন্টমেন্ট",
      {
        path: "/account/service-appointments",
        icon: CalendarCheck,
        exact: true,
      },
    ),
    node("account-orders", "My Orders", "আমার অর্ডার", {
      path: "/account/orders",
      icon: ShoppingCart,
      exact: true,
    }),
    node("account-notifications", "Notifications", "নোটিফিকেশন", {
      path: "/account/notifications",
      icon: Bell,
      exact: true,
    }),
    node("account-password", "Change Password", "পাসওয়ার্ড পরিবর্তন", {
      path: "/account?tab=password",
      icon: LockKeyhole,
      exact: true,
    }),
  ];

  const accountLinks: NavNode[] = isAuthorizedDealer
    ? dealerAccountLinks
    : isRegisteredShowroom
      ? showroomAccountLinks
      : customerAccountLinks;

  const accountName = isDealerActive
    ? currentDealer?.businessName ||
      currentDealer?.showroomName ||
      localText("Business Account", "ব্যবসায়িক অ্যাকাউন্ট")
    : currentCustomer?.fullName || localText("My Account", "আমার অ্যাকাউন্ট");

  const accountTypeLabel = isAuthorizedDealer
    ? localText("Authorized Dealer Account", "অনুমোদিত ডিলার অ্যাকাউন্ট")
    : isRegisteredShowroom
      ? localText("Registered Showroom Account", "নিবন্ধিত শোরুম অ্যাকাউন্ট")
      : localText("Customer Account", "কাস্টমার অ্যাকাউন্ট");

  const accountInitial = accountName.trim().charAt(0).toUpperCase() || "A";

  // Navigation node renderer
  const renderNode = (item: NavNode, depth = 0, mobile = false): ReactNode => {
    const expanded = (mobile ? mobileExpanded : expandedNodes).includes(
      item.id,
    );

    const hasChildren = Boolean(item.children?.length);
    const Icon = item.icon;
    const indent = { paddingLeft: `${12 + depth * 12}px` };
    const tileSize = depth > 0 ? "h-7 w-7" : "h-8 w-8";

    const iconTile = Icon ? (
      <span
        className={`grid ${tileSize} shrink-0 place-items-center rounded-lg bg-[var(--surface)] text-[var(--muted)] transition group-hover:bg-[var(--accent)]/20 group-hover:text-[var(--text)]`}
      >
        <Icon size={depth > 0 ? 14 : 16} />
      </span>
    ) : null;

    if (hasChildren) {
      return (
        <div key={item.id} className="min-w-0">
          <button
            type="button"
            onClick={() => toggleExpanded(item.id, mobile)}
            aria-expanded={expanded}
            className={`group flex w-full min-w-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition ${focusRing} ${
              expanded
                ? "bg-[var(--accent)]/10 font-semibold text-[var(--text)]"
                : "text-[var(--text)] hover:bg-[var(--surface)]"
            }`}
            style={indent}
          >
            <span className="flex min-w-0 items-center gap-3">
              {iconTile}
              <span className="min-w-0 truncate">{item.label}</span>
            </span>

            <ChevronRight
              size={15}
              className={`shrink-0 transition-transform ${
                expanded ? "rotate-90" : ""
              }`}
            />
          </button>

          {expanded && (
            <div className="ml-4 mt-1 space-y-0.5 border-l border-[var(--border)] pl-2">
              {item.children?.map((child) =>
                renderNode(child, depth + 1, mobile),
              )}
            </div>
          )}
        </div>
      );
    }

    if (item.comingSoon || !item.path) {
      return (
        <div
          key={item.id}
          aria-disabled="true"
          className="flex min-w-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm text-[var(--muted)]"
          style={indent}
        >
          <span className="flex min-w-0 items-center gap-3">
            {iconTile}
            <span className="min-w-0 truncate">{item.label}</span>
          </span>

          <span className="shrink-0 rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-semibold">
            {soonLabel}
          </span>
        </div>
      );
    }

    const active = isRouteActive(item.path, item.exact);

    return (
      <Link
        key={item.id}
        to={item.path}
        onClick={closeAllNavigation}
        aria-current={active ? "page" : undefined}
        className={`group flex min-w-0 items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm transition ${focusRing} ${
          active
            ? "bg-[var(--accent)]/15 font-semibold text-[var(--text)]"
            : "text-[var(--text)] hover:bg-[var(--surface)]"
        }`}
        style={indent}
      >
        <span className="flex min-w-0 items-center gap-3">
          {iconTile}
          <span className="min-w-0 truncate">{item.label}</span>
        </span>

        <ArrowUpRight
          size={14}
          className="shrink-0 opacity-0 transition group-hover:opacity-60"
        />
      </Link>
    );
  };

  // Desktop mega panel
  const renderMegaPanel = (menu: NavMenu) => {
    const groups = menu.children.filter((item) => item.children?.length);
    const leaves = menu.children.filter((item) => !item.children?.length);

    return (
      <div
        className={`${panelBase} left-1/2 max-h-[min(75vh,640px)] w-[min(960px,calc(100vw-32px))] -translate-x-1/2 p-5`}
      >
        <div className="grid gap-6 lg:grid-cols-3">
          {groups.map((group) => {
            const GroupIcon = group.icon;

            return (
              <div key={group.id} className="min-w-0">
                <p className="mb-2 flex items-center gap-2 border-b border-[var(--border)] px-2 pb-2 text-sm font-bold">
                  {GroupIcon && (
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--accent)]/20">
                      <GroupIcon size={15} />
                    </span>
                  )}
                  <span className="min-w-0 truncate">{group.label}</span>
                </p>

                <div className="space-y-0.5">
                  {group.children?.map((child) => renderNode(child))}
                </div>
              </div>
            );
          })}
        </div>

        {leaves.length > 0 && (
          <div className="mt-4 grid gap-1 border-t border-[var(--border)] pt-3 sm:grid-cols-2">
            {leaves.map((leaf) => renderNode(leaf))}
          </div>
        )}
      </div>
    );
  };

  // Desktop dropdown renderer
  const renderDesktopDropdown = (menu: NavMenu, category = false) => {
    const isOpen = activeMenu === menu.id;
    const hasActive = containsActiveRoute(menu.children);
    const mega = menu.children.some((item) => item.children?.length);
    const MenuIcon = menu.icon;

    return (
      <div key={menu.id} className={`${mega ? "" : "relative"} shrink-0`}>
        <button
          type="button"
          onClick={() => toggleMenu(menu.id)}
          aria-expanded={isOpen}
          aria-haspopup="true"
          className={dropdownButtonClass(isOpen, hasActive)}
        >
          <MenuIcon size={15} className="shrink-0" />
          {menu.label}

          <ChevronDown
            size={14}
            className={`shrink-0 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isOpen &&
          (mega ? (
            renderMegaPanel(menu)
          ) : (
            <div
              className={`${panelBase} left-0 max-h-[min(70vh,560px)] ${
                category ? "w-[min(320px,90vw)]" : "w-[min(300px,90vw)]"
              }`}
            >
              <div className="space-y-0.5">
                {menu.children.map((item) => renderNode(item))}
              </div>
            </div>
          ))}
      </div>
    );
  };

  // Login dropdown
  const renderLoginDropdown = () => (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => toggleMenu("login")}
        aria-expanded={activeMenu === "login"}
        aria-haspopup="true"
        className={`flex h-10 shrink-0 items-center gap-2 rounded-full border border-[var(--border)] px-4 text-sm font-semibold transition hover:bg-[var(--surface)] ${focusRing}`}
      >
        <LogIn size={16} />
        {t("nav.login")}

        <ChevronDown
          size={13}
          className={`transition-transform ${
            activeMenu === "login" ? "rotate-180" : ""
          }`}
        />
      </button>

      {activeMenu === "login" && (
        <div
          className={`${panelBase} right-0 max-h-[min(75vh,620px)] w-[min(340px,92vw)] p-3`}
        >
          <p className="px-3 pb-2 text-xs font-bold tracking-wide text-[var(--muted)]">
            {localText("CUSTOMER ACCOUNT", "কাস্টমার অ্যাকাউন্ট")}
          </p>

          <Link
            to="/customer/login"
            onClick={closeAllNavigation}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-[var(--surface)]"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--surface)]">
              <UserRound size={17} />
            </span>
            {localText("Customer Login", "কাস্টমার লগইন")}
          </Link>

          <div className="my-2 border-t border-[var(--border)]" />

          <p className="px-3 pb-2 text-xs font-bold tracking-wide text-[var(--muted)]">
            {localText("BUSINESS ACCOUNTS", "ব্যবসায়িক অ্যাকাউন্ট")}
          </p>

          <Link
            to="/dealer/login"
            onClick={closeAllNavigation}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-[var(--surface)]"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--surface)]">
              <BadgeCheck size={17} />
            </span>
            {localText("Authorized Dealer Login", "অনুমোদিত ডিলার লগইন")}
          </Link>

          <Link
            to="/showroom/login"
            onClick={closeAllNavigation}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-[var(--surface)]"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--surface)]">
              <Building2 size={17} />
            </span>
            {localText("Registered Showroom Login", "নিবন্ধিত শোরুম লগইন")}
          </Link>

          <div className="my-2 border-t border-[var(--border)]" />

          <p className="px-3 pb-2 text-xs font-bold tracking-wide text-[var(--muted)]">
            {localText(
              "CREATE BUSINESS ACCOUNT",
              "ব্যবসায়িক অ্যাকাউন্ট তৈরি করুন",
            )}
          </p>

          <Link
            to="/dealer/register"
            onClick={closeAllNavigation}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text)] transition hover:bg-[var(--surface)]"
          >
            <PlusCircle size={16} />
            {localText(
              "Authorized Dealer Registration",
              "অনুমোদিত ডিলার নিবন্ধন",
            )}
          </Link>

          <Link
            to="/showroom/register"
            onClick={closeAllNavigation}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text)] transition hover:bg-[var(--surface)]"
          >
            <PlusCircle size={16} />
            {localText("Showroom Registration", "শোরুম নিবন্ধন")}
          </Link>
        </div>
      )}
    </div>
  );

  // Account dropdown
  const avatar = (size = "h-8 w-8") => (
    <span
      className={`grid ${size} shrink-0 place-items-center rounded-full bg-[var(--accent)] text-sm font-black text-black`}
      aria-hidden="true"
    >
      {isDealerActive ? <Store size={15} /> : accountInitial}
    </span>
  );

  const renderAccountDropdown = () => (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => {
          setProfileOpen((value) => !value);
          setActiveMenu(null);
        }}
        aria-expanded={profileOpen}
        aria-haspopup="true"
        aria-label={accountName}
        className={`flex h-10 items-center gap-2 rounded-full border border-[var(--border)] py-1 pl-1 pr-2 text-sm font-semibold transition hover:bg-[var(--surface)] xl:pr-3 ${focusRing}`}
      >
        {avatar()}

        <span className="hidden max-w-[130px] truncate xl:block">
          {accountName}
        </span>

        <ChevronDown size={13} className="shrink-0 text-[var(--muted)]" />
      </button>

      {profileOpen && (
        <div
          className={`${panelBase} right-0 max-h-[min(75vh,600px)] w-[min(320px,92vw)] p-3`}
        >
          <div className="mb-2 flex items-center gap-3 rounded-xl bg-[var(--surface)] p-3">
            {avatar("h-10 w-10")}

            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{accountName}</p>
              <p className="truncate text-xs text-[var(--muted)]">
                {accountTypeLabel}
              </p>
            </div>
          </div>

          <div className="space-y-0.5">
            {accountLinks.map((item) => renderNode(item))}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className={`mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10 ${focusRing}`}
          >
            <LogOut size={16} />
            {t("nav.logout")}
          </button>
        </div>
      )}
    </div>
  );

  // Sell dropdown
  const sellOption = (
    Icon: NavIcon,
    title: string,
    hint: string,
    onClick: () => void,
  ) => (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-[var(--surface)] ${focusRing}`}
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--accent)]/15 text-[var(--text)] transition group-hover:bg-[var(--accent)]">
        <Icon size={19} />
      </span>

      <span className="min-w-0">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block truncate text-xs text-[var(--muted)]">
          {hint}
        </span>
      </span>
    </button>
  );

  const renderSellDropdown = () => (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => toggleMenu("sell")}
        aria-expanded={activeMenu === "sell"}
        aria-haspopup="true"
        className={`flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-[var(--accent)] px-4 text-sm font-bold text-black shadow-sm transition hover:brightness-95 active:scale-[0.98] ${focusRing}`}
      >
        <PlusCircle size={17} />
        <span className="xl:hidden">{localText("Sell", "বিক্রি")}</span>
        <span className="hidden xl:inline">{t("nav.sellVehicle")}</span>

        <ChevronDown
          size={13}
          className={`transition-transform ${
            activeMenu === "sell" ? "rotate-180" : ""
          }`}
        />
      </button>

      {activeMenu === "sell" && (
        <div className={`${panelBase} right-0 w-[min(300px,92vw)]`}>
          {sellOption(
            CarFront,
            localText("Sell a Car", "গাড়ি বিক্রি করুন"),
            localText("Post a listing in minutes", "কয়েক মিনিটে লিস্টিং দিন"),
            () => handleSellVehicle("car"),
          )}

          {sellOption(
            MotorcycleIcon,
            localText("Sell a Motorcycle", "মোটরসাইকেল বিক্রি করুন"),
            localText(
              "Reach riders near you",
              "আপনার এলাকার রাইডারদের কাছে পৌঁছান",
            ),
            () => handleSellVehicle("motorcycle"),
          )}

          {sellOption(
            Bike,
            localText("Sell a Bicycle", "সাইকেল বিক্রি করুন"),
            localText(
              "List your bicycle for buyers",
              "ক্রেতাদের জন্য সাইকেলের লিস্টিং দিন",
            ),
            () => handleSellVehicle("bicycle"),
          )}
        </div>
      )}
    </div>
  );

  // Mobile accordion section
  const renderMobileSection = (menu: NavMenu, prefix: string) => {
    const key = `${prefix}${menu.id}`;
    const expanded = mobileExpanded.includes(key);
    const MenuIcon = menu.icon;

    return (
      <div
        key={key}
        className="overflow-hidden rounded-2xl border border-[var(--border)]"
      >
        <button
          type="button"
          onClick={() => toggleExpanded(key, true)}
          aria-expanded={expanded}
          className={`flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-semibold transition ${focusRing} ${
            expanded ? "bg-[var(--accent)]/10" : "hover:bg-[var(--surface)]"
          }`}
        >
          <span className="flex min-w-0 items-center gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--accent)]/20">
              <MenuIcon size={16} />
            </span>
            <span className="truncate">{menu.label}</span>
          </span>

          <ChevronDown
            size={17}
            className={`shrink-0 transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>

        {expanded && (
          <div className="border-t border-[var(--border)] bg-[var(--surface)]/50 p-2">
            <div className="space-y-0.5">
              {menu.children.map((item) => renderNode(item, 0, true))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const sectionTitle = (text: string) => (
    <p className="mb-2 px-1 text-xs font-bold tracking-wide text-[var(--muted)]">
      {text}
    </p>
  );

  // Main JSX
  return (
    <header
      ref={navbarRef}
      className={`sticky top-0 z-50 w-full border-b border-[var(--border)] bg-[var(--background)]/85 text-[var(--text)] backdrop-blur-xl transition-shadow duration-200 ${
        scrolled ? "shadow-lg shadow-black/5" : "shadow-none"
      }`}
    >
      <style>{`
        @keyframes navPanelIn {
          from { opacity: 0; transform: translateY(-6px) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .nav-panel { animation: navPanelIn 140ms ease-out; }
        .nav-panel[class*="-translate-x-1/2"] { animation-name: navPanelInCentered; }
        @keyframes navPanelInCentered {
          from { opacity: 0; margin-top: 2px; }
          to { opacity: 1; margin-top: 8px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .nav-panel { animation: none; }
        }
      `}</style>

      {/* Hidden row used only to measure navigation link widths */}
      <div
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 top-0 flex h-0 w-0 gap-1 overflow-hidden"
      >
        <span data-measure className={navLinkClass(false)}>
          <Home size={15} />
          {t("nav.home")}
        </span>

        {primaryItems.map((item) => {
          const Icon = item.icon;

          return (
            <span key={item.id} data-measure className={navLinkClass(false)}>
              {Icon && <Icon size={15} />}
              {item.label}
            </span>
          );
        })}

        <span data-measure className={dropdownButtonClass(false, false)}>
          <MoreHorizontal size={15} />
          {moreMenu.label}
          <ChevronDown size={14} />
        </span>
      </div>

      {/* Main navbar */}
      <div className="mx-auto flex h-16 w-full max-w-[1800px] items-center gap-2 px-3 sm:px-5 lg:gap-3 lg:px-7">
        <Link
          to="/"
          onClick={closeAllNavigation}
          aria-label={localText("AutoNest Home", "AutoNest হোম")}
          className={`flex shrink-0 items-center gap-2.5 rounded-xl pr-2 ${focusRing}`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-xl font-black text-black shadow-sm">
            A
          </div>

          <div className="min-w-0 leading-tight">
            <span className="block truncate text-xl font-extrabold tracking-tight">
              Auto<span className="text-[var(--accent)]">Nest</span>
            </span>

            <span className="hidden whitespace-nowrap text-[10px] font-medium text-[var(--muted)] sm:block">
              {localText("Automotive marketplace", "অটোমোটিভ মার্কেটপ্লেস")}
            </span>
          </div>
        </Link>

        {/* Desktop main navigation */}
        <nav
          ref={navRef}
          aria-label={localText("Main", "প্রধান")}
          className="hidden min-w-0 flex-1 items-center gap-1 lg:flex"
        >
          <Link
            to="/"
            onClick={closeAllNavigation}
            aria-current={location.pathname === "/" ? "page" : undefined}
            className={navLinkClass(location.pathname === "/")}
          >
            <Home size={15} />
            {t("nav.home")}
          </Link>

          {primaryItems.slice(0, visibleCount).map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.path, item.exact);

            return (
              <Link
                key={item.id}
                to={item.path ?? "/"}
                onClick={closeAllNavigation}
                aria-current={active ? "page" : undefined}
                className={navLinkClass(active)}
              >
                {Icon && <Icon size={15} />}
                {item.label}
              </Link>
            );
          })}

          {overflowItems.length > 0 && renderDesktopDropdown(moreMenu)}
        </nav>

        {/* Desktop actions */}
        <div className="ml-auto hidden shrink-0 items-center justify-end gap-1 lg:flex">
          <Link
            to="/wishlist"
            onClick={closeAllNavigation}
            title={t("nav.wishlist")}
            aria-label={t("nav.wishlist")}
            className={iconButton}
          >
            <Heart size={18} />

            {wishlistCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-black ring-2 ring-[var(--background)]">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setLanguage(isBangla ? "en" : "bn")}
            title={localText("Change language", "ভাষা পরিবর্তন")}
            aria-label={localText("Change language", "ভাষা পরিবর্তন")}
            className={`flex h-10 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-[var(--text)] ${focusRing}`}
          >
            <Languages size={17} />
            {isBangla ? "EN" : "বাং"}
          </button>

          <div className="shrink-0">
            <ThemeToggle />
          </div>

          <span
            className="mx-1.5 hidden h-6 w-px bg-[var(--border)] xl:block"
            aria-hidden="true"
          />

          {isLoggedIn ? renderAccountDropdown() : renderLoginDropdown()}

          {renderSellDropdown()}
        </div>

        {/* Mobile / tablet actions */}
        <div className="ml-auto flex shrink-0 items-center gap-1 lg:hidden">
          <Link
            to="/wishlist"
            onClick={closeAllNavigation}
            aria-label={t("nav.wishlist")}
            className={iconButton}
          >
            <Heart size={19} />

            {wishlistCount > 0 && (
              <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[9px] font-bold text-black ring-2 ring-[var(--background)]">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </Link>

          <div className="shrink-0">
            <ThemeToggle />
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen((value) => !value);
              closeMenus();
            }}
            aria-label={
              mobileOpen
                ? localText("Close menu", "মেনু বন্ধ করুন")
                : localText("Open menu", "মেনু খুলুন")
            }
            aria-expanded={mobileOpen}
            className={`flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] transition hover:bg-[var(--surface)] ${focusRing}`}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Sub navbar - category navigation */}
      <div className="hidden border-t border-[var(--border)] bg-[var(--surface)]/40 lg:block">
        <nav
          aria-label={localText("Categories", "ক্যাটাগরি")}
          className="relative mx-auto flex h-12 w-full max-w-[1800px] items-center justify-center gap-1 overflow-visible px-4 sm:px-6 lg:px-8"
        >
          {categoryMenus.map((menu) => renderDesktopDropdown(menu, true))}
        </nav>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--background)] lg:hidden">
          <div className="flex h-[calc(100dvh-64px)] flex-col">
            <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 pb-6 pt-4">
              {/* Account */}
              {isLoggedIn ? (
                <div className="overflow-hidden rounded-2xl border border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => toggleExpanded("m-account", true)}
                    aria-expanded={mobileExpanded.includes("m-account")}
                    className={`flex w-full items-center gap-3 bg-[var(--surface)]/60 px-4 py-3 text-left ${focusRing}`}
                  >
                    {avatar("h-10 w-10")}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">
                        {accountName}
                      </p>
                      <p className="truncate text-xs text-[var(--muted)]">
                        {accountTypeLabel}
                      </p>
                    </div>

                    <ChevronDown
                      size={17}
                      className={`shrink-0 transition-transform ${
                        mobileExpanded.includes("m-account") ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {mobileExpanded.includes("m-account") && (
                    <div className="border-t border-[var(--border)] p-2">
                      <div className="space-y-0.5">
                        {accountLinks.map((item) => renderNode(item, 0, true))}
                      </div>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className={`mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-red-500 hover:bg-red-500/10 ${focusRing}`}
                      >
                        <LogOut size={17} />
                        {t("nav.logout")}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2 rounded-2xl border border-[var(--border)] p-3">
                  <p className="px-1 pb-1 text-xs font-bold tracking-wide text-[var(--muted)]">
                    {localText(
                      "LOGIN TO YOUR ACCOUNT",
                      "আপনার অ্যাকাউন্টে লগইন করুন",
                    )}
                  </p>

                  <Link
                    to="/customer/login"
                    onClick={closeAllNavigation}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-[var(--surface)]"
                  >
                    <UserRound size={18} />
                    {localText("Customer Login", "কাস্টমার লগইন")}
                  </Link>

                  <Link
                    to="/dealer/login"
                    onClick={closeAllNavigation}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-[var(--surface)]"
                  >
                    <BadgeCheck size={18} />
                    {localText(
                      "Authorized Dealer Login",
                      "অনুমোদিত ডিলার লগইন",
                    )}
                  </Link>

                  <Link
                    to="/showroom/login"
                    onClick={closeAllNavigation}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-[var(--surface)]"
                  >
                    <Building2 size={18} />
                    {localText(
                      "Registered Showroom Login",
                      "নিবন্ধিত শোরুম লগইন",
                    )}
                  </Link>

                  <div className="border-t border-[var(--border)] pt-2">
                    <p className="px-1 pb-1 text-xs font-bold tracking-wide text-[var(--muted)]">
                      {localText("BUSINESS REGISTRATION", "ব্যবসায়িক নিবন্ধন")}
                    </p>

                    <Link
                      to="/dealer/register"
                      onClick={closeAllNavigation}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition hover:bg-[var(--surface)]"
                    >
                      <PlusCircle size={17} />
                      {localText(
                        "Authorized Dealer Registration",
                        "অনুমোদিত ডিলার নিবন্ধন",
                      )}
                    </Link>

                    <Link
                      to="/showroom/register"
                      onClick={closeAllNavigation}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition hover:bg-[var(--surface)]"
                    >
                      <PlusCircle size={17} />
                      {localText("Showroom Registration", "শোরুম নিবন্ধন")}
                    </Link>
                  </div>
                </div>
              )}

              {/* General links */}
              <div>
                {sectionTitle(localText("General", "সাধারণ"))}

                <div className="space-y-0.5 rounded-2xl border border-[var(--border)] p-2">
                  {[homeNode, ...primaryItems].map((item) =>
                    renderNode(item, 0, true),
                  )}
                </div>
              </div>

              {/* Marketplace */}
              <div>
                {sectionTitle(localText("Marketplace", "মার্কেটপ্লেস"))}

                <div className="space-y-2">
                  {categoryMenus.map((menu) =>
                    renderMobileSection(menu, "m-cat-"),
                  )}
                </div>
              </div>

              {/* Language */}
              <button
                type="button"
                onClick={() => setLanguage(isBangla ? "en" : "bn")}
                className={`flex w-full items-center justify-between rounded-2xl border border-[var(--border)] px-4 py-3 text-sm font-semibold transition hover:bg-[var(--surface)] ${focusRing}`}
              >
                <span className="flex items-center gap-2">
                  <Languages size={17} />
                  {isBangla ? "Switch to English" : "বাংলায় দেখুন"}
                </span>

                <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs">
                  {isBangla ? "EN" : "বাং"}
                </span>
              </button>
            </div>

            {/* Sticky sell actions */}
            <div className="border-t border-[var(--border)] bg-[var(--background)] px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleSellVehicle("car")}
                  className={`flex items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-2 py-3 text-xs font-bold text-black active:scale-[0.98] ${focusRing}`}
                >
                  <CarFront size={16} />
                  {localText("Sell Car", "গাড়ি")}
                </button>

                <button
                  type="button"
                  onClick={() => handleSellVehicle("motorcycle")}
                  className={`flex items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-2 py-3 text-xs font-bold text-black active:scale-[0.98] ${focusRing}`}
                >
                  <MotorcycleIcon size={16} />
                  {localText("Sell Bike", "বাইক")}
                </button>

                <button
                  type="button"
                  onClick={() => handleSellVehicle("bicycle")}
                  className={`flex items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-2 py-3 text-xs font-bold text-black active:scale-[0.98] ${focusRing}`}
                >
                  <Bike size={16} />
                  {localText("Sell Cycle", "সাইকেল")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
