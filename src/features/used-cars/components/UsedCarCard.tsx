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
  ImageOff,
} from "lucide-react";

import type { UsedCar } from "../../../types/usedCar";
import { useLanguage } from "../../../i18n/useLanguage";
import WishlistButton from "../../../components/common/WishlistButton";
import CompareButton from "../../../components/common/CompareButton";

interface UsedCarCardProps {
  car: UsedCar;
  viewMode?: "grid" | "list";
}

const PLACEHOLDER_IMAGE = "/placeholder-car.jpg";

function UsedCarCard({ car, viewMode = "grid" }: UsedCarCardProps) {
  const { language } = useLanguage();
  const isBn = language === "bn";
  const isList = viewMode === "list";

  const [failedImageSrc, setFailedImageSrc] = useState<string | null>(null);

  const text = {
    usedCar: isBn ? "ব্যবহৃত গাড়ি" : "Used Car",
    verifiedSeller: isBn ? "যাচাইকৃত বিক্রেতা" : "Verified Seller",
    notVerified: isBn ? "যাচাই করা হয়নি" : "Not Verified",
    yearUnavailable: isBn ? "বছর পাওয়া যায়নি" : "Year unavailable",
    model: isBn ? "মডেল" : "Model",
    mileage: isBn ? "চালিত দূরত্ব" : "Mileage",
    fuel: isBn ? "জ্বালানি" : "Fuel",
    gearbox: isBn ? "গিয়ারবক্স" : "Gearbox",
    askingPrice: isBn ? "চাহিদাকৃত মূল্য" : "Asking Price",
    priceUnavailable: isBn ? "মূল্য পাওয়া যায়নি" : "Price unavailable",
    negotiable: isBn ? "আলোচনা সাপেক্ষে" : "Negotiable",
    viewDetails: isBn ? "বিস্তারিত দেখুন" : "View Details",
    listedBy: isBn ? "বিক্রেতা" : "Listed by",
    privateSeller: isBn ? "ব্যক্তিগত বিক্রেতা" : "Private Seller",
    carDealer: isBn ? "গাড়ির ডিলার" : "Car Dealer",
    individualSeller: isBn ? "ব্যক্তিগত বিক্রেতা" : "Individual Seller",
    unavailable: isBn ? "পাওয়া যায়নি" : "N/A",
    bangladesh: isBn ? "বাংলাদেশ" : "Bangladesh",
    km: isBn ? "কিমি" : "km",
    cc: isBn ? "সিসি" : "CC",
    imageUnavailable: isBn ? "ছবি পাওয়া যায়নি" : "Image unavailable",
    detailsAria: isBn
      ? `${car.title} গাড়ির বিস্তারিত দেখুন`
      : `View ${car.title} details`,
    forSale: isBn ? "বিক্রয়ের জন্য" : "for sale",
  };

  const locale = isBn ? "bn-BD" : "en-BD";

  const formatNumber = (value: number): string => value.toLocaleString(locale);

  const formatPrice = (price: number): string => {
    if (!Number.isFinite(price) || price <= 0) {
      return text.priceUnavailable;
    }

    return `৳ ${formatNumber(price)}`;
  };

  const formatMileage = (mileage: number): string => {
    if (!Number.isFinite(mileage) || mileage < 0) {
      return text.unavailable;
    }

    return `${formatNumber(mileage)} ${text.km}`;
  };

  const formatEngineCC = (engineCC: number): string => {
    if (!Number.isFinite(engineCC) || engineCC <= 0) {
      return text.unavailable;
    }

    return `${formatNumber(engineCC)} ${text.cc}`;
  };

  const translateCondition = (condition: string): string => {
    if (!isBn) return condition;

    const translations: Record<string, string> = {
      excellent: "চমৎকার",
      "like new": "নতুনের মতো",
      good: "ভালো",
      fair: "মোটামুটি",
      "brand new": "একদম নতুন",
      used: "ব্যবহৃত",
    };

    return translations[condition.trim().toLowerCase()] || condition;
  };

  const translateFuel = (fuel: string): string => {
    if (!isBn) return fuel;

    const translations: Record<string, string> = {
      petrol: "পেট্রোল",
      gasoline: "পেট্রোল",
      diesel: "ডিজেল",
      octane: "অকটেন",
      cng: "সিএনজি",
      lpg: "এলপিজি",
      electric: "ইলেকট্রিক",
      hybrid: "হাইব্রিড",
    };

    return translations[fuel.trim().toLowerCase()] || fuel;
  };

  const translateTransmission = (transmission: string): string => {
    if (!isBn) return transmission;

    const translations: Record<string, string> = {
      automatic: "অটোমেটিক",
      manual: "ম্যানুয়াল",
      cvt: "সিভিটি",
      amt: "এএমটি",
      dct: "ডিসিটি",
    };

    return translations[transmission.trim().toLowerCase()] || transmission;
  };

  const formatLocation = (usedCar: UsedCar): string => {
    const details = usedCar.locationDetails;

    const structuredParts = details
      ? [details.area, details.city, details.district, details.division]
      : [];

    const uniqueParts = structuredParts
      .filter((part): part is string => Boolean(part?.trim()))
      .filter(
        (part, index, array) =>
          array.findIndex(
            (item) => item.toLowerCase() === part.toLowerCase(),
          ) === index,
      );

    const parts =
      uniqueParts.length > 0
        ? uniqueParts
        : [usedCar.address || usedCar.location].filter((part): part is string =>
            Boolean(part?.trim()),
          );

    const location = parts.join(", ");

    if (!location) return text.bangladesh;

    return /bangladesh/i.test(location)
      ? location
      : `${location}, ${text.bangladesh}`;
  };

  const imageSrc = car.images?.[0] || PLACEHOLDER_IMAGE;
  const imageFailed = failedImageSrc === imageSrc;
  const displayImage = imageFailed ? PLACEHOLDER_IMAGE : imageSrc;

  const location = formatLocation(car);
  const sellerName = car.sellerName?.trim() || text.privateSeller;

  const sellerType =
    car.sellerType === "dealer" ? text.carDealer : text.individualSeller;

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
          aria-label={text.detailsAria}
          className="absolute inset-0 z-0"
        >
          {imageFailed ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--muted)]">
              <ImageOff size={34} />
              <span className="text-xs">{text.imageUnavailable}</span>
            </div>
          ) : (
            <img
              src={displayImage}
              alt={`${car.title} ${text.forSale}`}
              loading="lazy"
              decoding="async"
              onError={() => {
                if (!imageFailed) {
                  setFailedImageSrc(imageSrc);
                }
              }}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />

        {/* TOP BADGES */}

        <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
          <span className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#101214] shadow-lg">
            {text.usedCar}
          </span>

          {car.sellerVerified && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/50 px-3 py-1.5 text-[10px] font-bold text-white shadow-lg backdrop-blur-md">
              <ShieldCheck size={13} className="text-[var(--accent)]" />
              {text.verifiedSeller}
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
              ? `${formatNumber(car.manufacturingYear)} ${text.model}`
              : text.yearUnavailable}
          </span>
        </div>

        {/* CONDITION */}

        <div className="absolute bottom-4 right-4 z-10">
          <span className="rounded-lg bg-emerald-950/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
            {translateCondition(car.condition)}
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

            <span className="text-[10px] text-[var(--muted)]">
              {text.mileage}
            </span>
          </div>

          <div className="flex flex-col items-center gap-2 px-1 text-center">
            <Fuel size={19} className="text-[var(--accent)]" />

            <span className="text-xs font-semibold text-[var(--text)]">
              {car.fuel ? translateFuel(car.fuel) : text.unavailable}
            </span>

            <span className="text-[10px] text-[var(--muted)]">{text.fuel}</span>
          </div>

          <div className="flex flex-col items-center gap-2 px-1 text-center">
            <Settings2 size={19} className="text-[var(--accent)]" />

            <span className="text-xs font-semibold text-[var(--text)]">
              {car.transmission
                ? translateTransmission(car.transmission)
                : text.unavailable}
            </span>

            <span className="text-[10px] text-[var(--muted)]">
              {text.gearbox}
            </span>
          </div>
        </div>

        {/* EXTRA LIST INFORMATION */}

        {isList && (
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={14} className="text-[var(--accent)]" />
              {Number.isFinite(car.manufacturingYear)
                ? formatNumber(car.manufacturingYear)
                : text.unavailable}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <CarFront size={14} className="text-[var(--accent)]" />
              {car.bodyType || text.unavailable}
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
              {text.askingPrice}
            </p>

            <p className="mt-1 font-heading text-xl font-extrabold tracking-tight text-[var(--accent)] sm:text-2xl">
              {formatPrice(car.price)}
            </p>

            {car.negotiable && (
              <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                <Handshake size={12} />
                {text.negotiable}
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
              {text.viewDetails}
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
              <p className="text-[10px] text-[var(--muted)]">{text.listedBy}</p>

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

              {car.sellerVerified ? text.verifiedSeller : text.notVerified}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default UsedCarCard;
