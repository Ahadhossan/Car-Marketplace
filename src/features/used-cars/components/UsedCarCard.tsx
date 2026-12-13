import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Fuel,
  Gauge,
  MapPin,
  Settings2,
  ShieldCheck,
  CalendarDays,
  CarFront,
  UserRound,
  Handshake,
} from "lucide-react";

import type { UsedCar } from "../../../types/usedCar";
import WishlistButton from "../../../components/common/WishlistButton";
import CompareButton from "../../../components/common/CompareButton";

interface UsedCarCardProps {
  car: UsedCar;
  viewMode?: "grid" | "list";
}

const PLACEHOLDER_IMAGE = "/placeholder-car.jpg";

// --------------------------------------------------
// Formatting Helpers
// --------------------------------------------------

function formatPrice(price: number): string {
  if (!Number.isFinite(price) || price < 0) {
    return "Price unavailable";
  }

  return `৳ ${price.toLocaleString("en-BD")}`;
}

function formatMileage(mileage: number): string {
  if (!Number.isFinite(mileage) || mileage < 0) {
    return "N/A";
  }

  return `${mileage.toLocaleString("en-BD")} km`;
}

function formatEngineCC(engineCC: number): string {
  if (!Number.isFinite(engineCC) || engineCC <= 0) {
    return "N/A";
  }

  return `${engineCC.toLocaleString("en-BD")} CC`;
}

function formatLocation(car: UsedCar): string {
  const details = car.locationDetails;

  const structuredParts = details
    ? [details.area, details.city, details.district, details.division]
    : [];

  const uniqueParts = structuredParts
    .filter((part): part is string => Boolean(part?.trim()))
    .filter(
      (part, index, array) =>
        array.findIndex((item) => item.toLowerCase() === part.toLowerCase()) ===
        index,
    );

  // Prefer structured location when available.
  // Otherwise use legacy location fields.
  const parts =
    uniqueParts.length > 0
      ? uniqueParts
      : [car.address || car.location].filter((part): part is string =>
          Boolean(part?.trim()),
        );

  const location = parts.join(", ");

  if (!location) return "Bangladesh";

  return /bangladesh/i.test(location) ? location : `${location}, Bangladesh`;
}

// --------------------------------------------------
// Main Component
// --------------------------------------------------

