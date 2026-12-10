import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  UserRound,
  CarFront,
  LockKeyhole,
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  Trash2,
  Eye,
  CalendarDays,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  normalizeBangladeshPhone,
  useCustomerAuthStore,
} from "../../../../store/customerAuthStore";
import { useUsedCarStore } from "../../../../store/usedCarStore";

type AccountTab = "profile" | "listings" | "password";

const tabs: {
  id: AccountTab;
  label: string;
  icon: typeof UserRound;
}[] = [
  { id: "profile", label: "My Profile", icon: UserRound },
  { id: "listings", label: "My Car Listings", icon: CarFront },
  { id: "password", label: "Change Password", icon: LockKeyhole },
];

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-BD")}`;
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

function getListingStatus(status: "available" | "sold" | "pending") {
  switch (status) {
    case "available":
      return {
        label: "Available",
        className: "bg-green-500/90 text-white",
      };
    case "pending":
      return {
        label: "Pending",
        className: "bg-yellow-500/90 text-white",
      };
    case "sold":
      return {
        label: "Sold",
        className: "bg-gray-700/90 text-white",
      };
  }
}

function CustomerAccountPage() {
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const updateCustomerProfile = useCustomerAuthStore(
    (state) => state.updateCustomerProfile,
  );

  const changeCustomerPassword = useCustomerAuthStore(
    (state) => state.changeCustomerPassword,
  );

  const customerCars = useUsedCarStore((state) => state.cars);
  const deleteCar = useUsedCarStore((state) => state.deleteCar);

  const [activeTab, setActiveTab] = useState<AccountTab>("profile");

  const [profileData, setProfileData] = useState({
    fullName: currentCustomer?.fullName ?? "",
    phone: currentCustomer?.phone ?? "",
    address: currentCustomer?.address ?? "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Keep the form synchronized with the active customer.
  useEffect(() => {
    if (!currentCustomer) return;

    setProfileData({
      fullName: currentCustomer.fullName,
      phone: currentCustomer.phone,
      address: currentCustomer.address ?? "",
    });
  }, [
    currentCustomer?.id,
    currentCustomer?.fullName,
    currentCustomer?.phone,
    currentCustomer?.address,
  ]);

  // Only show listings belonging to the logged-in customer.
  const myListings = useMemo(
    () =>
      currentCustomer
        ? customerCars.filter((car) => car.sellerId === currentCustomer.id)
        : [],
    [customerCars, currentCustomer?.id],
  );

  if (!currentCustomer) {
    return (
      <Navigate
        to="/customer/login"
        replace
        state={{ from: "/account", accountType: "customer" }}
      />
    );
  }

  const handleProfileSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const fullName = profileData.fullName.trim();
    const phone = normalizeBangladeshPhone(profileData.phone);

    if (fullName.length < 3 || fullName.length > 100) {
      toast.error("Name must be between 3 and 100 characters.");
      return;
    }

    if (!phone) {
      toast.error("Enter a valid Bangladeshi mobile number.");
      return;
    }

    const result = updateCustomerProfile({
      fullName,
      phone,
      address: profileData.address.trim(),
    });

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    setProfileData((prev) => ({
      ...prev,
      fullName,
      phone,
      address: prev.address.trim(),
    }));

    toast.success(result.message);
  };

  const handlePasswordSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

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
  };

  const handleDeleteListing = (id: string) => {
    // Verify ownership again before deleting.
    const listing = customerCars.find((car) => car.id === id);

    if (!listing || listing.sellerId !== currentCustomer.id) {
      toast.error("You cannot delete this listing.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this car listing?",
    );

    if (!confirmed) return;

    deleteCar(id);
    toast.success("Car listing deleted successfully.");
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]";

  const labelClass = "mb-2 block text-sm font-medium text-[var(--text)]";

  return (
    <div className="min-h-screen bg-[var(--background)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-[var(--accent)]">
            CUSTOMER ACCOUNT
          </p>

          <h1 className="text-3xl font-bold text-[var(--text)] sm:text-4xl">
            My Account
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Manage your personal information, car listings and account settings.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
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
                    onClick={() => setActiveTab(tab.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                      isActive
                        ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
                    }`}
                  >
                    <Icon size={18} />
                    {tab.label}

                    {tab.id === "listings" && myListings.length > 0 && (
                      <span className="ml-auto rounded-full bg-black/10 px-2 py-0.5 text-xs">
                        {myListings.length}
                      </span>
                    )}
                  </button>
                );
              })}

              <Link
                to="/my-bookings"
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
              >
                <CalendarDays size={18} />
                My Bookings
              </Link>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
            {/* Profile */}
            {activeTab === "profile" && (
              <section>
                <div className="mb-7">
                  <h2 className="text-xl font-bold text-[var(--text)]">
                    Personal Information
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Update your personal account information.
                  </p>
                </div>

                <form
                  onSubmit={handleProfileSubmit}
                  className="max-w-2xl space-y-5"
                >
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
                          setProfileData((prev) => ({
                            ...prev,
                            fullName: event.target.value,
                          }))
                        }
                        placeholder="Your full name"
                        className={`${inputClass} pl-11`}
                      />
                    </div>
                  </div>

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
                          setProfileData((prev) => ({
                            ...prev,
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
                          setProfileData((prev) => ({
                            ...prev,
                            address: event.target.value,
                          }))
                        }
                        placeholder="Enter your address"
                        className={`${inputClass} resize-none pl-11`}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
                  >
                    Save Changes
                  </button>
                </form>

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

            {/* Car Listings */}
            {activeTab === "listings" && (
              <section>
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-[var(--text)]">
                      My Car Listings
                    </h2>

                    <p className="mt-1 text-sm text-[var(--muted)]">
                      Manage the used cars you post on AutoNest.
                    </p>
                  </div>

                  <Link
                    to="/sell-car/create"
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
                  >
                    <CarFront size={17} />
                    Post Your Car
                  </Link>
                </div>

                {myListings.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[var(--border)] px-5 py-14 text-center">
                    <CarFront
                      size={42}
                      className="mx-auto mb-4 text-[var(--muted)]"
                    />

                    <h3 className="font-semibold text-[var(--text)]">
                      No car listings yet
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
                      Post your first car on AutoNest and manage your listing
                      from here.
                    </p>

                    <Link
                      to="/sell-car/create"
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
                    >
                      Post Your Car
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                ) : (
                  <div className="grid gap-5 md:grid-cols-2">
                    {myListings.map((car) => {
                      const status = getListingStatus(car.status);

                      return (
                        <article
                          key={car.id}
                          className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--accent)]"
                        >
                          <div className="relative h-52 bg-[var(--surface-secondary)]">
                            {car.images[0] ? (
                              <img
                                src={car.images[0]}
                                alt={car.title}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <CarFront
                                  size={48}
                                  className="text-[var(--muted)]"
                                />
                              </div>
                            )}

                            <span
                              className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                            >
                              {status.label}
                            </span>
                          </div>

                          <div className="p-5">
                            <h3 className="line-clamp-1 text-lg font-bold text-[var(--text)]">
                              {car.title}
                            </h3>

                            <p className="mt-2 text-xl font-bold text-[var(--accent)]">
                              {formatPrice(car.price)}

                              {car.negotiable && (
                                <span className="ml-2 text-xs font-normal text-[var(--muted)]">
                                  Negotiable
                                </span>
                              )}
                            </p>

                            <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-[var(--muted)]">
                              <div className="flex items-center gap-2">
                                <CarFront size={15} />
                                {car.manufacturingYear.toLocaleString("en-BD")}
                              </div>

                              <div className="flex items-center gap-2">
                                <Clock size={15} />
                                {car.mileage.toLocaleString("en-BD")} KM
                              </div>

                              <div className="flex items-center gap-2">
                                <MapPin size={15} />
                                <span className="truncate">{car.location}</span>
                              </div>

                              <div className="flex items-center gap-2">
                                <CalendarDays size={15} />
                                {formatDate(car.createdAt)}
                              </div>
                            </div>

                            <div className="mt-5 flex gap-2 border-t border-[var(--border)] pt-4">
                              <Link
                                to={`/cars/${car.slug}`}
                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-3 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
                              >
                                <Eye size={16} />
                                View Details
                              </Link>

                              <button
                                type="button"
                                onClick={() => handleDeleteListing(car.id)}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
                                aria-label={`Delete ${car.title}`}
                              >
                                <Trash2 size={16} />
                                Delete
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Change Password */}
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
                      required
                      value={passwordData.currentPassword}
                      onChange={(event) =>
                        setPasswordData((prev) => ({
                          ...prev,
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
                        setPasswordData((prev) => ({
                          ...prev,
                          newPassword: event.target.value,
                        }))
                      }
                      placeholder="Enter new password"
                      className={inputClass}
                    />

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Password must be at least 8 characters.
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
                        setPasswordData((prev) => ({
                          ...prev,
                          confirmPassword: event.target.value,
                        }))
                      }
                      placeholder="Confirm new password"
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    className="rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
                  >
                    Update Password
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
