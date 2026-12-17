import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import {
  UserRound,
  CarFront,
  LockKeyhole,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  CalendarDays,
  MessageCircle,
  Bookmark,
  LogOut,
  ClipboardCheck,
  HandCoins,
  Tag,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  normalizeBangladeshPhone,
  useCustomerAuthStore,
} from "../../../../store/customerAuthStore";

import CustomerBookingsSection from "../components/CustomerBookingsSection";
import CustomerInquiriesSection from "../components/CustomerInquiriesSection";
import CustomerOffersSection from "../components/CustomerOffersSection";
import DealerOffersPage from "../../../offer/pages/DealerOffersPage";
import MyTestDrivesPage from "./MyTestDrivesPage";

type AccountTab =
  | "profile"
  | "bookings"
  | "test-drives"
  | "listings"
  | "inquiries"
  | "offers"
  | "seller-offers"
  | "saved-searches"
  | "password";

const tabs: {
  id: AccountTab;
  label: string;
  icon: typeof UserRound;
}[] = [
  { id: "profile", label: "My Profile", icon: UserRound },
  { id: "bookings", label: "My Bookings", icon: CalendarDays },
  { id: "test-drives", label: "My Test Drives", icon: ClipboardCheck },
  { id: "listings", label: "My Car Listings", icon: CarFront },
  { id: "inquiries", label: "My Inquiries", icon: MessageCircle },
  { id: "offers", label: "My Offers", icon: HandCoins },
  {
    id: "seller-offers",
    label: "Manage Car Offers",
    icon: Tag,
  },
  { id: "saved-searches", label: "Saved Searches", icon: Bookmark },
  { id: "password", label: "Change Password", icon: LockKeyhole },
];

const accountTabPaths: Record<AccountTab, string> = {
  profile: "/account",
  bookings: "/account?tab=bookings",
  "test-drives": "/account?tab=test-drives",
  listings: "/account/my-listings",
  inquiries: "/account?tab=inquiries",
  offers: "/account?tab=offers",
  "seller-offers": "/account?tab=seller-offers",
  "saved-searches": "/account/saved-searches",
  password: "/account?tab=password",
};

