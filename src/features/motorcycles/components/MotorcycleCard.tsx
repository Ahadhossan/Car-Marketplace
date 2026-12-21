import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bike,
  CalendarDays,
  CheckCircle2,
  Fuel,
  Gauge,
  MapPin,
  Settings2,
  ShieldCheck,
  Store,
  Zap,
  BatteryCharging,
  Heart,
  ImageOff,
} from "lucide-react";

import type { Motorcycle } from "../../../types/motorcycle";
import { useLanguage } from "../../../i18n/useLanguage";

interface MotorcycleCardProps {
  motorcycle: Motorcycle;
  viewMode?: "grid" | "list";
  onWishlistToggle?: (motorcycle: Motorcycle) => void;
  onCompareToggle?: (motorcycle: Motorcycle) => void;
  isWishlisted?: boolean;
  isCompared?: boolean;
}

type AvailabilityStatus = "available" | "out-of-stock" | "sold" | "unavailable";

function MotorcycleCard({
  motorcycle,
  viewMode = "grid",
  onWishlistToggle,
  onCompareToggle,
  isWishlisted = false,
  isCompared = false,
}: MotorcycleCardProps) {
  const { language } = useLanguage();

  const isBn = language === "bn";
  const locale = isBn ? "bn-BD" : "en-BD";
  const isList = viewMode === "list";
  const isNew = motorcycle.listingType === "new";
  const isElectric = motorcycle.fuel?.toLowerCase() === "electric";

  const [imageFailed, setImageFailed] = useState(false);

  const text = {
    newMotorcycle: isBn ? "নতুন মোটরসাইকেল" : "New Motorcycle",
    usedMotorcycle: isBn ? "ব্যবহৃত মোটরসাইকেল" : "Used Motorcycle",
    verified: isBn ? "যাচাইকৃত" : "Verified",
    available: isBn ? "এখন পাওয়া যাচ্ছে" : "Available Now",
    outOfStock: isBn ? "স্টকে নেই" : "Out of Stock",
    sold: isBn ? "বিক্রি হয়েছে" : "Sold",
    unavailable: isBn ? "পাওয়া যাচ্ছে না" : "Unavailable",
    verificationPending: isBn ? "যাচাইকরণ অপেক্ষমাণ" : "Verification Pending",
    notVerified: isBn ? "যাচাই করা হয়নি" : "Not Verified",
    verificationSuspended: isBn ? "যাচাইকরণ স্থগিত" : "Verification Suspended",
    verifiedSeller: isBn ? "যাচাইকৃত বিক্রেতা" : "Verified Seller",
    registeredShowroom: isBn ? "নিবন্ধিত শোরুম" : "Registered Showroom",
    authorizedDealer: isBn ? "অনুমোদিত ডিলার" : "Authorized Dealer",
    individualSeller: isBn ? "ব্যক্তিগত বিক্রেতা" : "Individual Seller",
    seller: isBn ? "বিক্রেতা" : "Seller",
    sellerName: isBn ? "বিক্রেতার নাম" : "Listed by",
    locationNotSpecified: isBn ? "ঠিকানা উল্লেখ নেই" : "Location not specified",
    bangladesh: isBn ? "বাংলাদেশ" : "Bangladesh",
    imageUnavailable: isBn ? "ছবি পাওয়া যায়নি" : "Motorcycle image unavailable",
    engine: isBn ? "ইঞ্জিন" : "Engine",
    motorPower: isBn ? "মোটরের ক্ষমতা" : "Motor Power",
    fuelType: isBn ? "জ্বালানির ধরন" : "Fuel Type",
    transmission: isBn ? "ট্রান্সমিশন" : "Transmission",
    startingPrice: isBn ? "শুরুর মূল্য" : "Starting Price",
    askingPrice: isBn ? "চাহিদাকৃত মূল্য" : "Asking Price",
    priceUnavailable: isBn ? "মূল্য পাওয়া যায়নি" : "Price unavailable",
    viewDetails: isBn ? "বিস্তারিত দেখুন" : "View Details",
    negotiable: isBn ? "আলোচনা সাপেক্ষে" : "Negotiable",
    compared: isBn ? "তুলনায় যোগ করা হয়েছে" : "Compared",
    compare: isBn ? "তুলনা করুন" : "Compare",
    addWishlist: isBn ? "পছন্দের তালিকায় যোগ করুন" : "Add to wishlist",
    removeWishlist: isBn ? "পছন্দের তালিকা থেকে সরান" : "Remove from wishlist",
    model: isBn ? "মডেল" : "Model",
    registration: isBn ? "রেজিস্ট্রেশন" : "Registration",
    mileage: isBn ? "চালিত দূরত্ব" : "Mileage",
    condition: isBn ? "অবস্থা" : "Condition",
    battery: isBn ? "ব্যাটারি" : "Battery",
    batteryUnavailable: isBn ? "ব্যাটারির তথ্য নেই" : "Battery N/A",
    range: isBn ? "রেঞ্জ" : "Range",
    inStock: isBn ? "টি স্টকে আছে" : "In Stock",
    km: isBn ? "কিমি" : "km",
    cc: isBn ? "সিসি" : "CC",
    kw: isBn ? "কিলোওয়াট" : "kW",
    year: isBn ? "সাল" : "Model",
    detailsAria: isBn
      ? `${motorcycle.title} এর বিস্তারিত দেখুন`
      : `View ${motorcycle.title} details`,
  };

  const formatNumber = (value?: number | null): string => {
    if (value == null || !Number.isFinite(value) || value <= 0) {
      return isBn ? "প্রযোজ্য নয়" : "N/A";
    }

    return value.toLocaleString(locale);
  };

  const formatPrice = (price: number): string => {
    if (!Number.isFinite(price) || price <= 0) {
      return text.priceUnavailable;
    }

    return `৳ ${price.toLocaleString(locale)}`;
  };

  const formatMileage = (mileage?: number | null): string => {
    if (mileage == null || !Number.isFinite(mileage) || mileage < 0) {
      return isBn ? "প্রযোজ্য নয়" : "N/A";
    }

    return `${mileage.toLocaleString(locale)} ${text.km}`;
  };

  const translateValue = (
    value: string | undefined,
    translations: Record<string, string>,
  ): string => {
    if (!value) return isBn ? "প্রযোজ্য নয়" : "N/A";
    if (!isBn) return value;

    return translations[value.trim().toLowerCase()] || value;
  };

  const fuelTranslations: Record<string, string> = {
    petrol: "পেট্রোল",
    gasoline: "পেট্রোল",
    diesel: "ডিজেল",
    octane: "অকটেন",
    cng: "সিএনজি",
    lpg: "এলপিজি",
    electric: "ইলেকট্রিক",
    hybrid: "হাইব্রিড",
  };

  const transmissionTranslations: Record<string, string> = {
    manual: "ম্যানুয়াল",
    automatic: "অটোমেটিক",
    cvt: "সিভিটি",
    amt: "এএমটি",
    dct: "ডিসিটি",
    "semi-automatic": "সেমি-অটোমেটিক",
  };

  const conditionTranslations: Record<string, string> = {
    excellent: "চমৎকার",
    good: "ভালো",
    fair: "মোটামুটি",
    poor: "খারাপ",
    "like new": "নতুনের মতো",
    "brand new": "একদম নতুন",
    new: "নতুন",
    used: "ব্যবহৃত",
  };

  const translateCondition = (value: string): string =>
    translateValue(value, conditionTranslations);

  const translateFuel = (value?: string): string =>
    translateValue(value, fuelTranslations);

  const translateTransmission = (value?: string): string =>
    translateValue(value, transmissionTranslations);

  const getLocation = (): string => {
    const details = motorcycle.locationDetails;

    const parts = details ? [details.area, details.city, details.district] : [];

    const uniqueParts = parts
      .filter((part): part is string => Boolean(part?.trim()))
      .filter(
        (part, index, array) =>
          array.findIndex(
            (item) => item?.toLowerCase() === part.toLowerCase(),
          ) === index,
      );

    const location =
      uniqueParts.length > 0
        ? uniqueParts.join(", ")
        : motorcycle.location?.trim() || "";

    if (!location) return text.locationNotSpecified;

    return /bangladesh/i.test(location)
      ? location
      : `${location}, ${text.bangladesh}`;
  };

  const getDetailsPath = (): string =>
    isNew
      ? `/new-motorcycles/${motorcycle.slug}`
      : `/motorcycles/${motorcycle.slug}`;

  const getAvailabilityStatus = (): AvailabilityStatus => {
    if (motorcycle.status === "sold") return "sold";
    if (motorcycle.status === "out-of-stock") return "out-of-stock";
    if (motorcycle.status === "available") return "available";

    return "unavailable";
  };

  const availability = getAvailabilityStatus();
  const isAvailable = availability === "available";

  const availabilityLabels: Record<AvailabilityStatus, string> = {
    available: text.available,
    "out-of-stock": text.outOfStock,
    sold: text.sold,
    unavailable: text.unavailable,
  };

  const availabilityClasses: Record<AvailabilityStatus, string> = {
    available: "bg-emerald-950/75",
    "out-of-stock": "bg-red-950/75",
    sold: "bg-gray-950/75",
    unavailable: "bg-amber-950/75",
  };

  const isVerified =
    motorcycle.sellerVerificationStatus !== undefined
      ? motorcycle.sellerVerificationStatus === "verified"
      : motorcycle.sellerVerified;

  const sellerStatusClass = isVerified ? "text-emerald-500" : "text-amber-500";

  const sellerVerificationLabel =
    motorcycle.sellerVerificationStatus === "pending"
      ? text.verificationPending
      : motorcycle.sellerVerificationStatus === "rejected"
        ? text.notVerified
        : motorcycle.sellerVerificationStatus === "suspended"
          ? text.verificationSuspended
          : isVerified
            ? text.verifiedSeller
            : text.notVerified;

  const sellerTypeLabel =
    motorcycle.sellerType === "showroom"
      ? text.registeredShowroom
      : motorcycle.sellerType === "dealer"
        ? text.authorizedDealer
        : motorcycle.sellerType === "individual"
          ? text.individualSeller
          : text.seller;

  const sellerName = motorcycle.sellerName?.trim() || text.seller;
  const detailsPath = getDetailsPath();
  const location = getLocation();

  const image = motorcycle.images?.find((item) => Boolean(item?.trim())) || "";

  const hasImage = Boolean(image) && !imageFailed;

  return (
    <article
      className={`group relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] transition-all duration-500 hover:border-[var(--accent)]/50 hover:shadow-2xl hover:shadow-black/10 ${
        isList
          ? "flex flex-col md:flex-row"
          : "flex flex-col hover:-translate-y-2"
      }`}
    >
      {/* IMAGE SECTION */}

      <div
        className={`relative overflow-hidden bg-[var(--surface-secondary)] ${
          isList
            ? "aspect-[16/10] md:aspect-auto md:min-h-full md:w-[36%] md:shrink-0"
            : "aspect-[16/10]"
        }`}
      >
        <Link
          to={detailsPath}
          aria-label={text.detailsAria}
          className="absolute inset-0 z-0"
        >
          {hasImage ? (
            <img
              src={image}
              alt={motorcycle.title}
              loading="lazy"
              decoding="async"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full min-h-48 items-center justify-center text-sm text-[var(--muted)]">
              <div className="text-center">
                {imageFailed ? (
                  <ImageOff size={36} className="mx-auto mb-2 opacity-50" />
                ) : (
                  <Bike size={36} className="mx-auto mb-2 opacity-50" />
                )}
                {text.imageUnavailable}
              </div>
            </div>
          )}
        </Link>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />

        {/* CATEGORY AND VERIFICATION */}

        <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
          <span
            className={`rounded-lg px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider shadow-lg ${
              isNew
                ? "bg-[var(--accent)] text-[#101214]"
                : "bg-white text-gray-900"
            }`}
          >
            {isNew ? text.newMotorcycle : text.usedMotorcycle}
          </span>

          {isVerified && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/50 px-3 py-1.5 text-[10px] font-bold text-white shadow-lg backdrop-blur-md">
              <ShieldCheck size={13} className="text-[var(--accent)]" />
              {text.verified}
            </span>
          )}
        </div>

        {/* WISHLIST */}

        {onWishlistToggle && (
          <button
            type="button"
            onClick={() => onWishlistToggle(motorcycle)}
            aria-label={isWishlisted ? text.removeWishlist : text.addWishlist}
            aria-pressed={isWishlisted}
            className={`absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-xl shadow-lg backdrop-blur-md transition-all ${
              isWishlisted
                ? "bg-red-500 text-white"
                : "bg-black/45 text-white hover:bg-red-500"
            }`}
          >
            <Heart size={19} fill={isWishlisted ? "currentColor" : "none"} />
          </button>
        )}

        {/* MODEL YEAR */}

        <div className="absolute bottom-4 left-4 z-10">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
            <CalendarDays size={13} className="text-[var(--accent)]" />
            {motorcycle.manufacturingYear
              ? `${formatNumber(motorcycle.manufacturingYear)} ${text.year}`
              : text.unavailable}
          </span>
        </div>

        {/* AVAILABILITY */}

        <div className="absolute bottom-4 right-4 z-10">
          <span
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md ${availabilityClasses[availability]}`}
          >
            {availabilityLabels[availability]}
          </span>
        </div>
      </div>

      {/* CARD CONTENT */}

      <div
        className={`flex min-w-0 flex-1 flex-col ${
          isList ? "p-5 sm:p-6 lg:p-7" : "p-5 sm:p-6"
        }`}
      >
        {/* TITLE AND BRAND */}

        <div className="min-w-0">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
            {motorcycle.brand}
          </p>

          <Link to={detailsPath} className="inline-block">
            <h3 className="font-heading text-xl font-extrabold leading-tight text-[var(--text)] transition-colors group-hover:text-[var(--accent)] sm:text-2xl">
              {motorcycle.title}
            </h3>
          </Link>

          {motorcycle.variant && (
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              {motorcycle.variant}
            </p>
          )}
        </div>

        {/* LOCATION */}

        <div className="mt-4 flex items-center gap-2 text-xs text-[var(--muted)]">
          <MapPin size={15} className="shrink-0 text-[var(--accent)]" />
          <span className="truncate">{location}</span>
        </div>

        {/* SPECIFICATIONS */}

        <div
          className={`mt-5 grid grid-cols-3 divide-x divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)]/60 py-4 ${
            isList ? "max-w-xl" : ""
          }`}
        >
          {/* ENGINE / MOTOR */}

          <div className="flex flex-col items-center gap-2 px-1 text-center">
            {isElectric ? (
              <Zap size={19} className="text-[var(--accent)]" />
            ) : (
              <Gauge size={19} className="text-[var(--accent)]" />
            )}

            <span className="text-xs font-semibold text-[var(--text)]">
              {isElectric
                ? motorcycle.motorPowerKW != null
                  ? `${formatNumber(motorcycle.motorPowerKW)} ${text.kw}`
                  : isBn
                    ? "প্রযোজ্য নয়"
                    : "N/A"
                : motorcycle.engineCC != null
                  ? `${formatNumber(motorcycle.engineCC)} ${text.cc}`
                  : isBn
                    ? "প্রযোজ্য নয়"
                    : "N/A"}
            </span>

            <span className="text-[10px] text-[var(--muted)]">
              {isElectric ? text.motorPower : text.engine}
            </span>
          </div>

          {/* FUEL */}

          <div className="flex flex-col items-center gap-2 px-1 text-center">
            <Fuel size={19} className="text-[var(--accent)]" />

            <span className="text-xs font-semibold text-[var(--text)]">
              {translateFuel(motorcycle.fuel)}
            </span>

            <span className="text-[10px] text-[var(--muted)]">
              {text.fuelType}
            </span>
          </div>

          {/* TRANSMISSION */}

          <div className="flex flex-col items-center gap-2 px-1 text-center">
            <Settings2 size={19} className="text-[var(--accent)]" />

            <span className="text-xs font-semibold text-[var(--text)]">
              {translateTransmission(motorcycle.transmission)}
            </span>

            <span className="text-[10px] text-[var(--muted)]">
              {text.transmission}
            </span>
          </div>
        </div>

        {/* EXTRA LIST INFORMATION */}

        {isList && (
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={14} className="text-[var(--accent)]" />
              {isNew
                ? `${formatNumber(motorcycle.manufacturingYear)} ${text.year}`
                : `${text.registration}: ${formatNumber(motorcycle.registrationYear)}`}
            </span>

            {!isNew && (
              <span className="inline-flex items-center gap-1.5">
                <Gauge size={14} className="text-[var(--accent)]" />
                {formatMileage(motorcycle.mileage)}
              </span>
            )}

            {motorcycle.condition && !isNew && (
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[var(--accent)]" />
                {translateCondition(motorcycle.condition)}
              </span>
            )}

            {isElectric && (
              <span className="inline-flex items-center gap-1.5">
                <BatteryCharging size={14} className="text-[var(--accent)]" />
                {motorcycle.batteryCapacityKWh != null
                  ? `${formatNumber(motorcycle.batteryCapacityKWh)} kWh ${text.battery}`
                  : text.batteryUnavailable}
              </span>
            )}
          </div>
        )}

        {/* CATEGORY TAGS */}

        <div className="mt-4 flex flex-wrap gap-2">
          {!isNew && motorcycle.condition && (
            <span className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text)]">
              {translateCondition(motorcycle.condition)}
            </span>
          )}

          {motorcycle.negotiable && (
            <span className="rounded-lg bg-amber-500/10 px-3 py-1.5 text-[10px] font-semibold text-amber-600">
              {text.negotiable}
            </span>
          )}

          {isElectric && motorcycle.rangeKm != null && (
            <span className="rounded-lg bg-[var(--surface-secondary)] px-3 py-1.5 text-[10px] font-semibold text-[var(--text)]">
              {text.range}: {formatNumber(motorcycle.rangeKm)} {text.km}
            </span>
          )}
        </div>

        {/* PRICE AND ACTIONS */}

        <div
          className={`mt-5 ${
            isList
              ? "flex flex-col gap-4 sm:mt-auto sm:flex-row sm:items-end sm:justify-between sm:pt-6"
              : ""
          }`}
        >
          <div className="min-w-0">
            <p className="text-xs font-medium text-[var(--muted)]">
              {isNew ? text.startingPrice : text.askingPrice}
            </p>

            <p className="mt-1 font-heading text-xl font-extrabold tracking-tight text-[var(--accent)] sm:text-2xl">
              {formatPrice(motorcycle.price)}
            </p>
          </div>

          {/* ACTIONS */}

          <div
            className={`flex gap-3 ${
              isList
                ? "w-full flex-col sm:w-auto sm:flex-row sm:items-center"
                : "mt-4 flex-col"
            }`}
          >
            <Link
              to={detailsPath}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-xs font-bold text-[#101214] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[var(--accent)]/20"
            >
              {text.viewDetails}
              <ArrowUpRight size={15} />
            </Link>

            {onCompareToggle && (
              <button
                type="button"
                onClick={() => onCompareToggle(motorcycle)}
                aria-pressed={isCompared}
                className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold transition-all ${
                  isCompared
                    ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                }`}
              >
                {isCompared ? text.compared : text.compare}
              </button>
            )}
          </div>
        </div>

        {/* SELLER INFORMATION */}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--accent)]">
              <Store size={17} />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] text-[var(--muted)]">
                {text.sellerName}
              </p>

              <p className="truncate text-xs font-bold text-[var(--text)]">
                {sellerName}
              </p>

              <p className="text-[10px] text-[var(--muted)]">
                {sellerTypeLabel}
              </p>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p className={`text-xs font-bold ${sellerStatusClass}`}>
              {sellerVerificationLabel}
            </p>

            {isAvailable && motorcycle.stock > 0 && (
              <p className="mt-1 text-[10px] text-[var(--muted)]">
                {formatNumber(motorcycle.stock)} {text.inStock}
              </p>
            )}

            {!isAvailable && (
              <p className="mt-1 text-[10px] text-[var(--muted)]">
                {availabilityLabels[availability]}
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default MotorcycleCard;
