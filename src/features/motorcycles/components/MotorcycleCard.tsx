import { Link } from "react-router-dom";
import {
  Bike,
  CalendarDays,
  CheckCircle2,
  Gauge,
  MapPin,
  Settings2,
  Zap,
} from "lucide-react";
import type { Motorcycle } from "../../../types/motorcycle";

interface MotorcycleCardProps {
  motorcycle: Motorcycle;
  viewMode?: "grid" | "list";
  onWishlistToggle?: (motorcycle: Motorcycle) => void;
  onCompareToggle?: (motorcycle: Motorcycle) => void;
  isWishlisted?: boolean;
  isCompared?: boolean;
}

const formatPrice = (price: number) => `৳${price.toLocaleString("en-BD")}`;

const formatMileage = (mileage?: number) => {
  if (mileage === undefined || mileage === null) return "N/A";
  return `${mileage.toLocaleString("en-BD")} km`;
};

const getLocation = (motorcycle: Motorcycle) => {
  const details = motorcycle.locationDetails;

  if (details) {
    const parts = [details.area, details.city, details.district].filter(
      Boolean,
    );

    if (parts.length) return parts.join(", ");
  }

  return motorcycle.location || "Location not specified";
};

const getDetailsPath = (motorcycle: Motorcycle) =>
  motorcycle.listingType === "new"
    ? `/new-motorcycles/${motorcycle.slug}`
    : `/motorcycles/${motorcycle.slug}`;

const getAvailabilityLabel = (status: Motorcycle["status"]) => {
  switch (status) {
    case "available":
      return "Available";
    case "out-of-stock":
      return "Out of Stock";
    case "sold":
      return "Sold";
    default:
      return "Unavailable";
  }
};