function getActiveTab(pathname: string, search: string): AccountTab {
  if (pathname === "/account/my-listings") {
    return "listings";
  }

  if (pathname === "/account/saved-searches") {
    return "saved-searches";
  }

  if (pathname === "/account") {
    const params = new URLSearchParams(search);
    const tab = params.get("tab");

    if (
      tab === "bookings" ||
      tab === "test-drives" ||
      tab === "inquiries" ||
      tab === "offers" ||
      tab === "seller-offers" ||
      tab === "password"
    ) {
      return tab;
    }
  }

  return "profile";
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function CustomerAccountPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const updateCustomerProfile = useCustomerAuthStore(
    (state) => state.updateCustomerProfile,
  );

  const changeCustomerPassword = useCustomerAuthStore(
    (state) => state.changeCustomerPassword,
  );

  const logoutCustomer = useCustomerAuthStore((state) => state.logoutCustomer);

  const isAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  const [activeTab, setActiveTab] = useState<AccountTab>(() =>
    getActiveTab(location.pathname, location.search),
  );

  const [profileData, setProfileData] = useState({
    fullName: currentCustomer?.fullName ?? "",
    phone: currentCustomer?.phone ?? "",
    address: currentCustomer?.address ?? "",
  });

  const [privacyData, setPrivacyData] = useState({
    showPhone: currentCustomer?.contactPrivacy?.showPhone ?? true,
    showWhatsApp: currentCustomer?.contactPrivacy?.showWhatsApp ?? true,
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    setActiveTab(getActiveTab(location.pathname, location.search));
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!currentCustomer) return;

    setProfileData({
      fullName: currentCustomer.fullName,
      phone: currentCustomer.phone,
      address: currentCustomer.address ?? "",
    });

    setPrivacyData({
      showPhone: currentCustomer.contactPrivacy?.showPhone ?? true,
      showWhatsApp: currentCustomer.contactPrivacy?.showWhatsApp ?? true,
    });
  }, [
    currentCustomer?.id,
    currentCustomer?.fullName,
    currentCustomer?.phone,
    currentCustomer?.address,
    currentCustomer?.contactPrivacy?.showPhone,
    currentCustomer?.contactPrivacy?.showWhatsApp,
  ]);

  if (!currentCustomer || !isAuthenticated()) {
    return (
      <Navigate
        to="/customer/login"
        replace
        state={{
          from: location,
          accountType: "customer",
        }}
      />
    );
  }

  const handleTabChange = (tab: AccountTab) => {
    setActiveTab(tab);
    navigate(accountTabPaths[tab]);
  };

  const handleLogout = () => {
    logoutCustomer();
    toast.success("You have been logged out successfully.");
    navigate("/", { replace: true });
  };

  const handleProfileSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSavingProfile) return;

    const fullName = profileData.fullName.trim();
    const phone = normalizeBangladeshPhone(profileData.phone);
    const address = profileData.address.trim();

    if (fullName.length < 3 || fullName.length > 100) {
      toast.error("Name must be between 3 and 100 characters.");
      return;
    }

    if (!phone) {
      toast.error("Enter a valid Bangladeshi mobile number.");
      return;
    }

    if (address.length > 300) {
      toast.error("Address cannot exceed 300 characters.");
      return;
    }

    setIsSavingProfile(true);

    try {
      const result = updateCustomerProfile({
        fullName,
        phone,
        address,
        contactPrivacy: privacyData,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      setProfileData({
        fullName,
        phone,
        address,
      });

      toast.success(result.message);
    } catch {
      toast.error("Unable to update your profile. Please try again.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isChangingPassword) return;

    const { currentPassword, newPassword, confirmPassword } = passwordData;

    if (currentPassword.length === 0 || currentPassword.length > 128) {
      toast.error("Enter your current password.");
      return;
    }

    if (
      newPassword.length < 8 ||
      newPassword.length > 128 ||
      confirmPassword.length < 8 ||
      confirmPassword.length > 128
    ) {
      toast.error("New password must be between 8 and 128 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }

    setIsChangingPassword(true);

    try {
      const result = changeCustomerPassword(passwordData);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch {
      toast.error("Unable to change your password. Please try again.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]";

  const labelClass = "mb-2 block text-sm font-medium text-[var(--text)]";

  return (
    <div className="min-h-screen bg-[var(--background)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-[var(--accent)]">
            CUSTOMER ACCOUNT
          </p>

          <h1 className="text-3xl font-bold text-[var(--text)] sm:text-4xl">
            My Account
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Manage your personal information, bookings, inquiries and account
            settings.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          {/* Sidebar */}
          <aside className="h-fit rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="mb-6 flex items-center gap-3 border-b border-[var(--border)] pb-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-lg font-bold text-[var(--accent-foreground)]">
                {currentCustomer.fullName.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0">
                <h2 className="truncate font-semibold text-[var(--text)]">
                  {currentCustomer.fullName}
                </h2>

                <p className="truncate text-xs text-[var(--muted)]">
                  {currentCustomer.email}
                </p>
              </div>
            </div>

            <nav className="space-y-2" aria-label="Account navigation">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                      isActive
                        ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
                    }`}
                  >
                    <Icon size={18} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <div className="mt-6 border-t border-[var(--border)] pt-5">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-500 transition hover:bg-red-500/10"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-7">
            {/* Profile */}
            {activeTab === "profile" && (
              <section>
                <div className="mb-7">
                  <h2 className="text-xl font-bold text-[var(--text)]">
                    Personal Information
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Update your personal account information and contact
                    preferences.
                  </p>
                </div>

                <form
                  onSubmit={handleProfileSubmit}
                  className="max-w-2xl space-y-5"
                >
                  {/* Full Name */}
                  <div>
                    <label htmlFor="account-full-name" className={labelClass}>
                      Full Name
                    </label>

                    <div className="relative">
                      <UserRound
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                      />

                      <input
                        id="account-full-name"
                        type="text"
                        autoComplete="name"
                        maxLength={100}
                        required
                        value={profileData.fullName}
                        onChange={(event) =>
                          setProfileData((previous) => ({
                            ...previous,
                            fullName: event.target.value,
                          }))
                        }
                        placeholder="Your full name"
                        className={`${inputClass} pl-11`}
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="account-email" className={labelClass}>
                      Email Address
                    </label>

                    <div className="relative">
                      <Mail
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                      />

                      <input
                        id="account-email"
                        type="email"
                        autoComplete="email"
                        value={currentCustomer.email}
                        disabled
                        className={`${inputClass} cursor-not-allowed pl-11 opacity-60`}
                      />
                    </div>

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Email address cannot be changed here.
                    </p>
                  </div>

                  {/* Phone */}
                  <div>
                    <label htmlFor="account-phone" className={labelClass}>
                      Mobile Number
                    </label>

                    <div className="relative">
                      <Phone
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                      />

                      <input
                        id="account-phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        maxLength={20}
                        required
                        value={profileData.phone}
                        onChange={(event) =>
                          setProfileData((previous) => ({
                            ...previous,
                            phone: event.target.value,
                          }))
                        }
                        placeholder="01XXXXXXXXX or +8801XXXXXXXXX"
                        className={`${inputClass} pl-11`}
                      />
                    </div>

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Use a valid Bangladesh mobile number.
                    </p>
                  </div>

                  {/* Address */}
                  <div>
                    <label htmlFor="account-address" className={labelClass}>
                      Address
                    </label>

                    <div className="relative">
                      <MapPin
                        size={17}
                        className="absolute left-4 top-4 text-[var(--muted)]"
                      />

                      <textarea
                        id="account-address"
                        rows={3}
                        maxLength={300}
                        autoComplete="street-address"
                        value={profileData.address}
                        onChange={(event) =>
                          setProfileData((previous) => ({
                            ...previous,
                            address: event.target.value,
                          }))
                        }
                        placeholder="Enter your address"
                        className={`${inputClass} resize-none pl-11`}
                      />
                    </div>
                  </div>

                  {/* Contact Privacy */}
                  <div className="border-t border-[var(--border)] pt-6">
                    <div className="mb-4">
                      <h3 className="flex items-center gap-2 text-base font-semibold text-[var(--text)]">
                        <ShieldCheck
                          size={19}
                          className="text-[var(--accent)]"
                        />
                        Contact Privacy
                      </h3>

                      <p className="mt-1 text-sm text-[var(--muted)]">
                        Control how buyers can contact you on your public car
                        listings.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {/* Phone Visibility */}
                      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
                        <div className="flex items-start gap-3">
                          <Phone
                            size={19}
                            className="mt-0.5 shrink-0 text-[var(--muted)]"
                          />

                          <div>
                            <p className="text-sm font-semibold text-[var(--text)]">
                              Show Phone Number
                            </p>

                            <p className="mt-1 text-xs text-[var(--muted)]">
                              Allow buyers to see your phone number and call you
                              directly.
                            </p>
                          </div>
                        </div>

                        <input
                          type="checkbox"
                          role="switch"
                          checked={privacyData.showPhone}
                          onChange={(event) =>
                            setPrivacyData((previous) => ({
                              ...previous,
                              showPhone: event.target.checked,
                            }))
                          }
                          aria-label="Show Phone Number"
                          className="h-5 w-5 shrink-0 cursor-pointer accent-[var(--accent)]"
                        />
                      </label>

                      {/* WhatsApp Visibility */}
                      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
                        <div className="flex items-start gap-3">
                          <MessageCircle
                            size={19}
                            className="mt-0.5 shrink-0 text-[var(--muted)]"
                          />

                          <div>
                            <p className="text-sm font-semibold text-[var(--text)]">
                              Show WhatsApp Contact
                            </p>

                            <p className="mt-1 text-xs text-[var(--muted)]">
                              Allow buyers to contact you through WhatsApp.
                            </p>
                          </div>
                        </div>

                        <input
                          type="checkbox"
                          role="switch"
                          checked={privacyData.showWhatsApp}
                          onChange={(event) =>
                            setPrivacyData((previous) => ({
                              ...previous,
                              showWhatsApp: event.target.checked,
                            }))
                          }
                          aria-label="Show WhatsApp Contact"
                          className="h-5 w-5 shrink-0 cursor-pointer accent-[var(--accent)]"
                        />
                      </label>
                    </div>

                    <p className="mt-3 text-xs text-[var(--muted)]">
                      These preferences control direct contact options on your
                      public car listings. Changes apply after saving your
                      profile.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSavingProfile ? "Saving..." : "Save Changes"}
                  </button>
                </form>

                {/* Account Information */}
                <div className="mt-8 flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
                  <ShieldCheck
                    size={20}
                    className="mt-0.5 shrink-0 text-[var(--accent)]"
                  />

                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">
                      Account Information
                    </p>

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Member since {formatDate(currentCustomer.createdAt)}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Bookings */}
            {activeTab === "bookings" && <CustomerBookingsSection />}

            {/* Test Drives */}
            {activeTab === "test-drives" && <MyTestDrivesPage />}

            {/* Inquiries */}
            {activeTab === "inquiries" && <CustomerInquiriesSection />}

            {/* Offers */}
            {activeTab === "offers" && <CustomerOffersSection />}

            {/* Individual Seller - Received Car Offers */}
            {activeTab === "seller-offers" && <DealerOffersPage />}

            {/* Password */}
            {activeTab === "password" && (
              <section>
                <div className="mb-7">
                  <h2 className="text-xl font-bold text-[var(--text)]">
                    Change Password
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Choose a strong password to protect your account.
                  </p>
                </div>

                <form
                  onSubmit={handlePasswordSubmit}
                  className="max-w-xl space-y-5"
                >
                  <div>
                    <label htmlFor="current-password" className={labelClass}>
                      Current Password
                    </label>

                    <input
                      id="current-password"
                      type="password"
                      autoComplete="current-password"
                      maxLength={128}
                      required
                      value={passwordData.currentPassword}
                      onChange={(event) =>
                        setPasswordData((previous) => ({
                          ...previous,
                          currentPassword: event.target.value,
                        }))
                      }
                      placeholder="Enter current password"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="new-password" className={labelClass}>
                      New Password
                    </label>

                    <input
                      id="new-password"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                      value={passwordData.newPassword}
                      onChange={(event) =>
                        setPasswordData((previous) => ({
                          ...previous,
                          newPassword: event.target.value,
                        }))
                      }
                      placeholder="Enter new password"
                      className={inputClass}
                    />

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Password must be between 8 and 128 characters.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="confirm-password" className={labelClass}>
                      Confirm New Password
                    </label>

                    <input
                      id="confirm-password"
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                      value={passwordData.confirmPassword}
                      onChange={(event) =>
                        setPasswordData((previous) => ({
                          ...previous,
                          confirmPassword: event.target.value,
                        }))
                      }
                      placeholder="Confirm new password"
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isChangingPassword}
                    className="rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isChangingPassword ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default CustomerAccountPage;
