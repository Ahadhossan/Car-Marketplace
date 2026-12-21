import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CarFront,
  Heart,
  Mail,
  MapPin,
  Package,
  Store,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { FaFacebook, FaInstagram } from "react-icons/fa";
import { useLanguage } from "../../i18n/useLanguage";

type FooterLink = {
  label: string;
  path?: string;
  comingSoon?: boolean;
};

type FooterGroup = {
  title: string;
  icon: LucideIcon;
  links: FooterLink[];
};

const footerGroups: FooterGroup[] = [
  {
    title: "Vehicles",
    icon: CarFront,
    links: [
      { label: "New Cars", path: "/new-cars" },
      { label: "Used Cars", path: "/cars" },
      { label: "New Motorcycles", path: "/new-motorcycles" },
      { label: "Used Motorcycles", path: "/motorcycles" },
      { label: "New Bicycles", comingSoon: true },
      { label: "Used Bicycles", comingSoon: true },
    ],
  },
  {
    title: "Marketplace",
    icon: Package,
    links: [
      { label: "Car Parts & Accessories", comingSoon: true },
      { label: "Motorcycle Parts & Accessories", comingSoon: true },
      { label: "Bicycle Parts & Accessories", comingSoon: true },
      { label: "Tools & Workshop Equipment", comingSoon: true },
      { label: "Compare Vehicles", path: "/compare" },
      { label: "Promotions", path: "/promotions" },
    ],
  },
  {
    title: "Business",
    icon: Store,
    links: [
      { label: "Dealers", path: "/dealers" },
      { label: "Showrooms & Shops", path: "/showrooms" },
      { label: "Sell Your Car", path: "/sell-car" },
      { label: "Dealer Registration", path: "/dealer/register" },
      { label: "Business Login", path: "/dealer/login" },
      { label: "Parts Shop Registration", comingSoon: true },
    ],
  },
  {
    title: "Support",
    icon: Wrench,
    links: [
      { label: "Automotive Services", comingSoon: true },
      { label: "Service Partner Registration", comingSoon: true },
      { label: "About AutoNest", path: "/about" },
      { label: "Contact Us", path: "/contact" },
      { label: "Help & Support", path: "/contact" },
    ],
  },
];

