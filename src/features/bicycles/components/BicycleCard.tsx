import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bike,
  MapPin,
  Heart,
  GitCompareArrows,
  CalendarDays,
  Ruler,
  Cog,
  Disc3,
  ShieldCheck,
  Zap,
  BatteryCharging,
  Gauge,
  ArrowRight,
  Package,
} from "lucide-react";

import type { Bicycle } from "../../../types/bicycle";
import { useLanguage } from "../../../i18n/useLanguage";

interface BicycleCardProps {
  bicycle: Bicycle;
  viewMode?: "grid" | "list";
  onWishlistToggle?: (bicycle: Bicycle) => void;
  onCompareToggle?: (bicycle: Bicycle) => void;
  isWishlisted?: boolean;
  isCompared?: boolean;
}

const translations = {
  en: {
    priceUnavailable: "Price unavailable",
    locationUnavailable: "Location unavailable",
    newBicycle: "New Bicycle",
    usedBicycle: "Used Bicycle",
    verified: "Verified",
    removeWishlist: "Remove from wishlist",
    addWishlist: "Add to wishlist",
    removeCompare: "Remove from comparison",
    addCompare: "Add to comparison",
    sold: "Sold",
    outOfStock: "Out of Stock",
    available: "Available",
    brandNew: "Brand New",
    excellent: "Excellent",
    good: "Good",
    fair: "Fair",
    bicycleType: "Bicycle Type",
    frame: "Frame",
    gears: "Gears",
    speed: "Speed",
    notSpecified: "Not specified",
    brakes: "Brakes",
    wheel: "Wheel",
    suspension: "Suspension",
    negotiable: "Negotiable",
    electric: "Electric",
    motor: "Motor",
    range: "Range",
    askingPrice: "Asking Price",
    inStock: "in stock",
    seller: "Seller",
    autoNestSeller: "AutoNest Seller",
    verifiedSeller: "Verified Seller",
    viewDetails: "View Details",
  },
  bn: {
    priceUnavailable: "দাম পাওয়া যায়নি",
    locationUnavailable: "অবস্থান পাওয়া যায়নি",
    newBicycle: "নতুন সাইকেল",
    usedBicycle: "ব্যবহৃত সাইকেল",
    verified: "যাচাইকৃত",
    removeWishlist: "উইশলিস্ট থেকে সরান",
    addWishlist: "উইশলিস্টে যোগ করুন",
    removeCompare: "তুলনা থেকে সরান",
    addCompare: "তুলনায় যোগ করুন",
    sold: "বিক্রি হয়েছে",
    outOfStock: "স্টক শেষ",
    available: "পাওয়া যাচ্ছে",
    brandNew: "একদম নতুন",
    excellent: "চমৎকার",
    good: "ভালো",
    fair: "মোটামুটি",
    bicycleType: "সাইকেলের ধরন",
    frame: "ফ্রেম",
    gears: "গিয়ার",
    speed: "স্পিড",
    notSpecified: "উল্লেখ নেই",
    brakes: "ব্রেক",
    wheel: "চাকা",
    suspension: "সাসপেনশন",
    negotiable: "দাম আলোচনা সাপেক্ষে",
    electric: "ইলেকট্রিক",
    motor: "মোটর",
    range: "রেঞ্জ",
    askingPrice: "বিক্রয় মূল্য",
    inStock: "টি স্টকে আছে",
    seller: "বিক্রেতা",
    autoNestSeller: "AutoNest বিক্রেতা",
    verifiedSeller: "যাচাইকৃত বিক্রেতা",
    viewDetails: "বিস্তারিত দেখুন",
  },
} as const;

const formatPrice = (
  price: number,
  locale: string,
  unavailableText: string,
): string => {
  if (!Number.isFinite(price) || price <= 0) {
    return unavailableText;
  }

  return `৳${price.toLocaleString(locale)}`;
};

const formatNumber = (value: number, locale: string): string => {
  return Number.isFinite(value) ? value.toLocaleString(locale) : "—";
};

const getConditionLabel = (
  condition: Bicycle["condition"],
  t: (typeof translations)["en"] | (typeof translations)["bn"],
): string => {
  switch (condition) {
    case "new":
      return t.brandNew;
    case "excellent":
      return t.excellent;
    case "good":
      return t.good;
    case "fair":
      return t.fair;
    default:
      return condition || t.notSpecified;
  }
};

