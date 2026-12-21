
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Fuel,
  Gauge,
  MapPin,
  Settings2,
  ShieldCheck,
  Store,
  CheckCircle2,
  CalendarDays,
  CarFront,
  ImageOff,
} from "lucide-react";

import type { NewCar } from "../../../types/newCar";
import WishlistButton from "../../../components/common/WishlistButton";
import CompareButton from "../../../components/common/CompareButton";
import { useLanguage } from "../../../i18n/useLanguage";

interface NewCarCardProps {
  car: NewCar;
  viewMode?: "grid" | "list";
}

type AvailabilityStatus = "available" | "unverified" | "out-of-stock";

const translations = {
  en: {
    priceUnavailable: "Price unavailable",
    available: "Available Now",
    unverified: "Seller Not Verified",
    outOfStock: "Out of Stock",
    brandNew: "Brand New",
    verified: "Verified",
    model: "Model",
    imageUnavailable: "Car image unavailable",
    engine: "Engine",
    fuel: "Fuel",
    gearbox: "Gearbox",
    startingPrice: "Starting Price",
    viewDetails: "View Details",
    listedBy: "Listed by",
    inStock: "In Stock",
    bangladesh: "Bangladesh",
    warrantyUnavailable: "Warranty unavailable",
  },
  bn: {
    priceUnavailable: "দাম পাওয়া যায়নি",
    available: "এখন পাওয়া যাচ্ছে",
    unverified: "বিক্রেতা যাচাইকৃত নয়",
    outOfStock: "স্টকে নেই",
    brandNew: "একদম নতুন",
    verified: "যাচাইকৃত",
    model: "মডেল",
    imageUnavailable: "গাড়ির ছবি পাওয়া যায়নি",
    engine: "ইঞ্জিন",
    fuel: "জ্বালানি",
    gearbox: "গিয়ারবক্স",
    startingPrice: "শুরুর দাম",
    viewDetails: "বিস্তারিত দেখুন",
    listedBy: "তালিকাভুক্ত করেছেন",
    inStock: "স্টকে আছে",
    bangladesh: "বাংলাদেশ",
    warrantyUnavailable: "ওয়ারেন্টির তথ্য নেই",
  },
};

function formatPrice(price: number, locale: string, unavailable: string) {
  if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
    return unavailable;
  }

  return `৳ ${Number(price).toLocaleString(locale)}`;
}

function formatEngineCC(
  engineCC: number,
  locale: string,
  unavailable: string,
) {
  if (!Number.isFinite(Number(engineCC)) || Number(engineCC) <= 0) {
    return unavailable;
  }

  return `${Number(engineCC).toLocaleString(locale)} CC`;
}

function getAvailabilityStatus(car: NewCar): AvailabilityStatus {
  const stock = Number(car.stock);

  if (!Number.isInteger(stock) || stock <= 0) {
    return "out-of-stock";
  }

  if (!car.dealerVerified) {
    return "unverified";
  }

  return "available";
}

