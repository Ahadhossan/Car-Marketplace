import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Fuel,
  Gauge,
  MapPin,
  Phone,
  Settings2,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import CarPartsExplorer from "../components/CarPartsExplorer";
import CarFeatureStory from "../components/CarFeatureStory";
import { usedCars } from "../../../data/usedCars";
import CarImageGallery from "../../../components/common/CarImageGallery";
import { useRecentlyViewedStore } from "../../../store/recentlyViewedStore";
import { useUsedCarStore } from "../../../store/usedCarStore";

import type { UsedCar } from "../../../types/usedCar";

// Bangladesh Taka formatting
function formatPrice(price: number) {
  return `৳ ${price.toLocaleString("en-BD")}`;
}

// Bangladesh location formatting
function formatLocation(car: UsedCar) {
  const details = car.locationDetails;

  if (details) {
    const parts = [
      details.area,
      details.city,
      details.district,
      details.division,
    ].filter(Boolean);

    const uniqueParts = [...new Set(parts)];

    return [...uniqueParts, "Bangladesh"].join(", ");
  }

  const fallbackLocation = car.address || car.location;

  if (!fallbackLocation) {
    return "Location not provided";
  }

  return /bangladesh/i.test(fallbackLocation)
    ? fallbackLocation
    : `${fallbackLocation}, Bangladesh`;
}

// Validate and normalize Bangladesh mobile numbers
function normalizeBangladeshPhone(phone: string) {
  const digits = phone.trim().replace(/\D/g, "");

  if (!digits) return "";

  // Support international dialing prefix: 00880
  const normalizedDigits = digits.startsWith("00") ? digits.slice(2) : digits;

  // International format: 8801XXXXXXXXX
  if (normalizedDigits.startsWith("880")) {
    return /^8801[3-9]\d{8}$/.test(normalizedDigits)
      ? `+${normalizedDigits}`
      : "";
  }

  // Local Bangladesh format: 01XXXXXXXXX
  if (/^01[3-9]\d{8}$/.test(normalizedDigits)) {
    return `+88${normalizedDigits}`;
  }

  return "";
}

// Listing status label
function getStatusLabel(status: UsedCar["status"]) {
  switch (status) {
    case "available":
      return "Available";
    case "pending":
      return "Pending";
    case "sold":
      return "Sold";
    default:
      return status;
  }
}

