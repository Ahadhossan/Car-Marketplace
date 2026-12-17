import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CarFront,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  Mail,
  Globe,
  Clock,
  Award,
  ExternalLink,
} from "lucide-react";
import { FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa";

import { dealers as demoDealers } from "../../../data/dealers";
import { newCars } from "../../../data/newCars";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";
import NewCarCard from "../../new-cars/components/NewCarCard";

interface DealerProfile {
  id: string;
  slug: string;
  name: string;
  type: "authorized-dealer" | "registered-showroom";
  logo: string;
  coverImage: string;
  description: string;
  location: string;
  address: string;
  phone: string;
  showPhone: boolean;
  email: string;
  website?: string;
  verified: boolean;
  joinedAt: string;
  establishedYear?: number;
  businessHours?: {
    days: string;
    hours: string;
  };
  specialties: string[];
  totalCarsSold?: number;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
  };
  isDemo: boolean;
}

const DEFAULT_COVER_IMAGE =
  "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1600&q=85";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getLocationFromAddress = (address: string) => {
  const parts = address
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  return parts.length >= 3 ? parts[parts.length - 2] : parts[0] || "Bangladesh";
};

const isImageUrl = (value: string) =>
  /^(https?:\/\/|data:image\/|\/)/i.test(value);

const formatJoinedDate = (dateValue: string) => {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-BD", {
    month: "long",
    year: "numeric",
  });
};

const getSafeExternalUrl = (value?: string) => {
  if (!value?.trim()) return undefined;

  try {
    const url = new URL(value.trim());

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return undefined;
    }

    return url.toString();
  } catch {
    return undefined;
  }
};

const getPhoneHref = (phone: string) => {
  const cleanedPhone = phone.replace(/[^\d+]/g, "");

  return cleanedPhone ? `tel:${cleanedPhone}` : undefined;
};

const getWhatsAppHref = (phone: string) => {
  let digits = phone.replace(/\D/g, "");

  if (!digits) return undefined;

  // Convert Bangladesh local mobile number to international format.
  if (/^01[3-9]\d{8}$/.test(digits)) {
    digits = `88${digits}`;
  } else if (/^8801[3-9]\d{8}$/.test(digits)) {
    // Already in international format.
  } else if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  return `https://wa.me/${digits}`;
};

