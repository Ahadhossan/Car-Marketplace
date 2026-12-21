import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ArrowLeft,
  ArrowUpRight,
  BatteryCharging,
  Bike,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Fuel,
  Gauge,
  GitCompareArrows,
  Heart,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Store,
  Zap,
  Settings2,
  AlertCircle,
  Image as ImageIcon,
} from "lucide-react";

import { useMotorcycleStore } from "../../../store/motorcycleStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";
import { useWishlistStore } from "../../../store/wishlistStore";
import { useComparisonStore } from "../../../store/comparisonStore";

import type { Motorcycle } from "../../../types/motorcycle";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function formatPrice(price: number): string {
  if (!Number.isFinite(price) || price < 0) {
    return "Price unavailable";
  }

  return `৳ ${price.toLocaleString("en-BD")}`;
}

function formatNumber(value?: number | null): string {
  if (
    value === undefined ||
    value === null ||
    !Number.isFinite(value) ||
    value <= 0
  ) {
    return "Not specified";
  }

  return value.toLocaleString("en-BD");
}

function formatDate(date?: string): string {
  if (!date) return "Not specified";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Not specified";
  }

  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getMotorcycleType(motorcycle: Motorcycle) {
  return motorcycle.listingType === "new"
    ? "new-motorcycle"
    : "used-motorcycle";
}

function getDetailPath(motorcycle: Motorcycle): string {
  return motorcycle.listingType === "new"
    ? `/new-motorcycles/${motorcycle.slug}`
    : `/motorcycles/${motorcycle.slug}`;
}

function getMarketplacePath(motorcycle: Motorcycle): string {
  return motorcycle.listingType === "new" ? "/new-motorcycles" : "/motorcycles";
}

function getLocation(motorcycle: Motorcycle): string {
  const details = motorcycle.locationDetails;

  if (details) {
    const parts = [details.area, details.city, details.district].filter(
      Boolean,
    ) as string[];

    const uniqueParts = parts.filter(
      (part, index) =>
        parts.findIndex((item) => item.toLowerCase() === part.toLowerCase()) ===
        index,
    );

    if (uniqueParts.length) {
      return `${uniqueParts.join(", ")}, Bangladesh`;
    }
  }

  if (!motorcycle.location) {
    return "Location not specified";
  }

  return motorcycle.location.toLowerCase().includes("bangladesh")
    ? motorcycle.location
    : `${motorcycle.location}, Bangladesh`;
}

function getWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("880") && digits.length === 13) {
    return digits;
  }

  if (digits.startsWith("01") && digits.length === 11) {
    return `88${digits}`;
  }

  if (digits.startsWith("8801") && digits.length === 13) {
    return digits;
  }

  return "";
}

function getWishlistItem(motorcycle: Motorcycle) {
  return {
    category: "motorcycle" as const,
    motorcycleId: motorcycle.id,
    motorcycleSlug: motorcycle.slug,
    motorcycleTitle: motorcycle.title,
    carImage: motorcycle.images?.[0] || "",
    price: motorcycle.price,
    brand: motorcycle.brand,
    model: motorcycle.model,
    location: getLocation(motorcycle),
    type: getMotorcycleType(motorcycle),
    addedAt: new Date().toISOString(),
  };
}

function getComparisonItem(motorcycle: Motorcycle) {
  return {
    category: "motorcycle" as const,
    motorcycleId: motorcycle.id,
    motorcycleSlug: motorcycle.slug,
    motorcycleTitle: motorcycle.title,
    carImage: motorcycle.images?.[0] || "",
    brand: motorcycle.brand,
    model: motorcycle.model,
    variant: motorcycle.variant || "",
    price: motorcycle.price,
    manufacturingYear: motorcycle.manufacturingYear,
    fuel: motorcycle.fuel,
    transmission: motorcycle.transmission,
    location: getLocation(motorcycle),
    type: getMotorcycleType(motorcycle),
    engineCC: motorcycle.engineCC,
    registrationYear: motorcycle.registrationYear,
    motorPowerKW: motorcycle.motorPowerKW,
    batteryCapacityKWh: motorcycle.batteryCapacityKWh,
    rangeKm: motorcycle.rangeKm,
    mileage: motorcycle.mileage,
    condition: motorcycle.condition,
  };
}

