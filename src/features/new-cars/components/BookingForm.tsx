import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  User,
  Phone,
  Mail,
  MessageSquare,
} from "lucide-react";

import { useBookingStore } from "../../../store/bookingStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useDealerAuthStore } from "../../../store/dealerAuthStore";

import type { NewCar } from "../../../types/newCar";
import type { CarBooking, BookingActorRole } from "../../../types/booking";

import toast from "react-hot-toast";

interface BookingFormProps {
  car: NewCar;
}

function BookingForm({ car }: BookingFormProps) {
  const navigate = useNavigate();

  const addBooking = useBookingStore((state) => state.addBooking);

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  // Dealer login থাকলে Dealer/Showroom account-কে priority দেওয়া হবে
  const isDealerAccount = Boolean(currentDealer);

  const bookedById = currentDealer?.id ?? currentCustomer?.id;

  const bookedByName =
    currentDealer?.businessName ?? currentCustomer?.fullName ?? "";

  const bookedByRole: BookingActorRole | undefined = currentDealer
    ? currentDealer.registrationCategory === "registered-showroom"
      ? "showroom"
      : "dealer"
    : currentCustomer
      ? "customer"
      : undefined;

  const accountPhone = currentDealer?.phone ?? currentCustomer?.phone ?? "";
  const accountEmail = currentDealer?.email ?? currentCustomer?.email ?? "";

  const isOwnCar = !!currentDealer && currentDealer.id === car.dealerId;

  const [formData, setFormData] = useState({
    customerName: bookedByName,
    phone: accountPhone,
    email: accountEmail,
    preferredDate: "",
    preferredTime: "",
    message: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const today = new Date().toISOString().split("T")[0];

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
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
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!formData.preferredDate) {
      newErrors.preferredDate = "Please select a preferred date.";
    } else if (formData.preferredDate < today) {
      newErrors.preferredDate = "Please select a future date.";
    }

    if (!formData.preferredTime) {
      newErrors.preferredTime = "Please select a preferred time.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Login check
    if (!bookedById || !bookedByRole) {
      toast.error("Please login to book this car.");

      navigate("/customer/login", {
        state: { from: `/new-cars/${car.slug}/book` },
      });

      return;
    }

    // নিজের গাড়ি বুক করা যাবে না
    if (isOwnCar) {
      toast.error("You cannot book your own listed car.");
      return;
    }

    // Car availability check
    if (car.status !== "available" || car.stock <= 0) {
      toast.error("This car is currently unavailable.");
      return;
    }

    if (!validateForm()) return;

    const booking: CarBooking = {
      id: crypto.randomUUID(),
      reference: `AN-${Date.now().toString().slice(-8)}`,

      // Customer account reference
      ...(bookedByRole === "customer" ? { customerId: bookedById } : {}),

      // Who actually created this booking
      bookedById,
      bookedByName,
      bookedByRole,

      // Car Information
      carId: car.id,
      carSlug: car.slug,
      carTitle: car.title,
      variant: car.variant,
      price: car.price,

      // Selling Dealer Information
      dealerId: car.dealerId,
      dealerName: car.dealerName,

      // Booking Contact Information
      customerName: formData.customerName.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),

      // Booking Schedule
      preferredDate: formData.preferredDate,
      preferredTime: formData.preferredTime,
      message: formData.message.trim(),

      status: "pending",
      createdAt: new Date().toISOString(),

      carType: "new",
    };

    addBooking(booking);

    toast.success("Demo booking request saved!");

    navigate(`/booking/confirmation/${booking.reference}`);
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]";

  const labelClass = "mb-2 block text-sm font-medium text-[var(--text)]";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--text)]">
          Your Information
        </h2>

        <p className="mt-1 text-sm text-[var(--muted)]">
          Your account information is automatically filled in. You can edit it
          before submitting your booking request.
        </p>

        {bookedByRole && (
          <p className="mt-2 text-xs text-[var(--accent)]">
            Booking as:{" "}
            {bookedByRole === "customer"
              ? "Customer"
              : bookedByRole === "showroom"
                ? "Registered Showroom"
                : "Authorized Dealer"}
          </p>
        )}
      </div>

      <div>
        <label className={labelClass}>
          <User size={15} className="mr-2 inline" />
          Full Name
        </label>

        <input
          name="customerName"
          value={formData.customerName}
          onChange={handleChange}
          placeholder="Enter your full name"
          className={inputClass}
        />

        {errors.customerName && (
          <p className="mt-1 text-xs text-red-500">{errors.customerName}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>
            <Phone size={15} className="mr-2 inline" />
            Mobile Number
          </label>

          <input
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="01XXXXXXXXX"
            inputMode="numeric"
            className={inputClass}
          />

          {errors.phone && (
            <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>
            <Mail size={15} className="mr-2 inline" />
            Email Address
          </label>

          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="example@email.com"
            className={inputClass}
          />

          {errors.email && (
            <p className="mt-1 text-xs text-red-500">{errors.email}</p>
          )}
        </div>
      </div>

      <div>
        <h3 className="mb-4 text-lg font-semibold text-[var(--text)]">
          Preferred Showroom Visit
        </h3>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>
              <CalendarDays size={15} className="mr-2 inline" />
              Preferred Date
            </label>

            <input
              type="date"
              name="preferredDate"
              min={today}
              value={formData.preferredDate}
              onChange={handleChange}
              className={inputClass}
            />

            {errors.preferredDate && (
              <p className="mt-1 text-xs text-red-500">
                {errors.preferredDate}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              <Clock size={15} className="mr-2 inline" />
              Preferred Time
            </label>

            <select
              name="preferredTime"
              value={formData.preferredTime}
              onChange={handleChange}
              className={inputClass}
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

            {errors.preferredTime && (
              <p className="mt-1 text-xs text-red-500">
                {errors.preferredTime}
              </p>
            )}
          </div>
        </div>
      </div>

      <div>
        <label className={labelClass}>
          <MessageSquare size={15} className="mr-2 inline" />
          Additional Message (Optional)
        </label>

        <textarea
          name="message"
          value={formData.message}
          onChange={handleChange}
          rows={4}
          placeholder="Any questions or special requests..."
          className={`${inputClass} resize-none`}
        />
      </div>

      <button
        type="submit"
        disabled={car.status !== "available" || car.stock <= 0 || isOwnCar}
        className="w-full rounded-xl bg-[var(--accent)] px-6 py-3.5 font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isOwnCar ? "You Cannot Book Your Own Car" : "Submit Booking Request"}
      </button>

      <p className="text-center text-xs text-[var(--muted)]">
        Demo only. This request is saved in your browser and is not sent to the
        dealer.
      </p>
    </form>
  );
}

export default BookingForm;
