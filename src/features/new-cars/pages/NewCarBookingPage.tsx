import { Link, useParams, Navigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  AlertCircle,
  CalendarDays,
  Clock,
  BadgeCheck,
  LockKeyhole,
  Sparkles,
  ImageOff,
} from "lucide-react";

import { newCars } from "../../../data/newCars";
import { useNewCarStore } from "../../../store/newCarStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { dealers as demoDealers } from "../../../data/dealers";

import BookingForm from "../components/BookingForm";

type BusinessType = "authorized-dealer" | "registered-showroom";

interface DealerLookupRecord {
  id: string;
  name?: string;
  businessName?: string;
  type?: BusinessType;
  registrationCategory?: BusinessType;
  registrationStatus?: string;
  registrationCompletedAt?: string;
  accountStatus?: string;
  address?: string;
  verified?: boolean;
}

type DealerCar = ReturnType<typeof useNewCarStore.getState>["cars"][number];

type DeletedDealerCar = ReturnType<
  typeof useNewCarStore.getState
>["deletedCars"][number];

type DemoCar = (typeof newCars)[number];

interface BookingCarResolution {
  car: DemoCar | DealerCar;
  isDealerInventory: boolean;
}

interface DealerResolution {
  dealer: DealerLookupRecord | undefined;
  isRegistered: boolean;
}

function formatPrice(price: number): string {
  if (!Number.isFinite(price) || price < 0) {
    return "Price unavailable";
  }

  return `৳${price.toLocaleString("en-BD")}`;
}

/**
 * Centralized registered dealer eligibility.
 *
 * A registered dealer must have:
 * - Completed registration
 * - Approved registration
 * - Active dealer account
 */
function isRegisteredDealerApproved(dealer?: DealerLookupRecord): boolean {
  if (!dealer) return false;

  return isDealerEligibleForPublicListings(
    dealer as Parameters<typeof isDealerEligibleForPublicListings>[0],
  );
}

/**
 * Resolve dealer identity according to inventory source.
 *
 * Registered inventory:
 * - Only registered dealer records are accepted.
 * - Missing or ineligible dealers are rejected.
 * - No demo dealer fallback.
 *
 * Demo inventory:
 * - Uses only demo dealer records.
 * - Registered dealer records cannot override demo identity.
 */
function resolveDealer(
  dealerId: string | undefined,
  registeredDealers: DealerLookupRecord[],
  demoRecords: DealerLookupRecord[],
  isDealerInventory: boolean,
): DealerResolution {
  if (!dealerId) {
    return {
      dealer: undefined,
      isRegistered: isDealerInventory,
    };
  }

  if (isDealerInventory) {
    const registeredDealer = registeredDealers.find(
      (item) => item.id === dealerId,
    );

    if (!registeredDealer || !isRegisteredDealerApproved(registeredDealer)) {
      return {
        dealer: undefined,
        isRegistered: true,
      };
    }

    return {
      dealer: registeredDealer,
      isRegistered: true,
    };
  }

  const demoDealer = demoRecords.find((item) => item.id === dealerId);

  return {
    dealer: demoDealer,
    isRegistered: false,
  };
}

/**
 * Resolve the vehicle that can be booked.
 *
 * Resolution priority:
 * 1. Reject deleted listings.
 * 2. Registered dealer inventory takes priority.
 * 3. Registered inventory must be active.
 * 4. Demo inventory is used only when no registered listing
 *    matches the requested slug.
 *
 * This prevents deleted or inactive registered listings
 * from falling back to demo inventory with the same slug.
 */
function resolveBookingCar(
  slug: string | undefined,
  dealerCars: DealerCar[],
  deletedCars: DeletedDealerCar[],
): BookingCarResolution | undefined {
  if (!slug) return undefined;

  // Never allow deleted listings to reappear.
  const isDeleted = deletedCars.some((item) => item.car.slug === slug);

  if (isDeleted) return undefined;

  // Registered inventory takes priority.
  const dealerCar = dealerCars.find((item) => item.slug === slug);

  if (dealerCar) {
    if (
      dealerCar.slug !== slug ||
      (dealerCar.listingStatus ?? "active") !== "active"
    ) {
      return undefined;
    }

    return {
      car: dealerCar,
      isDealerInventory: true,
    };
  }

  // Demo inventory is considered only when no registered
  // inventory record matches the requested slug.
  const demoCar = newCars.find((item) => item.slug === slug);

  if (!demoCar || (demoCar.listingStatus ?? "active") !== "active") {
    return undefined;
  }

  return {
    car: demoCar,
    isDealerInventory: false,
  };
}