function UsedCarCard({ car, viewMode = "grid" }: UsedCarCardProps) {
  const isList = viewMode === "list";

  const imageSrc = car.images?.[0] || PLACEHOLDER_IMAGE;

  // Track the failed source instead of resetting state with an effect.
  const [failedImageSrc, setFailedImageSrc] = useState<string | null>(null);

  const imageFailed = failedImageSrc === imageSrc;

  const displayImage = imageFailed ? PLACEHOLDER_IMAGE : imageSrc;

  const location = formatLocation(car);

  const sellerName = car.sellerName?.trim() || "Private Seller";

  const sellerType =
    car.sellerType === "dealer" ? "Car Dealer" : "Individual Seller";

  // --------------------------------------------------
  // Wishlist Data
  // --------------------------------------------------

  const wishlistItem = {
    carId: car.id,
    carSlug: car.slug,
    carTitle: car.title,
    carImage: displayImage,
    price: car.price,
    brand: car.brand,
    model: car.model,
    location,
    type: "used" as const,
    addedAt: "",
  };

  // --------------------------------------------------
  // Compare Data
  // --------------------------------------------------

  const compareItem = {
    carId: car.id,
    carSlug: car.slug,
    carTitle: car.title,
    carImage: displayImage,
    brand: car.brand,
    model: car.model,
    variant: car.variant,
    price: car.price,
    manufacturingYear: car.manufacturingYear,
    fuel: car.fuel,
    transmission: car.transmission,
    engineCC: car.engineCC,
    bodyType: car.bodyType,
    location,
    type: "used" as const,
    mileage: car.mileage,
    condition: car.condition,
    negotiable: car.negotiable,
  };

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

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
          to={`/cars/${car.slug}`}
          aria-label={`View ${car.title} details`}
          className="absolute inset-0 z-0"
        >
          <img
            src={displayImage}
            alt={`${car.title} for sale`}
            loading="lazy"
            decoding="async"
            onError={() => {
              if (!imageFailed) {
                setFailedImageSrc(imageSrc);
              }
            }}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        </Link>

        {/* IMAGE OVERLAY */}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />

        {/* TOP BADGES */}

        <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
          <span className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#101214] shadow-lg">
            Used Car
          </span>

          {car.sellerVerified && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/50 px-3 py-1.5 text-[10px] font-bold text-white shadow-lg backdrop-blur-md">
              <ShieldCheck size={13} className="text-[var(--accent)]" />
              Verified Seller
            </span>
          )}
        </div>

        {/* WISHLIST */}

        <div className="absolute right-4 top-4 z-20">
          <WishlistButton item={wishlistItem} />
        </div>

        {/* MANUFACTURING YEAR */}

        <div className="absolute bottom-4 left-4 z-10">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
            <CalendarDays size={13} className="text-[var(--accent)]" />

            {Number.isFinite(car.manufacturingYear)
              ? `${car.manufacturingYear} Model`
              : "Year unavailable"}
          </span>
        </div>

        {/* CONDITION */}

        <div className="absolute bottom-4 right-4 z-10">
          <span className="rounded-lg bg-emerald-950/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
            {car.condition}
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
            {car.brand}
          </p>

          <Link to={`/cars/${car.slug}`} className="inline-block">
            <h3 className="font-heading text-xl font-extrabold leading-tight text-[var(--text)] transition-colors group-hover:text-[var(--accent)] sm:text-2xl">
              {car.title}
            </h3>
          </Link>

          <p className="mt-1.5 text-sm text-[var(--muted)]">
            {car.model} · {car.variant}
          </p>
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
          <div className="flex flex-col items-center gap-2 px-1 text-center">
            <Gauge size={19} className="text-[var(--accent)]" />

            <span className="text-xs font-semibold text-[var(--text)]">
              {formatMileage(car.mileage)}
            </span>

            <span className="text-[10px] text-[var(--muted)]">Mileage</span>
          </div>

          <div className="flex flex-col items-center gap-2 px-1 text-center">
            <Fuel size={19} className="text-[var(--accent)]" />

            <span className="text-xs font-semibold text-[var(--text)]">
              {car.fuel || "N/A"}
            </span>

            <span className="text-[10px] text-[var(--muted)]">Fuel</span>
          </div>

          <div className="flex flex-col items-center gap-2 px-1 text-center">
            <Settings2 size={19} className="text-[var(--accent)]" />

            <span className="text-xs font-semibold text-[var(--text)]">
              {car.transmission || "N/A"}
            </span>

            <span className="text-[10px] text-[var(--muted)]">Gearbox</span>
          </div>
        </div>

        {/* EXTRA LIST INFORMATION */}

        {isList && (
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={14} className="text-[var(--accent)]" />
              {Number.isFinite(car.manufacturingYear)
                ? car.manufacturingYear
                : "N/A"}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <CarFront size={14} className="text-[var(--accent)]" />
              {car.bodyType || "N/A"}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Gauge size={14} className="text-[var(--accent)]" />
              {formatEngineCC(car.engineCC)}
            </span>
          </div>
        )}

        {/* PRICE + ACTIONS */}

        <div
          className={`mt-5 ${
            isList
              ? "flex flex-col gap-4 sm:mt-auto sm:flex-row sm:items-end sm:justify-between sm:pt-6"
              : ""
          }`}
        >
          <div className="min-w-0">
            <p className="text-xs font-medium text-[var(--muted)]">
              Asking Price
            </p>

            <p className="mt-1 font-heading text-xl font-extrabold tracking-tight text-[var(--accent)] sm:text-2xl">
              {formatPrice(car.price)}
            </p>

            {car.negotiable && (
              <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                <Handshake size={12} />
                Negotiable
              </span>
            )}
          </div>

          <div
            className={`flex gap-3 ${
              isList
                ? "w-full flex-col sm:w-auto sm:flex-row sm:items-center"
                : "mt-4 flex-col"
            }`}
          >
            <Link
              to={`/cars/${car.slug}`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-xs font-bold text-[#101214] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[var(--accent)]/20"
            >
              View Details
              <ArrowUpRight size={15} />
            </Link>

            <CompareButton
              className={isList ? "w-full sm:min-w-[150px]" : "w-full"}
              item={compareItem}
            />
          </div>
        </div>

        {/* SELLER INFORMATION */}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--accent)]">
              {car.sellerType === "dealer" ? (
                <CarFront size={17} />
              ) : (
                <UserRound size={17} />
              )}
            </div>

            <div className="min-w-0">
              <p className="text-[10px] text-[var(--muted)]">Listed by</p>

              <p className="truncate text-xs font-bold text-[var(--text)]">
                {sellerName}
              </p>

              <p className="text-[10px] text-[var(--muted)]">{sellerType}</p>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p
              className={`inline-flex items-center gap-1 text-xs font-bold ${
                car.sellerVerified ? "text-emerald-600" : "text-amber-600"
              }`}
            >
              <ShieldCheck size={13} />

              {car.sellerVerified ? "Verified Seller" : "Not Verified"}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default UsedCarCard;
