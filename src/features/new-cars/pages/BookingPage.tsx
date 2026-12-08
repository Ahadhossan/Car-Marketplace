import { Link, useParams, Navigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import { newCars } from "../../../data/newCars";
import { useNewCarStore } from "../../../store/newCarStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useDealerAuthStore } from "../../../store/dealerAuthStore";

import BookingForm from "../components/BookingForm";

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-BD")}`;
}

function BookingPage() {
  const { slug } = useParams<{ slug: string }>();

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const dealerCars = useNewCarStore((state) => state.cars);

  // প্রথমে Dealer-added cars, না পেলে static cars খুঁজবে
  const car =
    dealerCars.find((item) => item.slug === slug) ??
    newCars.find((item) => item.slug === slug);

  if (!car) {
    return <Navigate to="/new-cars" replace />;
  }

  if (car.status !== "available" || car.stock <= 0) {
    return <Navigate to={`/new-cars/${car.slug}`} replace />;
  }

  // Customer, Dealer অথবা Showroom login থাকতে হবে
  if (!currentCustomer && !currentDealer) {
    return (
      <Navigate
        to="/customer/login"
        replace
        state={{ from: `/new-cars/${car.slug}/book` }}
      />
    );
  }

  // Dealer / Showroom নিজের গাড়ি বুক করতে পারবে না
  const isOwnCar = !!currentDealer && currentDealer.id === car.dealerId;

  if (isOwnCar) {
    return (
      <main className="min-h-screen bg-[var(--background)]">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10">
            <AlertCircle size={32} className="text-amber-500" />
          </div>

          <h1 className="mt-6 text-2xl font-bold text-[var(--text)] sm:text-3xl">
            You Cannot Book Your Own Car
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--muted)]">
            You are logged in as the seller of this car. Dealer and showroom
            accounts cannot book their own listed vehicles. You can still view
            your car details and manage your listing from your dashboard.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to={`/new-cars/${car.slug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-black transition hover:opacity-90"
            >
              <ArrowLeft size={17} />
              Back to Car Details
            </Link>

            <Link
              to="/dealer/dashboard"
              className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
            >
              Dealer Dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to={`/new-cars/${car.slug}`}
          className="mb-7 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--text)]"
        >
          <ArrowLeft size={17} />
          Back to Car Details
        </Link>

        <div className="mb-8">
          <span className="text-sm font-semibold text-[var(--accent)]">
            AUTONEST BOOKING
          </span>

          <h1 className="mt-2 text-3xl font-bold text-[var(--text)] sm:text-4xl">
            Book Your Dream Car
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            Submit your booking request and choose a convenient showroom visit
            date and time.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          {/* Booking Form */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
            <BookingForm car={car} />
          </section>

          {/* Booking Summary */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <img
                src={car.images[0]}
                alt={car.title}
                className="h-52 w-full object-cover"
              />

              <div className="space-y-4 p-5">
                <div>
                  <h2 className="text-xl font-bold text-[var(--text)]">
                    {car.title}
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {car.variant}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--muted)]">
                    Model Year
                  </span>
                  <span className="text-sm font-medium text-[var(--text)]">
                    {car.modelYear}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--muted)]">
                    Transmission
                  </span>
                  <span className="text-sm font-medium text-[var(--text)]">
                    {car.transmission}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--muted)]">Fuel Type</span>
                  <span className="text-sm font-medium text-[var(--text)]">
                    {car.fuel}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--muted)]">Engine</span>
                  <span className="text-sm font-medium text-[var(--text)]">
                    {car.engineCC.toLocaleString("en-BD")} CC
                  </span>
                </div>

                <div className="border-t border-[var(--border)] pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[var(--muted)]">
                      Car Price
                    </span>
                    <span className="text-2xl font-bold text-[var(--accent)]">
                      {formatPrice(car.price)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dealer Information */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h3 className="mb-4 font-semibold text-[var(--text)]">
                Selling Dealer
              </h3>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-secondary)] font-bold text-[var(--text)]">
                  {car.dealerName.slice(0, 2).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <p className="font-semibold text-[var(--text)]">
                    {car.dealerName}
                  </p>

                  {car.dealerVerified && (
                    <span className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-500">
                      <ShieldCheck size={13} />
                      Verified Dealer
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-sm text-[var(--muted)]">
                <MapPin size={16} />
                {car.location}
              </div>
            </div>

            {/* Information */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  size={19}
                  className="mt-0.5 shrink-0 text-[var(--accent)]"
                />

                <div>
                  <p className="text-sm font-semibold text-[var(--text)]">
                    No payment required now
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                    This is a demo booking request. No payment will be collected
                    and no real showroom appointment will be created.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default BookingPage;