const BicycleCard = ({
  bicycle,
  viewMode = "grid",
  onWishlistToggle,
  onCompareToggle,
  isWishlisted = false,
  isCompared = false,
}: BicycleCardProps) => {
  const { language } = useLanguage();
  const [imageFailed, setImageFailed] = useState(false);

  const isBangla = language === "bn";
  const t = translations[isBangla ? "bn" : "en"];
  const locale = isBangla ? "bn-BD" : "en-BD";

  const detailsPath =
    bicycle.listingType === "new"
      ? `/new-bicycles/${bicycle.slug}`
      : `/bicycles/${bicycle.slug}`;

  const locationDetails = bicycle.locationDetails;

  const locationParts = [
    locationDetails?.area,
    locationDetails?.city,
    locationDetails?.district,
  ].filter(Boolean);

  const location =
    locationParts.length > 0
      ? locationParts.join(", ")
      : bicycle.location || t.locationUnavailable;

  const isUsed = bicycle.listingType === "used";
  const isSold = bicycle.status === "sold";
  const isOutOfStock =
    bicycle.status === "out-of-stock" ||
    !Number.isFinite(bicycle.stock) ||
    bicycle.stock <= 0;

  const availability = isSold
    ? t.sold
    : isOutOfStock
      ? t.outOfStock
      : t.available;

  const isAvailable = !isSold && !isOutOfStock;
  const isVerified = Boolean(bicycle.sellerVerified);

  const image = bicycle.images?.[0];
  const showImage = Boolean(image) && !imageFailed;

  const price = formatPrice(bicycle.price, locale, t.priceUnavailable);

  const hasStock = Number.isFinite(bicycle.stock) && bicycle.stock > 0;

  return (
    <article
      className={`group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
        viewMode === "list" ? "flex flex-col sm:flex-row" : "flex flex-col"
      }`}
    >
      {/* Image */}
      <div
        className={`relative overflow-hidden bg-[var(--muted)] ${
          viewMode === "list"
            ? "h-56 w-full shrink-0 sm:h-auto sm:w-72"
            : "h-52 w-full"
        }`}
      >
        {showImage ? (
          <img
            src={image}
            alt={bicycle.title || `${bicycle.brand} ${bicycle.model}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-full min-h-52 items-center justify-center">
            <Bike className="h-16 w-16 text-[var(--muted-foreground)]" />
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-[var(--background)]/90 px-3 py-1 text-xs font-semibold text-[var(--foreground)] shadow-sm backdrop-blur">
            {isUsed ? t.usedBicycle : t.newBicycle}
          </span>

          {isVerified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.verified}
            </span>
          )}
        </div>

        {/* Wishlist and Compare */}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          {onWishlistToggle && (
            <button
              type="button"
              onClick={() => onWishlistToggle(bicycle)}
              aria-label={isWishlisted ? t.removeWishlist : t.addWishlist}
              aria-pressed={isWishlisted}
              className={`flex h-9 w-9 items-center justify-center rounded-full shadow-md backdrop-blur transition ${
                isWishlisted
                  ? "bg-red-500 text-white"
                  : "bg-[var(--background)]/90 text-[var(--foreground)] hover:bg-red-500 hover:text-white"
              }`}
            >
              <Heart
                className="h-4 w-4"
                fill={isWishlisted ? "currentColor" : "none"}
              />
            </button>
          )}

          {onCompareToggle && (
            <button
              type="button"
              onClick={() => onCompareToggle(bicycle)}
              aria-label={isCompared ? t.removeCompare : t.addCompare}
              aria-pressed={isCompared}
              className={`flex h-9 w-9 items-center justify-center rounded-full shadow-md backdrop-blur transition ${
                isCompared
                  ? "bg-[var(--accent)] text-black"
                  : "bg-[var(--background)]/90 text-[var(--foreground)] hover:bg-[var(--accent)] hover:text-black"
              }`}
            >
              <GitCompareArrows className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Availability */}
        <div className="absolute bottom-3 left-3">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${
              isAvailable ? "bg-green-600 text-white" : "bg-red-600 text-white"
            }`}
          >
            {availability}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col p-4">
        {/* Brand and Year */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
            {bicycle.brand}
          </span>

          {bicycle.manufacturingYear && (
            <span className="inline-flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
              <CalendarDays className="h-3.5 w-3.5" />
              {bicycle.manufacturingYear}
            </span>
          )}
        </div>

        {/* Title */}
        <Link
          to={detailsPath}
          className="line-clamp-2 text-lg font-bold text-[var(--foreground)] transition-colors hover:text-[var(--accent)]"
        >
          {bicycle.title || `${bicycle.brand} ${bicycle.model}`}
        </Link>

        <p className="mt-1 line-clamp-1 text-sm text-[var(--muted-foreground)]">
          {bicycle.model}
          {bicycle.variant ? ` • ${bicycle.variant}` : ""}
        </p>

        {/* Location */}
        <div className="mt-3 flex items-center gap-1.5 text-sm text-[var(--muted-foreground)]">
          <MapPin className="h-4 w-4 shrink-0" />
          <span className="truncate">{location}</span>
        </div>

        {/* Specifications */}
        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[var(--muted)]/50 p-3">
          <div className="flex min-w-0 items-center gap-2">
            <Bike className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
            <div className="min-w-0">
              <p className="text-[10px] text-[var(--muted-foreground)]">
                {t.bicycleType}
              </p>
              <p className="truncate text-xs font-semibold text-[var(--foreground)]">
                {bicycle.bicycleType || t.notSpecified}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <Ruler className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
            <div className="min-w-0">
              <p className="text-[10px] text-[var(--muted-foreground)]">
                {t.frame}
              </p>
              <p className="truncate text-xs font-semibold text-[var(--foreground)]">
                {bicycle.frameSize || bicycle.frameMaterial || t.notSpecified}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <Cog className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
            <div className="min-w-0">
              <p className="text-[10px] text-[var(--muted-foreground)]">
                {t.gears}
              </p>
              <p className="truncate text-xs font-semibold text-[var(--foreground)]">
                {bicycle.gearCount !== undefined &&
                Number.isFinite(bicycle.gearCount)
                  ? `${formatNumber(bicycle.gearCount, locale)} ${t.speed}`
                  : t.notSpecified}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <Disc3 className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
            <div className="min-w-0">
              <p className="text-[10px] text-[var(--muted-foreground)]">
                {t.brakes}
              </p>
              <p className="truncate text-xs font-semibold text-[var(--foreground)]">
                {bicycle.brakeType || t.notSpecified}
              </p>
            </div>
          </div>
        </div>

        {/* Additional Specifications */}
        <div className="mt-3 flex flex-wrap gap-2">
          {bicycle.wheelSize && (
            <span className="rounded-md border border-[var(--border)] px-2 py-1 text-xs text-[var(--muted-foreground)]">
              {bicycle.wheelSize}" {t.wheel}
            </span>
          )}

          {bicycle.suspension && (
            <span className="rounded-md border border-[var(--border)] px-2 py-1 text-xs text-[var(--muted-foreground)]">
              {bicycle.suspension} {t.suspension}
            </span>
          )}

          {isUsed && (
            <span className="rounded-md border border-[var(--border)] px-2 py-1 text-xs text-[var(--muted-foreground)]">
              {getConditionLabel(bicycle.condition, t)}
            </span>
          )}

          {bicycle.negotiable && (
            <span className="rounded-md bg-[var(--accent)]/15 px-2 py-1 text-xs font-medium text-[var(--foreground)]">
              {t.negotiable}
            </span>
          )}
        </div>

        {/* Electric Bicycle Details */}
        {bicycle.isElectric && (
          <div className="mt-3 flex flex-wrap gap-3 rounded-lg border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-2.5">
            <div className="flex items-center gap-1.5 text-xs text-[var(--foreground)]">
              <Zap className="h-3.5 w-3.5 text-[var(--accent)]" />
              {bicycle.motorPowerKW !== undefined
                ? `${bicycle.motorPowerKW} kW ${t.motor}`
                : t.electric}
            </div>

            {bicycle.batteryCapacityWh !== undefined && (
              <div className="flex items-center gap-1.5 text-xs text-[var(--foreground)]">
                <BatteryCharging className="h-3.5 w-3.5 text-[var(--accent)]" />
                {formatNumber(bicycle.batteryCapacityWh, locale)} Wh
              </div>
            )}

            {bicycle.rangeKm !== undefined && (
              <div className="flex items-center gap-1.5 text-xs text-[var(--foreground)]">
                <Gauge className="h-3.5 w-3.5 text-[var(--accent)]" />
                {formatNumber(bicycle.rangeKm, locale)} km {t.range}
              </div>
            )}
          </div>
        )}

        {/* Price and Actions */}
        <div className="mt-auto">
          <div className="my-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs text-[var(--muted-foreground)]">
                {t.askingPrice}
              </p>
              <p className="text-xl font-extrabold text-[var(--foreground)]">
                {price}
              </p>
            </div>

            {hasStock && (
              <span className="inline-flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
                <Package className="h-3.5 w-3.5" />
                {formatNumber(bicycle.stock, locale)} {t.inStock}
              </span>
            )}
          </div>

          {/* Seller Information */}
          <div className="mb-4 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
            <div className="min-w-0">
              <p className="text-[10px] text-[var(--muted-foreground)]">
                {t.seller}
              </p>
              <p className="truncate text-sm font-medium text-[var(--foreground)]">
                {bicycle.sellerName || t.autoNestSeller}
              </p>
            </div>

            {isVerified && (
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-green-600">
                <ShieldCheck className="h-4 w-4" />
                {t.verifiedSeller}
              </span>
            )}
          </div>

          {/* Details Button */}
          <Link
            to={detailsPath}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-black transition hover:brightness-95"
          >
            {t.viewDetails}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default BicycleCard;
