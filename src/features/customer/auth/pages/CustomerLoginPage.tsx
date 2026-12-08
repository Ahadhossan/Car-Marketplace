import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, CarFront, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";

import { useCustomerAuthStore } from "../../../../store/customerAuthStore";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function CustomerLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);

  const loginCustomer = useCustomerAuthStore((state) => state.loginCustomer);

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
    const result = loginCustomer(data);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);

    // Get the latest customer state immediately after login.
    const loggedInCustomer = useCustomerAuthStore.getState().currentCustomer;

    // Force password change if admin reset the password.
    if (loggedInCustomer?.mustChangePassword) {
      navigate("/customer/change-password", { replace: true });
      return;
    }

    // Restore the originally requested protected page.
    const from = location.state?.from;

    const redirectTo =
      typeof from === "string"
        ? from.startsWith("/") && !from.startsWith("//")
          ? from
          : "/account"
        : typeof from?.pathname === "string" &&
            from.pathname.startsWith("/") &&
            !from.pathname.startsWith("//")
          ? from.pathname
          : "/account";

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
              <span className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm backdrop-blur">
                Welcome Back
              </span>

              <h1 className="mt-7 text-5xl font-bold leading-tight">
                Your Next
                <span className="mt-2 block text-[var(--accent)]">
                  Drive Awaits.
                </span>
              </h1>

              <p className="mt-6 max-w-md leading-8 text-white/75">
                Log in to explore cars, manage your listings, and continue your
                journey with AutoNest.
              </p>
            </div>

            <p className="text-sm text-white/60">
              Find Your Dream Car, Drive Your Future.
            </p>
          </div>
        </div>

        {/* Customer Login Form */}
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

              <h2 className="mt-3 text-3xl font-bold">Welcome Back</h2>

              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                Log in to your AutoNest customer account to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    size={18}
                  />

                  <input
                    {...register("email")}
                    type="email"
                    placeholder="you@example.com"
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
                {isSubmitting ? "Logging in..." : "Login as Customer"}

                <ArrowRight size={18} />
              </button>
            </form>

            {/* Register Link */}
            <p className="mt-7 text-center text-sm text-[var(--muted)]">
              Don't have a customer account?{" "}
              <Link
                to="/customer/register"
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
