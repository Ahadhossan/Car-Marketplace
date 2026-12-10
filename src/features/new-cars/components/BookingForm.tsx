import { useEffect, useRef, useState } from "react";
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

import { useBookingStore } from "../../../store/bookingStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useDealerAuthStore } from "../../../store/dealerAuthStore";

import type { NewCar } from "../../../types/newCar";
import type { CarBooking } from "../../../types/booking";

import toast from "react-hot-toast";

interface BookingFormProps {
  car: NewCar;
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
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function BookingForm({ car }: BookingFormProps) {
  const navigate = useNavigate();

  const addBooking = useBookingStore((state) => state.addBooking);

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const isDealerAccount = Boolean(currentDealer);
  const isCustomerLoggedIn = Boolean(currentCustomer) && !isDealerAccount;

  const bookedById = isCustomerLoggedIn ? currentCustomer?.id : undefined;

  const bookedByName = isCustomerLoggedIn
    ? (currentCustomer?.fullName ?? "")
    : "";

  const accountPhone = isCustomerLoggedIn ? (currentCustomer?.phone ?? "") : "";

  const accountEmail = isCustomerLoggedIn ? (currentCustomer?.email ?? "") : "";

  const isOwnCar = Boolean(currentDealer && currentDealer.id === car.dealerId);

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

  const today = getDhakaToday();

  const isCarAvailable = car.status === "available" && car.stock > 0;

  // Keep customer information synchronized when account data loads or changes.
  useEffect(() => {
    if (!currentCustomer || currentDealer) return;

    setFormData((previous) => ({
      ...previous,
      customerName: currentCustomer.fullName ?? "",
      phone: currentCustomer.phone ?? "",
      email: currentCustomer.email ?? "",
    }));
  }, [
    currentCustomer?.id,
    currentCustomer?.fullName,
    currentCustomer?.phone,
    currentCustomer?.email,
    currentDealer,
  ]);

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

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName = "Please enter your full name.";
    }

    if (!/^01[3-9]\d{8}$/.test(formData.phone.trim())) {
      newErrors.phone = "Enter a valid Bangladeshi mobile number.";
    }

    if (
      !formData.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!formData.preferredDate) {
      newErrors.preferredDate = "Please select a preferred date.";
    } else if (formData.preferredDate < today) {
      newErrors.preferredDate = "Please select today or a future date.";
    }

