import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CarFront,
  Bike,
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

import { useLanguage } from "../../../i18n/useLanguage";

import { dealers as demoDealers } from "../../../data/dealers";
import { newCars } from "../../../data/newCars";

import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";

import { useNewCarStore } from "../../../store/newCarStore";
import { useMotorcycleStore } from "../../../store/motorcycleStore";

import NewCarCard from "../../new-cars/components/NewCarCard";
import MotorcycleCard from "../../motorcycles/components/MotorcycleCard";

import type { NewCar } from "../../../types/newCar";
import type { Motorcycle } from "../../../types/motorcycle";

interface ShowroomProfile {
  id: string;
  slug: string;
  name: string;
  logo: string;
  coverImage: string;
  description: string;
  location: string;
  address: string;
  phone: string;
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
  contactPrivacy?: {
    showPhone: boolean;
    showWhatsApp: boolean;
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

const formatJoinedDate = (dateValue: string, isBn: boolean) => {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return isBn ? "তথ্য নেই" : "Not available";
  }

  return date.toLocaleDateString(isBn ? "bn-BD" : "en-BD", {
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

  if (/^01[3-9]\d{8}$/.test(digits)) {
    digits = `88${digits}`;
  } else if (/^8801[3-9]\d{8}$/.test(digits)) {
    // Already in Bangladesh international format.
  } else if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  return `https://wa.me/${digits}`;
};

/**
 * Public showroom car inventory rules.
 *
 * listingStatus controls public visibility.
 * stock controls availability.
 *
 * Legacy records without listingStatus remain compatible
 * and are treated as active.
 */
const isPublicAvailableCar = (car: NewCar): boolean => {
  const listingStatus = car.listingStatus ?? "active";

  return (
    listingStatus === "active" &&
    car.status === "available" &&
    Number.isSafeInteger(car.stock) &&
    car.stock > 0
  );
};

/**
 * Public showroom motorcycle inventory rules.
 *
 * Only exact showroom seller identity is accepted.
 * Registered showrooms can publish new motorcycles only.
 */
const isPublicAvailableMotorcycle = (
  motorcycle: Motorcycle,
  showroomId: string,
): boolean => {
  const listingStatus = motorcycle.listingStatus ?? "pending";

  return (
    motorcycle.sellerId === showroomId &&
    motorcycle.sellerType === "showroom" &&
    motorcycle.listingType === "new" &&
    listingStatus === "active" &&
    motorcycle.status === "available" &&
    Number.isSafeInteger(motorcycle.stock) &&
    motorcycle.stock > 0
  );
};

export default function ShowroomDetailsPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";

  const tx = (en: string, bn: string) => (isBn ? bn : en);

  const { slug } = useParams<{ slug: string }>();

  const registeredDealers = useDealerAuthStore((state) => state.dealers);

  const dealerInventory = useNewCarStore((state) => state.cars);
  const deletedCars = useNewCarStore((state) => state.deletedCars);

  const motorcycleInventory = useMotorcycleStore((state) => state.motorcycles);

  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  // --------------------------------------------------
  // Resolve Registered Showroom Identity
  // --------------------------------------------------

  const matchedRegisteredShowroom = useMemo(() => {
    const routeSlug = slugify(slug || "");

    if (!routeSlug) return undefined;

    return registeredDealers.find((item) => {
      if (item.registrationCategory !== "registered-showroom") {
        return false;
      }

      const businessSlug = slugify(item.businessName || "");
      const storedSlug = slugify(item.slug || "");
      const shortId = item.id.replace(/^dealer-/, "");

      const possibleSlugs = [
        storedSlug,
        businessSlug,
        `${businessSlug}-${item.id}`,
        `${businessSlug}-${shortId}`,
        item.id,
        shortId,
      ].map(slugify);

      return possibleSlugs.includes(routeSlug);
    });
  }, [registeredDealers, slug]);

  // --------------------------------------------------
  // Public Registered Showroom Validation
  // --------------------------------------------------

  const registeredShowroom = useMemo(() => {
    if (!matchedRegisteredShowroom) return undefined;

    const isRegistrationComplete = Boolean(
      matchedRegisteredShowroom.registrationCompletedAt,
    );

    const isApproved =
      matchedRegisteredShowroom.registrationStatus === "approved";

    const isActive =
      (matchedRegisteredShowroom.accountStatus ?? "active") === "active";

    const isEligible = isDealerEligibleForPublicListings(
      matchedRegisteredShowroom,
    );

    if (!isRegistrationComplete || !isApproved || !isActive || !isEligible) {
      return undefined;
    }

    return matchedRegisteredShowroom;
  }, [matchedRegisteredShowroom]);

  // --------------------------------------------------
  // Demo Showroom
  // --------------------------------------------------

  const demoShowroom = useMemo(() => {
    if (matchedRegisteredShowroom) return undefined;

    return demoDealers.find(
      (item) =>
        item.slug === slug &&
        item.type === "registered-showroom" &&
        item.verified === true,
    );
  }, [matchedRegisteredShowroom, slug]);

  // --------------------------------------------------
  // Normalize Showroom Profile
  // --------------------------------------------------

  const showroom = useMemo<ShowroomProfile | undefined>(() => {
    if (registeredShowroom) {
      const registeredLocation = [
        registeredShowroom.district,
        registeredShowroom.city,
        registeredShowroom.area,
      ]
        .map((value) => value?.trim())
        .filter(Boolean)
        .join(", ");

      return {
        id: registeredShowroom.id,
        slug: registeredShowroom.slug,
        name: registeredShowroom.businessName,
        logo: registeredShowroom.logo || "",
        coverImage: registeredShowroom.coverImage || DEFAULT_COVER_IMAGE,
        description:
          registeredShowroom.description ||
          tx(
            "Welcome to our showroom. Contact us for vehicle details, availability and services.",
            "আমাদের শোরুমে স্বাগতম। গাড়ির বিস্তারিত, প্রাপ্যতা ও সেবা সম্পর্কে জানতে যোগাযোগ করুন।",
          ),
        location:
          registeredLocation ||
          getLocationFromAddress(registeredShowroom.address || ""),
        address: registeredShowroom.address || "",
        phone: registeredShowroom.phone || "",
        email: registeredShowroom.email || "",
        website: registeredShowroom.website,
        verified: true,
        joinedAt: registeredShowroom.createdAt,
        businessHours: registeredShowroom.businessHours,
        specialties: registeredShowroom.specialties || [],
        socialLinks: registeredShowroom.socialLinks,
        contactPrivacy: {
          showPhone: registeredShowroom.contactPrivacy?.showPhone ?? true,
          showWhatsApp: registeredShowroom.contactPrivacy?.showWhatsApp ?? true,
        },
        isDemo: false,
      };
    }

    if (demoShowroom) {
      return {
        id: demoShowroom.id,
        slug: demoShowroom.slug,
        name: demoShowroom.name,
        logo: demoShowroom.logo,
        coverImage: demoShowroom.coverImage || DEFAULT_COVER_IMAGE,
        description: demoShowroom.description,
        location: demoShowroom.location,
        address: demoShowroom.address,
        phone: demoShowroom.phone,
        email: demoShowroom.email,
        website: demoShowroom.website,
        verified: demoShowroom.verified === true,
        joinedAt: demoShowroom.joinedAt,
        establishedYear: demoShowroom.establishedYear,
        businessHours: demoShowroom.businessHours,
        specialties: demoShowroom.specialties || [],
        totalCarsSold: demoShowroom.totalCarsSold,
        socialLinks: demoShowroom.socialLinks,
        contactPrivacy: {
          showPhone: true,
          showWhatsApp: true,
        },
        isDemo: true,
      };
    }

    return undefined;
  }, [registeredShowroom, demoShowroom, isBn]);

  // --------------------------------------------------
  // Showroom Car Inventory
  // --------------------------------------------------

  const showroomCars = useMemo(() => {
    if (!showroom) return [];

    const demoInventory = newCars.filter((car) => car.dealerId === showroom.id);

    const managedInventory = dealerInventory.filter(
      (car) => car.dealerId === showroom.id,
    );

    // Managed inventory takes priority over demo inventory.
    const carsByKey = new Map<string, NewCar>();

    demoInventory.forEach((car) => {
      carsByKey.set(`${car.dealerId}:${slugify(car.slug)}`, car);
    });

    managedInventory.forEach((car) => {
      carsByKey.set(`${car.dealerId}:${slugify(car.slug)}`, car);
    });

    // Exclude soft-deleted inventory.
    const showroomDeletedCars = deletedCars.filter(
      (item) => item.car.dealerId === showroom.id,
    );

    const deletedIds = new Set(showroomDeletedCars.map((item) => item.car.id));

    const deletedSlugs = new Set(
      showroomDeletedCars.map((item) => slugify(item.car.slug)),
    );

    return Array.from(carsByKey.values()).filter((car) => {
      if (car.dealerId !== showroom.id) return false;
      if (deletedIds.has(car.id)) return false;
      if (deletedSlugs.has(slugify(car.slug))) return false;

      return true;
    });
  }, [showroom, dealerInventory, deletedCars]);

  // --------------------------------------------------
  // Public Available Cars
  // --------------------------------------------------

  const availableCars = useMemo(
    () => showroomCars.filter(isPublicAvailableCar),
    [showroomCars],
  );

  // --------------------------------------------------
  // Showroom Motorcycle Inventory
  // --------------------------------------------------

  const showroomMotorcycles = useMemo(() => {
    if (!showroom) return [];

    // Exact seller ID matching only.
    const matchingInventory = motorcycleInventory.filter(
      (motorcycle) =>
        motorcycle.sellerId === showroom.id &&
        motorcycle.sellerType === "showroom" &&
        motorcycle.listingType === "new",
    );

    // Exclude soft-deleted motorcycles.
    const showroomDeletedMotorcycles = deletedMotorcycles.filter(
      (item) => item.motorcycle.sellerId === showroom.id,
    );

    const deletedIds = new Set(
      showroomDeletedMotorcycles.map((item) => item.motorcycle.id),
    );

    const deletedSlugs = new Set(
      showroomDeletedMotorcycles.map((item) => slugify(item.motorcycle.slug)),
    );

    // Deduplicate by seller ID + slug.
    const motorcyclesByKey = new Map<string, Motorcycle>();

    matchingInventory.forEach((motorcycle) => {
      if (deletedIds.has(motorcycle.id)) return;
      if (deletedSlugs.has(slugify(motorcycle.slug))) return;

      const key = `${motorcycle.sellerId}:${slugify(motorcycle.slug)}`;

      motorcyclesByKey.set(key, motorcycle);
    });

    return Array.from(motorcyclesByKey.values());
  }, [showroom, motorcycleInventory, deletedMotorcycles]);

  // --------------------------------------------------
  // Public Available Motorcycles
  // --------------------------------------------------

  const availableMotorcycles = useMemo(() => {
    if (!showroom) return [];

    return showroomMotorcycles.filter((motorcycle) =>
      isPublicAvailableMotorcycle(motorcycle, showroom.id),
    );
  }, [showroomMotorcycles, showroom]);

  // --------------------------------------------------
  // Not Found
  // --------------------------------------------------

  if (!showroom) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-20 text-center">
        <Store size={48} className="mx-auto mb-5 text-[var(--muted)]" />

        <h1 className="text-2xl font-bold text-[var(--text)]">
          {tx("Showroom Profile Not Found", "শোরুমের প্রোফাইল পাওয়া যায়নি")}
        </h1>

        <p className="mt-2 text-[var(--muted)]">
          {tx(
            "This showroom profile is not available or has not been approved.",
            "এই শোরুমের প্রোফাইলটি পাওয়া যাচ্ছে না অথবা এখনো অনুমোদিত হয়নি।",
          )}
        </p>

        <Link
          to="/showrooms"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--accent-foreground)]"
        >
          <ArrowLeft size={17} />
          {tx("Browse Showrooms", "শোরুম দেখুন")}
        </Link>
      </main>
    );
  }

  // --------------------------------------------------
  // Derived Profile Information
  // --------------------------------------------------

  const joinedDate = formatJoinedDate(showroom.joinedAt, isBn);

  const currentYear = new Date().getFullYear();

  const yearsInBusiness =
    showroom.establishedYear &&
    Number.isSafeInteger(showroom.establishedYear) &&
    showroom.establishedYear > 0 &&
    showroom.establishedYear <= currentYear
      ? currentYear - showroom.establishedYear
      : null;

  const canShowPhone = showroom.contactPrivacy?.showPhone ?? true;
  const canShowWhatsApp = showroom.contactPrivacy?.showWhatsApp ?? true;

  const phoneHref = canShowPhone ? getPhoneHref(showroom.phone) : undefined;

  const whatsappHref = canShowWhatsApp
    ? getWhatsAppHref(showroom.phone)
    : undefined;

  const websiteUrl = getSafeExternalUrl(showroom.website);

  const stats = [
    {
      icon: CarFront,
      label: tx("Available Cars", "উপলভ্য গাড়ি"),
      value: availableCars.length,
    },
    {
      icon: Bike,
      label: tx("Available Motorcycles", "উপলভ্য মোটরসাইকেল"),
      value: availableMotorcycles.length,
    },
    {
      icon: Award,
      label: tx("Cars Sold", "বিক্রিত গাড়ি"),
      value: showroom.totalCarsSold ?? tx("Not available", "তথ্য নেই"),
    },
    {
      icon: CalendarDays,
      label: tx("Years in Business", "ব্যবসার বয়স"),
      value: yearsInBusiness ?? tx("Not available", "তথ্য নেই"),
    },
    {
      icon: ShieldCheck,
      label: tx("Account Status", "অ্যাকাউন্টের অবস্থা"),
      value: showroom.verified
        ? tx("Approved", "অনুমোদিত")
        : tx("Unverified", "যাচাই করা হয়নি"),
    },
  ];

  const socialLinks = [
    {
      name: "Facebook",
      url: getSafeExternalUrl(showroom.socialLinks?.facebook),
      icon: FaFacebookF,
    },
    {
      name: "Instagram",
      url: getSafeExternalUrl(showroom.socialLinks?.instagram),
      icon: FaInstagram,
    },
    {
      name: "YouTube",
      url: getSafeExternalUrl(showroom.socialLinks?.youtube),
      icon: FaYoutube,
    },
  ].filter((item): item is typeof item & { url: string } => Boolean(item.url));

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
          <Link to="/" className="transition hover:text-[var(--accent)]">
            {tx("Home", "হোম")}
          </Link>

          <span>/</span>

          <Link
            to="/showrooms"
            className="transition hover:text-[var(--accent)]"
          >
            {tx("Showrooms", "শোরুম")}
          </Link>

          <span>/</span>

          <span className="text-[var(--text)]">{showroom.name}</span>
        </div>

        <Link
          to="/showrooms"
          className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--accent)]"
        >
          <ArrowLeft size={17} />
          {tx("Back to Showrooms", "শোরুম তালিকায় ফিরে যান")}
        </Link>

        {/* Cover and Profile */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="relative h-52 sm:h-72">
            <img
              src={showroom.coverImage}
              alt={`${showroom.name} cover`}
              className="h-full w-full object-cover"
              onError={(event) => {
                event.currentTarget.src = DEFAULT_COVER_IMAGE;
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end gap-4 sm:bottom-7 sm:left-7">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white text-xl font-black text-gray-900 shadow-xl sm:h-24 sm:w-24 sm:text-3xl">
                {showroom.logo && isImageUrl(showroom.logo) ? (
                  <img
                    src={showroom.logo}
                    alt={`${showroom.name} logo`}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  showroom.logo || showroom.name.slice(0, 2).toUpperCase()
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-white sm:text-3xl">
                    {showroom.name}
                  </h1>

                  {showroom.verified && (
                    <BadgeCheck size={23} className="text-[var(--accent)]" />
                  )}
                </div>

                <p className="mt-1 text-sm text-white/75">
                  {tx("Registered Showroom", "নিবন্ধিত শোরুম")}
                </p>

                <div className="mt-2 flex items-center gap-2 text-sm text-white/80">
                  <MapPin size={15} />
                  {showroom.location}
                </div>
              </div>

              {showroom.verified && (
                <span className="rounded-full bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300">
                  {showroom.isDemo
                    ? tx("Verified Showroom", "যাচাইকৃত শোরুম")
                    : tx("Admin Approved", "অ্যাডমিন অনুমোদিত")}
                </span>
              )}
            </div>
          </div>

          {/* Quick Information */}
          <div className="grid grid-cols-2 gap-5 p-5 sm:grid-cols-3 lg:grid-cols-5 sm:p-7">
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
                  {tx("About", "পরিচিতি")} {showroom.name}
                </h2>
              </div>

              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                {showroom.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                  <p className="text-xs text-[var(--muted)]">
                    {tx("Established", "প্রতিষ্ঠিত")}
                  </p>

                  <p className="mt-1 font-bold text-[var(--text)]">
                    {showroom.establishedYear ??
                      tx("Not provided", "উল্লেখ করা হয়নি")}
                  </p>
                </div>

                <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                  <p className="text-xs text-[var(--muted)]">
                    {tx("Joined AutoNest", "AutoNest-এ যোগদান")}
                  </p>

                  <p className="mt-1 font-bold text-[var(--text)]">
                    {joinedDate}
                  </p>
                </div>
              </div>

              {showroom.verified && (
                <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-500">
                  <ShieldCheck size={18} />

                  {showroom.isDemo
                    ? tx(
                        "Verified Showroom on AutoNest",
                        "AutoNest-এ যাচাইকৃত শোরুম",
                      )
                    : tx(
                        "Approved Showroom on AutoNest",
                        "AutoNest-এ অনুমোদিত শোরুম",
                      )}
                </div>
              )}
            </section>

            {/* Specialties */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="text-xl font-bold text-[var(--text)]">
                {tx("Brands & Specialties", "ব্র্যান্ড ও বিশেষত্ব")}
              </h2>

              <p className="mt-2 text-sm text-[var(--muted)]">
                {tx(
                  "Vehicle categories and brands offered by this showroom.",
                  "এই শোরুমে পাওয়া যায় এমন গাড়ির ক্যাটাগরি ও ব্র্যান্ড।",
                )}
              </p>

              {showroom.specialties.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {showroom.specialties.map((specialty) => (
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
                  {tx(
                    "No specialties have been added yet.",
                    "এখনো কোনো বিশেষত্ব যোগ করা হয়নি।",
                  )}
                </p>
              )}
            </section>

            {/* Business Hours */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <Clock size={20} className="text-[var(--accent)]" />

                <h2 className="text-xl font-bold text-[var(--text)]">
                  {tx("Business Hours", "ব্যবসার সময়সূচি")}
                </h2>
              </div>

              <div className="mt-5 flex flex-wrap justify-between gap-3 rounded-xl bg-[var(--surface-secondary)] p-4">
                <span className="text-sm text-[var(--muted)]">
                  {showroom.businessHours?.days ||
                    tx("Business hours", "ব্যবসার সময়")}
                </span>

                <span className="text-sm font-semibold text-[var(--text)]">
                  {showroom.businessHours?.hours ||
                    tx(
                      "Please contact the showroom",
                      "অনুগ্রহ করে শোরুমে যোগাযোগ করুন",
                    )}
                </span>
              </div>
            </section>

            {/* Inventory */}
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[var(--text)]">
                    {tx("Showroom Inventory", "শোরুমের গাড়ির তালিকা")}
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {tx(
                      "Explore vehicles listed by",
                      "এই শোরুমের তালিকাভুক্ত গাড়ি দেখুন:",
                    )}{" "}
                    {showroom.name}
                  </p>
                </div>

                <span className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)]">
                  {availableCars.length + availableMotorcycles.length}{" "}
                  {tx("Available", "উপলভ্য")}
                </span>
              </div>

              {/* New Cars */}
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-xl font-bold text-[var(--text)]">
                    <CarFront size={21} className="text-[var(--accent)]" />
                    {tx("New Cars", "নতুন গাড়ি")}
                  </h3>

                  <span className="text-sm text-[var(--muted)]">
                    {availableCars.length} {tx("Available", "উপলভ্য")}
                  </span>
                </div>

                {availableCars.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {availableCars.map((car) => (
                      <NewCarCard key={car.id} car={car} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
                    <CarFront
                      size={36}
                      className="mx-auto mb-3 text-[var(--muted)]"
                    />

                    <h4 className="font-semibold text-[var(--text)]">
                      {tx("No Available Cars", "কোনো গাড়ি উপলভ্য নেই")}
                    </h4>

                    <p className="mt-2 text-sm text-[var(--muted)]">
                      {tx(
                        "This showroom currently has no available cars.",
                        "এই শোরুমে বর্তমানে কোনো গাড়ি উপলভ্য নেই।",
                      )}
                    </p>
                  </div>
                )}
              </div>

              {/* New Motorcycles */}
              <div className="mt-10">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-xl font-bold text-[var(--text)]">
                    <Bike size={21} className="text-[var(--accent)]" />
                    {tx("New Motorcycles", "নতুন মোটরসাইকেল")}
                  </h3>

                  <span className="text-sm text-[var(--muted)]">
                    {availableMotorcycles.length} {tx("Available", "উপলভ্য")}
                  </span>
                </div>

                {availableMotorcycles.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {availableMotorcycles.map((motorcycle) => (
                      <MotorcycleCard
                        key={motorcycle.id}
                        motorcycle={motorcycle}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
                    <Bike
                      size={36}
                      className="mx-auto mb-3 text-[var(--muted)]"
                    />

                    <h4 className="font-semibold text-[var(--text)]">
                      {tx(
                        "No Available Motorcycles",
                        "কোনো মোটরসাইকেল উপলভ্য নেই",
                      )}
                    </h4>

                    <p className="mt-2 text-sm text-[var(--muted)]">
                      {tx(
                        "This showroom currently has no available new motorcycles.",
                        "এই শোরুমে বর্তমানে কোনো নতুন মোটরসাইকেল উপলভ্য নেই।",
                      )}
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Contact Sidebar */}
          <aside className="space-y-5">
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:sticky lg:top-24">
              <h3 className="text-lg font-bold text-[var(--text)]">
                {tx("Showroom Contact", "শোরুমের যোগাযোগ")}
              </h3>

              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                {tx(
                  "Contact the showroom for vehicle details, availability and booking information.",
                  "গাড়ির বিস্তারিত, প্রাপ্যতা ও বুকিং সংক্রান্ত তথ্যের জন্য শোরুমে যোগাযোগ করুন।",
                )}
              </p>

              <div className="mt-5 space-y-5">
                {/* Address */}
                <div className="flex gap-3">
                  <MapPin
                    size={18}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />

                  <div>
                    <p className="text-xs text-[var(--muted)]">
                      {tx("Address", "ঠিকানা")}
                    </p>

                    <p className="mt-1 text-sm font-medium leading-6 text-[var(--text)]">
                      {showroom.address || tx("Not available", "তথ্য নেই")}
                    </p>

                    {showroom.location && (
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {showroom.location}
                      </p>
                    )}
                  </div>
                </div>

                {/* Phone */}
                {canShowPhone && (
                  <div className="flex gap-3">
                    <Phone
                      size={18}
                      className="shrink-0 text-[var(--accent)]"
                    />

                    <div>
                      <p className="text-xs text-[var(--muted)]">
                        {tx("Phone", "ফোন")}
                      </p>

                      {phoneHref ? (
                        <a
                          href={phoneHref}
                          className="mt-1 block text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]"
                        >
                          {showroom.phone}
                        </a>
                      ) : (
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {tx("Not available", "তথ্য নেই")}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Email */}
                {showroom.email && (
                  <div className="flex gap-3">
                    <Mail size={18} className="shrink-0 text-[var(--accent)]" />

                    <div className="min-w-0">
                      <p className="text-xs text-[var(--muted)]">
                        {tx("Email", "ইমেইল")}
                      </p>

                      <a
                        href={`mailto:${showroom.email}`}
                        className="mt-1 block break-all text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]"
                      >
                        {showroom.email}
                      </a>
                    </div>
                  </div>
                )}

                {/* Website */}
                {websiteUrl && (
                  <div className="flex gap-3">
                    <Globe
                      size={18}
                      className="shrink-0 text-[var(--accent)]"
                    />

                    <div className="min-w-0">
                      <p className="text-xs text-[var(--muted)]">
                        {tx("Website", "ওয়েবসাইট")}
                      </p>

                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 flex items-center gap-1 break-all text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]"
                      >
                        {tx("Visit Website", "ওয়েবসাইট দেখুন")}
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Call */}
              {canShowPhone && phoneHref && (
                <a
                  href={phoneHref}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  <Phone size={18} />
                  {tx("Call Showroom", "শোরুমে কল করুন")}
                </a>
              )}

              {/* WhatsApp */}
              {canShowWhatsApp && whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3.5 font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                >
                  {tx("Contact on WhatsApp", "WhatsApp-এ যোগাযোগ করুন")}
                </a>
              )}

              {/* Social Links */}
              {socialLinks.length > 0 && (
                <div className="mt-6 border-t border-[var(--border)] pt-5">
                  <p className="mb-3 text-sm font-semibold text-[var(--text)]">
                    {tx("Follow Showroom", "শোরুমকে অনুসরণ করুন")}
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
