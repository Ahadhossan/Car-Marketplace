import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CarFront,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAdminAuthStore } from "../../../../store/adminAuthStore";

function AdminLoginPage() {
  const navigate = useNavigate();

  const loginAdmin = useAdminAuthStore((state) => state.loginAdmin);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Please enter your email and password.");
      return;
    }

    setIsSubmitting(true);

    const isLoggedIn = loginAdmin(email, password);

    if (isLoggedIn) {
      toast.success("Admin login successful!");
      navigate("/admin/dealer-applications", { replace: true });
    } else {
      toast.error("Invalid admin email or password.");
    }

    setIsSubmitting(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-10 text-[var(--text)]">
      <div className="w-full max-w-md">
        {/* Back to Website */}
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--accent)]"
        >
          <ArrowLeft size={17} />
          Back to Website
        </Link>

        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-9">
          {/* Logo */}
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-foreground)]">
              <CarFront size={32} />
            </div>

            <h1 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Admin Portal
            </h1>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Sign in to manage AutoNest administration.
            </p>
          </div>

          {/* Security Notice */}
          <div className="mt-7 flex items-start gap-3 rounded-xl border border-[var(--accent)]/20 bg-[var(--accent)]/5 p-4">
            <ShieldCheck
              size={21}
              className="mt-0.5 shrink-0 text-[var(--accent)]"
            />

            <div>
              <p className="text-sm font-bold">Administrator Access</p>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                This portal is intended for authorized AutoNest administrators
                only.
              </p>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="admin-email"
                className="mb-2 block text-sm font-semibold"
              >
                Admin Email
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  placeholder="Enter admin email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="admin-password"
                className="mb-2 block text-sm font-semibold"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3.5 pl-11 pr-12 text-sm outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)] transition hover:text-[var(--text)]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LockKeyhole size={17} />
              {isSubmitting ? "Signing In..." : "Sign In to Admin Portal"}
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-7 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Demo Admin Credentials
            </p>

            <div className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--muted)]">Email</span>
                <span className="font-semibold">admin@autonest.com</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--muted)]">Password</span>
                <span className="font-semibold">Admin@123</span>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs leading-6 text-[var(--muted)]">
          AutoNest Administration Portal
          <br />
          Frontend demo authentication only.
        </p>
      </div>
    </div>
  );
}

export default AdminLoginPage;
