import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  UserRound,
  Mail,
  Phone,
  Lock,
  CarFront,
  ArrowRight,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";

import {
  normalizeBangladeshPhone,
  useCustomerAuthStore,
} from "../../../../store/customerAuthStore";

const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(3, "Name must be at least 3 characters.")
      .max(100, "Name cannot exceed 100 characters."),

    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(254, "Email address is too long."),

    phone: z
      .string()
      .trim()
      .refine(
        (value) => Boolean(normalizeBangladeshPhone(value)),
        "Enter a valid Bangladesh mobile number.",
      ),

    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password cannot exceed 128 characters."),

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

export default function CustomerRegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const registerCustomer = useCustomerAuthStore(
    (state) => state.registerCustomer,
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    const result = registerCustomer(data);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);

    // Preserve a valid original destination for the login page.
    const from = location.state?.from;

    const loginState =
      typeof from === "string" && from.startsWith("/") && !from.startsWith("//")
        ? { from }
        : null;

    navigate("/customer/login", {
      replace: true,
      state: loginState,
    });
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-3.5 pl-11 pr-4 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]";

  return (
    <main className="min-h-screen bg-[var(--background)] px-5 py-12 text-[var(--text)] sm:px-8 lg:py-20">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl lg:grid-cols-2">
        {/* Left Side */}
        <div className="relative hidden min-h-[700px] overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85"
            alt="Luxury car"
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
            decoding="async"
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
              <span className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm backdrop-blur">
                Your Journey Starts Here
              </span>

              <h1 className="mt-7 text-5xl font-bold leading-tight">
                Find Your Dream Car.
                <span className="mt-2 block text-[var(--accent)]">
                  Make It Yours.
                </span>
              </h1>

              <p className="mt-6 max-w-md leading-8 text-white/75">
                Join AutoNest to discover cars, connect with sellers, and share
                your own car listings.
              </p>
            </div>

            <p className="text-sm text-white/60">
              Find Your Dream Car, Drive Your Future.
            </p>
          </div>
        </div>

        {/* Registration Form */}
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
              <span className="text-sm font-semibold uppercase tracking-widest text-[var(--accent)]">
                Customer Account
              </span>

              <h2 className="mt-3 text-3xl font-bold">Create Your Account</h2>

              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                Register to save your favorite cars and post your own used car
                listings.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-sm font-medium"
                >
                  Full Name
                </label>

                <div className="relative">
                  <UserRound
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    size={18}
                  />

                  <input
                    id="fullName"
                    {...register("fullName")}
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={
                      errors.fullName ? "fullName-error" : undefined
                    }
                    className={inputClass}
                  />
                </div>

                {errors.fullName && (
                  <p
                    id="fullName-error"
                    className="mt-1.5 text-xs text-red-500"
                  >
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    size={18}
                  />

                  <input
                    id="email"
                    {...register("email")}
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    className={inputClass}
                  />
                </div>

                {errors.email && (
                  <p id="email-error" className="mt-1.5 text-xs text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-medium"
                >
                  Mobile Number
                </label>

                <div className="relative">
                  <Phone
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    size={18}
                  />

                  <input
                    id="phone"
                    {...register("phone")}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="01XXXXXXXXX or +8801XXXXXXXXX"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? "phone-error" : "phone-hint"
                    }
                    className={inputClass}
                  />
                </div>

                {errors.phone ? (
                  <p id="phone-error" className="mt-1.5 text-xs text-red-500">
                    {errors.phone.message}
                  </p>
                ) : (
                  <p
                    id="phone-hint"
                    className="mt-1.5 text-xs text-[var(--muted)]"
                  >
                    Use your Bangladesh mobile number.
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium"
                >
                  Password
                </label>

                <div className="relative">
                  <Lock
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    size={18}
                  />

                  <input
                    id="password"
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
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
                  <p
                    id="password-error"
                    className="mt-1.5 text-xs text-red-500"
                  >
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium"
                >
                  Confirm Password
                </label>

                <div className="relative">
                  <Lock
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    size={18}
                  />

                  <input
                    id="confirmPassword"
                    {...register("confirmPassword")}
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={
                      errors.confirmPassword
                        ? "confirmPassword-error"
                        : undefined
                    }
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
                  <p
                    id="confirmPassword-error"
                    className="mt-1.5 text-xs text-red-500"
                  >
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
                    aria-invalid={Boolean(errors.terms)}
                    aria-describedby={errors.terms ? "terms-error" : undefined}
                  />

                  <span>
                    I agree to the Terms & Conditions and Privacy Policy.
                  </span>
                </label>

                {errors.terms && (
                  <p id="terms-error" className="mt-1.5 text-xs text-red-500">
                    {errors.terms.message}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3.5 font-semibold text-[var(--accent-foreground)] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}
                <ArrowRight size={18} />
              </button>
            </form>

            {/* Login Link */}
            <p className="mt-7 text-center text-sm text-[var(--muted)]">
              Already have an account?{" "}
              <Link
                to="/customer/login"
                state={location.state}
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
