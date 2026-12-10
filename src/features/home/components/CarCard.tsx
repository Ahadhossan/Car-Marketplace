import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Fuel,
  Gauge,
  MapPin,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

import type { UsedCar } from "../../../types/usedCar";
import WishlistButton from "../../../components/common/WishlistButton";
import CompareButton from "../../../components/common/CompareButton";

interface CarCardProps {
  car: UsedCar;
}

const PLACEHOLDER_IMAGE = "/placeholder-car.jpg";

function formatPrice(price: number) {
  return `৳ ${price.toLocaleString("en-BD")}`;
}

function formatLocation(car: UsedCar) {
  const locationDetails = car.locationDetails;

  const parts = locationDetails
    ? [
        locationDetails.area,
        locationDetails.city,
        locationDetails.district,
        locationDetails.division,
      ]
    : [car.address || car.location];

  const uniqueParts = parts
    .filter((part): part is string => Boolean(part?.trim()))
    .filter(
      (part, index, array) =>
        array.findIndex((item) => item.toLowerCase() === part.toLowerCase()) ===
        index,
    );

  const location = uniqueParts.join(", ");

  if (!location) return "Bangladesh";

  return /bangladesh/i.test(location) ? location : `${location}, Bangladesh`;
}

function CarCard({ car }: CarCardProps) {
  const imageSrc = car.images?.[0] || PLACEHOLDER_IMAGE;
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageSrc]);

  const displayImage = imageFailed ? PLACEHOLDER_IMAGE : imageSrc;

  const location = formatLocation(car);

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
    <article className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Car Image */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-secondary)]">
        <Link
          to={`/cars/${car.slug}`}
          aria-label={`View details of ${car.title}`}
          className="absolute inset-0"
        >
          <img
            src={displayImage}
            alt={`${car.title} for sale`}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
          <span className="rounded-lg bg-[var(--background)]/90 px-3 py-1.5 text-xs font-semibold text-[var(--text)] backdrop-blur">
            {car.condition}
          </span>

          {car.sellerVerified && (
            <span className="flex items-center gap-1 rounded-lg bg-emerald-500/90 px-3 py-1.5 text-xs font-semibold text-white">
              <ShieldCheck size={13} />
              Verified Seller
            </span>
          )}
        </div>

        {/* Wishlist */}
        <div className="absolute right-4 top-4 z-10">
          <WishlistButton item={wishlistItem} />
        </div>

        {/* Manufacturing Year */}
        <span className="absolute bottom-4 right-4 rounded-lg bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
          {car.manufacturingYear.toLocaleString("en-BD")}
        </span>
      </div>

      {/* Car Information */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="break-words font-heading text-lg font-bold text-[var(--text)]">
              {car.title}
            </h3>

            <p className="mt-1 text-sm text-[var(--muted)]">
              {car.brand} · {car.model} · {car.variant}
            </p>
          </div>

          <ArrowUpRight
            size={20}
            aria-hidden="true"
            className="shrink-0 text-[var(--muted)] transition group-hover:text-[var(--accent)]"
          />
        </div>

        {/* Location */}
        <div className="my-4 flex items-start gap-1.5 text-sm text-[var(--muted)]">
          <MapPin size={15} className="mt-0.5 shrink-0" />
          <span>{location}</span>
        </div>

        {/* Specifications */}
        <div className="grid grid-cols-3 gap-2 border-y border-[var(--border)] py-4">
          <div className="flex min-w-0 flex-col items-center gap-1 text-center">
            <Gauge size={17} className="text-[var(--accent)]" />
            <span className="text-xs text-[var(--muted)]">
              {car.mileage.toLocaleString("en-BD")} km
            </span>
          </div>

          <div className="flex min-w-0 flex-col items-center gap-1 text-center">
            <Fuel size={17} className="text-[var(--accent)]" />
            <span className="text-xs text-[var(--muted)]">{car.fuel}</span>
          </div>

          <div className="flex min-w-0 flex-col items-center gap-1 text-center">
            <Settings2 size={17} className="text-[var(--accent)]" />
            <span className="text-xs text-[var(--muted)]">
              {car.transmission}
            </span>
          </div>
        </div>

        {/* Seller Information */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-xs text-[var(--muted)]">
            {car.sellerType === "dealer" ? "Dealer" : "Individual Seller"}
          </span>

          {car.negotiable && (
            <span className="text-xs font-medium text-[var(--accent)]">
              Negotiable
            </span>
          )}
        </div>

        {/* Price and Details */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-[var(--muted)]">Asking Price</p>

            <p className="mt-1 break-words font-heading text-xl font-extrabold text-[var(--accent)]">
              {formatPrice(car.price)}
            </p>
          </div>

          <Link
            to={`/cars/${car.slug}`}
            className="flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            View Details
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {/* Compare */}
        <div className="mt-4 border-t border-[var(--border)] pt-4">
          <CompareButton className="w-full" item={compareItem} />
        </div>
      </div>
    </article>
  );
}

export default CarCard;
