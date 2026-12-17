import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock,
  ImageOff,
  LockKeyhole,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import toast from "react-hot-toast";

import { newCars } from "../../../data/newCars";
import { useNewCarStore } from "../../../store/newCarStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useTestDriveStore } from "../../../store/testDriveStore";

import type { NewCar } from "../../../types/newCar";
import type { CarTestDrive } from "../../../types/testDrive";

const ALLOWED_TIME_SLOTS = [
  "10:00",
  "11:00",
  "12:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];

const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 2000;

function createUniqueId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function createTestDriveReference(): string {
  const timestamp = Date.now().toString().slice(-8);
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();

  return `TD-${timestamp}-${suffix}`;
}

function getDhakaDateTime(): {
  date: string;
  time: string;
} {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}`,
  };
}

function getDhakaToday(): string {
  return getDhakaDateTime().date;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isFutureDhakaSlot(date: string, time: string): boolean {
  if (!isValidDate(date) || !ALLOWED_TIME_SLOTS.includes(time)) {
    return false;
  }

  const current = getDhakaDateTime();

  if (date < current.date) {
    return false;
  }

  if (date > current.date) {
    return true;
  }

  return time > current.time;
}

function formatPrice(price: number): string {
  return `৳${price.toLocaleString("en-BD")}`;
}

function isEligibleDealerCategory(category: string | undefined): boolean {
  return category === "authorized-dealer" || category === "registered-showroom";
}

function isActiveCustomer(
  customer: ReturnType<typeof useCustomerAuthStore.getState>["currentCustomer"],
): boolean {
  return Boolean(
    customer && customer.id && customer.accountStatus === "active",
  );
}

function isEligibleManagedCar(
  car: NewCar,
  dealers: ReturnType<typeof useDealerAuthStore.getState>["dealers"],
): boolean {
  if (car.listingStatus !== "active") {
    return false;
  }

  const dealer = dealers.find((item) => item.id === car.dealerId);

  return Boolean(
    dealer &&
    isDealerEligibleForPublicListings(dealer) &&
    isEligibleDealerCategory(dealer.registrationCategory),
  );
}

function TestDrivePage() {
  const { slug } = useParams<{ slug: string }>();
  const idPrefix = useId();

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const dealers = useDealerAuthStore((state) => state.dealers);

  const dealerCars = useNewCarStore((state) => state.cars);
  const deletedCars = useNewCarStore((state) => state.deletedCars);

  const addTestDrive = useTestDriveStore((state) => state.addTestDrive);

  const isDealerAccount = Boolean(currentDealer);

  const isCustomerLoggedIn = Boolean(
    currentCustomer &&
    currentCustomer.accountStatus === "active" &&
    !isDealerAccount,
  );

  // Managed inventory takes priority over demo inventory.
  const dealerCar = dealerCars.find((item) => item.slug === slug);

  // Deleted managed inventory must never fall back to demo inventory.
  const isDeletedCar = deletedCars.some((item) => item.car.slug === slug);

  const demoCar = isDeletedCar
    ? undefined
    : newCars.find((item) => item.slug === slug);

  const car: NewCar | undefined = dealerCar ?? demoCar;

  const isManagedListing = Boolean(dealerCar);

  const isManagedCarEligible = Boolean(
    dealerCar && isEligibleManagedCar(dealerCar, dealers),
  );

  const isCarAvailable = Boolean(
    car &&
    car.status === "available" &&
    Number.isInteger(car.stock) &&
    car.stock > 0 &&
    (!isManagedListing || isManagedCarEligible),
  );

  const submitLock = useRef(false);

  const [today, setToday] = useState(getDhakaToday);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successReference, setSuccessReference] = useState("");
  const [imageFailed, setImageFailed] = useState(false);

  const [formData, setFormData] = useState({
    customerName: currentCustomer?.fullName ?? "",
    phone: currentCustomer?.phone ?? "",
    email: currentCustomer?.email ?? "",
    preferredDate: "",
    preferredTime: "",
    message: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const fieldIds = {
    customerName: `${idPrefix}-customer-name`,
    phone: `${idPrefix}-phone`,
    email: `${idPrefix}-email`,
    preferredDate: `${idPrefix}-preferred-date`,
    preferredTime: `${idPrefix}-preferred-time`,
    message: `${idPrefix}-message`,
  };

  const carImage = car?.images?.[0];

  const availableTimeSlots = ALLOWED_TIME_SLOTS.filter((slot) => {
    if (!formData.preferredDate) {
      return true;
    }

    return isFutureDhakaSlot(formData.preferredDate, slot);
  });

  useEffect(() => {
    const refreshToday = () => {
      setToday(getDhakaToday());
    };

    refreshToday();

    const intervalId = window.setInterval(refreshToday, 30_000);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    setImageFailed(false);
  }, [slug, carImage]);

  // Synchronize contact details with the active customer account.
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
    currentCustomer?.accountStatus,
    currentDealer?.id,
    isCustomerLoggedIn,
  ]);

  const handleChange = (
    event: ChangeEvent<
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
      ...(name === "preferredDate" ? { preferredTime: "" } : {}),
    }));
  };

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};

    const customerName = formData.customerName.trim();
    const phone = formData.phone.trim();
    const email = formData.email.trim();
    const preferredDate = formData.preferredDate.trim();
    const preferredTime = formData.preferredTime.trim();
    const message = formData.message.trim();

    if (!customerName) {
      nextErrors.customerName = "Please enter your full name.";
    } else if (customerName.length > MAX_NAME_LENGTH) {
      nextErrors.customerName = "Name cannot exceed 100 characters.";
    }

    if (!/^01[3-9]\d{8}$/.test(phone)) {
      nextErrors.phone = "Enter a valid Bangladeshi mobile number.";
    }

    if (
      !email ||
      email.length > MAX_EMAIL_LENGTH ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!preferredDate) {
      nextErrors.preferredDate = "Please select a preferred date.";
    } else if (!isValidDate(preferredDate)) {
      nextErrors.preferredDate = "Please select a valid date.";
    } else if (preferredDate < getDhakaToday()) {
      nextErrors.preferredDate = "Please select today or a future date.";
    }

    if (!preferredTime) {
      nextErrors.preferredTime = "Please select a preferred time.";
    } else if (!ALLOWED_TIME_SLOTS.includes(preferredTime)) {
      nextErrors.preferredTime = "Please select an available time slot.";
    } else if (
      preferredDate &&
      !isFutureDhakaSlot(preferredDate, preferredTime)
    ) {
      nextErrors.preferredTime =
        "This time slot has already passed. Please select another time.";
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      nextErrors.message = "Message cannot exceed 2000 characters.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitLock.current || isSubmitting) {
      return;
    }

    // Recheck the latest authentication state.
    const latestCustomerState = useCustomerAuthStore.getState();
    const latestDealerState = useDealerAuthStore.getState();

    if (latestDealerState.currentDealer) {
      toast.error("Dealer and showroom accounts cannot request test drives.");
      return;
    }

    const activeCustomer = latestCustomerState.currentCustomer;

    if (
      !activeCustomer ||
      !isActiveCustomer(activeCustomer) ||
      !latestCustomerState.isAuthenticated()
    ) {
      toast.error("Your customer account is not active. Please login again.");
      return;
    }

    // Recheck inventory immediately before submission.
    const latestInventoryState = useNewCarStore.getState();

    const latestManagedCar = latestInventoryState.cars.find(
      (item) => item.slug === slug,
    );

    const latestDeletedCar = latestInventoryState.deletedCars.some(
      (item) =>
        item.car.slug === slug ||
        (latestManagedCar && item.car.id === latestManagedCar.id),
    );

    if (latestDeletedCar) {
      toast.error("This car is no longer available.");
      return;
    }

    // Managed inventory always takes priority over demo inventory.
    const latestDemoCar = newCars.find((item) => item.slug === slug);

    const currentCar: NewCar | undefined =
      latestManagedCar ?? (dealerCar ? undefined : latestDemoCar);

    if (!currentCar) {
      toast.error("This car is no longer available.");
      return;
    }

    if (
      currentCar.status !== "available" ||
      !Number.isInteger(currentCar.stock) ||
      currentCar.stock <= 0
    ) {
      toast.error("This car is currently unavailable.");
      return;
    }

    if (
      latestManagedCar &&
      !isEligibleManagedCar(latestManagedCar, latestDealerState.dealers)
    ) {
      toast.error(
        "This seller or listing is no longer eligible for test drive requests.",
      );
      return;
    }

    if (!validateForm()) {
      return;
    }

    // Recheck time immediately before creating the request.
    const currentDhakaDate = getDhakaToday();

    setToday(currentDhakaDate);

    if (
      formData.preferredDate < currentDhakaDate ||
      !isFutureDhakaSlot(formData.preferredDate, formData.preferredTime)
    ) {
      setErrors((previous) => ({
        ...previous,
        preferredTime: "This time slot has already passed.",
      }));

      toast.error("Please select a future time slot.");
      return;
    }

    // Use the active account ID and verified account contact details
    // as the identity source. Form contact details remain editable.
    const customerName = formData.customerName.trim();
    const customerPhone = formData.phone.trim();
    const customerEmail = formData.email.trim().toLowerCase();

    if (
      !customerName ||
      !customerPhone ||
      !customerEmail ||
      !activeCustomer.id
    ) {
      toast.error("Please complete your customer information.");
      return;
    }

    submitLock.current = true;
    setIsSubmitting(true);

    try {
      const now = new Date().toISOString();

      const testDrive: CarTestDrive = {
        id: createUniqueId(),
        referenceNumber: createTestDriveReference(),

        carId: currentCar.id,
        carSlug: currentCar.slug,
        carTitle: currentCar.title,
        carImage: currentCar.images?.[0],
        carPrice: currentCar.price,

        customerId: activeCustomer.id,
        customerName,
        customerEmail,
        customerPhone,

        dealerId: currentCar.dealerId,
        dealerName: currentCar.dealerName,

        preferredDate: formData.preferredDate,
        preferredTime: formData.preferredTime,
        message: formData.message.trim() || undefined,

        status: "pending",

        createdAt: now,
        updatedAt: now,
      };

      // Use getState() to avoid relying on a stale action reference.
      const success = useTestDriveStore.getState().addTestDrive(testDrive);

      if (!success) {
        toast.error(
          "We couldn't submit your request. You may already have an active request for this car, or the selected details may be invalid.",
          { duration: 5000 },
        );
        return;
      }

      setSuccessReference(testDrive.referenceNumber);

      setFormData((previous) => ({
        ...previous,
        preferredDate: "",
        preferredTime: "",
        message: "",
      }));

      toast.success("Your test drive request has been submitted!");
    } catch {
      toast.error(
        "Something went wrong while submitting your request. Please try again.",
      );
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]/70 px-4 py-3.5 text-sm text-[var(--text)] outline-none transition-all placeholder:text-[var(--muted)]/70 hover:border-[var(--muted)]/50 focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10";

  const labelClass = "mb-2.5 block text-sm font-semibold text-[var(--text)]";

  const sectionClass =
    "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6";

  const errorClass = "mt-2 text-xs font-medium text-red-500";

  if (!car) {
    return <Navigate to="/new-cars" replace />;
  }

  if (!isCarAvailable) {
    return <Navigate to={`/new-cars/${car.slug}`} replace />;
  }

  if (isDealerAccount) {
    return (
      <main className="min-h-screen bg-[var(--background)] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
          <div className="bg-[var(--surface-secondary)] px-6 py-12 text-center sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
              <LockKeyhole size={30} />
            </div>

            <h1 className="mt-5 text-2xl font-bold text-[var(--text)]">
              Customer Account Required
            </h1>

            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              Dealer and registered showroom accounts cannot request test
              drives. Please use a customer account to continue.
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to={`/new-cars/${car.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)]"
              >
                <ArrowLeft size={16} />
                Back to Car
              </Link>

              <Link
                to="/customer/login"
                state={{
                  from: `/new-cars/${car.slug}/test-drive`,
                  accountType: "customer",
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)]"
              >
                Customer Login
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!isCustomerLoggedIn) {
    return (
      <Navigate
        to="/customer/login"
        replace
        state={{
          from: `/new-cars/${car.slug}/test-drive`,
          accountType: "customer",
        }}
      />
    );
  }

  if (successReference) {
    return (
      <main className="min-h-screen bg-[var(--background)] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
          <div className="px-6 py-12 text-center sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 size={32} />
            </div>

            <span className="mt-6 inline-flex rounded-full bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-500">
              Pending dealer confirmation
            </span>

            <h1 className="mt-4 text-2xl font-extrabold text-[var(--text)] sm:text-3xl">
              Test Drive Request Submitted!
            </h1>

            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              Your request has been sent to the dealer. Your appointment is not
              confirmed yet. The dealer will review your preferred schedule.
            </p>

            <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5">
              <p className="text-xs text-[var(--muted)]">Request Reference</p>
              <p className="mt-2 text-xl font-extrabold tracking-wider text-[var(--accent)]">
                {successReference}
              </p>
            </div>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to={`/new-cars/${car.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
              >
                <ArrowLeft size={16} />
                Back to Car
              </Link>

              <Link
                to="/account"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                My Account
                <ArrowRight size={16} />
              </Link>
            </div>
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
          className="group mb-7 inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--text)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] transition group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)]/10">
            <ArrowLeft size={16} />
          </span>
          Back to Car Details
        </Link>

        <div className="relative mb-9 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-secondary)] px-6 py-8 sm:px-9 sm:py-10">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[var(--accent)]/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-3 py-1.5 text-[11px] font-bold tracking-wider text-[var(--accent)]">
                <Sparkles size={13} />
                AUTONEST TEST DRIVE
              </span>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl">
                Book a Test Drive
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--muted)] sm:text-base">
                Experience your selected car before making a decision. Choose
                your preferred date and time to send a request to the dealer.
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
                  No payment required
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          {[
            {
              icon: User,
              title: "Your Details",
              description: "Customer information",
            },
            {
              icon: CalendarDays,
              title: "Preferred Schedule",
              description: "Choose date and time",
            },
            {
              icon: CheckCircle2,
              title: "Dealer Confirmation",
              description: "Wait for approval",
            },
          ].map((step) => {
            const StepIcon = step.icon;

            return (
              <div
                key={step.title}
                className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]/10 text-[var(--accent)]">
                  <StepIcon size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--text)]">
                    {step.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_370px]">
          <section className="min-w-0">
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5 sm:p-6">
                <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-[var(--accent)]/10 blur-3xl" />

                <div className="relative flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
                    <CarFront size={25} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[var(--text)]">
                      Request Your Test Drive
                    </h2>
                    <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
                      Complete the form and the selling dealer will contact you
                      about your preferred appointment.
                    </p>
                  </div>
                </div>

                <div className="relative mt-5 flex items-center gap-2 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
                  <CheckCircle2 size={15} className="text-[var(--accent)]" />
                  Requesting as
                  <span className="font-semibold text-[var(--text)]">
                    {currentCustomer?.fullName}
                  </span>
                </div>
              </div>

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
                      Confirm your contact details.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor={fieldIds.customerName}
                      className={labelClass}
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <User
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                      />
                      <input
                        id={fieldIds.customerName}
                        name="customerName"
                        value={formData.customerName}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        autoComplete="name"
                        maxLength={MAX_NAME_LENGTH}
                        aria-invalid={Boolean(errors.customerName)}
                        className={`${inputClass} pl-11`}
                      />
                    </div>
                    {errors.customerName && (
                      <p className={errorClass} role="alert">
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
                          className={`${inputClass} pl-11`}
                        />
                      </div>
                      {errors.phone && (
                        <p className={errorClass} role="alert">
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
                          maxLength={MAX_EMAIL_LENGTH}
                          aria-invalid={Boolean(errors.email)}
                          className={`${inputClass} pl-11`}
                        />
                      </div>
                      {errors.email && (
                        <p className={errorClass} role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              <section className={sectionClass}>
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                    <CalendarDays size={19} />
                  </div>
                  <div>
                    <h3 className="font-bold text-[var(--text)]">
                      Preferred Test Drive Schedule
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      Select a date and preferred time.
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={fieldIds.preferredDate}
                      className={labelClass}
                    >
                      Preferred Date
                    </label>
                    <div className="relative">
                      <CalendarDays
                        size={17}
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
                        className={`${inputClass} pl-11`}
                      />
                    </div>
                    {errors.preferredDate && (
                      <p className={errorClass} role="alert">
                        {errors.preferredDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={fieldIds.preferredTime}
                      className={labelClass}
                    >
                      Preferred Time
                    </label>
                    <div className="relative">
                      <Clock
                        size={17}
                        className="absolute left-4 top-1/2 z-10 -translate-y-1/2 text-[var(--muted)]"
                      />
                      <select
                        id={fieldIds.preferredTime}
                        name="preferredTime"
                        value={formData.preferredTime}
                        onChange={handleChange}
                        aria-invalid={Boolean(errors.preferredTime)}
                        className={`${inputClass} appearance-none pl-11`}
                      >
                        <option value="">Select a time</option>
                        {ALLOWED_TIME_SLOTS.map((slot) => {
                          const disabled =
                            Boolean(formData.preferredDate) &&
                            !isFutureDhakaSlot(formData.preferredDate, slot);

                          const [hour, minute] = slot.split(":").map(Number);

                          const period = hour >= 12 ? "PM" : "AM";
                          const displayHour = hour % 12 || 12;

                          const label = `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;

                          return (
                            <option key={slot} value={slot} disabled={disabled}>
                              {label}
                              {disabled ? " (Passed)" : ""}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    {errors.preferredTime && (
                      <p className={errorClass} role="alert">
                        {errors.preferredTime}
                      </p>
                    )}
                    {formData.preferredDate &&
                      availableTimeSlots.length === 0 && (
                        <p className={errorClass} role="status">
                          No future time slots remain today. Please select
                          another date.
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
                    Your selected date and time are preferences only. The
                    appointment becomes confirmed after the dealer approves and
                    schedules your request.
                  </p>
                </div>
              </section>

              <section className={sectionClass}>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                    <MessageSquare size={19} />
                  </div>
                  <div>
                    <h3 className="font-bold text-[var(--text)]">
                      Additional Message
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      Optional questions or special requests.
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
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder="Tell the dealer anything they should know..."
                  aria-invalid={Boolean(errors.message)}
                  className={`${inputClass} resize-none`}
                />

                {errors.message && (
                  <p className={errorClass} role="alert">
                    {errors.message}
                  </p>
                )}

                <p className="mt-2 text-right text-xs text-[var(--muted)]">
                  {formData.message.length}/2000
                </p>
              </section>

              <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5 sm:p-6">
                <div className="mb-5 flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent)]">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[var(--text)]">
                      Ready to request your test drive?
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                      The dealer will review your request and confirm the
                      appointment if the schedule is available.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!isCarAvailable || isSubmitting}
                  className="group relative flex w-full items-center justify-between overflow-hidden rounded-xl bg-gradient-to-r from-[var(--accent)] to-[var(--accent)]/80 px-5 py-4 text-left text-[var(--accent-foreground)] shadow-lg shadow-[var(--accent)]/20 transition-all hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="relative flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/10">
                      {isSubmitting ? (
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      ) : (
                        <CalendarDays size={20} />
                      )}
                    </span>
                    <span>
                      <span className="block text-sm font-extrabold">
                        {isSubmitting
                          ? "Submitting Request..."
                          : "Submit Test Drive Request"}
                      </span>
                      <span className="mt-0.5 block text-[10px] font-medium opacity-75">
                        {isSubmitting
                          ? "Please wait a moment"
                          : "No payment required"}
                      </span>
                    </span>
                  </span>
                  <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-black/10">
                    <ArrowRight size={20} />
                  </span>
                </button>

                <p className="mt-4 flex items-center justify-center gap-2 text-center text-[11px] leading-5 text-[var(--muted)]">
                  <ShieldCheck size={13} className="shrink-0" />
                  Your contact information is used for this request.
                </p>
                <p className="mt-2 text-center text-[10px] text-[var(--muted)]/80">
                  Demo request · Saved in your browser · Dealer confirmation
                  required
                </p>
              </div>
            </form>
          </section>

          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
              <div className="relative flex h-56 items-center justify-center bg-[var(--surface-secondary)]">
                {carImage && !imageFailed ? (
                  <img
                    src={carImage}
                    alt={car.title}
                    onError={() => setImageFailed(true)}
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
                    Available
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
                      {car.engineCC.toLocaleString("en-BD")} CC
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                  <span className="text-sm text-[var(--muted)]">
                    Vehicle Price
                  </span>
                  <span className="text-xl font-extrabold text-[var(--accent)]">
                    {formatPrice(car.price)}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-bold text-[var(--text)]">Selling Dealer</h3>
                {car.dealerVerified && (
                  <BadgeCheck size={19} className="text-emerald-500" />
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-sm font-extrabold text-[var(--accent)]">
                  {car.dealerName.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--text)]">
                    {car.dealerName}
                  </p>
                  {car.dealerVerified ? (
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
                <span>{car.location}</span>
              </div>
            </div>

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
                    Submitting a test drive request is free. The dealer will
                    contact you after reviewing your preferred schedule.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5">
              <div className="flex items-center gap-2">
                <Clock size={17} className="text-[var(--accent)]" />
                <h3 className="text-sm font-bold text-[var(--text)]">
                  Before You Request
                </h3>
              </div>
              <ul className="mt-3 space-y-2.5 text-xs leading-5 text-[var(--muted)]">
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={14}
                    className="mt-0.5 shrink-0 text-[var(--accent)]"
                  />
                  Choose a suitable future date and preferred time.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={14}
                    className="mt-0.5 shrink-0 text-[var(--accent)]"
                  />
                  Wait for the dealer to confirm your appointment.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={14}
                    className="mt-0.5 shrink-0 text-[var(--accent)]"
                  />
                  Your request does not reserve or reduce vehicle stock.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default TestDrivePage;