    if (!formData.preferredTime) {
      newErrors.preferredTime = "Please select a preferred time.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitLock.current || isSubmitting) return;

    if (isDealerAccount) {
      toast.error("Dealer and showroom accounts cannot book cars.");
      return;
    }

    if (!currentCustomer || !bookedById) {
      toast.error("Please login with a customer account to book this car.");

      navigate("/customer/login", {
        state: {
          from: `/new-cars/${car.slug}/book`,
          accountType: "customer",
        },
      });

      return;
    }

    if (isOwnCar) {
      toast.error("You cannot book your own listed car.");
      return;
    }

    if (!isCarAvailable) {
      toast.error("This car is currently unavailable.");
      return;
    }

    if (!validateForm()) return;

    if (formData.preferredDate < getDhakaToday()) {
      setErrors((previous) => ({
        ...previous,
        preferredDate: "This date has already passed. Select another date.",
      }));

      toast.error("Please select a valid booking date.");
      return;
    }

    submitLock.current = true;
    setIsSubmitting(true);

    try {
      const booking: CarBooking = {
        id: createUniqueId(),
        reference: createBookingReference(),

        customerId: bookedById,

        bookedById,
        bookedByName,
        bookedByRole: "customer",

        carId: car.id,
        carSlug: car.slug,
        carTitle: car.title,
        variant: car.variant,
        price: car.price,

        dealerId: car.dealerId,
        dealerName: car.dealerName,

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

      const success = addBooking(booking);

      if (!success) {
        toast.error(
          "We couldn't submit this booking. The selected showroom slot may already be occupied. Please choose another time.",
          { duration: 5000 },
        );

        return;
      }

      toast.success("Your booking request has been submitted!");

      navigate(`/booking/confirmation/${booking.reference}`);
    } catch {
      toast.error(
        "Something went wrong while submitting your booking. Please try again.",
      );
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)]/70 px-4 py-3.5 text-sm text-[var(--text)] outline-none transition-all duration-200 placeholder:text-[var(--muted)]/70 hover:border-[var(--muted)]/50 focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10";

  const labelClass = "mb-2.5 block text-sm font-semibold text-[var(--text)]";

  const sectionClass =
    "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6";

  const errorClass = "mt-2 text-xs font-medium text-red-500";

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
            onClick={() => {
              navigate("/customer/login", {
                state: {
                  from: `/new-cars/${car.slug}/book`,
                  accountType: "customer",
                },
              });
            }}
            className="mt-7 inline-flex items-center gap-3 rounded-xl bg-[var(--accent)] px-7 py-3.5 text-sm font-bold text-[var(--accent-foreground)] shadow-lg shadow-[var(--accent)]/20 transition-all hover:-translate-y-0.5 hover:shadow-xl"
          >
            Customer Login
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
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
            <label className={labelClass}>Full Name</label>

            <div className="relative">
              <User
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />

              <input
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
                maxLength={100}
                className={`${inputClass} pl-11`}
              />
            </div>

            {errors.customerName && (
              <p className={errorClass}>{errors.customerName}</p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Mobile Number</label>

              <div className="relative">
                <Phone
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="01XXXXXXXXX"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={11}
                  className={`${inputClass} pl-11`}
                />
              </div>

              {errors.phone && <p className={errorClass}>{errors.phone}</p>}
            </div>

            <div>
              <label className={labelClass}>Email Address</label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  autoComplete="email"
                  maxLength={254}
                  className={`${inputClass} pl-11`}
                />
              </div>

              {errors.email && <p className={errorClass}>{errors.email}</p>}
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
            <label className={labelClass}>Preferred Date</label>

            <div className="relative">
              <CalendarDays
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />

              <input
                type="date"
                name="preferredDate"
                min={today}
                value={formData.preferredDate}
                onChange={handleChange}
                className={`${inputClass} pl-11`}
              />
            </div>

            {errors.preferredDate && (
              <p className={errorClass}>{errors.preferredDate}</p>
            )}
          </div>

          <div>
            <label className={labelClass}>Preferred Time</label>

            <div className="relative">
              <Clock
                size={17}
                className="absolute left-4 top-1/2 z-10 -translate-y-1/2 text-[var(--muted)]"
              />

              <select
                name="preferredTime"
                value={formData.preferredTime}
                onChange={handleChange}
                className={`${inputClass} appearance-none pl-11`}
              >
                <option value="">Select a time</option>
                <option value="10:00 AM">10:00 AM</option>
                <option value="11:00 AM">11:00 AM</option>
                <option value="12:00 PM">12:00 PM</option>
                <option value="02:00 PM">02:00 PM</option>
                <option value="03:00 PM">03:00 PM</option>
                <option value="04:00 PM">04:00 PM</option>
                <option value="05:00 PM">05:00 PM</option>
              </select>
            </div>

            {errors.preferredTime && (
              <p className={errorClass}>{errors.preferredTime}</p>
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

        <textarea
          name="message"
          value={formData.message}
          onChange={handleChange}
          rows={4}
          maxLength={1000}
          placeholder="Write your questions or special requests here..."
          className={`${inputClass} resize-none`}
        />

        <p className="mt-2 text-right text-xs text-[var(--muted)]">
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
          disabled={
            !isCarAvailable || isOwnCar || !isCustomerLoggedIn || isSubmitting
          }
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
                  : isOwnCar
                    ? "Own Car Cannot Be Booked"
                    : !isCarAvailable
                      ? "Car Unavailable"
                      : !isCustomerLoggedIn
                        ? "Customer Login Required"
                        : "Confirm My Booking"}
              </span>

              <span className="mt-0.5 block text-[10px] font-medium opacity-75">
                {isSubmitting
                  ? "Please wait a moment"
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