function BookingPage() {
  const { slug } = useParams<{ slug: string }>();

  // --------------------------------------------------
  // Authentication
  // --------------------------------------------------

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const registeredDealers = useDealerAuthStore((state) => state.dealers);

  // --------------------------------------------------
  // Inventory
  // --------------------------------------------------

  const dealerCars = useNewCarStore((state) => state.cars);

  const deletedCars = useNewCarStore((state) => state.deletedCars);

  const isDealerAccount = Boolean(currentDealer);

  const isCustomerLoggedIn = Boolean(currentCustomer) && !isDealerAccount;

  // --------------------------------------------------
  // Resolve vehicle
  // --------------------------------------------------

  const carResolution = resolveBookingCar(slug, dealerCars, deletedCars);

  const car = carResolution?.car;

  const isDealerInventory = carResolution?.isDealerInventory ?? false;

  if (!car) {
    return <Navigate to="/new-cars" replace />;
  }

  // --------------------------------------------------
  // Resolve dealer identity
  // --------------------------------------------------

  const dealerResolution = resolveDealer(
    car.dealerId,
    registeredDealers as unknown as DealerLookupRecord[],
    demoDealers as unknown as DealerLookupRecord[],
    isDealerInventory,
  );

  const dealer = dealerResolution.dealer;

  /**
   * Registered inventory must belong to an eligible
   * registered dealer.
   *
   * Demo inventory remains independent of registered
   * dealer accounts.
   */
  const isDealerPublic = isDealerInventory
    ? Boolean(
        dealer &&
        dealerResolution.isRegistered &&
        isRegisteredDealerApproved(dealer),
      )
    : true;

  if (!isDealerPublic) {
    return <Navigate to="/new-cars" replace />;
  }

  // --------------------------------------------------
  // Dealer information
  // --------------------------------------------------

  const dealerName =
    dealer?.businessName || dealer?.name || car.dealerName || "Car Dealer";

  /**
   * Registered inventory:
   * Verification comes from centralized dealer eligibility.
   *
   * Demo inventory:
   * Uses the demo car's own verification flag.
   */
  const dealerVerified = isDealerInventory
    ? Boolean(dealer && isRegisteredDealerApproved(dealer))
    : car.dealerVerified === true;

  const dealerAddress =
    dealer?.address || car.location || "Location not specified";

  // --------------------------------------------------
  // Stock availability
  // --------------------------------------------------

  const availableStock =
    Number.isFinite(car.stock) && Number.isInteger(car.stock) && car.stock > 0
      ? car.stock
      : 0;

  const hasStock = availableStock > 0;

  const isAvailable = hasStock && dealerVerified;

  if (!isAvailable) {
    return <Navigate to={`/new-cars/${car.slug}`} replace />;
  }

  const carImage = car.images?.[0];

  // --------------------------------------------------
  // Dealer accounts cannot book vehicles
  // --------------------------------------------------

  if (isDealerAccount) {
    return (
      <main className="min-h-screen bg-[var(--background)] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl">
          <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
            <div className="bg-[var(--surface-secondary)] px-6 py-12 text-center sm:px-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
                <LockKeyhole size={30} />
              </div>

              <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-500">
                <AlertCircle size={13} />
                Customer Access Only
              </span>

              <h1 className="mt-4 text-2xl font-bold text-[var(--text)] sm:text-3xl">
                Customer Account Required
              </h1>

              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                Dealer and registered showroom accounts cannot book vehicles
                through the customer booking system. Please use a customer
                account to schedule a showroom visit.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link
                  to={`/new-cars/${car.slug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface)]"
                >
                  <ArrowLeft size={16} />
                  Back to Car
                </Link>

                <Link
                  to="/customer/login"
                  state={{
                    from: `/new-cars/${car.slug}/book`,
                    accountType: "customer",
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] shadow-lg shadow-[var(--accent)]/20 transition hover:-translate-y-0.5 hover:opacity-90"
                >
                  Customer Login
                  <ArrowLeft size={16} className="rotate-180" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // --------------------------------------------------
  // Customer authentication
  // --------------------------------------------------

  if (!isCustomerLoggedIn) {
    return (
      <Navigate
        to="/customer/login"
        replace
        state={{
          from: `/new-cars/${car.slug}/book`,
          accountType: "customer",
        }}
      />
    );
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Back Navigation */}
        <Link
          to={`/new-cars/${car.slug}`}
          className="group mb-7 inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--text)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] transition group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)]/10">
            <ArrowLeft size={16} />
          </span>
          Back to Car Details
        </Link>

        {/* Page Header */}
        <div className="relative mb-9 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-secondary)] px-6 py-8 sm:px-9 sm:py-10">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[var(--accent)]/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-3 py-1.5 text-[11px] font-bold tracking-wider text-[var(--accent)]">
                <Sparkles size={13} />
                AUTONEST BOOKING
              </span>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl">
                Book Your Dream Car
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--muted)] sm:text-base">
                You're one step closer to your next car. Schedule your preferred
                showroom visit and let the dealer assist you.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                <ShieldCheck size={22} />
              </div>

              <div>
                <p className="text-sm font-bold text-[var(--text)]">
                  Secure Request
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Customer booking
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Steps */}
        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]/10 text-[var(--accent)]">
              <CheckCircle2 size={18} />
            </div>

            <div>
              <p className="text-xs font-bold text-[var(--text)]">
                Your Details
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                Contact information
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]/10 text-[var(--accent)]">
              <CalendarDays size={18} />
            </div>

            <div>
              <p className="text-xs font-bold text-[var(--text)]">
                Visit Schedule
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                Choose date and time
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]/10 text-[var(--accent)]">
              <CheckCircle2 size={18} />
            </div>

            <div>
              <p className="text-xs font-bold text-[var(--text)]">
                Confirmation
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                Review your request
              </p>
            </div>
          </div>
        </div>

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_370px]">
          {/* Booking Form */}
          <section className="min-w-0">
            <BookingForm car={car} />
          </section>

          {/* Booking Summary */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
              <div className="relative flex h-56 items-center justify-center bg-[var(--surface-secondary)]">
                {carImage ? (
                  <img
                    src={carImage}
                    alt={car.title}
                    className="h-56 w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-[var(--muted)]">
                    <ImageOff size={28} />
                    <span className="text-xs">Image unavailable</span>
                  </div>
                )}

                <div className="absolute left-4 top-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                    <CheckCircle2 size={13} />
                    Available · {availableStock} Units
                  </span>
                </div>
              </div>

              <div className="space-y-5 p-5">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                    Selected Vehicle
                  </span>

                  <h2 className="mt-2 text-xl font-bold text-[var(--text)]">
                    {car.title}
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {car.variant}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[var(--surface-secondary)] p-3">
                    <p className="text-[11px] text-[var(--muted)]">
                      Model Year
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                      {car.modelYear}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[var(--surface-secondary)] p-3">
                    <p className="text-[11px] text-[var(--muted)]">
                      Transmission
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                      {car.transmission}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[var(--surface-secondary)] p-3">
                    <p className="text-[11px] text-[var(--muted)]">Fuel Type</p>
                    <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                      {car.fuel}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[var(--surface-secondary)] p-3">
                    <p className="text-[11px] text-[var(--muted)]">Engine</p>
                    <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                      {Number(car.engineCC || 0).toLocaleString("en-BD")} CC
                    </p>
                  </div>
                </div>

                <div className="border-t border-[var(--border)] pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[var(--muted)]">
                      Vehicle Price
                    </span>

                    <span className="text-xl font-extrabold text-[var(--accent)] sm:text-2xl">
                      {formatPrice(car.price)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dealer Information */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-bold text-[var(--text)]">Selling Dealer</h3>

                {dealerVerified && (
                  <BadgeCheck size={19} className="text-emerald-500" />
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-sm font-extrabold text-[var(--accent)]">
                  {dealerName.slice(0, 2).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--text)]">
                    {dealerName}
                  </p>

                  {dealerVerified ? (
                    <span className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-500">
                      <ShieldCheck size={13} />
                      Verified Dealer
                    </span>
                  ) : (
                    <span className="mt-1 text-xs text-[var(--muted)]">
                      Registered Seller
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 border-t border-[var(--border)] pt-4 text-sm text-[var(--muted)]">
                <MapPin size={16} className="mt-0.5 shrink-0" />
                <span>{dealerAddress}</span>
              </div>
            </div>

            {/* Booking Information */}
            <div className="rounded-2xl border border-[var(--accent)]/20 bg-[var(--accent)]/5 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                  <CheckCircle2 size={18} />
                </div>

                <div>
                  <p className="text-sm font-bold text-[var(--text)]">
                    No Payment Required
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                    You don't need to pay anything to submit this booking
                    request. The dealer will review your request separately.
                  </p>
                </div>
              </div>
            </div>

            {/* Visit Reminder */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5">
              <div className="flex items-center gap-2">
                <Clock size={17} className="text-[var(--accent)]" />
                <h3 className="text-sm font-bold text-[var(--text)]">
                  Before You Book
                </h3>
              </div>

              <ul className="mt-3 space-y-2.5 text-xs leading-5 text-[var(--muted)]">
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={14}
                    className="mt-0.5 shrink-0 text-[var(--accent)]"
                  />
                  Select a suitable showroom visit date and time.
                </li>

                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={14}
                    className="mt-0.5 shrink-0 text-[var(--accent)]"
                  />
                  One active booking is allowed per dealer time slot.
                </li>

                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={14}
                    className="mt-0.5 shrink-0 text-[var(--accent)]"
                  />
                  Submitting a booking does not reduce vehicle stock.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default BookingPage;
