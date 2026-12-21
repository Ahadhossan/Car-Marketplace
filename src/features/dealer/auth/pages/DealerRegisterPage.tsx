import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Store,
  Mail,
  Phone,
  Lock,
  CarFront,
  ArrowRight,
  MapPin,
  Home,
  ShieldCheck,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";

const registerSchema = z
  .object({
    businessName: z
      .string()
      .trim()
      .min(3, "Dealership name must be at least 3 characters."),
    email: z.string().trim().email("Enter a valid email address."),
    phone: z
      .string()
      .regex(/^01[3-9]\d{8}$/, "Enter a valid Bangladesh mobile number."),
    address: z.string().trim().min(5, "Please enter your dealership address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string(),
    terms: z.boolean().refine((value) => value, {
      message: "You must accept the Terms & Conditions.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function DealerRegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const registerDealer = useDealerAuthStore((state) => state.registerDealer);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      businessName: "",
      email: "",
      phone: "",
      address: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    const result = registerDealer({
      businessName: data.businessName,
      email: data.email,
      phone: data.phone,
      address: data.address,
      password: data.password,
      confirmPassword: data.confirmPassword,
    });

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);

    const from = location.state?.from;

    navigate("/dealer/login", {
      replace: true,
      state: {
        from:
          typeof from === "string" &&
          from.startsWith("/") &&
          !from.startsWith("//")
            ? from
            : undefined,
        accountType: "authorized-dealer",
      },
    });
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-3.5 pl-11 pr-4 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]";

  return (
    <main className="min-h-screen bg-[var(--background)] px-5 py-12 text-[var(--text)] sm:px-8 lg:py-20">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl lg:grid-cols-2">
        {/* Left Side */}
        <div className="relative hidden min-h-[750px] overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85"
            alt="Luxury car"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />

          <div className="relative flex h-full flex-col justify-between p-12 text-white">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                <CarFront size={26} />
              </div>

              <span className="text-2xl font-extrabold">
                Auto<span className="text-[var(--accent)]">Nest</span>
              </span>
            </Link>

            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm backdrop-blur">
                <ShieldCheck size={16} />
                Authorized Dealer Registration
              </span>

              <h1 className="mt-7 text-5xl font-bold leading-tight">
                Grow Your
                <span className="mt-2 block text-[var(--accent)]">
                  Automotive Business.
                </span>
              </h1>

              <p className="mt-6 max-w-md leading-8 text-white/75">
                Join AutoNest as an Authorized Dealer to showcase your vehicle
                inventory, reach potential buyers, and manage your dealership in
                one place.
              </p>
            </div>

            <p className="text-sm text-white/60">
              Your Business. More Opportunities.
            </p>
          </div>
        </div>

        {/* Authorized Dealer Registration Form */}
        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-md">
            <Link
              to="/"
              className="mb-8 inline-flex items-center gap-2 lg:hidden"
            >
              <CarFront className="text-[var(--accent)]" size={28} />

              <span className="text-xl font-extrabold">
                Auto<span className="text-[var(--accent)]">Nest</span>
              </span>
            </Link>

            <div>
              <span className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-[var(--accent)]">
                <Store size={17} />
                Authorized Dealer Account
              </span>

              <h2 className="mt-3 text-3xl font-bold">
                Register Your Dealership
              </h2>

              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                Create your Authorized Dealer account to manage your dealership
                and showcase your new and used vehicle inventory.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              {/* Dealership Name */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Dealership Name
                </label>

                <div className="relative">
                  <Store
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    size={18}
                  />

                  <input
                    {...register("businessName")}
                    placeholder="Enter your dealership name"
                    className={inputClass}
                  />
                </div>

                {errors.businessName && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.businessName.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Business Email Address
                </label>

                <div className="relative">
                  <Mail
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    size={18}
                  />

                  <input
                    {...register("email")}
                    type="email"
                    placeholder="business@example.com"
                    className={inputClass}
                  />
                </div>

                {errors.email && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Contact Number
                </label>

                <div className="relative">
                  <Phone
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    size={18}
                  />

                  <input
                    {...register("phone")}
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    className={inputClass}
                  />
                </div>

                {errors.phone && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              {/* Address */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Dealership Address
                </label>

                <div className="relative">
                  <MapPin
                    className="absolute left-4 top-4 text-[var(--muted)]"
                    size={18}
                  />

                  <textarea
                    {...register("address")}
                    rows={2}
                    placeholder="Enter your dealership address"
                    className={`${inputClass} resize-none pl-11`}
                  />
                </div>

                {errors.address && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.address.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Password
                </label>

                <div className="relative">
                  <Lock
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    size={18}
                  />

                  <input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 8 characters"
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--accent)]"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Confirm Password
                </label>

                <div className="relative">
                  <Lock
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    size={18}
                  />

                  <input
                    {...register("confirmPassword")}
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--accent)]"
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Terms */}
              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm text-[var(--muted)]">
                  <input
                    {...register("terms")}
                    type="checkbox"
                    className="mt-1 h-4 w-4 accent-[var(--accent)]"
                  />

                  <span>
                    I agree to the Terms & Conditions and Privacy Policy.
                  </span>
                </label>

                {errors.terms && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.terms.message}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3.5 font-semibold text-[var(--accent-foreground)] transition hover:brightness-95 disabled:opacity-60"
              >
                {isSubmitting ? "Creating Account..." : "Create Dealer Account"}

                <ArrowRight size={18} />
              </button>
            </form>

            {/* Login Link */}
            <p className="mt-7 text-center text-sm text-[var(--muted)]">
              Already have an Authorized Dealer account?{" "}
              <Link
                to="/dealer/login"
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Dealer Login
              </Link>
            </p>

            {/* Showroom Registration Link */}
            <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4 text-center">
              <p className="text-sm text-[var(--muted)]">
                Registering a showroom instead?
              </p>

              <Link
                to="/showroom/register"
                className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                Register as a Showroom
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Back to Website */}
            <div className="mt-8 border-t border-[var(--border)] pt-6">
              <Link
                to="/"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--muted)] transition hover:border-[var(--accent)] hover:bg-[var(--surface-secondary)] hover:text-[var(--accent)]"
              >
                <Home size={18} />
                Back to Website
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
