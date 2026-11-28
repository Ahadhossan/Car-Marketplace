import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Fuel,
  Gauge,
  MapPin,
  Settings2,
  ShieldCheck,
} from "lucide-react";

import type { NewCar } from "../../../types/newCar";
import WishlistButton from "../../../components/common/WishlistButton";
import CompareButton from "../../../components/common/CompareButton";

interface NewCarCardProps {
  car: NewCar;
}

function formatPrice(price: number) {
  return `৳ ${price.toLocaleString("en-BD")}`;
}

function NewCarCard({ car }: NewCarCardProps) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-secondary)]">
        <Link to={`/new-cars/${car.slug}`} className="absolute inset-0">
          <img
            src={car.images[0]}
            alt={car.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-4 top-4 flex gap-2">
          <span className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent-foreground)]">
            BRAND NEW
          </span>

          {car.dealerVerified && (
            <span className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white">
              <ShieldCheck size={13} />
              Verified Dealer
            </span>
          )}
        </div>

        <div className="absolute right-4 top-4">
          <WishlistButton
            item={{
              carId: car.id,
              carSlug: car.slug,
              carTitle: car.title,
              carImage: car.images[0],
              price: car.price,
              brand: car.brand,
              model: car.model,
              location: car.location,
              type: "new",
              addedAt: "",
            }}
          />
        </div>

        <span className="absolute bottom-4 right-4 rounded-lg bg-black/65 px-3 py-1.5 text-xs text-white backdrop-blur">
          {car.modelYear}
        </span>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-heading text-lg font-bold text-[var(--text)]">
              {car.title}
            </h3>
            <p className="mt-1 text-sm text-[var(--muted)]">{car.variant}</p>
          </div>

          <ArrowUpRight
            size={20}
            className="shrink-0 text-[var(--muted)] transition group-hover:text-[var(--accent)]"
          />
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm text-[var(--muted)]">
          <MapPin size={15} />
          {car.location}, Bangladesh
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 border-y border-[var(--border)] py-4">
          <div className="flex flex-col items-center gap-1 text-center">
            <Gauge size={17} className="text-[var(--accent)]" />
            <span className="text-xs text-[var(--muted)]">
              {car.engineCC.toLocaleString("en-BD")} CC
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

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-[var(--muted)]">Starting Price</p>
            <p className="mt-1 font-heading text-xl font-extrabold text-[var(--accent)]">
              {formatPrice(car.price)}
            </p>
          </div>

          <Link
            to={`/new-cars/${car.slug}`}
            className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            View Details
          </Link>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-4">
          <span className="truncate text-xs text-[var(--muted)]">
            {car.dealerName}
          </span>

          <span className="shrink-0 text-xs font-semibold text-emerald-600">
            {car.stock > 0 ? `${car.stock} In Stock` : "Out of Stock"}
          </span>
        </div>

        <div className="mt-4">
          <CompareButton
            className="w-full"
            item={{
              carId: car.id,
              carSlug: car.slug,
              carTitle: car.title,
              carImage: car.images[0],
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
              type: "new",
            }}
          />
        </div>
      </div>
    </article>
  );
}

export default NewCarCard;
