import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";

import { useCustomerAuthStore } from "../../../../store/customerAuthStore";
import { useAdminPasswordResetHistoryStore } from "../../../../store/adminPasswordResetHistoryStore";

const CustomerChangePasswordPage = () => {
  const navigate = useNavigate();

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );
  const changeCustomerPassword = useCustomerAuthStore(
    (state) => state.changeCustomerPassword,
  );

  const recordPasswordChanged = useAdminPasswordResetHistoryStore(
    (state) => state.recordPasswordChanged,
  );

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!currentCustomer) {
    navigate("/customer/login", { replace: true });
    return null;
  }

  if (!currentCustomer.mustChangePassword) {
    navigate("/account", { replace: true });
    return null;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    setIsSubmitting(true);

    const result = changeCustomerPassword({
      currentPassword: "",
      newPassword,
      confirmPassword,
    });

    setIsSubmitting(false);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    recordPasswordChanged(currentCustomer.id, "customer");

    toast.success("Password changed successfully!");
    navigate("/account", { replace: true });
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 pr-12 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]";

  const renderPasswordInput = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    visible: boolean,
    toggleVisibility: () => void,
    placeholder: string,
  ) => (
    <div>
      <label className="mb-2 block text-sm font-medium text-[var(--text)]">
        {label}
      </label>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className={inputClass}
          autoComplete="new-password"
          required
        />

        <button
          type="button"
          onClick={toggleVisibility}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)] transition hover:text-[var(--text)]"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-10">
      <div className="w-full max-w-lg">
        <button
          type="button"
          onClick={() => navigate("/account")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--text)]"
        >
          <ArrowLeft size={17} />
          Back to My Account
        </button>

        <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
          <div className="border-b border-[var(--border)] px-6 py-8 text-center sm:px-8">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-foreground)]">
              <LockKeyhole size={29} />
            </div>

            <h1 className="text-2xl font-bold text-[var(--text)]">
              Change Your Password
            </h1>

            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Your administrator has reset your password. Please create a new
              password to continue using your account.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="mb-6 flex gap-3 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 p-4">
              <ShieldCheck
                size={21}
                className="mt-0.5 shrink-0 text-[var(--accent)]"
              />

              <div>
                <p className="text-sm font-semibold text-[var(--text)]">
                  Password reset required
                </p>
                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                  You must change your temporary password before accessing your
                  account.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {renderPasswordInput(
                "New Password",
                newPassword,
                setNewPassword,
                showNewPassword,
                () => setShowNewPassword((previous) => !previous),
                "Enter your new password",
              )}

              {renderPasswordInput(
                "Confirm New Password",
                confirmPassword,
                setConfirmPassword,
                showConfirmPassword,
                () => setShowConfirmPassword((previous) => !previous),
                "Re-enter your new password",
              )}

              <p className="text-xs text-[var(--muted)]">
                Password must contain at least 8 characters.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LockKeyhole size={17} />
                {isSubmitting ? "Updating Password..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-[var(--muted)]">
          AutoNest Account Security
        </p>
      </div>
    </main>
  );
};

export default CustomerChangePasswordPage;