const MotorcycleCard = ({
  motorcycle,
  viewMode = "grid",
  onWishlistToggle,
  onCompareToggle,
  isWishlisted = false,
  isCompared = false,
}: MotorcycleCardProps) => {
  const isList = viewMode === "list";
  const isElectric = motorcycle.fuel === "Electric";
  const isNew = motorcycle.listingType === "new";

  const detailsPath = getDetailsPath(motorcycle);
  const location = getLocation(motorcycle);

  const image = motorcycle.images?.find((item) => Boolean(item?.trim())) || "";

  const isAvailable = motorcycle.status === "available";

  // Prefer the explicit verification status.
  // Keep the legacy boolean for older saved records.
  const isVerified =
    motorcycle.sellerVerificationStatus !== undefined
      ? motorcycle.sellerVerificationStatus === "verified"
      : motorcycle.sellerVerified;

  const sellerVerificationLabel =
    motorcycle.sellerVerificationStatus === "pending"
      ? "Verification Pending"
      : motorcycle.sellerVerificationStatus === "rejected"
        ? "Not Verified"
        : motorcycle.sellerVerificationStatus === "suspended"
          ? "Verification Suspended"
          : "Verified Seller";

  return (
    <article
      className={`group overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-gray-700 dark:bg-gray-900 ${
        isList ? "flex flex-col sm:flex-row" : "flex flex-col"
      }`}
    >
      {/* Image */}
      <div
        className={`relative overflow-hidden bg-gray-100 dark:bg-gray-800 ${
          isList
            ? "aspect-[16/10] sm:aspect-auto sm:w-2/5"
            : "aspect-[16/10] w-full"
        }`}
      >
        <Link
          to={detailsPath}
          aria-label={`View ${motorcycle.title}`}
          className="block h-full w-full"
        >
          {image ? (
            <img
              src={image}
              alt={motorcycle.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full min-h-48 items-center justify-center text-gray-400">
              <Bike size={64} strokeWidth={1.2} />
            </div>
          )}
        </Link>

        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isNew ? "bg-emerald-600 text-white" : "bg-blue-600 text-white"
            }`}
          >
            {isNew ? "New Motorcycle" : "Used Motorcycle"}
          </span>

          {isVerified && (
            <span
              title={sellerVerificationLabel}
              className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 shadow-sm"
            >
              <CheckCircle2 size={13} />
              Verified Seller
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3 flex flex-col gap-2">
          {onWishlistToggle && (
            <button
              type="button"
              onClick={() => onWishlistToggle(motorcycle)}
              aria-label={
                isWishlisted ? "Remove from wishlist" : "Add to wishlist"
              }
              aria-pressed={isWishlisted}
              className={`flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition ${
                isWishlisted
                  ? "bg-red-500 text-white"
                  : "bg-white text-gray-700 hover:bg-red-50 hover:text-red-500"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill={isWishlisted ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
              </svg>
            </button>
          )}
        </div>

        <span className="absolute bottom-3 right-3 rounded-lg bg-black/70 px-3 py-1 text-xs font-medium text-white">
          {motorcycle.manufacturingYear}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
            {motorcycle.brand}
          </p>

          <Link
            to={detailsPath}
            className="line-clamp-2 text-lg font-bold text-gray-900 transition hover:text-emerald-600 dark:text-white"
          >
            {motorcycle.title}
          </Link>

          {motorcycle.variant && (
            <p className="mt-1 text-sm text-gray-500">{motorcycle.variant}</p>
          )}
        </div>

        {/* Technical specifications */}
        <div className="my-3 grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-800 sm:grid-cols-3">
          {/* Engine / Motor */}
          <div className="flex items-center gap-2">
            {isElectric ? (
              <Zap size={17} className="shrink-0 text-emerald-600" />
            ) : (
              <Gauge size={17} className="shrink-0 text-emerald-600" />
            )}

            <div className="min-w-0">
              <p className="text-[11px] text-gray-500">
                {isElectric ? "Motor Power" : "Engine"}
              </p>

              <p className="truncate text-sm font-semibold text-gray-800 dark:text-gray-200">
                {isElectric
                  ? motorcycle.motorPowerKW != null
                    ? `${motorcycle.motorPowerKW} kW`
                    : "N/A"
                  : motorcycle.engineCC != null
                    ? `${motorcycle.engineCC} CC`
                    : "N/A"}
              </p>
            </div>
          </div>

          {/* Transmission */}
          <div className="flex items-center gap-2">
            <Settings2 size={17} className="shrink-0 text-emerald-600" />

            <div className="min-w-0">
              <p className="text-[11px] text-gray-500">Transmission</p>
              <p className="truncate text-sm font-semibold text-gray-800 dark:text-gray-200">
                {motorcycle.transmission}
              </p>
            </div>
          </div>

          {/* Year */}
          <div className="flex items-center gap-2">
            <CalendarDays size={17} className="shrink-0 text-emerald-600" />

            <div className="min-w-0">
              <p className="text-[11px] text-gray-500">
                {isNew ? "Model Year" : "Registration"}
              </p>

              <p className="truncate text-sm font-semibold text-gray-800 dark:text-gray-200">
                {isNew
                  ? motorcycle.manufacturingYear
                  : motorcycle.registrationYear || "N/A"}
              </p>
            </div>
          </div>

          {/* Used motorcycle mileage */}
          {!isNew && (
            <div className="flex items-center gap-2">
              <Gauge size={17} className="shrink-0 text-emerald-600" />

              <div className="min-w-0">
                <p className="text-[11px] text-gray-500">Mileage</p>
                <p className="truncate text-sm font-semibold text-gray-800 dark:text-gray-200">
                  {formatMileage(motorcycle.mileage)}
                </p>
              </div>
            </div>
          )}

          {/* Electric specifications */}
          {isElectric && (
            <>
              <div className="flex items-center gap-2">
                <Zap size={17} className="shrink-0 text-emerald-600" />

                <div className="min-w-0">
                  <p className="text-[11px] text-gray-500">Battery</p>
                  <p className="truncate text-sm font-semibold text-gray-800 dark:text-gray-200">
                    {motorcycle.batteryCapacityKWh != null
                      ? `${motorcycle.batteryCapacityKWh} kWh`
                      : "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Gauge size={17} className="shrink-0 text-emerald-600" />

                <div className="min-w-0">
                  <p className="text-[11px] text-gray-500">Range</p>
                  <p className="truncate text-sm font-semibold text-gray-800 dark:text-gray-200">
                    {motorcycle.rangeKm != null
                      ? `${motorcycle.rangeKm} km`
                      : "N/A"}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Condition and fuel */}
        <div className="mb-3 flex flex-wrap gap-2">
          <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            {motorcycle.fuel}
          </span>

          {!isNew && motorcycle.condition && (
            <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
              {motorcycle.condition}
            </span>
          )}

          {motorcycle.negotiable && (
            <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
              Negotiable
            </span>
          )}
        </div>

        {/* Location and availability */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="flex min-w-0 items-center gap-1 text-gray-500">
            <MapPin size={14} className="shrink-0" />
            <span className="truncate">{location}</span>
          </span>

          <span
            className={`rounded-full px-2.5 py-1 font-semibold ${
              isAvailable
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400"
                : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
            }`}
          >
            {getAvailabilityLabel(motorcycle.status)}
          </span>
        </div>

        {/* Seller and price */}
        <div className="mt-auto border-t border-gray-100 pt-3 dark:border-gray-700">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs text-gray-500">Price</p>
              <p className="text-xl font-bold text-emerald-600">
                {formatPrice(motorcycle.price)}
              </p>
            </div>

            <p className="max-w-[45%] truncate text-right text-xs text-gray-500">
              {motorcycle.sellerName}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              to={detailsPath}
              className="flex flex-1 items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              View Details
            </Link>

            {onCompareToggle && (
              <button
                type="button"
                onClick={() => onCompareToggle(motorcycle)}
                aria-pressed={isCompared}
                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                  isCompared
                    ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400"
                    : "border-gray-300 text-gray-700 hover:border-emerald-600 hover:text-emerald-600 dark:border-gray-600 dark:text-gray-300"
                }`}
              >
                {isCompared ? "Compared" : "Compare"}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export default MotorcycleCard;
