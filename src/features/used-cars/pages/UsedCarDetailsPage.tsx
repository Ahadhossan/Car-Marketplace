import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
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
  FileCheck2,
  Palette,
  MessageCircle,
  HandCoins,
  X,
  Send,
} from "lucide-react";
import toast from "react-hot-toast";

import CarPartsExplorer from "../components/CarPartsExplorer";
import PriceEstimator from "../components/PriceEstimator";
import EMICalculator from "../../../components/common/EMICalculator";
import { usedCars } from "../../../data/usedCars";
import CarImageGallery from "../../../components/common/CarImageGallery";
import { useRecentlyViewedStore } from "../../../store/recentlyViewedStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useDealerAuthStore } from "../../../store/dealerAuthStore";

import type { UsedCar } from "../../../types/usedCar";

// --------------------------------------------------
// Formatting helpers
// --------------------------------------------------

function formatPrice(price: number) {
  if (!Number.isFinite(price) || price < 0) {
    return "Price unavailable";
  }

  return `৳ ${price.toLocaleString("en-BD")}`;
}

function formatNumber(value: number) {
  if (!Number.isFinite(value) || value < 0) {
    return "N/A";
  }

  return value.toLocaleString("en-BD");
}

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

    if (uniqueParts.length > 0) {
      return [...uniqueParts, "Bangladesh"].join(", ");
    }
  }

  const fallbackLocation = car.address || car.location;

  if (!fallbackLocation) {
    return "Location not provided";
  }

  return /bangladesh/i.test(fallbackLocation)
    ? fallbackLocation
    : `${fallbackLocation}, Bangladesh`;
}

function normalizeBangladeshPhone(phone: string) {
  const digits = phone.trim().replace(/\D/g, "");

  if (!digits) return "";

  const normalizedDigits = digits.startsWith("00") ? digits.slice(2) : digits;

  if (normalizedDigits.startsWith("880")) {
    return /^8801[3-9]\d{8}$/.test(normalizedDigits)
      ? `+${normalizedDigits}`
      : "";
  }

  if (/^01[3-9]\d{8}$/.test(normalizedDigits)) {
    return `+88${normalizedDigits}`;
  }

  return "";
}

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

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

// --------------------------------------------------
// Resolve public used-car inventory
// --------------------------------------------------

function resolveUsedCar(
  slug: string | undefined,
  customerCars: UsedCar[],
  deletedCars: { car: UsedCar; deletedAt: string }[],
) {
  if (!slug) return undefined;

  const deletedIds = new Set(deletedCars.map((item) => item.car.id));
  const deletedSlugs = new Set(deletedCars.map((item) => item.car.slug));

  const customerCar = customerCars.find((item) => item.slug === slug);

  if (customerCar) {
    if (deletedIds.has(customerCar.id) || deletedSlugs.has(customerCar.slug)) {
      return undefined;
    }

    return customerCar.status === "available" ? customerCar : undefined;
  }

  if (deletedSlugs.has(slug)) {
    return undefined;
  }

  const demoCar = usedCars.find((item) => item.slug === slug);

  if (!demoCar || demoCar.status !== "available") {
    return undefined;
  }

  return demoCar;
}

// --------------------------------------------------
// Main Page
// --------------------------------------------------

function UsedCarDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const customerCars = useUsedCarStore((state) => state.cars);
  const deletedCars = useUsedCarStore((state) => state.deletedCars);

  const customerAccounts = useCustomerAuthStore((state) => state.customers);

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const dealerAccounts = useDealerAuthStore((state) => state.dealers);

  const addRecentlyViewed = useRecentlyViewedStore(
    (state) => state.addRecentlyViewed,
  );

  // --------------------------------------------------
  // Make an Offer state
  // --------------------------------------------------

  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [offerError, setOfferError] = useState("");
  const [isOfferPrepared, setIsOfferPrepared] = useState(false);

  // --------------------------------------------------
  // Resolve public listing
  // --------------------------------------------------

  const car = useMemo(
    () => resolveUsedCar(slug, customerCars, deletedCars),
    [slug, customerCars, deletedCars],
  );

  // --------------------------------------------------
  // Recently viewed
  // --------------------------------------------------

  useEffect(() => {
    if (car?.slug && car.status === "available") {
      addRecentlyViewed(car.slug, "used");
    }
  }, [car?.slug, car?.status, addRecentlyViewed]);

  // --------------------------------------------------
  // Not found / unavailable
  // --------------------------------------------------

  if (!car) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[var(--background)] px-5 py-20">
        <div className="max-w-md text-center">
          <CarFront size={52} className="mx-auto text-[var(--muted)]" />

          <h1 className="mt-5 text-2xl font-bold text-[var(--text)]">
            Car Not Found
          </h1>

          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            This vehicle may have been removed or is no longer available.
          </p>

          <Link
            to="/cars"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
          >
            <ArrowLeft size={16} />
            Browse Used Cars
          </Link>
        </div>
      </main>
    );
  }

  // --------------------------------------------------
  // Seller account and contact privacy
  // --------------------------------------------------

  const customerSeller =
    car.sellerType === "individual"
      ? customerAccounts.find((seller) => seller.id === car.sellerId)
      : undefined;

  const dealerSeller =
    car.sellerType === "dealer"
      ? dealerAccounts.find((seller) => seller.id === car.sellerId)
      : undefined;

  const sellerContactPrivacy = {
    showPhone:
      customerSeller?.contactPrivacy?.showPhone ??
      dealerSeller?.contactPrivacy?.showPhone ??
      true,

    showWhatsApp:
      customerSeller?.contactPrivacy?.showWhatsApp ??
      dealerSeller?.contactPrivacy?.showWhatsApp ??
      true,
  };

  const sellerContactNumber =
    customerSeller?.phone || dealerSeller?.phone || car.phone || "";

  const normalizedSellerPhone = normalizeBangladeshPhone(sellerContactNumber);

  const showPhone = sellerContactPrivacy.showPhone;
  const showWhatsApp = sellerContactPrivacy.showWhatsApp;

  const sellerPhone = showPhone ? normalizedSellerPhone : "";

  const whatsAppPhone =
    showWhatsApp && normalizedSellerPhone
      ? normalizedSellerPhone.replace(/\D/g, "")
      : "";

  const whatsAppMessage = encodeURIComponent(
    `Hi, I'm interested in your ${car.title} listed on AutoNest.`,
  );

  const whatsAppUrl = whatsAppPhone
    ? `https://wa.me/${whatsAppPhone}?text=${whatsAppMessage}`
    : "";

  const hasPhoneContact = Boolean(sellerPhone);
  const hasWhatsAppContact = Boolean(whatsAppUrl);
  const hasAnyContact = hasPhoneContact || hasWhatsAppContact;

  const contactUnavailableMessage =
    !showPhone && !showWhatsApp
      ? "Seller has disabled direct contact."
      : "Valid contact number unavailable.";

  // --------------------------------------------------
  // Vehicle information
  // --------------------------------------------------

  const carLocation = formatLocation(car);
  const sellerName = car.sellerName || "Private Seller";

  const sellerType =
    car.sellerType === "dealer" ? "Car Dealer" : "Individual Seller";

  const sellerInitials = getInitials(sellerName);
  const features = car.features || [];
  const images = car.images || [];

  const description = car.description || "No description available.";

  const specifications = [
    {
      label: "Manufacturing Year",
      value: formatNumber(car.manufacturingYear),
      icon: CalendarDays,
    },
    {
      label: "Registration Year",
      value: formatNumber(car.registrationYear),
      icon: CalendarDays,
    },
    {
      label: "Mileage",
      value: `${formatNumber(car.mileage)} km`,
      icon: Gauge,
    },
    {
      label: "Fuel Type",
      value: car.fuel || "Not specified",
      icon: Fuel,
    },
    {
      label: "Transmission",
      value: car.transmission || "Not specified",
      icon: Settings2,
    },
    {
      label: "Engine Capacity",
      value: `${formatNumber(car.engineCC)} cc`,
      icon: CarFront,
    },
    {
      label: "Body Type",
      value: car.bodyType || "Not specified",
      icon: CarFront,
    },
    {
      label: "Condition",
      value: car.condition || "Not specified",
      icon: ShieldCheck,
    },
    {
      label: "Exterior Color",
      value: car.exteriorColor || "Not specified",
      icon: Palette,
    },
    {
      label: "Interior Color",
      value: car.interiorColor || "Not specified",
      icon: Palette,
    },
  ];

  const statusLabel = getStatusLabel(car.status);

  const statusClass =
    car.status === "available"
      ? "bg-emerald-500/10 text-emerald-500"
      : car.status === "sold"
        ? "bg-red-500/10 text-red-500"
        : "bg-amber-500/10 text-amber-500";

  const ownershipValue = `${formatNumber(car.ownership)} Owner(s)`;

  const accidentHistoryLabel = car.accidentHistory
    ? "Accident Reported"
    : "Seller reports no accident";

  // --------------------------------------------------
  // Make an Offer helpers
  // --------------------------------------------------

  const isOwnListing =
    car.sellerType === "individual" &&
    Boolean(currentCustomer?.id) &&
    currentCustomer?.id === car.sellerId;

  const canMakeOffer =
    car.status === "available" && car.negotiable && !isOwnListing;

  const handleOpenOffer = () => {
    if (!currentCustomer) {
      navigate("/customer/login", {
        state: {
          from: {
            pathname: location.pathname,
            search: location.search,
            hash: location.hash,
          },
        },
      });

      return;
    }

    setOfferAmount("");
    setOfferError("");
    setIsOfferPrepared(false);
    setIsOfferModalOpen(true);
  };

  const handleOfferSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const amount = Number(offerAmount);

    if (!offerAmount.trim() || !Number.isFinite(amount) || amount <= 0) {
      setOfferError("Enter a valid offer amount.");
      return;
    }

    if (amount >= car.price) {
      setOfferError("Your offer must be lower than the asking price.");
      return;
    }

    setOfferError("");
    setIsOfferPrepared(true);
  };

  const offerWhatsAppMessage = encodeURIComponent(
    `Hello ${sellerName},

I am interested in your ${car.title} listed on AutoNest.

Asking Price: ${formatPrice(car.price)}
My Offer: ${formatPrice(Number(offerAmount))}

I would like to discuss this offer with you.

Thank you.`,
  );

  const offerWhatsAppUrl = whatsAppPhone
    ? `https://wa.me/${whatsAppPhone}?text=${offerWhatsAppMessage}`
    : "";

  // --------------------------------------------------
  // Contact actions
  // --------------------------------------------------

  const ContactActions = ({ compact = false }: { compact?: boolean }) => (
    <div className="mt-6 space-y-3">
      {hasPhoneContact && (
        <a
          href={`tel:${sellerPhone}`}
          aria-label={`Call seller about ${car.title}`}
          className={`flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:opacity-90 ${
            compact ? "text-sm" : ""
          }`}
        >
          <Phone size={18} />
          {compact ? "Contact Seller" : "Call Seller"}
        </a>
      )}

      {hasWhatsAppContact && (
        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Contact seller on WhatsApp about ${car.title}`}
          className={`flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 font-bold text-white transition hover:opacity-90 ${
            compact ? "text-sm" : ""
          }`}
        >
          <MessageCircle size={18} />
          WhatsApp Contact
        </a>
      )}

      {!hasAnyContact && (
        <div className="rounded-xl bg-[var(--surface-secondary)] px-4 py-3 text-center text-sm text-[var(--muted)]">
          {contactUnavailableMessage}
        </div>
      )}
    </div>
  );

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

          <Link to="/cars" className="transition hover:text-[var(--accent)]">
            Used Cars
          </Link>

          <span>/</span>

          <span className="font-medium text-[var(--text)]">{car.title}</span>
        </div>

        {/* Header */}

        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-bold text-[var(--accent)]">
                USED CAR
              </span>

              <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--text)]">
                {car.condition}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass}`}
              >
                {statusLabel}
              </span>

              {car.sellerVerified && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--text)]">
                  <BadgeCheck size={14} className="text-[var(--accent)]" />
                  Verified Seller
                </span>
              )}
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
              {car.title}
            </h1>

            <p className="mt-2 text-[var(--muted)]">
              {car.brand} · {car.model} · {car.variant}
            </p>

            <div className="mt-3 flex items-center gap-2 text-sm text-[var(--muted)]">
              <MapPin size={16} />
              {carLocation}
            </div>
          </div>

          <div className="lg:text-right">
            <p className="text-sm text-[var(--muted)]">Asking Price</p>

            <p className="mt-1 text-3xl font-bold text-[var(--accent)]">
              {formatPrice(car.price)}
            </p>

            <p className="mt-1 text-xs text-[var(--muted)]">
              {car.negotiable ? "Price is negotiable" : "Fixed asking price"}
            </p>
          </div>
        </div>

        {/* Image Gallery */}

        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <CarImageGallery images={images} title={car.title} />
        </section>

        {/* Main Content */}

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_350px]">
          {/* Left Content */}

          <div className="min-w-0 space-y-8">
            {/* Vehicle Overview */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Vehicle Overview
              </h2>

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  {
                    label: "Manufacturing Year",
                    value: formatNumber(car.manufacturingYear),
                    icon: CalendarDays,
                  },
                  {
                    label: "Registration Year",
                    value: formatNumber(car.registrationYear),
                    icon: CalendarDays,
                  },
                  {
                    label: "Mileage",
                    value: `${formatNumber(car.mileage)} km`,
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
                    label: "Engine",
                    value: `${formatNumber(car.engineCC)} cc`,
                    icon: CarFront,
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
                        {item.value || "Not specified"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Price Estimator */}

            <section>
              <PriceEstimator />
            </section>

            {/* EMI Calculator */}
            <section>
              <EMICalculator carPrice={car.price} />
            </section>
            {/* Technical Specifications */}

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
                        {item.value || "Not specified"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Car Parts Explorer */}

            <section>
              <CarPartsExplorer car={car} />
            </section>

            {/* Description */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                About This Car
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[var(--muted)]">
                {description}
              </p>
            </section>

            {/* Key Features */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Key Features
              </h2>

              {features.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {features.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-3 text-sm text-[var(--text)]"
                    >
                      <CheckCircle2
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

            {/* Vehicle History */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Vehicle History
              </h2>

              <div className="mt-5 divide-y divide-[var(--border)]">
                <HistoryRow label="Previous Ownership" value={ownershipValue} />

                <HistoryRow
                  label="Accident History"
                  value={accidentHistoryLabel}
                />

                <HistoryRow
                  label="Registration Status"
                  value={car.registrationStatus || "Not specified"}
                />
              </div>
            </section>
          </div>

          {/* Right Sidebar */}

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {/* Price and Contact Card */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <p className="text-sm text-[var(--muted)]">
                Vehicle Asking Price
              </p>

              <p className="mt-2 text-3xl font-bold text-[var(--accent)]">
                {formatPrice(car.price)}
              </p>

              <p className="mt-2 text-xs text-[var(--muted)]">
                {car.negotiable
                  ? "You can discuss the price with the seller."
                  : "This listing has a fixed asking price."}
              </p>

              {/* Make an Offer */}

              {canMakeOffer && (
                <button
                  type="button"
                  onClick={handleOpenOffer}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)] bg-[var(--accent)]/10 px-5 py-3.5 font-bold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
                >
                  <HandCoins size={19} />
                  Make an Offer
                </button>
              )}

              {isOwnListing && (
                <p className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-3 text-center text-xs text-[var(--muted)]">
                  You cannot make an offer on your own listing.
                </p>
              )}

              {!car.negotiable && !isOwnListing && (
                <p className="mt-4 text-center text-xs text-[var(--muted)]">
                  This seller has listed the car at a fixed price.
                </p>
              )}

              <div className="my-5 h-px bg-[var(--border)]" />

              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Seller</span>

                  <span className="text-right font-medium text-[var(--text)]">
                    {sellerName}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Seller Type</span>

                  <span className="text-right font-medium text-[var(--text)]">
                    {sellerType}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Location</span>

                  <span className="text-right font-medium text-[var(--text)]">
                    {carLocation}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Condition</span>

                  <span className="text-right font-semibold text-[var(--text)]">
                    {car.condition}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Listing Status</span>

                  <span className="font-semibold text-emerald-500">
                    {statusLabel}
                  </span>
                </div>
              </div>

              <ContactActions />

              <p className="mt-3 text-center text-xs leading-5 text-[var(--muted)]">
                Confirm the final price and vehicle details directly with the
                seller.
              </p>
            </section>

            {/* Seller Information */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="text-[var(--accent)]" />

                <h3 className="font-bold text-[var(--text)]">
                  Seller Information
                </h3>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-lg font-bold text-[var(--accent)]">
                  {sellerInitials || <UserRound size={24} />}
                </div>

                <div className="min-w-0">
                  <p className="break-words font-bold text-[var(--text)]">
                    {sellerName}
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {sellerType}
                  </p>
                </div>
              </div>

              {/* Verification */}

              {car.sellerVerified ? (
                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-500">
                  <BadgeCheck size={15} />
                  Verified Seller
                </div>
              ) : (
                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-500">
                  <ShieldCheck size={15} />
                  Seller Not Verified
                </div>
              )}

              {/* Contact */}

              <div className="mt-5 flex items-start gap-3 text-sm text-[var(--muted)]">
                <MapPin
                  size={17}
                  className="mt-0.5 shrink-0 text-[var(--accent)]"
                />

                <span>{carLocation}</span>
              </div>

              <ContactActions compact />

              <p className="mt-4 text-center text-xs leading-5 text-[var(--muted)]">
                Always verify the seller, vehicle documents and condition before
                purchasing.
              </p>
            </section>

            {/* Vehicle Inspection Reminder */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <FileCheck2 size={20} className="text-[var(--accent)]" />

                <h3 className="font-bold text-[var(--text)]">Before You Buy</h3>
              </div>

              <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--muted)]">
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />
                  Inspect the vehicle physically.
                </li>

                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />
                  Verify registration and ownership documents.
                </li>

                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />
                  Confirm mileage and accident history.
                </li>

                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />
                  Agree on the final price before payment.
                </li>
              </ul>
            </section>

            {/* Back Link */}

            <Link
              to="/cars"
              className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ArrowLeft size={16} />
              Back to Used Cars
            </Link>
          </aside>
        </div>
      </div>

      {/* Make an Offer Modal */}

      {isOfferModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsOfferModalOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="offer-modal-title"
            className="my-auto w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
                  <HandCoins size={23} />
                </div>

                <h2
                  id="offer-modal-title"
                  className="mt-4 text-xl font-bold text-[var(--text)]"
                >
                  Make an Offer
                </h2>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  Enter the amount you would like to offer the seller.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOfferModalOpen(false)}
                aria-label="Close offer dialog"
                className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 rounded-xl bg-[var(--surface-secondary)] p-4">
              <p className="text-xs text-[var(--muted)]">Vehicle</p>

              <p className="mt-1 font-semibold text-[var(--text)]">
                {car.title}
              </p>

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-sm text-[var(--muted)]">
                  Asking Price
                </span>

                <span className="font-bold text-[var(--accent)]">
                  {formatPrice(car.price)}
                </span>
              </div>
            </div>

            {!isOfferPrepared ? (
              <form onSubmit={handleOfferSubmit} className="mt-6">
                <label
                  htmlFor="offer-amount"
                  className="mb-2 block text-sm font-semibold text-[var(--text)]"
                >
                  Your Offer Amount (BDT)
                </label>

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-[var(--muted)]">
                    ৳
                  </span>

                  <input
                    id="offer-amount"
                    type="number"
                    min="1"
                    max={car.price - 1}
                    step="1"
                    value={offerAmount}
                    onChange={(event) => {
                      setOfferAmount(event.target.value);
                      setOfferError("");
                    }}
                    placeholder="Enter your offer"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-3.5 pl-9 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
                    required
                  />
                </div>

                {offerError && (
                  <p className="mt-2 text-xs text-red-500">{offerError}</p>
                )}

                <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                  Your offer must be lower than the asking price. You can
                  discuss the final amount directly with the seller.
                </p>

                <button
                  type="submit"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:brightness-95"
                >
                  Continue
                  <ArrowLeft className="rotate-180" size={17} />
                </button>
              </form>
            ) : (
              <div className="mt-6">
                <div className="rounded-xl border border-[var(--border)] p-4">
                  <p className="text-sm text-[var(--muted)]">
                    Your prepared offer
                  </p>

                  <p className="mt-2 text-2xl font-bold text-[var(--accent)]">
                    {formatPrice(Number(offerAmount))}
                  </p>
                </div>

                <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
                  Your offer has not been submitted to AutoNest. You can share
                  it directly with the seller using the available contact
                  method.
                </p>

                {offerWhatsAppUrl ? (
                  <a
                    href={offerWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsOfferModalOpen(false)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 font-bold text-white transition hover:opacity-90"
                  >
                    <Send size={17} />
                    Share Offer via WhatsApp
                  </a>
                ) : hasPhoneContact ? (
                  <a
                    href={`tel:${sellerPhone}`}
                    onClick={() => setIsOfferModalOpen(false)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                  >
                    <Phone size={17} />
                    Call Seller to Discuss
                  </a>
                ) : (
                  <p className="mt-5 rounded-xl bg-[var(--surface-secondary)] p-4 text-center text-sm text-[var(--muted)]">
                    The seller has not enabled a contact method for discussing
                    this offer.
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsOfferPrepared(false);
                    setOfferError("");
                  }}
                  className="mt-3 w-full rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
                >
                  Edit Offer
                </button>
              </div>
            )}

            <p className="mt-5 text-center text-xs leading-5 text-[var(--muted)]">
              Offers are not stored or submitted through AutoNest in this
              entry-point version.
            </p>
          </section>
        </div>
      )}
    </main>
  );
}

// --------------------------------------------------
// Vehicle History Row
// --------------------------------------------------

interface HistoryRowProps {
  label: string;
  value: string;
}

function HistoryRow({ label, value }: HistoryRowProps) {
  return (
    <div className="flex flex-wrap justify-between gap-3 py-4 text-sm">
      <span className="text-[var(--muted)]">{label}</span>

      <span className="text-right font-semibold text-[var(--text)]">
        {value}
      </span>
    </div>
  );
}

export default UsedCarDetailsPage;