function Footer() {
  const currentYear = new Date().getFullYear();
  const { language, t } = useLanguage();
  const isBangla = language === "bn";

  const translations: Record<string, string> = {
    Vehicles: t("nav.cars"),
    Marketplace: t("nav.partsAccessories"),
    Business: t("dealer.dashboard"),
    Support: t("footer.support"),

    "New Cars": t("nav.newCars"),
    "Used Cars": t("nav.usedCars"),
    "New Motorcycles": t("nav.newMotorcycles"),
    "Used Motorcycles": t("nav.usedMotorcycles"),
    "New Bicycles": t("nav.newBicycles"),
    "Used Bicycles": t("nav.usedBicycles"),

    "Car Parts & Accessories": isBangla
      ? "গাড়ির পার্টস ও অ্যাক্সেসরিজ"
      : "Car Parts & Accessories",
    "Motorcycle Parts & Accessories": isBangla
      ? "মোটরসাইকেলের পার্টস ও অ্যাক্সেসরিজ"
      : "Motorcycle Parts & Accessories",
    "Bicycle Parts & Accessories": isBangla
      ? "সাইকেলের পার্টস ও অ্যাক্সেসরিজ"
      : "Bicycle Parts & Accessories",
    "Tools & Workshop Equipment": isBangla
      ? "টুলস ও ওয়ার্কশপ সরঞ্জাম"
      : "Tools & Workshop Equipment",

    Dealers: t("nav.dealers"),
    "Showrooms & Shops": t("nav.showroomsShops"),
    "Compare Vehicles": t("nav.compare"),
    Promotions: t("nav.promotions"),

    "Sell Your Car": t("nav.sellVehicle"),
    "Dealer Registration": t("dealer.registration"),
    "Business Login": t("auth.login"),
    "Parts Shop Registration": t("dealer.partsShop"),
    "Service Partner Registration": t("dealer.servicePartner"),

    "Automotive Services": t("nav.services"),
    "About AutoNest": t("nav.about"),
    "Contact Us": t("nav.contact"),
    "Help & Support": t("footer.helpSupport"),
    "Coming Soon": t("common.comingSoon"),
  };

  const translate = (value: string) => translations[value] || value;

  const content = {
    heading: isBangla
      ? "আপনার প্রতিটি যাত্রার নির্ভরযোগ্য সঙ্গী।"
      : "Your Journey Starts With the Right Choice.",
    description: isBangla
      ? "বাংলাদেশের গাড়ি, মোটরসাইকেল, সাইকেল, পার্টস ও অটোমোটিভ সার্ভিসের জন্য একটি সমন্বিত মার্কেটপ্লেস।"
      : "Explore cars, motorcycles, bicycles, parts and automotive services in one marketplace built for Bangladesh.",
    contact: isBangla ? "আমাদের সাথে যোগাযোগ করুন" : "Contact our team",
    country: isBangla ? "বাংলাদেশ" : "Bangladesh",
    businessTitle: isBangla
      ? "আপনার ব্যবসা AutoNest-এ যুক্ত করুন"
      : "Grow Your Automotive Business With AutoNest",
    businessDescription: isBangla
      ? "আপনার শোরুম, শপ বা ব্যবসা নিয়ে আমাদের সাথে যুক্ত হোন।"
      : "Connect your showroom, shop or automotive business with our marketplace.",
    registerBusiness: isBangla
      ? "ব্যবসা নিবন্ধন করুন"
      : "Register Your Business",
    allRights: isBangla ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved.",
    marketplaceDescription: isBangla
      ? "বাংলাদেশের জন্য তৈরি একটি অটোমোটিভ মার্কেটপ্লেস।"
      : "An automotive marketplace built for Bangladesh.",
    follow: isBangla ? "আমাদের সাথে থাকুন" : "Follow AutoNest",
    community: isBangla
      ? "বাংলাদেশের অটোমোটিভ কমিউনিটির জন্য তৈরি"
      : "Built for the automotive community of Bangladesh",
  };

  return (
    <footer className="relative overflow-hidden border-t border-[var(--border)] bg-[var(--surface)]">
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-[var(--accent)]/5 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 pb-8 pt-14 sm:px-8 lg:pt-16">
        {/* Main footer */}
        <div className="grid gap-12 border-b border-[var(--border)] pb-12 lg:grid-cols-[1.4fr_2fr] lg:gap-16">
          {/* Brand section */}
          <div className="max-w-md">
            <Link
              to="/"
              aria-label={isBangla ? "AutoNest হোমপেজ" : "AutoNest Homepage"}
              className="inline-flex items-center gap-3"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-foreground)] shadow-lg shadow-[var(--accent)]/15">
                <CarFront size={27} strokeWidth={2.4} aria-hidden="true" />
              </span>

              <span className="text-3xl font-extrabold tracking-tight text-[var(--text)]">
                Auto<span className="text-[var(--accent)]">Nest</span>
              </span>
            </Link>

            <h2 className="mt-7 text-2xl font-bold leading-snug text-[var(--text)] sm:text-3xl">
              {content.heading}
            </h2>

            <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
              {content.description}
            </p>

            {/* Contact information */}
            <div className="mt-7 flex flex-col gap-3">
              <Link
                to="/contact"
                className="group flex w-fit items-center gap-3 text-sm text-[var(--muted)] transition hover:text-[var(--accent)]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--background)] text-[var(--accent)]">
                  <Mail size={17} aria-hidden="true" />
                </span>

                {content.contact}

                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>

              <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--background)] text-[var(--accent)]">
                  <MapPin size={17} aria-hidden="true" />
                </span>

                {content.country}
              </div>
            </div>
          </div>

          {/* Link groups */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
            {footerGroups.map((group) => {
              const Icon = group.icon;
              const groupTitle = translate(group.title);

              return (
                <div key={group.title}>
                  <div className="mb-5 flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)]/10 text-[var(--accent)]">
                      <Icon size={17} aria-hidden="true" />
                    </span>

                    <h3 className="text-sm font-bold text-[var(--text)]">
                      {groupTitle}
                    </h3>
                  </div>

                  <nav
                    aria-label={groupTitle}
                    className="flex flex-col items-start gap-3"
                  >
                    {group.links.map((link) => {
                      const label = translate(link.label);

                      if (link.comingSoon || !link.path) {
                        return (
                          <span
                            key={link.label}
                            className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]/70"
                          >
                            {label}

                            <span className="rounded-full bg-[var(--background)] px-1.5 py-0.5 text-[9px] font-semibold">
                              {translate("Coming Soon")}
                            </span>
                          </span>
                        );
                      }

                      return (
                        <Link
                          key={`${link.path}-${link.label}`}
                          to={link.path}
                          className="group inline-flex items-center gap-1 text-sm text-[var(--muted)] transition hover:translate-x-1 hover:text-[var(--accent)]"
                        >
                          {label}

                          <ArrowUpRight
                            size={12}
                            aria-hidden="true"
                            className="opacity-0 transition-opacity group-hover:opacity-100"
                          />
                        </Link>
                      );
                    })}
                  </nav>
                </div>
              );
            })}
          </div>
        </div>

        {/* Business CTA */}
        <div className="my-8 flex flex-col justify-between gap-5 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5 sm:flex-row sm:items-center sm:p-7">
          <div>
            <p className="text-lg font-bold text-[var(--text)]">
              {content.businessTitle}
            </p>

            <p className="mt-1 text-sm text-[var(--muted)]">
              {content.businessDescription}
            </p>
          </div>

          <Link
            to="/dealer/register"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[var(--accent)]/20"
          >
            {content.registerBusiness}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-5 pt-3 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-xs text-[var(--muted)]">
              © {currentYear} AutoNest. {content.allRights}
            </p>

            <p className="mt-1 text-xs text-[var(--muted)]">
              {content.marketplaceDescription}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="mr-1 text-xs text-[var(--muted)]">
              {content.follow}
            </span>

            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 hover:text-[var(--accent)]"
            >
              <FaFacebook size={16} aria-hidden="true" />
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--muted)] transition hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 hover:text-[var(--accent)]"
            >
              <FaInstagram size={16} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Community note */}
        <div className="mt-7 flex items-center justify-center gap-2 border-t border-[var(--border)] pt-5 text-center text-[11px] text-[var(--muted)]">
          <Heart
            size={12}
            aria-hidden="true"
            className="fill-[var(--accent)] text-[var(--accent)]"
          />

          {content.community}
        </div>
      </div>
    </footer>
  );
}

export default Footer;
