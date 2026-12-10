import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CarFront,
  Fuel,
  Gauge,
  MapPin,
  Palette,
  Phone,
  ShieldCheck,
  Settings2,
  Warehouse,
} from "lucide-react";

import { newCars } from "../../../data/newCars";
import CarImageGallery from "../../../components/common/CarImageGallery";
import { useRecentlyViewedStore } from "../../../store/recentlyViewedStore";
import { useNewCarStore } from "../../../store/newCarStore";
import { useDealerAuthStore } from "../../../store/dealerAuthStore";
import { dealers as demoDealers } from "../../../data/dealers";

type BusinessType = "authorized-dealer" | "registered-showroom";

interface DealerLookupRecord {
  id: string;
  slug?: string;
  name?: string;
  businessName?: string;
  type?: BusinessType;
  registrationCategory?: BusinessType;
  registrationStatus?: string;
  registrationCompletedAt?: string;
  accountStatus?: string;
  address?: string;
  phone?: string;
  logo?: string;
  verified?: boolean;
}

function getDealerType(dealer?: DealerLookupRecord) {
  const type = dealer?.registrationCategory || dealer?.type;

  if (type === "authorized-dealer") {
    return "Authorized Dealer";
  }

  if (type === "registered-showroom") {
    return "Registered Showroom";
  }

  return "Car Dealer";
}

function getBusinessLabel(dealer?: DealerLookupRecord) {
  const type = dealer?.registrationCategory || dealer?.type;

  if (type === "registered-showroom") {
    return "Showroom Information";
  }

  return "Dealer Information";
}

function getDealerInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `88${digits}`;

  return digits;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function NewCarDetailsPage() {
  const { slug } = useParams<{ slug: string }>();

  const dealerCars = useNewCarStore((state) => state.cars);
  const deletedCars = useNewCarStore((state) => state.deletedCars);

  const registeredDealers = useDealerAuthStore((state) => state.dealers);

  const addRecentlyViewed = useRecentlyViewedStore(
    (state) => state.addRecentlyViewed,
  );

  const [showFullDescription, setShowFullDescription] = useState(false);

  // --------------------------------------------------
  // Merge demo cars and dealer inventory.
  // Dealer inventory takes priority when the same slug exists.
  // --------------------------------------------------

  const car = useMemo(() => {
    const carsBySlug = new Map(newCars.map((item) => [item.slug, item]));

    dealerCars.forEach((item) => {
      carsBySlug.set(item.slug, item);
    });

    const deletedIds = new Set(deletedCars.map((item) => item.car.id));
    const deletedSlugs = new Set(deletedCars.map((item) => item.car.slug));

    const matchedCar = slug ? carsBySlug.get(slug) : undefined;

    if (!matchedCar) return undefined;

    // Never show soft-deleted inventory publicly.
    if (deletedIds.has(matchedCar.id) || deletedSlugs.has(matchedCar.slug)) {
      return undefined;
    }

    return matchedCar;
  }, [slug, dealerCars, deletedCars]);

  // --------------------------------------------------
  // Find Dealer or Showroom using dealerId.
  // --------------------------------------------------

  const dealer = useMemo(() => {
    if (!car?.dealerId) return undefined;

    const demoRecords = demoDealers as unknown as DealerLookupRecord[];

    const registeredRecords =
      registeredDealers as unknown as DealerLookupRecord[];

    // Search registered Dealer / Showroom first.
    const registeredDealer = registeredRecords.find(
      (item) => item.id === car.dealerId,
    );

    if (registeredDealer) {
      const isRegistrationComplete = Boolean(
        registeredDealer.registrationCompletedAt,
      );

      const isApproved = registeredDealer.registrationStatus === "approved";

      const isActive =
        !registeredDealer.accountStatus ||
        registeredDealer.accountStatus === "active";

      if (isRegistrationComplete && isApproved && isActive) {
        return registeredDealer;
      }

      return undefined;
    }

    // Search demo Dealers / Showrooms.
    return demoRecords.find((item) => item.id === car.dealerId);
  }, [car?.dealerId, registeredDealers]);

  // --------------------------------------------------
  // Recently Viewed Tracking
  // --------------------------------------------------

  useEffect(() => {
    if (car?.slug) {
      addRecentlyViewed(car.slug, "new");
    }
  }, [car?.slug, addRecentlyViewed]);

  // --------------------------------------------------
  // Car Not Found
  // --------------------------------------------------

  if (!car) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-20 text-center">
        <CarFront size={52} className="mx-auto mb-5 text-[var(--muted)]" />

        <h1 className="text-2xl font-bold text-[var(--text)]">Car Not Found</h1>

        <p className="mt-2 text-[var(--muted)]">
          The car you are looking for is not available.
        </p>

        <Link
          to="/new-cars"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--accent-foreground)]"
        >
          <ArrowLeft size={17} />
          Browse New Cars
        </Link>
      </main>
    );
  }

  // --------------------------------------------------
  // Availability
  // --------------------------------------------------

  const isAvailable = car.status === "available" && car.stock > 0;

  const availabilityLabel = isAvailable ? "Available" : "Out of Stock";

  // --------------------------------------------------
  // Car Location
  // --------------------------------------------------

  const carLocation =
    [
      car.locationDetails?.area,
      car.locationDetails?.city,
      car.locationDetails?.district,
      car.locationDetails?.division,
    ]
      .filter(Boolean)
      .filter((value, index, array) => array.indexOf(value) === index)
      .join(", ") || car.location;

  // --------------------------------------------------
  // Dealer / Showroom Information
  // --------------------------------------------------

  const dealerName = dealer?.businessName || dealer?.name || car.dealerName;

  const dealerType = getDealerType(dealer);
  const businessLabel = getBusinessLabel(dealer);

  const businessType =
    dealer?.registrationCategory || dealer?.type || "authorized-dealer";

  const isShowroom = businessType === "registered-showroom";

  // Generate the same profile slug format used by
  // DealerDetailsPage and ShowroomDetailsPage.
  const dealerProfileSlug = dealer
    ? dealer.slug ||
      (dealer.businessName
        ? `${slugify(dealer.businessName)}-${dealer.id}`
        : dealer.id)
    : "";

  // Separate Dealer and Showroom routes.
  const dealerProfilePath = dealerProfileSlug
    ? `${isShowroom ? "/showrooms" : "/dealers"}/${dealerProfileSlug}`
    : "";

  const dealerAddress = dealer?.address || carLocation;
  const dealerPhone = dealer?.phone || "";
  const dealerLogo = dealer?.logo;

  const dealerVerified =
    dealer?.verified === true ||
    dealer?.registrationStatus === "approved" ||
    (!dealer && car.dealerVerified);

  const dealerInitials = getDealerInitials(dealerName);

  const dealerWhatsApp = dealerPhone
    ? `https://wa.me/${normalizePhone(dealerPhone)}`
    : "";

  // --------------------------------------------------
  // Technical Specifications
  // --------------------------------------------------

  const specifications = [
    {
      label: "Brand",
      value: car.brand,
      icon: CarFront,
    },
    {
      label: "Model",
      value: car.model,
      icon: CarFront,
    },
    {
      label: "Manufacturing Year",
      value: car.manufacturingYear,
      icon: CalendarDays,
    },
    {
      label: "Model Year",
      value: car.modelYear,
      icon: CalendarDays,
    },
    {
      label: "Fuel Type",
      value: car.fuel,
      icon: Fuel,
    },
    {
      label: "Transmission",
      value: car.transmission,
      icon: Settings2,
    },
    {
      label: "Engine Capacity",
      value: `${car.engineCC.toLocaleString()} cc`,
      icon: Gauge,
    },
    {
      label: "Body Type",
      value: car.bodyType,
      icon: CarFront,
    },
    {
      label: "Exterior Color",
      value: car.exteriorColor,
      icon: Palette,
    },
    {
      label: "Interior Color",
      value: car.interiorColor,
      icon: Palette,
    },
    {
      label: "Available Stock",
      value: `${car.stock} Units`,
      icon: Warehouse,
    },
    {
      label: "Warranty",
      value: car.warranty,
      icon: ShieldCheck,
    },
  ];

  // --------------------------------------------------
  // Description
  // --------------------------------------------------

  const description =
    car.description.length > 240 && !showFullDescription
      ? `${car.description.slice(0, 240)}...`
      : car.description;

  // --------------------------------------------------
  // UI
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
            to="/new-cars"
            className="transition hover:text-[var(--accent)]"
          >
            New Cars
          </Link>

          <span>/</span>

          <span className="font-medium text-[var(--text)]">{car.title}</span>
        </div>

        {/* Back Button */}
        <Link
          to="/new-cars"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--accent)]"
        >
          <ArrowLeft size={17} />
          Back to New Cars
        </Link>

        {/* Header */}
        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-bold text-[var(--accent)]">
                BRAND NEW
              </span>

              {dealerVerified && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--text)]">
                  <BadgeCheck size={14} className="text-[var(--accent)]" />
                  Verified Business
                </span>
              )}

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isAvailable
                    ? "bg-emerald-500/10 text-emerald-500"
                    : "bg-amber-500/10 text-amber-500"
                }`}
              >
                {isAvailable ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
              {car.title}
            </h1>

            <p className="mt-2 text-[var(--muted)]">
              {car.variant} · {car.modelYear}
            </p>

            <div className="mt-3 flex items-center gap-2 text-sm text-[var(--muted)]">
              <MapPin size={16} />
              {carLocation}
            </div>
          </div>

          <div className="lg:text-right">
            <p className="text-sm text-[var(--muted)]">Starting Price</p>

            <p className="mt-1 text-3xl font-bold text-[var(--accent)]">
              ৳{car.price.toLocaleString("en-BD")}
            </p>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Price may vary by variant and availability
            </p>
          </div>
        </div>

        {/* Image Gallery */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <CarImageGallery images={car.images} title={car.title} />
        </section>

        {/* Main Content */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_350px]">
          {/* Left Content */}
          <div className="min-w-0 space-y-8">
            {/* Overview */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Vehicle Overview
              </h2>

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  {
                    label: "Fuel Type",
                    value: car.fuel,
                    icon: Fuel,
                  },
                  {
                    label: "Transmission",
                    value: car.transmission,
                    icon: Settings2,
                  },
                  {
                    label: "Engine",
                    value: `${car.engineCC.toLocaleString()} cc`,
                    icon: Gauge,
                  },
                  {
                    label: "Model Year",
                    value: car.modelYear,
                    icon: CalendarDays,
                  },
                  {
                    label: "Body Type",
                    value: car.bodyType,
                    icon: CarFront,
                  },
                  {
                    label: "Stock",
                    value: `${car.stock} Units`,
                    icon: Warehouse,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4"
                    >
                      <Icon size={19} className="mb-3 text-[var(--accent)]" />

                      <p className="text-xs text-[var(--muted)]">
                        {item.label}
                      </p>

                      <p className="mt-1 font-semibold text-[var(--text)]">
                        {item.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Specifications */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Technical Specifications
              </h2>

              <div className="mt-5 divide-y divide-[var(--border)]">
                {specifications.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
                        <Icon size={17} />
                        {item.label}
                      </div>

                      <span className="text-right text-sm font-semibold text-[var(--text)]">
                        {item.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Features */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Key Features
              </h2>

              {car.features.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {car.features.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-3 text-sm text-[var(--text)]"
                    >
                      <BadgeCheck
                        size={17}
                        className="shrink-0 text-[var(--accent)]"
                      />
                      {feature}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-[var(--muted)]">
                  No feature information available.
                </p>
              )}
            </section>

            {/* Description */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                About This Car
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[var(--muted)]">
                {description}
              </p>

              {car.description.length > 240 && (
                <button
                  type="button"
                  onClick={() => setShowFullDescription((value) => !value)}
                  className="mt-3 text-sm font-semibold text-[var(--accent)]"
                >
                  {showFullDescription ? "Show Less" : "Read More"}
                </button>
              )}
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {/* Price and Booking Card */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <p className="text-sm text-[var(--muted)]">Vehicle Price</p>

              <p className="mt-2 text-3xl font-bold text-[var(--accent)]">
                ৳{car.price.toLocaleString("en-BD")}
              </p>

              <div className="my-5 h-px bg-[var(--border)]" />

              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Seller</span>

                  <span className="text-right font-medium text-[var(--text)]">
                    {dealerName}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Location</span>

                  <span className="text-right font-medium text-[var(--text)]">
                    {carLocation}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Availability</span>

                  <span
                    className={
                      isAvailable
                        ? "font-semibold text-emerald-500"
                        : "font-semibold text-amber-500"
                    }
                  >
                    {availabilityLabel}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Available Stock</span>

                  <span className="font-semibold text-[var(--text)]">
                    {car.stock} Units
                  </span>
                </div>
              </div>

              {isAvailable ? (
                <Link
                  to={`/new-cars/${car.slug}/book`}
                  className="mt-6 flex w-full items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  Book This Car
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-6 w-full cursor-not-allowed rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] opacity-50"
                >
                  Currently Unavailable
                </button>
              )}

              <p className="mt-3 text-center text-xs leading-5 text-[var(--muted)]">
                Demo booking only. No actual reservation or payment is
                processed.
              </p>
            </div>

            {/* Dealer / Showroom Information */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="text-[var(--accent)]" />

                <h3 className="font-bold text-[var(--text)]">
                  {businessLabel}
                </h3>
              </div>

              {/* Business Identity */}
              <div className="mt-5 flex items-center gap-3">
                {dealerLogo ? (
                  <img
                    src={dealerLogo}
                    alt={`${dealerName} logo`}
                    className="h-14 w-14 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] object-contain p-1"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-lg font-bold text-[var(--accent)]">
                    {dealerInitials || "D"}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="break-words font-bold text-[var(--text)]">
                    {dealerName}
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {dealerType}
                  </p>
                </div>
              </div>

              {/* Verification */}
              {dealerVerified ? (
                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-500">
                  <BadgeCheck size={15} />
                  Verified {dealerType}
                </div>
              ) : (
                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-500">
                  <ShieldCheck size={15} />
                  Verification not confirmed
                </div>
              )}

              {/* Business Address */}
              <div className="mt-5 flex items-start gap-3 text-sm text-[var(--muted)]">
                <MapPin
                  size={17}
                  className="mt-0.5 shrink-0 text-[var(--accent)]"
                />

                <span>{dealerAddress}</span>
              </div>

              {/* Contact Actions */}
              {dealerPhone && (
                <div className="mt-4 flex flex-col gap-2">
                  <a
                    href={`tel:${dealerPhone}`}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Phone size={16} />
                    Call {dealerType}
                  </a>

                  <a
                    href={dealerWhatsApp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    WhatsApp
                    <ArrowUpRight size={16} />
                  </a>
                </div>
              )}

              {/* Separate Dealer / Showroom Profile Route */}
              {dealerProfilePath && (
                <Link
                  to={dealerProfilePath}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  View {isShowroom ? "Showroom" : "Dealer"} Profile
                  <ArrowUpRight size={16} />
                </Link>
              )}

              <p className="mt-3 text-center text-xs leading-5 text-[var(--muted)]">
                Contact the business directly for vehicle details and
                availability.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