export default function DealerDetailsPage() {
  const { slug } = useParams<{ slug: string }>();

  const registeredDealers = useDealerAuthStore((state) => state.dealers);
  const dealerInventory = useNewCarStore((state) => state.cars);
  const deletedCars = useNewCarStore((state) => state.deletedCars);

  // --------------------------------------------------
  // Resolve Registered Dealer Identity
  // --------------------------------------------------

  // Supports permanent slug and legacy profile URLs.
  const matchedRegisteredDealer = useMemo(
    () =>
      registeredDealers.find((item) => {
        const businessSlug = slugify(item.businessName);
        const fullIdSlug = `${businessSlug}-${item.id}`;
        const shortId = item.id.replace(/^dealer-/, "");
        const shortIdSlug = `${businessSlug}-${shortId}`;

        return (
          item.slug === slug || slug === fullIdSlug || slug === shortIdSlug
        );
      }),
    [registeredDealers, slug],
  );

  // Only eligible, completed, approved and active businesses are public.
  const registeredDealer = useMemo(() => {
    if (!matchedRegisteredDealer) return undefined;

    const isRegistrationComplete = Boolean(
      matchedRegisteredDealer.registrationCompletedAt,
    );

    const isApproved =
      matchedRegisteredDealer.registrationStatus === "approved";

    const isActive =
      (matchedRegisteredDealer.accountStatus ?? "active") === "active";

    const hasValidCategory =
      matchedRegisteredDealer.registrationCategory === "authorized-dealer" ||
      matchedRegisteredDealer.registrationCategory === "registered-showroom";

    if (
      !isRegistrationComplete ||
      !isApproved ||
      !isActive ||
      !hasValidCategory ||
      !isDealerEligibleForPublicListings(matchedRegisteredDealer)
    ) {
      return undefined;
    }

    return matchedRegisteredDealer;
  }, [matchedRegisteredDealer]);

  // Never fall back to a demo profile when the URL belongs
  // to an existing but ineligible registered account.
  const demoDealer = useMemo(() => {
    if (matchedRegisteredDealer) return undefined;

    const matched = demoDealers.find((item) => item.slug === slug);

    // Keep demo profile visibility consistent with directory pages.
    return matched?.verified === true ? matched : undefined;
  }, [matchedRegisteredDealer, slug]);

  // --------------------------------------------------
  // Normalize Dealer Profile
  // --------------------------------------------------

  const dealer = useMemo<DealerProfile | undefined>(() => {
    if (registeredDealer) {
      return {
        id: registeredDealer.id,
        slug: registeredDealer.slug,
        name: registeredDealer.businessName,
        type:
          registeredDealer.registrationCategory === "authorized-dealer"
            ? "authorized-dealer"
            : "registered-showroom",
        logo: registeredDealer.logo || "",
        coverImage: registeredDealer.coverImage || DEFAULT_COVER_IMAGE,
        description:
          registeredDealer.description ||
          "Welcome to our business profile. Contact us for vehicle details, availability and services.",
        location: getLocationFromAddress(registeredDealer.address),
        address: registeredDealer.address,
        phone: registeredDealer.phone,
        showPhone: registeredDealer.contactPrivacy?.showPhone ?? true,
        email: registeredDealer.email,
        verified: true,
        joinedAt: registeredDealer.createdAt,
        specialties: registeredDealer.specialties || [],
        isDemo: false,
      };
    }

    if (demoDealer) {
      return {
        id: demoDealer.id,
        slug: demoDealer.slug,
        name: demoDealer.name,
        type: demoDealer.type,
        logo: demoDealer.logo,
        coverImage: demoDealer.coverImage || DEFAULT_COVER_IMAGE,
        description: demoDealer.description,
        location: demoDealer.location,
        address: demoDealer.address,
        phone: demoDealer.phone,
        showPhone: true,
        email: demoDealer.email,
        website: demoDealer.website,
        verified: demoDealer.verified === true,
        joinedAt: demoDealer.joinedAt,
        establishedYear: demoDealer.establishedYear,
        businessHours: demoDealer.businessHours,
        specialties: demoDealer.specialties || [],
        totalCarsSold: demoDealer.totalCarsSold,
        socialLinks: demoDealer.socialLinks,
        isDemo: true,
      };
    }

    return undefined;
  }, [registeredDealer, demoDealer]);

  // --------------------------------------------------
  // Dealer Inventory
  // --------------------------------------------------

  const dealerCars = useMemo(() => {
    if (!dealer) return [];

    // Demo inventory.
    const demoInventory = newCars.filter((car) => car.dealerId === dealer.id);

    // Dealer-managed inventory.
    const managedInventory = dealerInventory.filter(
      (car) => car.dealerId === dealer.id,
    );

    // Merge by dealer ID + slug.
    // Managed inventory takes priority over demo inventory.
    const carsByKey = new Map(
      demoInventory.map((car) => [`${car.dealerId}:${car.slug}`, car]),
    );

    managedInventory.forEach((car) => {
      carsByKey.set(`${car.dealerId}:${car.slug}`, car);
    });

    // Exclude soft-deleted inventory.
    const dealerDeletedCars = deletedCars.filter(
      (item) => item.car.dealerId === dealer.id,
    );

    const deletedIds = new Set(dealerDeletedCars.map((item) => item.car.id));

    const deletedSlugs = new Set(
      dealerDeletedCars.map((item) => item.car.slug),
    );

    return Array.from(carsByKey.values()).filter(
      (car) =>
        car.dealerId === dealer.id &&
        !deletedIds.has(car.id) &&
        !deletedSlugs.has(car.slug),
    );
  }, [dealer, dealerInventory, deletedCars]);

  // Only active, available cars with valid positive integer stock are public.
  const availableCars = useMemo(
    () =>
      dealerCars.filter(
        (car) =>
          (car.listingStatus ?? "active") === "active" &&
          car.status === "available" &&
          Number.isSafeInteger(car.stock) &&
          car.stock > 0,
      ),
    [dealerCars],
  );

  // --------------------------------------------------
  // Derived Profile Information
  // --------------------------------------------------

  const isShowroom = dealer?.type === "registered-showroom";

  const directoryPath = isShowroom ? "/showrooms" : "/dealers";

  const businessType = isShowroom ? "Registered Showroom" : "Authorized Dealer";

  const joinedDate = dealer ? formatJoinedDate(dealer.joinedAt) : "";

  const currentYear = new Date().getFullYear();

  const yearsInBusiness =
    dealer?.establishedYear &&
    Number.isSafeInteger(dealer.establishedYear) &&
    dealer.establishedYear > 0 &&
    dealer.establishedYear <= currentYear
      ? currentYear - dealer.establishedYear
      : null;

  // Respect dealer contact privacy.
  const canShowPhone = Boolean(dealer?.showPhone);

  const phoneHref =
    dealer && canShowPhone ? getPhoneHref(dealer.phone) : undefined;

  const whatsappHref =
    dealer && canShowPhone ? getWhatsAppHref(dealer.phone) : undefined;

  const websiteUrl = getSafeExternalUrl(dealer?.website);

  const socialLinks = [
    {
      name: "Facebook",
      url: getSafeExternalUrl(dealer?.socialLinks?.facebook),
      icon: FaFacebookF,
    },
    {
      name: "Instagram",
      url: getSafeExternalUrl(dealer?.socialLinks?.instagram),
      icon: FaInstagram,
    },
    {
      name: "YouTube",
      url: getSafeExternalUrl(dealer?.socialLinks?.youtube),
      icon: FaYoutube,
    },
  ].filter((item): item is typeof item & { url: string } => Boolean(item.url));

  // --------------------------------------------------
  // Not Found
  // --------------------------------------------------

  if (!dealer) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-20 text-center">
        <Store size={48} className="mx-auto mb-5 text-[var(--muted)]" />

        <h1 className="text-2xl font-bold text-[var(--text)]">
          Business Profile Not Found
        </h1>

        <p className="mt-2 text-[var(--muted)]">
          This dealer or showroom profile is not available.
        </p>

        <Link
          to="/dealers"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--accent-foreground)]"
        >
          <ArrowLeft size={17} />
          Browse Dealers
        </Link>
      </main>
    );
  }

  // --------------------------------------------------
  // Statistics
  // --------------------------------------------------

  const stats = [
    {
      icon: CarFront,
      label: "Available Cars",
      value: availableCars.length,
    },
    {
      icon: Award,
      label: "Cars Sold",
      value: dealer.totalCarsSold ?? "Not available",
    },
    {
      icon: CalendarDays,
      label: "Years in Business",
      value: yearsInBusiness ?? "Not available",
    },
    {
      icon: ShieldCheck,
      label: "Account Status",
      value: dealer.verified ? "Approved" : "Unverified",
    },
  ];

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
          <Link to="/" className="transition hover:text-[var(--accent)]">
            Home
          </Link>

          <span>/</span>

          <Link
            to={directoryPath}
            className="transition hover:text-[var(--accent)]"
          >
            {isShowroom ? "Showrooms" : "Dealers"}
          </Link>

          <span>/</span>

          <span className="text-[var(--text)]">{dealer.name}</span>
        </div>

        <Link
          to={directoryPath}
          className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--accent)]"
        >
          <ArrowLeft size={17} />
          Back to {isShowroom ? "Showrooms" : "Dealers"}
        </Link>

        {/* Cover and Profile */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="relative h-52 sm:h-72">
            <img
              src={dealer.coverImage}
              alt={`${dealer.name} cover`}
              className="h-full w-full object-cover"
              onError={(event) => {
                event.currentTarget.src = DEFAULT_COVER_IMAGE;
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end gap-4 sm:bottom-7 sm:left-7">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white text-xl font-black text-gray-900 shadow-xl sm:h-24 sm:w-24 sm:text-3xl">
                {dealer.logo && isImageUrl(dealer.logo) ? (
                  <img
                    src={dealer.logo}
                    alt={`${dealer.name} logo`}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  dealer.logo || dealer.name.slice(0, 2).toUpperCase()
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-white sm:text-3xl">
                    {dealer.name}
                  </h1>

                  {dealer.verified && (
                    <BadgeCheck size={23} className="text-[var(--accent)]" />
                  )}
                </div>

                <p className="mt-1 text-sm text-white/75">{businessType}</p>

                <div className="mt-2 flex items-center gap-2 text-sm text-white/80">
                  <MapPin size={15} />
                  {dealer.location}
                </div>
              </div>

              {dealer.verified && (
                <span className="rounded-full bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300">
                  {dealer.isDemo ? "Verified Business" : "Admin Approved"}
                </span>
              )}
            </div>
          </div>

          {/* Quick Information */}
          <div className="grid grid-cols-2 gap-5 p-5 sm:grid-cols-4 sm:p-7">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div key={stat.label} className="flex items-center gap-3">
                  <div className="rounded-xl bg-[var(--surface-secondary)] p-3">
                    <Icon size={20} className="text-[var(--accent)]" />
                  </div>

                  <div>
                    <p className="text-xs text-[var(--muted)]">{stat.label}</p>

                    <p className="mt-1 text-sm font-bold text-[var(--text)]">
                      {stat.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Main Content */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0 space-y-8">
            {/* About */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <Store size={20} className="text-[var(--accent)]" />

                <h2 className="text-xl font-bold text-[var(--text)]">
                  About {dealer.name}
                </h2>
              </div>

              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                {dealer.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                  <p className="text-xs text-[var(--muted)]">Established</p>

                  <p className="mt-1 font-bold text-[var(--text)]">
                    {dealer.establishedYear ?? "Not provided"}
                  </p>
                </div>

                <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                  <p className="text-xs text-[var(--muted)]">Joined AutoNest</p>

                  <p className="mt-1 font-bold text-[var(--text)]">
                    {joinedDate}
                  </p>
                </div>
              </div>

              {dealer.verified && (
                <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-500">
                  <ShieldCheck size={18} />

                  {dealer.isDemo
                    ? "Verified Business on AutoNest"
                    : "Approved Business on AutoNest"}
                </div>
              )}
            </section>

            {/* Specialties */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Brands & Specialties
              </h2>

              <p className="mt-2 text-sm text-[var(--muted)]">
                Vehicle categories and brands offered by this business.
              </p>

              {dealer.specialties.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {dealer.specialties.map((specialty) => (
                    <span
                      key={specialty}
                      className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2 text-sm font-medium text-[var(--text)]"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-[var(--muted)]">
                  No specialties have been added yet.
                </p>
              )}
            </section>

            {/* Business Hours */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <Clock size={20} className="text-[var(--accent)]" />

                <h2 className="text-xl font-bold text-[var(--text)]">
                  Business Hours
                </h2>
              </div>

              <div className="mt-5 flex flex-wrap justify-between gap-3 rounded-xl bg-[var(--surface-secondary)] p-4">
                <span className="text-sm text-[var(--muted)]">
                  {dealer.businessHours?.days || "Business hours"}
                </span>

                <span className="text-sm font-semibold text-[var(--text)]">
                  {dealer.businessHours?.hours || "Please contact the business"}
                </span>
              </div>
            </section>

            {/* Inventory */}
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[var(--text)]">
                    {isShowroom ? "Showroom Inventory" : "Dealer Inventory"}
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Explore vehicles listed by {dealer.name}
                  </p>
                </div>

                <span className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)]">
                  {availableCars.length} Available
                </span>
              </div>

              {availableCars.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {availableCars.map((car) => (
                    <NewCarCard key={car.id} car={car} />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
                  <CarFront
                    size={40}
                    className="mx-auto mb-4 text-[var(--muted)]"
                  />

                  <h3 className="font-semibold text-[var(--text)]">
                    No Available Cars
                  </h3>

                  <p className="mt-2 text-sm text-[var(--muted)]">
                    This business currently has no available vehicles.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Contact Sidebar */}
          <aside className="space-y-5">
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:sticky lg:top-24">
              <h3 className="text-lg font-bold text-[var(--text)]">
                {isShowroom ? "Showroom Contact" : "Dealer Contact"}
              </h3>

              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                Contact the business for vehicle details, availability and
                booking information.
              </p>

              <div className="mt-5 space-y-5">
                <div className="flex gap-3">
                  <MapPin
                    size={18}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />

                  <div>
                    <p className="text-xs text-[var(--muted)]">Address</p>

                    <p className="mt-1 text-sm font-medium leading-6 text-[var(--text)]">
                      {dealer.address}
                    </p>
                  </div>
                </div>

                {canShowPhone && (
                  <div className="flex gap-3">
                    <Phone
                      size={18}
                      className="shrink-0 text-[var(--accent)]"
                    />

                    <div>
                      <p className="text-xs text-[var(--muted)]">Phone</p>

                      {phoneHref ? (
                        <a
                          href={phoneHref}
                          className="mt-1 block text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]"
                        >
                          {dealer.phone}
                        </a>
                      ) : (
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          Not available
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {dealer.email && (
                  <div className="flex gap-3">
                    <Mail size={18} className="shrink-0 text-[var(--accent)]" />

                    <div className="min-w-0">
                      <p className="text-xs text-[var(--muted)]">Email</p>

                      <a
                        href={`mailto:${dealer.email}`}
                        className="mt-1 block break-all text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]"
                      >
                        {dealer.email}
                      </a>
                    </div>
                  </div>
                )}

                {websiteUrl && (
                  <div className="flex gap-3">
                    <Globe
                      size={18}
                      className="shrink-0 text-[var(--accent)]"
                    />

                    <div className="min-w-0">
                      <p className="text-xs text-[var(--muted)]">Website</p>

                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 flex items-center gap-1 break-all text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]"
                      >
                        Visit Website
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {phoneHref && (
                <a
                  href={phoneHref}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  <Phone size={18} />
                  Call {isShowroom ? "Showroom" : "Dealer"}
                </a>
              )}

              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3.5 font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                >
                  Contact on WhatsApp
                </a>
              )}

              {/* Social Links */}
              {socialLinks.length > 0 && (
                <div className="mt-6 border-t border-[var(--border)] pt-5">
                  <p className="mb-3 text-sm font-semibold text-[var(--text)]">
                    Follow {isShowroom ? "Showroom" : "Dealer"}
                  </p>

                  <div className="flex flex-wrap gap-3">
                    {socialLinks.map((social) => {
                      const Icon = social.icon;

                      return (
                        <a
                          key={social.name}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={social.name}
                          title={social.name}
                          className="rounded-xl border border-[var(--border)] p-3 text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <Icon size={19} />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