function getSellerTypeLabel(sellerType: Motorcycle["sellerType"]): string {
  switch (sellerType) {
    case "individual":
      return "Individual Seller";
    case "dealer":
      return "Authorized Dealer";
    case "showroom":
      return "Registered Showroom";
    default:
      return "Seller";
  }
}

function getVerificationLabel(motorcycle: Motorcycle): string {
  switch (motorcycle.sellerVerificationStatus) {
    case "pending":
      return "Verification Pending";
    case "rejected":
      return "Verification Rejected";
    case "suspended":
      return "Verification Suspended";
    case "verified":
      return "Verified Seller";
    default:
      return motorcycle.sellerVerified ? "Verified Seller" : "Not Verified";
  }
}

/**
 * Demo listings are generated by the local demo data factory.
 *
 * Only the known demo ID patterns and matching seller categories
 * are accepted here. Real listings must pass normal account checks.
 */
function isDemoMotorcycle(motorcycle: Motorcycle): boolean {
  if (!motorcycle.id.startsWith("demo-moto-")) {
    return false;
  }

  if (motorcycle.listingType === "new") {
    return (
      motorcycle.sellerType !== "individual" &&
      /^demo-dealer-\d{3}$/.test(motorcycle.sellerId)
    );
  }

  if (motorcycle.listingType === "used") {
    if (motorcycle.sellerType === "individual") {
      return /^demo-customer-\d{3}$/.test(motorcycle.sellerId);
    }

    if (motorcycle.sellerType === "dealer") {
      return /^demo-dealer-\d{3}$/.test(motorcycle.sellerId);
    }
  }

  return false;
}

function getAvailability(motorcycle: Motorcycle) {
  if (motorcycle.status === "sold") {
    return {
      label: "Sold",
      description: "This motorcycle has been sold.",
      className: "bg-red-500/10 text-red-600 dark:text-red-400",
    };
  }

  if (motorcycle.status === "out-of-stock") {
    return {
      label: "Out of Stock",
      description: "This motorcycle is currently out of stock.",
      className: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    };
  }

  if (
    motorcycle.status === "available" &&
    Number.isInteger(motorcycle.stock) &&
    motorcycle.stock > 0
  ) {
    return {
      label: "Available",
      description: "This motorcycle is currently available.",
      className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    };
  }

  return {
    label: "Unavailable",
    description: "This motorcycle is currently unavailable.",
    className: "bg-gray-500/10 text-[var(--muted)]",
  };
}

// --------------------------------------------------
// INFO ROW
// --------------------------------------------------

interface InfoRowProps {
  label: string;
  value: string;
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3 last:border-0 last:pb-0">
      <span className="text-[var(--muted)]">{label}</span>
      <span className="break-words text-right font-semibold text-[var(--text)]">
        {value}
      </span>
    </div>
  );
}

// --------------------------------------------------
// PAGE
// --------------------------------------------------

function MotorcycleDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  // ----------------------------------------------
  // MOTORCYCLE STORE
  // ----------------------------------------------

  const motorcycles = useMotorcycleStore((state) => state.motorcycles);

  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  // ----------------------------------------------
  // CUSTOMER AUTH
  // ----------------------------------------------

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const isCustomerAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  // ----------------------------------------------
  // DEALER AUTH
  // ----------------------------------------------

  const dealers = useDealerAuthStore((state) => state.dealers);

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const isDealerAuthenticated = useDealerAuthStore(
    (state) => state.isAuthenticated,
  );

  // ----------------------------------------------
  // WISHLIST
  // ----------------------------------------------

  const addToWishlist = useWishlistStore((state) => state.addToWishlist);

  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist,
  );

  const isInWishlist = useWishlistStore((state) => state.isInWishlist);

  // ----------------------------------------------
  // COMPARISON
  // ----------------------------------------------

  const addToComparison = useComparisonStore((state) => state.addToComparison);

  const removeFromComparison = useComparisonStore(
    (state) => state.removeFromComparison,
  );

  const isInComparison = useComparisonStore((state) => state.isInComparison);

  // ----------------------------------------------
  // LOCAL STATE
  // ----------------------------------------------

  const [activeImage, setActiveImage] = useState(0);
  const [failedImages, setFailedImages] = useState<string[]>([]);

  // ----------------------------------------------
  // FIND MOTORCYCLE
  // ----------------------------------------------

  const motorcycle = motorcycles.find((item) => item.slug === slug);

  const isDeleted = deletedMotorcycles.some(
    (item) => item.motorcycle.slug === slug,
  );

  const isDealerSession = Boolean(currentDealer && isDealerAuthenticated());

  const customerId =
    !isDealerSession &&
    currentCustomer?.accountStatus === "active" &&
    isCustomerAuthenticated()
      ? currentCustomer.id
      : null;

  // ----------------------------------------------
  // IMAGE GALLERY
  // ----------------------------------------------

  const images = useMemo(
    () => (motorcycle?.images || []).filter((image) => Boolean(image?.trim())),
    [motorcycle?.images],
  );

  useEffect(() => {
    setActiveImage(0);
    setFailedImages([]);
  }, [slug]);

  useEffect(() => {
    if (activeImage >= images.length) {
      setActiveImage(0);
    }
  }, [activeImage, images.length]);

  // ----------------------------------------------
  // NOT FOUND
  // ----------------------------------------------

  if (!motorcycle || isDeleted) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-[var(--background)] px-4">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[var(--surface-secondary)] text-[var(--muted)]">
            <Bike size={42} />
          </div>

          <h1 className="text-2xl font-extrabold text-[var(--text)]">
            Motorcycle Not Found
          </h1>

          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            This motorcycle may have been removed or the listing URL may be
            incorrect.
          </p>

          <Link
            to="/motorcycles"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[#101214] transition hover:opacity-90"
          >
            <ArrowLeft size={16} />
            Browse Motorcycles
          </Link>
        </div>
      </div>
    );
  }

  // ----------------------------------------------
  // LISTING INFORMATION
  // ----------------------------------------------

  const isNew = motorcycle.listingType === "new";
  const isElectric = motorcycle.fuel === "Electric";

  const detailPath = getDetailPath(motorcycle);
  const marketplacePath = getMarketplacePath(motorcycle);

  // ----------------------------------------------
  // DEMO LISTING DETECTION
  // ----------------------------------------------

  const isDemoListing = isDemoMotorcycle(motorcycle);

  // ----------------------------------------------
  // DEALER ELIGIBILITY
  // ----------------------------------------------

  const listingDealer =
    motorcycle.sellerType === "individual"
      ? undefined
      : dealers.find((dealer) => dealer.id === motorcycle.sellerId);

  const isEligibleDealer = Boolean(
    listingDealer && isDealerEligibleForPublicListings(listingDealer),
  );

  const hasCorrectDealerCategory =
    motorcycle.sellerType === "dealer"
      ? listingDealer?.registrationCategory === "authorized-dealer"
      : motorcycle.sellerType === "showroom"
        ? listingDealer?.registrationCategory === "registered-showroom"
        : false;

  // ----------------------------------------------
  // INDIVIDUAL SELLER ELIGIBILITY
  // ----------------------------------------------

  const individualSeller =
    motorcycle.sellerType === "individual"
      ? useCustomerAuthStore
          .getState()
          .customers.find((customer) => customer.id === motorcycle.sellerId)
      : undefined;

  const isIndividualSellerEligible =
    !isNew &&
    motorcycle.sellerType === "individual" &&
    individualSeller?.accountStatus === "active";

  // ----------------------------------------------
  // FINAL SELLER ELIGIBILITY
  // ----------------------------------------------

  const isRealSellerEligible =
    motorcycle.sellerType === "individual"
      ? isIndividualSellerEligible
      : isEligibleDealer && hasCorrectDealerCategory;

  const isSellerEligible = isDemoListing || isRealSellerEligible;

  const isPublicListing =
    motorcycle.listingStatus === "active" && isSellerEligible;

  if (!isPublicListing) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-[var(--background)] px-4">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-500/10 text-amber-500">
            <ShieldCheck size={42} />
          </div>

          <h1 className="text-2xl font-extrabold text-[var(--text)]">
            Listing Not Available
          </h1>

          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            This motorcycle listing is not currently available for public
            viewing.
          </p>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[#101214] transition hover:opacity-90"
          >
            <ArrowLeft size={16} />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // ----------------------------------------------
  // SELLER VERIFICATION
  // ----------------------------------------------

  const verified = isDemoListing
    ? false
    : motorcycle.sellerType === "individual"
      ? motorcycle.sellerVerificationStatus !== undefined
        ? motorcycle.sellerVerificationStatus === "verified"
        : motorcycle.sellerVerified === true
      : isEligibleDealer;

  const motorcycleType = getMotorcycleType(motorcycle);

  // ----------------------------------------------
  // WISHLIST / COMPARISON STATE
  // ----------------------------------------------

  const wishlisted = Boolean(
    customerId && isInWishlist(motorcycle.id, motorcycleType),
  );

  const compared = Boolean(
    customerId && isInComparison(motorcycle.id, motorcycleType),
  );

  // ----------------------------------------------
  // AVAILABILITY
  // ----------------------------------------------

  const availability = getAvailability(motorcycle);

  const isAvailable =
    motorcycle.status === "available" &&
    Number.isInteger(motorcycle.stock) &&
    motorcycle.stock > 0;

  // ----------------------------------------------
  // CONTACT PRIVACY
  // ----------------------------------------------

  const showPhone =
    verified &&
    motorcycle.contactPrivacy?.showPhone === true &&
    Boolean(motorcycle.phone);

  const showWhatsApp =
    verified &&
    motorcycle.contactPrivacy?.showWhatsApp === true &&
    Boolean(motorcycle.phone);

  const phone = motorcycle.phone || "";
  const whatsappNumber = getWhatsAppNumber(phone);

  // ----------------------------------------------
  // SELLER DISPLAY
  // ----------------------------------------------

  const sellerTypeLabel = getSellerTypeLabel(motorcycle.sellerType);

  const verificationLabel = isDemoListing
    ? "Demo Seller — Not Verified"
    : getVerificationLabel(motorcycle);

  // ----------------------------------------------
  // SPECIFICATIONS
  // ----------------------------------------------

  const specifications = [
    {
      label: "Brand",
      value: motorcycle.brand || "Not specified",
      icon: Bike,
    },
    {
      label: "Model",
      value: motorcycle.model || "Not specified",
      icon: Bike,
    },
    {
      label: "Variant",
      value: motorcycle.variant || "Not specified",
      icon: Settings2,
    },
    {
      label: "Manufacturing Year",
      value: String(motorcycle.manufacturingYear || "Not specified"),
      icon: CalendarDays,
    },
    {
      label: "Fuel Type",
      value: motorcycle.fuel || "Not specified",
      icon: Fuel,
    },
    {
      label: "Transmission",
      value: motorcycle.transmission || "Not specified",
      icon: Settings2,
    },
    ...(isElectric
      ? [
          {
            label: "Motor Power",
            value:
              motorcycle.motorPowerKW != null
                ? `${formatNumber(motorcycle.motorPowerKW)} kW`
                : "Not specified",
            icon: Zap,
          },
          {
            label: "Battery Capacity",
            value:
              motorcycle.batteryCapacityKWh != null
                ? `${formatNumber(motorcycle.batteryCapacityKWh)} kWh`
                : "Not specified",
            icon: BatteryCharging,
          },
          {
            label: "Estimated Range",
            value:
              motorcycle.rangeKm != null
                ? `${formatNumber(motorcycle.rangeKm)} km`
                : "Not specified",
            icon: Gauge,
          },
        ]
      : [
          {
            label: "Engine Capacity",
            value:
              motorcycle.engineCC != null
                ? `${formatNumber(motorcycle.engineCC)} CC`
                : "Not specified",
            icon: Gauge,
          },
        ]),
    ...(!isNew
      ? [
          {
            label: "Registration Year",
            value: motorcycle.registrationYear
              ? String(motorcycle.registrationYear)
              : "Not specified",
            icon: CalendarDays,
          },
          {
            label: "Mileage",
            value:
              motorcycle.mileage != null
                ? `${motorcycle.mileage.toLocaleString("en-BD")} km`
                : "Not specified",
            icon: Gauge,
          },
          {
            label: "Condition",
            value: motorcycle.condition || "Not specified",
            icon: CheckCircle2,
          },
        ]
      : []),
  ];

  // ----------------------------------------------
  // CUSTOMER AUTH HANDLER
  // ----------------------------------------------

  const handleCustomerRequired = () => {
    if (!customerId) {
      toast.error("Please log in with your customer account first.");

      navigate("/customer/login", {
        state: {
          from: detailPath,
          accountType: "customer",
        },
      });

      return false;
    }

    return true;
  };

  // ----------------------------------------------
  // WISHLIST HANDLER
  // ----------------------------------------------

  const handleWishlist = () => {
    if (!handleCustomerRequired()) return;

    if (wishlisted) {
      removeFromWishlist(motorcycle.id, motorcycleType);
      toast.success("Removed from wishlist.");
      return;
    }

    const result = addToWishlist(getWishlistItem(motorcycle));

    if (result) {
      toast.success("Added to wishlist.");
    } else {
      toast.error("Unable to add to wishlist.");
    }
  };

  // ----------------------------------------------
  // COMPARISON HANDLER
  // ----------------------------------------------

  const handleCompare = () => {
    if (!handleCustomerRequired()) return;

    if (compared) {
      removeFromComparison(motorcycle.id, motorcycleType);
      toast.success("Removed from comparison.");
      return;
    }

    const result = addToComparison(getComparisonItem(motorcycle));

    if (result) {
      toast.success("Added to comparison.");
    } else {
      toast.error("Unable to add. Your comparison list may already be full.");
    }
  };

  // ----------------------------------------------
  // IMAGE HANDLERS
  // ----------------------------------------------

  const activeImageUrl = images[activeImage];

  const imageFailed = Boolean(
    activeImageUrl && failedImages.includes(activeImageUrl),
  );

  const handleImageError = (image: string) => {
    setFailedImages((current) =>
      current.includes(image) ? current : [...current, image],
    );
  };

  const goToPreviousImage = () => {
    setActiveImage((current) =>
      current === 0 ? images.length - 1 : current - 1,
    );
  };

  const goToNextImage = () => {
    setActiveImage((current) =>
      current === images.length - 1 ? 0 : current + 1,
    );
  };

  // ==============================================
  // JSX
  // ==============================================

  return (
    <div className="min-h-screen bg-[var(--background)] pb-16 text-[var(--text)]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* BREADCRUMB */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--accent)]"
          >
            <ArrowLeft size={17} />
            Go Back
          </button>

          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-[var(--muted)]"
          >
            <Link to="/" className="hover:text-[var(--accent)]">
              Home
            </Link>

            <span>/</span>

            <Link to={marketplacePath} className="hover:text-[var(--accent)]">
              {isNew ? "New Motorcycles" : "Used Motorcycles"}
            </Link>

            <span>/</span>

            <span className="max-w-40 truncate text-[var(--text)]">
              {motorcycle.title}
            </span>
          </nav>
        </div>

        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-3">
          {/* MAIN CONTENT */}
          <div className="min-w-0 space-y-7 lg:col-span-2">
            {/* IMAGE GALLERY */}
            <section className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
              <div className="group/gallery relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-[var(--surface-secondary)]">
                {activeImageUrl && !imageFailed ? (
                  <img
                    src={activeImageUrl}
                    alt={motorcycle.title}
                    className="h-full w-full object-contain"
                    onError={() => handleImageError(activeImageUrl)}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-[var(--muted)]">
                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[var(--surface)]">
                      {images.length > 0 ? (
                        <ImageIcon size={38} />
                      ) : (
                        <Bike size={42} />
                      )}
                    </div>

                    <span className="text-sm">No image available</span>
                  </div>
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25" />

                <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
                  <span className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#101214] shadow-lg">
                    {isNew ? "New Motorcycle" : "Used Motorcycle"}
                  </span>

                  {verified && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/50 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur-md">
                      <ShieldCheck size={13} className="text-[var(--accent)]" />
                      Verified Seller
                    </span>
                  )}

                  {isDemoListing && (
                    <span className="rounded-lg border border-white/20 bg-black/50 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur-md">
                      DEMO LISTING
                    </span>
                  )}
                </div>

                <div className="absolute bottom-4 right-4 rounded-lg bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                  {images.length > 0
                    ? `${activeImage + 1} / ${images.length}`
                    : "0 / 0"}
                </div>

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goToPreviousImage}
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl border border-white/20 bg-black/50 text-white opacity-100 backdrop-blur-md transition hover:bg-black/75 sm:opacity-0 sm:group-hover/gallery:opacity-100"
                    >
                      <ChevronLeft size={22} />
                    </button>

                    <button
                      type="button"
                      onClick={goToNextImage}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl border border-white/20 bg-black/50 text-white opacity-100 backdrop-blur-md transition hover:bg-black/75 sm:opacity-0 sm:group-hover/gallery:opacity-100"
                    >
                      <ChevronRight size={22} />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto border-t border-[var(--border)] p-4">
                  {images.map((image, index) => {
                    const thumbnailFailed = failedImages.includes(image);

                    return (
                      <button
                        key={`${image}-${index}`}
                        type="button"
                        onClick={() => setActiveImage(index)}
                        aria-label={`View image ${index + 1}`}
                        aria-pressed={activeImage === index}
                        className={`relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                          activeImage === index
                            ? "border-[var(--accent)]"
                            : "border-[var(--border)] opacity-70 hover:opacity-100"
                        }`}
                      >
                        {thumbnailFailed ? (
                          <div className="flex h-full w-full items-center justify-center bg-[var(--surface-secondary)] text-[var(--muted)]">
                            <Bike size={23} />
                          </div>
                        ) : (
                          <img
                            src={image}
                            alt={`${motorcycle.title} ${index + 1}`}
                            loading="lazy"
                            className="h-full w-full object-cover"
                            onError={() => handleImageError(image)}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* TITLE AND OVERVIEW */}
            <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <div className="flex flex-col justify-between gap-5 sm:flex-row">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--accent)]">
                    {motorcycle.brand}
                  </p>

                  <h1 className="mt-2 break-words font-heading text-2xl font-extrabold leading-tight text-[var(--text)] sm:text-3xl">
                    {motorcycle.title}
                  </h1>

                  {motorcycle.variant && (
                    <p className="mt-2 text-sm text-[var(--muted)]">
                      {motorcycle.variant}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-xs text-[var(--muted)]">
                    <span className="inline-flex items-center gap-2">
                      <MapPin size={15} className="text-[var(--accent)]" />
                      {getLocation(motorcycle)}
                    </span>

                    <span className="inline-flex items-center gap-2">
                      <CalendarDays
                        size={15}
                        className="text-[var(--accent)]"
                      />
                      Posted {formatDate(motorcycle.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 gap-2 sm:self-start">
                  <button
                    type="button"
                    onClick={handleWishlist}
                    aria-label={
                      wishlisted ? "Remove from wishlist" : "Add to wishlist"
                    }
                    aria-pressed={wishlisted}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border transition ${
                      wishlisted
                        ? "border-red-500/30 bg-red-500/10 text-red-500"
                        : "border-[var(--border)] text-[var(--muted)] hover:border-red-500 hover:text-red-500"
                    }`}
                  >
                    <Heart
                      size={20}
                      fill={wishlisted ? "currentColor" : "none"}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={handleCompare}
                    aria-label={
                      compared ? "Remove from comparison" : "Compare motorcycle"
                    }
                    aria-pressed={compared}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border transition ${
                      compared
                        ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                        : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    }`}
                  >
                    <GitCompareArrows size={20} />
                  </button>
                </div>
              </div>

              <div className="mt-7 border-t border-[var(--border)] pt-6">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[var(--muted)]">
                      {isNew ? "Starting Price" : "Asking Price"}
                    </p>

                    <h2 className="mt-1 break-words font-heading text-3xl font-extrabold tracking-tight text-[var(--accent)] sm:text-4xl">
                      {formatPrice(motorcycle.price)}
                    </h2>
                  </div>

                  {motorcycle.negotiable && (
                    <span className="rounded-xl bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                      Negotiable
                    </span>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${availability.className}`}
                  >
                    {availability.label}
                  </span>

                  {!isNew && (
                    <span className="rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text)]">
                      {motorcycle.condition} Condition
                    </span>
                  )}

                  <span className="rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text)]">
                    {sellerTypeLabel}
                  </span>
                </div>
              </div>
            </section>

            {/* SPECIFICATIONS */}
            <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--accent)]">
                  Technical Information
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-[var(--text)]">
                  Motorcycle Specifications
                </h2>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {specifications.map((specification) => {
                  const Icon = specification.icon;

                  return (
                    <div
                      key={specification.label}
                      className="flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)]/60 p-4"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--accent)]">
                        <Icon size={20} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-[var(--muted)]">
                          {specification.label}
                        </p>

                        <p className="mt-1 break-words text-sm font-bold text-[var(--text)]">
                          {specification.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {!isNew && motorcycle.ownership !== undefined && (
                <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)]/60 p-4">
                  <p className="text-xs text-[var(--muted)]">Ownership</p>

                  <p className="mt-1 text-sm font-bold text-[var(--text)]">
                    {motorcycle.ownership}
                  </p>
                </div>
              )}
            </section>

            {/* DESCRIPTION */}
            <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--accent)]">
                About This Motorcycle
              </p>

              <h2 className="mt-1 text-xl font-extrabold text-[var(--text)]">
                Description
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[var(--muted)]">
                {motorcycle.description || "No description provided."}
              </p>
            </section>

            {/* FEATURES */}
            {motorcycle.features.length > 0 && (
              <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--accent)]">
                  Highlights
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-[var(--text)]">
                  Features
                </h2>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {motorcycle.features.map((feature, index) => (
                    <div
                      key={`${feature}-${index}`}
                      className="flex items-start gap-3 rounded-xl bg-[var(--surface-secondary)]/60 p-3 text-sm text-[var(--text)]"
                    >
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0 text-[var(--accent)]"
                      />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* LOCATION */}
            <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--accent)]">
                Seller Location
              </p>

              <h2 className="mt-1 text-xl font-extrabold text-[var(--text)]">
                Location
              </h2>

              <div className="mt-5 flex items-start gap-4 rounded-2xl bg-[var(--surface-secondary)]/60 p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--accent)]">
                  <MapPin size={21} />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--text)]">
                    {getLocation(motorcycle)}
                  </p>

                  {motorcycle.address && (
                    <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                      {motorcycle.address}
                    </p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* SIDEBAR */}
          <aside className="min-w-0 space-y-6 lg:sticky lg:top-5">
            {/* SELLER INFORMATION */}
            <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--accent)]">
                Seller Details
              </p>

              <h2 className="mt-1 text-lg font-extrabold text-[var(--text)]">
                Seller Information
              </h2>

              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--accent)]">
                  {motorcycle.sellerType === "individual" ? (
                    <ShoppingBag size={22} />
                  ) : (
                    <Store size={22} />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="break-words text-sm font-extrabold text-[var(--text)]">
                    {motorcycle.sellerName || "Seller"}
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {sellerTypeLabel}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)]/60 p-4">
                <div className="flex items-start gap-3">
                  {verified ? (
                    <CheckCircle2
                      size={19}
                      className="mt-0.5 shrink-0 text-emerald-500"
                    />
                  ) : (
                    <AlertCircle
                      size={19}
                      className="mt-0.5 shrink-0 text-amber-500"
                    />
                  )}

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--text)]">
                      {verificationLabel}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                      {isDemoListing
                        ? "This is sample marketplace data. Seller identity and contact information are not verified."
                        : verified
                          ? "Seller eligibility and verification requirements are satisfied."
                          : "Seller verification has not been confirmed."}
                    </p>
                  </div>
                </div>
              </div>

              {isAvailable ? (
                <div className="mt-5 space-y-3">
                  {showPhone && phone ? (
                    <a
                      href={`tel:${phone}`}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[#101214] transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[var(--accent)]/20"
                    >
                      <Phone size={18} />
                      Call Seller
                    </a>
                  ) : (
                    <div className="rounded-xl bg-[var(--surface-secondary)] px-4 py-3 text-center text-xs text-[var(--muted)]">
                      Seller phone number is private.
                    </div>
                  )}

                  {showWhatsApp && whatsappNumber && (
                    <a
                      href={`https://wa.me/${whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent)] transition hover:bg-[var(--accent)]/10"
                    >
                      WhatsApp Seller
                      <ArrowUpRight size={16} />
                    </a>
                  )}
                </div>
              ) : (
                <div className="mt-5 rounded-xl bg-[var(--surface-secondary)] px-4 py-3 text-center text-sm text-[var(--muted)]">
                  {availability.description}
                </div>
              )}

              <p className="mt-4 text-center text-[11px] leading-5 text-[var(--muted)]">
                Verify the motorcycle, documents and ownership before making any
                payment.
              </p>
            </section>

            {/* LISTING INFORMATION */}
            <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--accent)]">
                Listing Overview
              </p>

              <h2 className="mt-1 text-lg font-extrabold text-[var(--text)]">
                Listing Information
              </h2>

              <div className="mt-5 space-y-4 text-xs">
                <InfoRow
                  label="Listing Type"
                  value={isNew ? "New Motorcycle" : "Used Motorcycle"}
                />

                <InfoRow label="Availability" value={availability.label} />

                <InfoRow label="Stock" value={String(motorcycle.stock ?? 0)} />

                <InfoRow label="Seller Type" value={sellerTypeLabel} />

                <InfoRow
                  label="Seller Verification"
                  value={verificationLabel}
                />

                <InfoRow
                  label="Created"
                  value={formatDate(motorcycle.createdAt)}
                />

                {motorcycle.updatedAt && (
                  <InfoRow
                    label="Last Updated"
                    value={formatDate(motorcycle.updatedAt)}
                  />
                )}
              </div>
            </section>

            {/* COMPARISON */}
            <Link
              to="/compare"
              className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4 text-sm font-bold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <GitCompareArrows size={18} />
              View Comparison
              <ArrowUpRight size={15} />
            </Link>

            {/* MARKETPLACE */}
            <Link
              to={marketplacePath}
              className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--surface-secondary)] px-4 py-4 text-sm font-bold text-[var(--text)] transition hover:text-[var(--accent)]"
            >
              <ArrowLeft size={17} />
              Browse {isNew ? "New" : "Used"} Motorcycles
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default MotorcycleDetailsPage;