function NewCarCard({ car, viewMode = "grid" }: NewCarCardProps) {
  const { language } = useLanguage();

  const isBangla = language === "bn";
  const t = translations[isBangla ? "bn" : "en"];
  const locale = isBangla ? "bn-BD" : "en-BD";

  const [imageFailed, setImageFailed] = useState(false);

  const isList = viewMode === "list";
  const carImage = car.images?.[0] ?? "";

  const availability = getAvailabilityStatus(car);
  const isAvailable = availability === "available";

  const availabilityLabel: Record<AvailabilityStatus, string> = {
    available: t.available,
    unverified: t.unverified,
    "out-of-stock": t.outOfStock,
  };

  const availabilityClass: Record<AvailabilityStatus, string> = {
    available: "bg-emerald-950/80",
    unverified: "bg-amber-950/80",
    "out-of-stock": "bg-red-950/80",
  };

  const dealerStatusClass: Record<AvailabilityStatus, string> = {
    available: "text-emerald-600",
    unverified: "text-amber-600",
    "out-of-stock": "text-red-500",
  };

  const compareItem = {
    carId: car.id,
    carSlug: car.slug,
    carTitle: car.title,
    carImage,
    brand: car.brand,
    model: car.model,
    variant: car.variant,
    price: car.price,
    manufacturingYear: car.manufacturingYear,
    fuel: car.fuel,
    transmission: car.transmission,
    engineCC: car.engineCC,
    bodyType: car.bodyType,
    location: car.location,
    type: "new" as const,
  };

  const detailsPath = `/new-cars/${car.slug}`;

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
          aria-label={`View ${car.title} details`}
          className="absolute inset-0 z-0"
        >
          {carImage && !imageFailed ? (
            <img
              src={carImage}
              alt={car.title}
              loading="lazy"
              decoding="async"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full min-h-48 flex-col items-center justify-center gap-2 text-sm text-[var(--muted)]">
              <ImageOff size={34} className="opacity-50" />
              <span>{t.imageUnavailable}</span>
            </div>
          )}
        </Link>

        {/* IMAGE OVERLAY */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />

        {/* TOP BADGES */}
        <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
          <span className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-[#101214] shadow-lg">
            {t.brandNew}
          </span>

          {car.dealerVerified && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/50 px-3 py-1.5 text-[10px] font-bold text-white shadow-lg backdrop-blur-md">
              <ShieldCheck size={13} className="text-[var(--accent)]" />
              {t.verified}
            </span>
          )}
        </div>

        {/* WISHLIST */}
        <div className="absolute right-4 top-4 z-20">
          <WishlistButton
            item={{
              carId: car.id,
              carSlug: car.slug,
              carTitle: car.title,
              carImage,
              price: car.price,
              brand: car.brand,
              model: car.model,
              location: car.location,
              type: "new",
              addedAt: "",
            }}
          />
        </div>

        {/* MODEL YEAR */}
        <div className="absolute bottom-4 left-4 z-10">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
            <CheckCircle2 size={13} className="text-[var(--accent)]" />
            {car.modelYear} {t.model}
          </span>
        </div>

        {/* AVAILABILITY */}
        <div className="absolute bottom-4 right-4 z-10">
          <span
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md ${availabilityClass[availability]}`}
          >
            {availabilityLabel[availability]}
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

          <Link to={detailsPath} className="inline-block">
            <h3 className="font-heading text-xl font-extrabold leading-tight text-[var(--text)] transition-colors group-hover:text-[var(--accent)] sm:text-2xl">
              {car.title}
            </h3>
          </Link>

          <p className="mt-1.5 text-sm text-[var(--muted)]">
            {car.variant}
          </p>
        </div>

        {/* LOCATION */}
        <div className="mt-4 flex items-center gap-2 text-xs text-[var(--muted)]">
          <MapPin size={15} className="shrink-0 text-[var(--accent)]" />
          <span className="truncate">
            {car.location}, {t.bangladesh}
          </span>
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
              {formatEngineCC(
                car.engineCC,
                locale,
                t.priceUnavailable,
              )}
            </span>

            <span className="text-[10px] text-[var(--muted)]">
              {t.engine}
            </span>
          </div>

          <div className="flex flex-col items-center gap-2 px-1 text-center">
            <Fuel size={19} className="text-[var(--accent)]" />

            <span className="text-xs font-semibold text-[var(--text)]">
              {car.fuel}
            </span>

            <span className="text-[10px] text-[var(--muted)]">
              {t.fuel}
            </span>
          </div>

          <div className="flex flex-col items-center gap-2 px-1 text-center">
            <Settings2 size={19} className="text-[var(--accent)]" />

            <span className="text-xs font-semibold text-[var(--text)]">
              {car.transmission}
            </span>

            <span className="text-[10px] text-[var(--muted)]">
              {t.gearbox}
            </span>
          </div>
        </div>

        {/* EXTRA LIST INFORMATION */}
        {isList && (
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={14} className="text-[var(--accent)]" />
              {car.manufacturingYear}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <CarFront size={14} className="text-[var(--accent)]" />
              {car.bodyType}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-[var(--accent)]" />
              {car.warranty || t.warrantyUnavailable}
            </span>
          </div>
        )}

        {/* PRICE + ACTION BUTTONS */}
        <div
          className={`mt-5 ${
            isList
              ? "flex flex-col gap-4 sm:mt-auto sm:flex-row sm:items-end sm:justify-between sm:pt-6"
              : ""
          }`}
        >
          {/* PRICE */}
          <div className="min-w-0">
            <p className="text-xs font-medium text-[var(--muted)]">
              {t.startingPrice}
            </p>

            <p className="mt-1 font-heading text-xl font-extrabold tracking-tight text-[var(--accent)] sm:text-2xl">
              {formatPrice(car.price, locale, t.priceUnavailable)}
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
              {t.viewDetails}
              <ArrowUpRight size={15} />
            </Link>

            <CompareButton
              className={isList ? "w-full sm:min-w-[150px]" : "w-full"}
              item={compareItem}
            />
          </div>
        </div>

        {/* DEALER INFORMATION */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--accent)]">
              <Store size={17} />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] text-[var(--muted)]">
                {t.listedBy}
              </p>

              <p className="truncate text-xs font-bold text-[var(--text)]">
                {car.dealerName || "AutoNest"}
              </p>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p
              className={`text-xs font-bold ${dealerStatusClass[availability]}`}
            >
              {isAvailable
                ? `${Number(car.stock).toLocaleString(locale)} ${t.inStock}`
                : availabilityLabel[availability]}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default NewCarCard;