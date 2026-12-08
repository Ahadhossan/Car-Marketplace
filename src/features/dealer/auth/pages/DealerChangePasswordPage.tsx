import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  CarFront,
  ArrowRight,
  KeyRound,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useAdminPasswordResetHistoryStore } from "../../../../store/adminPasswordResetHistoryStore";

export default function DealerChangePasswordPage() {
  const navigate = useNavigate();

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const changeDealerPassword = useDealerAuthStore(
    (state) => state.changeDealerPassword,
  );

  const recordPasswordChanged = useAdminPasswordResetHistoryStore(
    (state) => state.recordPasswordChanged,
  );

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect unauthenticated users to Dealer Login
  if (!currentDealer) {
    return <Navigate to="/dealer/login" replace />;
  }

  // No forced password change required
  if (!currentDealer.mustChangePassword) {
    return <Navigate to="/dealer/dashboard" replace />;
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    const result = changeDealerPassword({
      currentPassword: "",
      newPassword,
      confirmPassword,
    });

    setIsSubmitting(false);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    // Mark the latest pending admin password reset as completed
    const accountType =
      currentDealer.registrationCategory === "authorized-dealer"
        ? "authorized-dealer"
        : "registered-showroom";

    recordPasswordChanged(currentDealer.id, accountType);

    toast.success(result.message);

    navigate("/dealer/dashboard", { replace: true });
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-3.5 pl-11 pr-12 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-5 py-12 text-[var(--text)] sm:px-8">
      <div className="w-full max-w-lg">
        {/* Brand */}
        <Link to="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
            <CarFront size={27} />
          </div>

          <span className="text-2xl font-extrabold">
            Auto<span className="text-[var(--accent)]">Nest</span>
          </span>
        </Link>

        {/* Card */}
        <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
          <div className="border-b border-[var(--border)] bg-[var(--surface-secondary)] px-7 py-7 text-center sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)]">
              <KeyRound size={30} />
            </div>

            <h1 className="mt-5 text-2xl font-bold">Change Your Password</h1>

            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Your account password has been reset by the administrator. Please
              create a new password to continue.
            </p>
          </div>

          <div className="p-7 sm:p-10">
            {/* Account Information */}
            <div className="mb-7 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">
                <ShieldCheck size={21} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {currentDealer.name}
                </p>

                <p className="truncate text-xs text-[var(--muted)]">
                  {currentDealer.email}
                </p>
              </div>
            </div>

            {/* Notice */}
            <div className="mb-7 flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
              <Lock className="mt-0.5 shrink-0 text-amber-500" size={18} />

              <p className="text-xs leading-5 text-[var(--muted)]">
                For security reasons, you must change your temporary password
                before accessing your Dealer Dashboard.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* New Password */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  New Password
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  />

                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    placeholder="Enter your new password"
                    autoComplete="new-password"
                    className={inputClass}
                    required
                    minLength={8}
                  />

                  <button
                    type="button"
                    onClick={() => setShowNewPassword((value) => !value)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--accent)]"
                    aria-label={
                      showNewPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <p className="mt-2 text-xs text-[var(--muted)]">
                  Password must contain at least 8 characters.
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Confirm New Password
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Confirm your new password"
                    autoComplete="new-password"
                    className={inputClass}
                    required
                    minLength={8}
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

                {confirmPassword.length > 0 &&
                  newPassword !== confirmPassword && (
                    <p className="mt-2 text-xs text-red-500">
                      Passwords do not match.
                    </p>
                  )}

                {confirmPassword.length > 0 &&
                  newPassword === confirmPassword && (
                    <p className="mt-2 flex items-center gap-1 text-xs text-green-500">
                      <CheckCircle2 size={14} />
                      Passwords match.
                    </p>
                  )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3.5 font-semibold text-[var(--accent-foreground)] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Updating Password..." : "Update Password"}

                <ArrowRight size={18} />
              </button>
            </form>

            <p className="mt-6 text-center text-xs leading-5 text-[var(--muted)]">
              Your new password will be used for future Dealer and Showroom
              logins.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
