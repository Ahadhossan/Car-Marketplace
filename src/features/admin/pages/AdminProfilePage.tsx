import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  LockKeyhole,
  ShieldCheck,
  Save,
  KeyRound,
} from "lucide-react";
import toast from "react-hot-toast";

import { useAdminAuthStore } from "../../../store/adminAuthStore";

function AdminProfilePage() {
  const currentAdmin = useAdminAuthStore((state) => state.currentAdmin);
  const updateAdminProfile = useAdminAuthStore(
    (state) => state.updateAdminProfile,
  );
  const changeAdminPassword = useAdminAuthStore(
    (state) => state.changeAdminPassword,
  );

  const [name, setName] = useState(currentAdmin?.name ?? "");
  const [email, setEmail] = useState(currentAdmin?.email ?? "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    setName(currentAdmin?.name ?? "");
    setEmail(currentAdmin?.email ?? "");
  }, [currentAdmin]);

  const handleProfileUpdate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsSavingProfile(true);

    const success = updateAdminProfile(name, email);

    if (success) {
      toast.success("Profile updated successfully!");
    } else {
      toast.error("Please enter a valid name and email.");
    }

    setIsSavingProfile(false);
  };

  const handlePasswordChange = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error("New password must be different from the current password.");
      return;
    }

    setIsChangingPassword(true);

    const success = changeAdminPassword(currentPassword, newPassword);

    if (success) {
      toast.success("Password changed successfully!");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      toast.error("Current password is incorrect.");
    }

    setIsChangingPassword(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
            <UserRound size={21} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-[var(--text)] sm:text-2xl">
              Admin Profile
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Manage your administrator account and security settings.
            </p>
          </div>
        </div>
      </div>

      {/* Admin Information */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
              <ShieldCheck size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-[var(--text)]">
                Administrator Information
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Update your personal account information.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleProfileUpdate} className="space-y-5 p-5 sm:p-6">
          {/* Admin Avatar */}
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent)] text-xl font-bold text-[var(--accent-foreground)]">
              {name.trim().charAt(0).toUpperCase() || "A"}
            </div>

            <div>
              <h3 className="font-semibold text-[var(--text)]">
                {currentAdmin?.name ?? "Administrator"}
              </h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                System Administrator
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {/* Name */}
            <div>
              <label
                htmlFor="admin-name"
                className="mb-2 block text-sm font-medium text-[var(--text)]"
              >
                Full Name
              </label>

              <div className="relative">
                <UserRound
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <input
                  id="admin-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  required
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-10 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="admin-email"
                className="mb-2 block text-sm font-medium text-[var(--text)]"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-10 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-[var(--border)] pt-5">
            <button
              type="submit"
              disabled={isSavingProfile}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {isSavingProfile ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>

      {/* Change Password */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
              <LockKeyhole size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-[var(--text)]">
                Change Password
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Update your password to keep your account secure.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-5 p-5 sm:p-6">
          <div className="grid gap-5 md:grid-cols-2">
            {/* Current Password */}
            <div className="md:col-span-2">
              <label
                htmlFor="current-password"
                className="mb-2 block text-sm font-medium text-[var(--text)]"
              >
                Current Password
              </label>

              <div className="relative">
                <KeyRound
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />

                <input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="Enter current password"
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-10 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
                />
              </div>
            </div>

            {/* New Password */}
            <div>
              <label
                htmlFor="new-password"
                className="mb-2 block text-sm font-medium text-[var(--text)]"
              >
                New Password
              </label>

              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Enter new password"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirm-password"
                className="mb-2 block text-sm font-medium text-[var(--text)]"
              >
                Confirm New Password
              </label>

              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm new password"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[var(--muted)]">
              Use at least 8 characters for your new password.
            </p>

            <button
              type="submit"
              disabled={isChangingPassword}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LockKeyhole size={17} />
              {isChangingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </section>

      {/* Demo Notice */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
        <p className="text-xs leading-6 text-[var(--muted)]">
          <span className="font-semibold text-[var(--text)]">Demo Notice:</span>{" "}
          Profile information and password changes are stored in your browser's
          localStorage. Connect a secure backend before using this system in
          production.
        </p>
      </div>
    </div>
  );
}

export default AdminProfilePage;
