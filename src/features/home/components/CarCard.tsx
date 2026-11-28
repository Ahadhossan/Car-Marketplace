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

function formatPrice(price: number) {
  return `৳ ${price.toLocaleString("en-BD")}`;
}

function CarCard({ car }: CarCardProps) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Car Image */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-secondary)]">
        <Link to={`/cars/${car.slug}`} className="absolute inset-0">
          <img
            src={car.images[0] || "/placeholder-car.jpg"}
            alt={car.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="rounded-lg bg-[var(--background)]/90 px-3 py-1.5 text-xs font-semibold text-[var(--text)] backdrop-blur">
            {car.condition}
          </span>

          {car.sellerVerified && (
            <span className="flex items-center gap-1 rounded-lg bg-emerald-500/90 px-3 py-1.5 text-xs font-semibold text-white">
              <ShieldCheck size={13} />
              Verified
            </span>
          )}
        </div>

        {/* Wishlist */}
        <div className="absolute right-4 top-4 z-10">
          <WishlistButton
            item={{
              carId: car.id,
              carSlug: car.slug,
              carTitle: car.title,
              carImage: car.images[0] || "/placeholder-car.jpg",
              price: car.price,
              brand: car.brand,
              model: car.model,
              location: car.location,
              type: "used",
              addedAt: "",
            }}
          />
        </div>

        <span className="absolute bottom-4 right-4 rounded-lg bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
          {car.manufacturingYear}
        </span>
      </div>

      {/* Car Information */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-bold text-[var(--text)]">
              {car.title}
            </h3>

            <p className="mt-1 text-sm text-[var(--muted)]">
              {car.brand} · {car.model} · {car.variant}
            </p>
          </div>

          <ArrowUpRight
            size={20}
            className="shrink-0 text-[var(--muted)] transition group-hover:text-[var(--accent)]"
          />
        </div>

        {/* Location */}
        <div className="my-4 flex items-center gap-1.5 text-sm text-[var(--muted)]">
          <MapPin size={15} />
          {car.location}, Bangladesh
        </div>

        {/* Specifications */}
        <div className="grid grid-cols-3 gap-2 border-y border-[var(--border)] py-4">
          <div className="flex flex-col items-center gap-1 text-center">
            <Gauge size={17} className="text-[var(--accent)]" />
            <span className="text-xs text-[var(--muted)]">
              {car.mileage.toLocaleString("en-BD")} km
            </span>
          </div>

          <div className="flex flex-col items-center gap-1 text-center">
            <Fuel size={17} className="text-[var(--accent)]" />
            <span className="text-xs text-[var(--muted)]">{car.fuel}</span>
          </div>

          <div className="flex flex-col items-center gap-1 text-center">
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
        <div className="mt-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[var(--muted)]">Asking Price</p>

            <p className="mt-1 font-heading text-xl font-extrabold text-[var(--accent)]">
              {formatPrice(car.price)}
            </p>
          </div>

          <Link
            to={`/cars/${car.slug}`}
            className="flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            View Details
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {/* Compare */}
        <div className="mt-4 border-t border-[var(--border)] pt-4">
          <CompareButton
            className="w-full"
            item={{
              carId: car.id,
              carSlug: car.slug,
              carTitle: car.title,
              carImage: car.images[0] || "/placeholder-car.jpg",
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
              type: "used",
              mileage: car.mileage,
              condition: car.condition,
              negotiable: car.negotiable,
            }}
          />
        </div>
      </div>
    </article>
  );
}

export default CarCard;
