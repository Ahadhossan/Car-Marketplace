import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  CarFront,
  ArrowRight,
  Store,
  Home,
  ShieldCheck,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useCustomerAuthStore } from "../../../../store/customerAuthStore";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function ShowroomLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);

  const loginDealer = useDealerAuthStore((state) => state.loginDealer);
  const logoutCustomer = useCustomerAuthStore((state) => state.logoutCustomer);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    // Only Registered Showroom accounts can use this portal.
    const result = loginDealer(data, "registered-showroom");

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    // Clear customer session after successful showroom login.
    logoutCustomer();

    const loggedInDealer = useDealerAuthStore.getState().currentDealer;

    toast.success(result.message);

    // Force password change after admin password reset.
    if (loggedInDealer?.mustChangePassword) {
      navigate("/dealer/change-password", { replace: true });
      return;
    }

    // Restore originally requested page when available.
    const from = location.state?.from;

    const redirectTo =
      typeof from === "string" && from.startsWith("/") && !from.startsWith("//")
        ? from
        : from &&
            typeof from === "object" &&
            typeof from.pathname === "string" &&
            from.pathname.startsWith("/") &&
            !from.pathname.startsWith("//")
          ? from.pathname
          : "/dealer/dashboard";

    navigate(redirectTo, { replace: true });
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-3.5 pl-11 pr-12 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]";

  return (
    <main className="min-h-screen bg-[var(--background)] px-5 py-12 text-[var(--text)] sm:px-8 lg:py-20">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl lg:grid-cols-2">
        {/* Left Side */}
        <div className="relative hidden min-h-[650px] overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1562141961-b3d3c4a7b6d4?auto=format&fit=crop&w=1200&q=85"
            alt="Modern automotive showroom"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20" />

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
                Registered Showroom Portal
              </span>

              <h1 className="mt-7 text-5xl font-bold leading-tight">
                Showcase Your
                <span className="mt-2 block text-[var(--accent)]">
                  Automotive Showroom.
                </span>
              </h1>

              <p className="mt-6 max-w-md leading-8 text-white/75">
                Access your registered showroom dashboard, manage your new
                vehicle inventory, and connect with potential customers through
                AutoNest.
              </p>
            </div>

            <p className="text-sm text-white/60">
              Your Showroom. More Opportunities.
            </p>
          </div>
        </div>

        {/* Registered Showroom Login Form */}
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
                Registered Showroom
              </span>

              <h2 className="mt-3 text-3xl font-bold">Welcome Back</h2>

              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                Log in to your Registered Showroom account to manage your
                showroom profile and new vehicle inventory.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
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
                    autoComplete="email"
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
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className={inputClass}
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

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3.5 font-semibold text-[var(--accent-foreground)] transition hover:brightness-95 disabled:opacity-60"
              >
                {isSubmitting ? "Logging in..." : "Login to Showroom Portal"}

                <ArrowRight size={18} />
              </button>
            </form>

            {/* Register Link */}
            <p className="mt-7 text-center text-sm text-[var(--muted)]">
              Don't have a registered showroom account?{" "}
              <Link
                to="/showroom/register"
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Register Your Showroom
              </Link>
            </p>

            {/* Account Information */}
            <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-[var(--accent)]"
                />

                <p className="text-xs leading-5 text-[var(--muted)]">
                  Only Registered Showroom accounts can use this login portal.
                  Your registration must be approved before accessing eligible
                  showroom features.
                </p>
              </div>
            </div>

            {/* Authorized Dealer Login */}
            <p className="mt-5 text-center text-sm text-[var(--muted)]">
              Are you an Authorized Dealer?{" "}
              <Link
                to="/dealer/login"
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Dealer Login
              </Link>
            </p>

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
