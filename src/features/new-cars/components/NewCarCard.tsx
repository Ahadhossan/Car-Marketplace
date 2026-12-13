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
} from "lucide-react";

import type { NewCar } from "../../../types/newCar";
import WishlistButton from "../../../components/common/WishlistButton";
import CompareButton from "../../../components/common/CompareButton";

interface NewCarCardProps {
  car: NewCar;
  viewMode?: "grid" | "list";
}

type AvailabilityStatus = "available" | "unverified" | "out-of-stock";

function formatPrice(price: number): string {
  if (!Number.isFinite(price) || price < 0) {
    return "Price unavailable";
  }

  return `৳ ${price.toLocaleString("en-BD")}`;
}

function formatEngineCC(engineCC: number): string {
  if (!Number.isFinite(engineCC) || engineCC <= 0) {
    return "N/A";
  }

  return `${engineCC.toLocaleString("en-BD")} CC`;
}

function getAvailabilityStatus(car: NewCar): AvailabilityStatus {
  const hasStock =
    Number.isFinite(car.stock) && Number.isInteger(car.stock) && car.stock > 0;

  if (!hasStock) {
    return "out-of-stock";
  }

  if (!car.dealerVerified) {
    return "unverified";
  }

  return "available";
}

function NewCarCard({ car, viewMode = "grid" }: NewCarCardProps) {
  const isList = viewMode === "list";
  const carImage = car.images?.[0] ?? "";

  const availability = getAvailabilityStatus(car);
  const isAvailable = availability === "available";

  const availabilityLabel: Record<AvailabilityStatus, string> = {
    available: "Available Now",
    unverified: "Seller Not Verified",
    "out-of-stock": "Out of Stock",
  };

  const availabilityClass: Record<AvailabilityStatus, string> = {
    available: "bg-emerald-950/70",
    unverified: "bg-amber-950/80",
    "out-of-stock": "bg-red-950/70",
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
          to={`/new-cars/${car.slug}`}
          aria-label={`View ${car.title} details`}
          className="absolute inset-0 z-0"
        >
          {carImage ? (
            <img
              src={carImage}
              alt={car.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full min-h-48 items-center justify-center text-sm text-[var(--muted)]">
              <div className="text-center">
                <CarFront size={34} className="mx-auto mb-2 opacity-50" />
                Car image unavailable
              </div>
            </div>
          )}
        </Link>

        {/* IMAGE OVERLAY */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />

        {/* TOP BADGES */}
        <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
          <span className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#101214] shadow-lg">
            Brand New
          </span>

          {car.dealerVerified && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/50 px-3 py-1.5 text-[10px] font-bold text-white shadow-lg backdrop-blur-md">
              <ShieldCheck size={13} className="text-[var(--accent)]" />
              Verified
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
            {car.modelYear} Model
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

          <Link to={`/new-cars/${car.slug}`} className="inline-block">
            <h3 className="font-heading text-xl font-extrabold leading-tight text-[var(--text)] transition-colors group-hover:text-[var(--accent)] sm:text-2xl">
              {car.title}
            </h3>
          </Link>

          <p className="mt-1.5 text-sm text-[var(--muted)]">{car.variant}</p>
        </div>

        {/* LOCATION */}
        <div className="mt-4 flex items-center gap-2 text-xs text-[var(--muted)]">
          <MapPin size={15} className="shrink-0 text-[var(--accent)]" />
          <span className="truncate">{car.location}, Bangladesh</span>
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
              {formatEngineCC(car.engineCC)}
            </span>
            <span className="text-[10px] text-[var(--muted)]">Engine</span>
          </div>

          <div className="flex flex-col items-center gap-2 px-1 text-center">
            <Fuel size={19} className="text-[var(--accent)]" />
            <span className="text-xs font-semibold text-[var(--text)]">
              {car.fuel}
            </span>
            <span className="text-[10px] text-[var(--muted)]">Fuel</span>
          </div>

          <div className="flex flex-col items-center gap-2 px-1 text-center">
            <Settings2 size={19} className="text-[var(--accent)]" />
            <span className="text-xs font-semibold text-[var(--text)]">
              {car.transmission}
            </span>
            <span className="text-[10px] text-[var(--muted)]">Gearbox</span>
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
              {car.warranty}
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
              Starting Price
            </p>

            <p className="mt-1 font-heading text-xl font-extrabold tracking-tight text-[var(--accent)] sm:text-2xl">
              {formatPrice(car.price)}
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
              to={`/new-cars/${car.slug}`}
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

        {/* DEALER INFORMATION */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--accent)]">
              <Store size={17} />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] text-[var(--muted)]">Listed by</p>

              <p className="truncate text-xs font-bold text-[var(--text)]">
                {car.dealerName}
              </p>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p
              className={`text-xs font-bold ${dealerStatusClass[availability]}`}
            >
              {isAvailable
                ? `${car.stock} In Stock`
                : availabilityLabel[availability]}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default NewCarCard;
