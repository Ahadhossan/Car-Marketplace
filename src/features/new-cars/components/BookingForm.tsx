import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  User,
  Phone,
  Mail,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  CarFront,
} from "lucide-react";
import toast from "react-hot-toast";

import { useBookingStore } from "../../../store/bookingStore";
import { useNewCarStore } from "../../../store/newCarStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";

import { newCars } from "../../../data/newCars";

import type { NewCar } from "../../../types/newCar";
import type { CarBooking } from "../../../types/booking";

interface BookingFormProps {
  car: NewCar;
}

interface DealerApprovalRecord {
  id: string;
  registrationCompletedAt?: string;
  registrationStatus?: "pending" | "approved" | "rejected";
  accountStatus?: "active" | "inactive";
}

interface BookingCarResolution {
  car: NewCar;
  isDealerInventory: boolean;
}

function createUniqueId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function createBookingReference(): string {
  const timestamp = Date.now().toString().slice(-8);
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();

  return `AN-${timestamp}-${suffix}`;
}

function getDhakaToday(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

function hasAvailableStock(stock: number): boolean {
  return Number.isFinite(stock) && Number.isInteger(stock) && stock > 0;
}

function isRegisteredDealerApproved(
  dealer: DealerApprovalRecord | undefined,
): boolean {
  if (!dealer) return false;

  return isDealerEligibleForPublicListings(
    dealer as Parameters<typeof isDealerEligibleForPublicListings>[0],
  );
}

/**
 * Resolve the latest car record.
 *
 * Registered dealer inventory:
 * - Must exist in the store.
 * - Must not be deleted.
 * - Must be active.
 * - Must match the original ID, slug and dealer.
 * - Must never fall back to demo inventory if unavailable.
 *
 * Demo inventory:
 * - Used only when no matching store inventory record exists.
 * - Must match the original ID, slug and dealer.
 */
function resolveBookingCar(
  carId: string,
  carSlug: string,
  expectedDealerId: string,
): BookingCarResolution | undefined {
  const inventory = useNewCarStore.getState();

  const deletedCar = inventory.deletedCars.some(
    (item) => item.car.id === carId || item.car.slug === carSlug,
  );

  if (deletedCar) {
    return undefined;
  }

  const matchingStoreCar = inventory.cars.find(
    (item) => item.id === carId || item.slug === carSlug,
  );

  if (matchingStoreCar) {
    if (
      matchingStoreCar.id !== carId ||
      matchingStoreCar.slug !== carSlug ||
      matchingStoreCar.dealerId !== expectedDealerId
    ) {
      return undefined;
    }

    if ((matchingStoreCar.listingStatus ?? "active") !== "active") {
      return undefined;
    }

    return {
      car: matchingStoreCar,
      isDealerInventory: true,
    };
  }

  const demoCar = newCars.find(
    (item) => item.id === carId && item.slug === carSlug,
  );

  if (
    !demoCar ||
    demoCar.dealerId !== expectedDealerId ||
    (demoCar.listingStatus ?? "active") !== "active"
  ) {
    return undefined;
  }

  return {
    car: demoCar,
    isDealerInventory: false,
  };
}

/**
 * Registered inventory must have a matching eligible dealer.
 * Demo inventory uses its own dealerVerified value.
 */
function isCarDealerApproved(
  car: NewCar,
  isDealerInventory: boolean,
  registeredDealers: DealerApprovalRecord[],
): boolean {
  if (!isDealerInventory) {
    return car.dealerVerified === true;
  }

  const registeredDealer = registeredDealers.find(
    (dealer) => dealer.id === car.dealerId,
  );

  return isRegisteredDealerApproved(registeredDealer);
}

function BookingForm({ car }: BookingFormProps) {
  const navigate = useNavigate();
  const idPrefix = useId();

  // Result-based booking action.
  const addBookingWithResult = useBookingStore(
    (state) => state.addBookingWithResult,
  );

  const inventoryCars = useNewCarStore((state) => state.cars);
  const deletedCars = useNewCarStore((state) => state.deletedCars);

  const registeredDealers = useDealerAuthStore((state) => state.dealers);

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const isDealerAccount = Boolean(currentDealer);

  const isCustomerLoggedIn = Boolean(currentCustomer) && !isDealerAccount;

  const bookedByName = isCustomerLoggedIn
    ? (currentCustomer?.fullName ?? "")
    : "";

  const accountPhone = isCustomerLoggedIn ? (currentCustomer?.phone ?? "") : "";

  const accountEmail = isCustomerLoggedIn ? (currentCustomer?.email ?? "") : "";

  // --------------------------------------------------
  // Latest inventory resolution
  // --------------------------------------------------

  const carResolution = useMemo(
    () => resolveBookingCar(car.id, car.slug, car.dealerId),
    [car.id, car.slug, car.dealerId, inventoryCars, deletedCars],
  );

  const latestCar = carResolution?.car;

  const isDealerInventory = carResolution?.isDealerInventory ?? false;

  const isDealerApproved = Boolean(
    latestCar &&
    isCarDealerApproved(latestCar, isDealerInventory, registeredDealers),
  );

  const isCarAvailable = Boolean(
    latestCar &&
    (latestCar.listingStatus ?? "active") === "active" &&
    hasAvailableStock(latestCar.stock) &&
    isDealerApproved,
  );

  // --------------------------------------------------
  // Form state
  // --------------------------------------------------

  const submitLock = useRef(false);

  const [formData, setFormData] = useState({
    customerName: bookedByName,
    phone: accountPhone,
    email: accountEmail,
    preferredDate: "",
    preferredTime: "",
    message: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [today, setToday] = useState(getDhakaToday);

  // Refresh the Dhaka date periodically while the page remains open.
  useEffect(() => {
    const refreshToday = () => {
      setToday(getDhakaToday());
    };

    refreshToday();

    const intervalId = window.setInterval(refreshToday, 60_000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  const fieldIds = {
    customerName: `${idPrefix}-customer-name`,
    phone: `${idPrefix}-phone`,
    email: `${idPrefix}-email`,
    preferredDate: `${idPrefix}-preferred-date`,
    preferredTime: `${idPrefix}-preferred-time`,
    message: `${idPrefix}-message`,
  };

  // Synchronize personal information when the customer account changes.
  // Clear previous account data on logout or dealer account switch.
  useEffect(() => {
    setFormData((previous) => ({
      ...previous,
      customerName: isCustomerLoggedIn ? (currentCustomer?.fullName ?? "") : "",
      phone: isCustomerLoggedIn ? (currentCustomer?.phone ?? "") : "",
      email: isCustomerLoggedIn ? (currentCustomer?.email ?? "") : "",
    }));

    setErrors({});
  }, [
    currentCustomer?.id,
    currentCustomer?.fullName,
    currentCustomer?.phone,
    currentCustomer?.email,
    currentDealer?.id,
    isCustomerLoggedIn,
  ]);

  // --------------------------------------------------
  // Input handling
  // --------------------------------------------------

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  // --------------------------------------------------
  // Validation
  // --------------------------------------------------

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName = "Please enter your full name.";
    } else if (formData.customerName.trim().length > 100) {
      newErrors.customerName = "Name cannot exceed 100 characters.";
    }

    if (!/^01[3-9]\d{8}$/.test(formData.phone.trim())) {
      newErrors.phone = "Enter a valid Bangladeshi mobile number.";
    }

    if (
      !formData.email.trim() ||
      formData.email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!formData.preferredDate) {
      newErrors.preferredDate = "Please select a preferred date.";
    } else if (formData.preferredDate < getDhakaToday()) {
      newErrors.preferredDate = "Please select today or a future date.";
    }

    if (!formData.preferredTime) {
      newErrors.preferredTime = "Please select a preferred time.";
    }

    if (formData.message.trim().length > 1000) {
      newErrors.message = "Message cannot exceed 1000 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // --------------------------------------------------
  // Authentication
  // --------------------------------------------------

  const redirectToCustomerLogin = () => {
    navigate("/customer/login", {
      state: {
        from: `/new-cars/${car.slug}/book`,
        accountType: "customer",
      },
    });
  };

  // --------------------------------------------------
  // Booking failure messages
  // --------------------------------------------------

  const getBookingFailureMessage = (
    reason:
      | "authentication-failed"
      | "invalid-booking"
      | "booking-expired"
      | "inventory-unavailable"
      | "duplicate-id"
      | "duplicate-reference"
      | "slot-conflict",
  ): string => {
    const failureMessages: Record<typeof reason, string> = {
      "authentication-failed":
        "Your customer session could not be verified. Please login again and retry.",

      "invalid-booking":
        "Some booking details are invalid or the selected date and time are no longer available. Please review your details.",

      "booking-expired":
        "This booking request has expired. Please submit a new request.",

      "inventory-unavailable":
        "This car is no longer available for booking. Please refresh the page and check its availability.",

      "duplicate-id":
        "This booking request was already processed. Please refresh before trying again.",

      "duplicate-reference":
        "A booking reference conflict occurred. Please try submitting again.",

      "slot-conflict":
        "This showroom time slot has already been booked. Please choose another date or time.",
    };

    return failureMessages[reason];
  };

  // --------------------------------------------------
  // Submit booking
  // --------------------------------------------------

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitLock.current || isSubmitting) {
      return;
    }

    // Re-read authentication immediately before submission.
    const customerAuth = useCustomerAuthStore.getState();

    const latestCustomer = customerAuth.currentCustomer;

    const latestDealerSession = useDealerAuthStore.getState().currentDealer;

    if (latestDealerSession) {
      toast.error("Dealer and showroom accounts cannot book cars.");
      return;
    }

    if (!customerAuth.isAuthenticated() || !latestCustomer?.id) {
      toast.error("Please login with a customer account to book this car.");

      redirectToCustomerLogin();
      return;
    }

    // --------------------------------------------------
    // Recheck latest inventory
    // --------------------------------------------------

    const currentResolution = resolveBookingCar(car.id, car.slug, car.dealerId);

    if (!currentResolution) {
      toast.error("This car is no longer available.");
      return;
    }

    const currentCar = currentResolution.car;

    const currentIsDealerInventory = currentResolution.isDealerInventory;

    // Read latest inventory and dealer records.
    const currentInventory = useNewCarStore.getState();

    const currentRegisteredDealers = useDealerAuthStore.getState().dealers;

    // Deleted listing check.
    const isDeleted = currentInventory.deletedCars.some(
      (item) =>
        item.car.id === currentCar.id || item.car.slug === currentCar.slug,
    );

    if (isDeleted) {
      toast.error("This car listing is no longer available.");
      return;
    }

    // Listing lifecycle check.
    if ((currentCar.listingStatus ?? "active") !== "active") {
      toast.error("This car listing is currently unavailable.");
      return;
    }

    // Identity and dealer ownership check.
    if (
      currentCar.id !== car.id ||
      currentCar.slug !== car.slug ||
      currentCar.dealerId !== car.dealerId
    ) {
      toast.error("The car listing information has changed. Please refresh.");
      return;
    }

    // Latest stock check.
    if (!hasAvailableStock(currentCar.stock)) {
      toast.error("This car is currently out of stock.");
      return;
    }

    // Latest dealer approval check.
    if (
      !isCarDealerApproved(
        currentCar,
        currentIsDealerInventory,
        currentRegisteredDealers,
      )
    ) {
      toast.error("This dealer is not currently approved for bookings.");
      return;
    }

    // --------------------------------------------------
    // Validate submitted information
    // --------------------------------------------------

    if (!validateForm()) {
      return;
    }

    const currentDhakaDate = getDhakaToday();

    setToday(currentDhakaDate);

    if (formData.preferredDate < currentDhakaDate) {
      setErrors((previous) => ({
        ...previous,
        preferredDate: "This date has already passed. Select another date.",
      }));

      toast.error("Please select a valid booking date.");
      return;
    }

    // Lock submission against rapid double clicks.
    submitLock.current = true;
    setIsSubmitting(true);

    try {
      const booking: CarBooking = {
        id: createUniqueId(),
        reference: createBookingReference(),

        customerId: latestCustomer.id,

        bookedById: latestCustomer.id,
        bookedByName: latestCustomer.fullName,
        bookedByRole: "customer",

        // Always use the latest inventory snapshot.
        carId: currentCar.id,
        carSlug: currentCar.slug,
        carTitle: currentCar.title,
        variant: currentCar.variant,
        price: currentCar.price,

        dealerId: currentCar.dealerId,
        dealerName: currentCar.dealerName,

        customerName: formData.customerName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),

        preferredDate: formData.preferredDate,
        preferredTime: formData.preferredTime,
        message: formData.message.trim(),

        status: "pending",
        createdAt: new Date().toISOString(),

        carType: "new",
      };

      // Use the result-based store action.
      const result = addBookingWithResult(booking);

      if (!result.success) {
        const message = getBookingFailureMessage(result.reason);

        toast.error(message, { duration: 6000 });

        // Show the slot conflict directly below the time selector.
        if (result.reason === "slot-conflict") {
          setErrors((previous) => ({
            ...previous,
            preferredTime: message,
          }));
        }

        return;
      }

      toast.success("Your booking request has been submitted!");

      navigate(`/booking/confirmation/${result.booking.reference}`);
    } catch {
      toast.error(
        "Something went wrong while submitting your booking. Please try again.",
      );
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  };

  // --------------------------------------------------
  // Shared styles
  // --------------------------------------------------

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]/70 px-4 py-3.5 text-sm text-[var(--text)] outline-none transition-all duration-200 placeholder:text-[var(--muted)]/70 hover:border-[var(--muted)]/50 focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10";

  const labelClass = "mb-2.5 block text-sm font-semibold text-[var(--text)]";

  const sectionClass =
    "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6";

  const errorClass = "mt-2 text-xs font-medium text-red-500";

  // --------------------------------------------------
  // Dealer account restriction
  // --------------------------------------------------

  if (isDealerAccount) {
    return (
      <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
        <div className="bg-[var(--surface-secondary)] px-6 py-10 text-center sm:px-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)]">
            <ShieldCheck size={30} />
          </div>

          <h2 className="mt-5 text-2xl font-bold text-[var(--text)]">
            Customer Account Required
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[var(--muted)]">
            Dealer and registered showroom accounts cannot book cars. Please
            sign in with a customer account to schedule your showroom visit.
          </p>

          <button
            type="button"
            onClick={redirectToCustomerLogin}
            className="mt-7 inline-flex items-center gap-3 rounded-xl bg-[var(--accent)] px-7 py-3.5 text-sm font-bold text-[var(--accent-foreground)] shadow-lg shadow-[var(--accent)]/20 transition-all hover:-translate-y-0.5 hover:shadow-xl"
          >
            Customer Login
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // Booking form
  // --------------------------------------------------

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Form Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[var(--accent)]/10 blur-3xl" />

        <div className="relative flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
            <CarFront size={25} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Book Your Visit
              </h2>

              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                <Sparkles size={11} />
                Easy Booking
              </span>
            </div>

            <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
              Complete the details below and schedule your preferred showroom
              visit.
            </p>
          </div>
        </div>

        {isCustomerLoggedIn && (
          <div className="relative mt-5 flex items-center gap-2 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
            <CheckCircle2 size={15} className="text-[var(--accent)]" />
            Booking as
            <span className="font-semibold text-[var(--text)]">
              {bookedByName}
            </span>
          </div>
        )}
      </div>

      {/* Personal Information */}
      <section className={sectionClass}>
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
            <User size={19} />
          </div>

          <div>
            <h3 className="font-bold text-[var(--text)]">
              Personal Information
            </h3>
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              Tell us how we can contact you.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label htmlFor={fieldIds.customerName} className={labelClass}>
              Full Name
            </label>

            <div className="relative">
              <User
                size={17}
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />

              <input
                id={fieldIds.customerName}
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
                maxLength={100}
                aria-invalid={Boolean(errors.customerName)}
                aria-describedby={
                  errors.customerName
                    ? `${fieldIds.customerName}-error`
                    : undefined
                }
                className={`${inputClass} pl-11`}
              />
            </div>

            {errors.customerName && (
              <p
                id={`${fieldIds.customerName}-error`}
                className={errorClass}
                role="alert"
              >
                {errors.customerName}
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor={fieldIds.phone} className={labelClass}>
                Mobile Number
              </label>

              <div className="relative">
                <Phone
                  size={17}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <input
                  id={fieldIds.phone}
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="01XXXXXXXXX"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={11}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={
                    errors.phone ? `${fieldIds.phone}-error` : undefined
                  }
                  className={`${inputClass} pl-11`}
                />
              </div>

              {errors.phone && (
                <p
                  id={`${fieldIds.phone}-error`}
                  className={errorClass}
                  role="alert"
                >
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label htmlFor={fieldIds.email} className={labelClass}>
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <input
                  id={fieldIds.email}
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  autoComplete="email"
                  maxLength={254}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? `${fieldIds.email}-error` : undefined
                  }
                  className={`${inputClass} pl-11`}
                />
              </div>

              {errors.email && (
                <p
                  id={`${fieldIds.email}-error`}
                  className={errorClass}
                  role="alert"
                >
                  {errors.email}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Appointment Schedule */}
      <section className={sectionClass}>
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
            <CalendarDays size={19} />
          </div>

          <div>
            <h3 className="font-bold text-[var(--text)]">Visit Schedule</h3>
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              Choose your preferred date and time.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={fieldIds.preferredDate} className={labelClass}>
              Preferred Date
            </label>

            <div className="relative">
              <CalendarDays
                size={17}
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />

              <input
                id={fieldIds.preferredDate}
                type="date"
                name="preferredDate"
                min={today}
                value={formData.preferredDate}
                onChange={handleChange}
                aria-invalid={Boolean(errors.preferredDate)}
                aria-describedby={
                  errors.preferredDate
                    ? `${fieldIds.preferredDate}-error`
                    : undefined
                }
                className={`${inputClass} pl-11`}
              />
            </div>

            {errors.preferredDate && (
              <p
                id={`${fieldIds.preferredDate}-error`}
                className={errorClass}
                role="alert"
              >
                {errors.preferredDate}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={fieldIds.preferredTime} className={labelClass}>
              Preferred Time
            </label>

            <div className="relative">
              <Clock
                size={17}
                aria-hidden="true"
                className="absolute left-4 top-1/2 z-10 -translate-y-1/2 text-[var(--muted)]"
              />

              <select
                id={fieldIds.preferredTime}
                name="preferredTime"
                value={formData.preferredTime}
                onChange={handleChange}
                aria-invalid={Boolean(errors.preferredTime)}
                aria-describedby={
                  errors.preferredTime
                    ? `${fieldIds.preferredTime}-error`
                    : undefined
                }
                className={`${inputClass} appearance-none pl-11`}
              >
                <option value="">Select a time</option>
                <option value="10:00 AM">10:00 AM</option>
                <option value="11:00 AM">11:00 AM</option>
                <option value="12:00 PM">12:00 PM</option>
                <option value="2:00 PM">2:00 PM</option>
                <option value="3:00 PM">3:00 PM</option>
                <option value="4:00 PM">4:00 PM</option>
                <option value="5:00 PM">5:00 PM</option>
              </select>
            </div>

            {errors.preferredTime && (
              <p
                id={`${fieldIds.preferredTime}-error`}
                className={errorClass}
                role="alert"
              >
                {errors.preferredTime}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex gap-3 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent)]/5 p-4">
          <ShieldCheck
            size={18}
            className="mt-0.5 shrink-0 text-[var(--accent)]"
          />

          <p className="text-xs leading-5 text-[var(--muted)]">
            Each showroom time slot can have one active booking. If your
            selected slot is already booked, you will be asked to choose another
            time.
          </p>
        </div>
      </section>

      {/* Additional Message */}
      <section className={sectionClass}>
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
            <MessageSquare size={19} />
          </div>

          <div>
            <h3 className="font-bold text-[var(--text)]">Additional Message</h3>
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              Anything else you want the dealer to know?
            </p>
          </div>
        </div>

        <label htmlFor={fieldIds.message} className="sr-only">
          Additional message
        </label>

        <textarea
          id={fieldIds.message}
          name="message"
          value={formData.message}
          onChange={handleChange}
          rows={4}
          maxLength={1000}
          placeholder="Write your questions or special requests here..."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message
              ? `${fieldIds.message}-error`
              : `${fieldIds.message}-count`
          }
          className={`${inputClass} resize-none`}
        />

        {errors.message && (
          <p
            id={`${fieldIds.message}-error`}
            className={errorClass}
            role="alert"
          >
            {errors.message}
          </p>
        )}

        <p
          id={`${fieldIds.message}-count`}
          className="mt-2 text-right text-xs text-[var(--muted)]"
        >
          {formData.message.length}/1000
        </p>
      </section>

      {/* Submit Area */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5 sm:p-6">
        <div className="mb-5 flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent)]">
            <ShieldCheck size={18} />
          </div>

          <div>
            <h4 className="text-sm font-bold text-[var(--text)]">
              Almost there!
            </h4>

            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
              Review your information and submit your showroom booking request.
              Your vehicle stock will not change when you book.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={!isCarAvailable || isSubmitting}
          className="group relative flex w-full items-center justify-between overflow-hidden rounded-xl bg-gradient-to-r from-[var(--accent)] to-[var(--accent)]/80 px-5 py-4 text-left text-[var(--accent-foreground)] shadow-lg shadow-[var(--accent)]/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[var(--accent)]/30 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

          <span className="relative flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/10">
              {isSubmitting ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <CalendarDays size={20} />
              )}
            </span>

            <span>
              <span className="block text-sm font-extrabold tracking-wide">
                {isSubmitting
                  ? "Submitting Request..."
                  : !isCarAvailable
                    ? "Car Unavailable"
                    : !isCustomerLoggedIn
                      ? "Customer Login Required"
                      : "Confirm My Booking"}
              </span>

              <span className="mt-0.5 block text-[10px] font-medium opacity-75">
                {isSubmitting
                  ? "Please wait a moment"
                  : !isCustomerLoggedIn
                    ? "Login to continue your booking"
                    : "Schedule your showroom visit"}
              </span>
            </span>
          </span>

          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-black/10 transition-all duration-300 group-hover:translate-x-1 group-hover:bg-black/15">
            <ArrowRight size={20} />
          </span>
        </button>

        <p className="mt-4 flex items-center justify-center gap-2 text-center text-[11px] leading-5 text-[var(--muted)]">
          <ShieldCheck size={13} className="shrink-0" />
          Your contact information is used for booking purposes only.
        </p>

        <p className="mt-2 text-center text-[10px] text-[var(--muted)]/80">
          Demo booking · Saved in your browser · Not a confirmed purchase
        </p>
      </div>
    </form>
  );
}

export default BookingForm;
