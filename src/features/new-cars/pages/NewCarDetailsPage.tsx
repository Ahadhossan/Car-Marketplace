import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CarFront,
  Fuel,
  Gauge,
  MapPin,
  Palette,
  ShieldCheck,
  Settings2,
  Warehouse,
} from "lucide-react";

import { newCars } from "../../../data/newCars";
import CarImageGallery from "../../../components/common/CarImageGallery";

export default function NewCarDetailsPage() {
  const { slug } = useParams<{ slug: string }>();

  const car = newCars.find((item) => item.slug === slug);

  const [showFullDescription, setShowFullDescription] = useState(false);

  if (!car) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-20 text-center">
        <CarFront size={52} className="mx-auto mb-5 text-[var(--muted)]" />

        <h1 className="text-2xl font-bold text-[var(--text)]">Car Not Found</h1>

        <p className="mt-2 text-[var(--muted)]">
          The car you are looking for is not available.
        </p>

        <Link
          to="/new-cars"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--accent-foreground)]"
        >
          <ArrowLeft size={17} />
          Browse New Cars
        </Link>
      </main>
    );
  }

  const specifications = [
    {
      label: "Brand",
      value: car.brand,
      icon: CarFront,
    },
    {
      label: "Model",
      value: car.model,
      icon: CarFront,
    },
    {
      label: "Manufacturing Year",
      value: car.manufacturingYear,
      icon: CalendarDays,
    },
    {
      label: "Model Year",
      value: car.modelYear,
      icon: CalendarDays,
    },
    {
      label: "Fuel Type",
      value: car.fuel,
      icon: Fuel,
    },
    {
      label: "Transmission",
      value: car.transmission,
      icon: Settings2,
    },
    {
      label: "Engine Capacity",
      value: `${car.engineCC.toLocaleString()} cc`,
      icon: Gauge,
    },
    {
      label: "Body Type",
      value: car.bodyType,
      icon: CarFront,
    },
    {
      label: "Exterior Color",
      value: car.exteriorColor,
      icon: Palette,
    },
    {
      label: "Interior Color",
      value: car.interiorColor,
      icon: Palette,
    },
    {
      label: "Available Stock",
      value: `${car.stock} Units`,
      icon: Warehouse,
    },
    {
      label: "Warranty",
      value: car.warranty,
      icon: ShieldCheck,
    },
  ];

  const description =
    car.description.length > 240 && !showFullDescription
      ? `${car.description.slice(0, 240)}...`
      : car.description;

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
          <Link to="/" className="transition hover:text-[var(--accent)]">
            Home
          </Link>

          <span>/</span>

          <Link
            to="/new-cars"
            className="transition hover:text-[var(--accent)]"
          >
            New Cars
          </Link>

          <span>/</span>

          <span className="font-medium text-[var(--text)]">{car.title}</span>
        </div>

        {/* Back Button */}
        <Link
          to="/new-cars"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--accent)]"
        >
          <ArrowLeft size={17} />
          Back to New Cars
        </Link>

        {/* Header */}
        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-bold text-[var(--accent)]">
                BRAND NEW
              </span>

              {car.dealerVerified && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--text)]">
                  <BadgeCheck size={14} className="text-[var(--accent)]" />
                  Verified Dealer
                </span>
              )}

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  car.status === "available"
                    ? "bg-emerald-500/10 text-emerald-500"
                    : "bg-amber-500/10 text-amber-500"
                }`}
              >
                {car.status === "available" ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
              {car.title}
            </h1>

            <p className="mt-2 text-[var(--muted)]">
              {car.variant} · {car.modelYear}
            </p>

            <div className="mt-3 flex items-center gap-2 text-sm text-[var(--muted)]">
              <MapPin size={16} />
              {car.location}
            </div>
          </div>

          <div className="lg:text-right">
            <p className="text-sm text-[var(--muted)]">Starting Price</p>

            <p className="mt-1 text-3xl font-bold text-[var(--accent)]">
              ৳{car.price.toLocaleString("en-BD")}
            </p>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Price may vary by variant and availability
            </p>
          </div>
        </div>

        {/* Image Gallery */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <CarImageGallery images={car.images} title={car.title} />
        </section>

        {/* Main Content */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_350px]">
          {/* Left Content */}
          <div className="min-w-0 space-y-8">
            {/* Overview */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Vehicle Overview
              </h2>

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  { label: "Fuel Type", value: car.fuel, icon: Fuel },
                  {
                    label: "Transmission",
                    value: car.transmission,
                    icon: Settings2,
                  },
                  {
                    label: "Engine",
                    value: `${car.engineCC.toLocaleString()} cc`,
                    icon: Gauge,
                  },
                  {
                    label: "Model Year",
                    value: car.modelYear,
                    icon: CalendarDays,
                  },
                  {
                    label: "Body Type",
                    value: car.bodyType,
                    icon: CarFront,
                  },
                  {
                    label: "Stock",
                    value: `${car.stock} Units`,
                    icon: Warehouse,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4"
                    >
                      <Icon size={19} className="mb-3 text-[var(--accent)]" />

                      <p className="text-xs text-[var(--muted)]">
                        {item.label}
                      </p>

                      <p className="mt-1 font-semibold text-[var(--text)]">
                        {item.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Specifications */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Technical Specifications
              </h2>

              <div className="mt-5 divide-y divide-[var(--border)]">
                {specifications.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
                        <Icon size={17} />
                        {item.label}
                      </div>

                      <span className="text-right text-sm font-semibold text-[var(--text)]">
                        {item.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Features */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Key Features
              </h2>

              {car.features.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {car.features.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-3 text-sm text-[var(--text)]"
                    >
                      <BadgeCheck
                        size={17}
                        className="shrink-0 text-[var(--accent)]"
                      />
                      {feature}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-[var(--muted)]">
                  No feature information available.
                </p>
              )}
            </section>

            {/* Description */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                About This Car
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[var(--muted)]">
                {description}
              </p>

              {car.description.length > 240 && (
                <button
                  type="button"
                  onClick={() => setShowFullDescription((value) => !value)}
                  className="mt-3 text-sm font-semibold text-[var(--accent)]"
                >
                  {showFullDescription ? "Show Less" : "Read More"}
                </button>
              )}
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {/* Price Card */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <p className="text-sm text-[var(--muted)]">Vehicle Price</p>

              <p className="mt-2 text-3xl font-bold text-[var(--accent)]">
                ৳{car.price.toLocaleString("en-BD")}
              </p>

              <div className="my-5 h-px bg-[var(--border)]" />

              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Dealer</span>
                  <span className="text-right font-medium text-[var(--text)]">
                    {car.dealerName}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Location</span>
                  <span className="text-right font-medium text-[var(--text)]">
                    {car.location}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Availability</span>
                  <span
                    className={
                      car.status === "available"
                        ? "font-semibold text-emerald-500"
                        : "font-semibold text-amber-500"
                    }
                  >
                    {car.status === "available" ? "Available" : "Out of Stock"}
                  </span>
                </div>
              </div>

              {car.status === "available" ? (
                <Link
                  to={`/new-cars/${car.slug}/book`}
                  className="mt-6 flex w-full items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  Book This Car
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-6 w-full cursor-not-allowed rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] opacity-50"
                >
                  Currently Unavailable
                </button>
              )}

              <p className="mt-3 text-center text-xs leading-5 text-[var(--muted)]">
                Demo booking only. No actual reservation or payment is
                processed.
              </p>
            </div>

            {/* Dealer Card */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="text-[var(--accent)]" />
                <h3 className="font-bold text-[var(--text)]">
                  Dealer Information
                </h3>
              </div>

              <p className="mt-4 text-lg font-semibold text-[var(--text)]">
                {car.dealerName}
              </p>

              <div className="mt-2 flex items-center gap-2 text-sm text-[var(--muted)]">
                <MapPin size={15} />
                {car.location}
              </div>

              {car.dealerVerified && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-500">
                  <BadgeCheck size={15} />
                  Verified Dealer
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