function UsedCarDetailsPage() {
  const { slug } = useParams<{ slug: string }>();

  const customerCars = useUsedCarStore((state) => state.cars);

  const addRecentlyViewed = useRecentlyViewedStore(
    (state) => state.addRecentlyViewed,
  );

  // Combine demo cars and customer listings.
  // Customer listings take priority when the same slug exists.
  const allCars = useMemo(() => {
    const carMap = new Map<string, UsedCar>();

    usedCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    customerCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    return Array.from(carMap.values());
  }, [customerCars]);

  const car = allCars.find((item) => item.slug === slug);

  // Recently Viewed Tracking
  useEffect(() => {
    if (car?.slug) {
      addRecentlyViewed(car.slug, "used");
    }
  }, [car?.slug, addRecentlyViewed]);

  if (!car) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center px-5">
        <div className="text-center">
          <CarFront size={52} className="mx-auto text-[var(--muted)]" />

          <h1 className="mt-5 font-heading text-2xl font-bold text-[var(--text)]">
            Car Not Found
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            This vehicle may have been removed or is no longer available.
          </p>

          <Link
            to="/cars"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)]"
          >
            <ArrowLeft size={16} />
            Browse Used Cars
          </Link>
        </div>
      </main>
    );
  }

  const specifications = [
    {
      label: "Manufacturing Year",
      value: car.manufacturingYear.toLocaleString("en-BD"),
      icon: CalendarDays,
    },
    {
      label: "Registration Year",
      value: car.registrationYear.toLocaleString("en-BD"),
      icon: CalendarDays,
    },
    {
      label: "Mileage",
      value: `${car.mileage.toLocaleString("en-BD")} km`,
      icon: Gauge,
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
      value: `${car.engineCC.toLocaleString("en-BD")} cc`,
      icon: CarFront,
    },
    {
      label: "Body Type",
      value: car.bodyType,
      icon: CarFront,
    },
    {
      label: "Condition",
      value: car.condition,
      icon: ShieldCheck,
    },
    {
      label: "Exterior Color",
      value: car.exteriorColor,
      icon: CarFront,
    },
    {
      label: "Interior Color",
      value: car.interiorColor,
      icon: CarFront,
    },
  ];

  const sellerPhone = normalizeBangladeshPhone(car.phone);

  return (
    <main className="min-h-screen bg-[var(--background)] px-5 py-8 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumb */}
        <div className="mb-7 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
          <Link to="/" className="transition hover:text-[var(--accent)]">
            Home
          </Link>

          <span>/</span>

          <Link to="/cars" className="transition hover:text-[var(--accent)]">
            Used Cars
          </Link>

          <span>/</span>

          <span className="font-semibold text-[var(--text)]">{car.title}</span>
        </div>

        {/* Title and Price */}
        <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[var(--accent)]/10 px-3 py-1.5 text-xs font-bold text-[var(--accent)]">
                Used Car
              </span>

              <span className="rounded-lg bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)]">
                {car.condition}
              </span>

              <span
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  car.status === "available"
                    ? "bg-emerald-500/10 text-emerald-600"
                    : car.status === "sold"
                      ? "bg-red-500/10 text-red-500"
                      : "bg-amber-500/10 text-amber-600"
                }`}
              >
                {getStatusLabel(car.status)}
              </span>

              {car.sellerVerified && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600">
                  <BadgeCheck size={14} />
                  Verified Seller
                </span>
              )}
            </div>

            <h1 className="font-heading text-3xl font-extrabold text-[var(--text)] md:text-4xl">
              {car.title}
            </h1>

            <p className="mt-2 text-sm text-[var(--muted)]">
              {car.brand} · {car.model} · {car.variant}
            </p>

            <div className="mt-3 flex items-start gap-2 text-sm text-[var(--muted)]">
              <MapPin size={16} className="mt-0.5 shrink-0" />
              <span>{formatLocation(car)}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs text-[var(--muted)]">Asking Price</p>

            <p className="mt-1 font-heading text-2xl font-extrabold text-[var(--accent)]">
              {formatPrice(car.price)}
            </p>

            <p className="mt-1 text-xs text-[var(--muted)]">
              {car.negotiable ? "Price Negotiable" : "Fixed Price"}
            </p>
          </div>
        </div>

        {/* Main Layout */}
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
          {/* Left Content */}
          <div className="min-w-0">
            {/* Image Gallery */}
            <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <div className="w-full min-w-0 bg-[var(--surface-secondary)]">
                <CarImageGallery images={car.images} title={car.title} />
              </div>
            </section>

            {/* Overview */}
            <section className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="font-heading text-xl font-bold text-[var(--text)]">
                Vehicle Overview
              </h2>

              <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3">
                {specifications.map((spec) => {
                  const Icon = spec.icon;

                  return (
                    <div key={spec.label} className="flex items-start gap-3">
                      <div className="rounded-xl bg-[var(--surface-secondary)] p-2.5">
                        <Icon size={18} className="text-[var(--accent)]" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-[var(--muted)]">
                          {spec.label}
                        </p>

                        <p className="mt-1 break-words text-sm font-semibold text-[var(--text)]">
                          {spec.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Interactive Car Parts Explorer */}
            <div className="mt-10">
              <CarPartsExplorer car={car} />
            </div>

            {/* Animated Car Feature Story */}
            <div className="mt-10">
              <CarFeatureStory car={car} />
            </div>

            {/* Description */}
            <section className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="font-heading text-xl font-bold text-[var(--text)]">
                Description
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-[var(--muted)]">
                {car.description}
              </p>
            </section>

            {/* Features */}
            <section className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="font-heading text-xl font-bold text-[var(--text)]">
                Key Features
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {car.features.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2 text-sm text-[var(--text)]"
                  >
                    <CheckCircle2
                      size={17}
                      className="shrink-0 text-[var(--accent)]"
                    />
                    {feature}
                  </div>
                ))}
              </div>
            </section>

            {/* Vehicle History */}
            <section className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="font-heading text-xl font-bold text-[var(--text)]">
                Vehicle History
              </h2>

              <div className="mt-5 divide-y divide-[var(--border)]">
                <HistoryRow
                  label="Previous Ownership"
                  value={`${car.ownership.toLocaleString("en-BD")} Owner(s)`}
                />

                <HistoryRow
                  label="Accident History"
                  value={
                    car.accidentHistory
                      ? "Accident Reported"
                      : "No Accident Reported"
                  }
                />

                <HistoryRow
                  label="Registration Status"
                  value={car.registrationStatus}
                />
              </div>
            </section>
          </div>

          {/* Seller Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            {/* Seller Card */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="font-heading text-lg font-bold text-[var(--text)]">
                Seller Information
              </h2>

              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-secondary)]">
                  <UserRound size={23} className="text-[var(--accent)]" />
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold text-[var(--text)]">
                    {car.sellerName}
                  </h3>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {car.sellerType === "dealer"
                      ? "Car Dealer"
                      : "Individual Seller"}
                  </p>
                </div>
              </div>

              {car.sellerVerified && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-600">
                  <BadgeCheck size={17} />
                  Verified Seller
                </div>
              )}

              {/* Contact Seller */}
              <div className="mt-6 border-t border-[var(--border)] pt-5">
                <p className="text-xs text-[var(--muted)]">Contact Seller</p>

                {car.status !== "available" ? (
                  <p className="mt-3 rounded-xl bg-[var(--surface-secondary)] px-4 py-3 text-center text-sm text-[var(--muted)]">
                    Seller contact is unavailable for this listing.
                  </p>
                ) : sellerPhone ? (
                  <a
                    href={`tel:${sellerPhone}`}
                    aria-label={`Call seller about ${car.title}`}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                  >
                    <Phone size={17} />
                    Call Seller
                  </a>
                ) : (
                  <p className="mt-3 rounded-xl bg-[var(--surface-secondary)] px-4 py-3 text-center text-sm text-[var(--muted)]">
                    Valid contact number unavailable.
                  </p>
                )}
              </div>

              <p className="mt-4 text-center text-xs leading-5 text-[var(--muted)]">
                Verify the vehicle documents and condition before making a
                purchase.
              </p>
            </section>

            {/* Price Card */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <p className="text-sm text-[var(--muted)]">
                Vehicle Asking Price
              </p>

              <h3 className="mt-2 font-heading text-2xl font-extrabold text-[var(--accent)]">
                {formatPrice(car.price)}
              </h3>

              <p className="mt-2 text-xs text-[var(--muted)]">
                {car.negotiable
                  ? "You can discuss the price with the seller."
                  : "This listing has a fixed asking price."}
              </p>

              <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
                The displayed price is provided by the seller. Confirm the final
                price and any additional costs directly before purchase.
              </p>

              <div className="mt-5 flex items-center gap-2 text-xs text-[var(--muted)]">
                <ShieldCheck size={16} className="text-[var(--accent)]" />
                Always inspect before purchasing.
              </div>
            </section>

            <Link
              to="/cars"
              className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ArrowLeft size={16} />
              Back to Used Cars
            </Link>
          </aside>
        </div>

        {/* Back Link */}
        <div className="mt-10">
          <Link
            to="/cars"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:gap-3"
          >
            Explore More Cars
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </main>
  );
}

interface HistoryRowProps {
  label: string;
  value: string;
}

function HistoryRow({ label, value }: HistoryRowProps) {
  return (
    <div className="flex flex-wrap justify-between gap-3 py-4 text-sm">
      <span className="text-[var(--muted)]">{label}</span>
      <span className="font-semibold text-[var(--text)]">{value}</span>
    </div>
  );
}

export default UsedCarDetailsPage;
