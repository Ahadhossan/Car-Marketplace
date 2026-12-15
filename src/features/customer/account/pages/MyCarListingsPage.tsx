import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CarFront,
  CheckCircle2,
  Clock,
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import { useCustomerAuthStore } from "../../../../store/customerAuthStore";
import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useUsedCarStore } from "../../../../store/usedCarStore";
import type { UsedCar, UsedCarCondition } from "../../../../types/usedCar";

type ListingTab = "active" | "deleted";

interface EditForm {
  price: string;
  mileage: string;
  condition: UsedCarCondition;
  description: string;
  negotiable: boolean;
  status: UsedCar["status"];
}

const inputClass =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]";

const labelClass = "mb-2 block text-sm font-medium text-[var(--text)]";

const formatPrice = (price: number) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

const formatDate = (date: string) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
};

const getStatusStyle = (status: UsedCar["status"]) => {
  switch (status) {
    case "available":
      return "bg-green-500/10 text-green-600";
    case "sold":
      return "bg-blue-500/10 text-blue-500";
    case "pending":
      return "bg-amber-500/10 text-amber-600";
    default:
      return "bg-gray-500/10 text-gray-500";
  }
};

export default function MyCarListingsPage() {
  const navigate = useNavigate();

  // Customer authentication
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const isCustomerAuthenticated = useCustomerAuthStore((state) =>
    state.isAuthenticated(),
  );

  // Dealer session must not access customer listing management.
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  // Stable Zustand state references
  const allCars = useUsedCarStore((state) => state.cars);
  const allDeletedCars = useUsedCarStore((state) => state.deletedCars);

  // Store actions
  const updateCar = useUsedCarStore((state) => state.updateCar);
  const deleteCar = useUsedCarStore((state) => state.deleteCar);
  const restoreCar = useUsedCarStore((state) => state.restoreCar);

  const [activeTab, setActiveTab] = useState<ListingTab>("active");
  const [editingCar, setEditingCar] = useState<UsedCar | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [editForm, setEditForm] = useState<EditForm>({
    price: "",
    mileage: "",
    condition: "Good",
    description: "",
    negotiable: true,
    status: "available",
  });

  const customerId = currentCustomer?.id;
  const isDealerSession = Boolean(currentDealer);

  const isCustomerSessionValid =
    Boolean(currentCustomer) &&
    Boolean(customerId) &&
    isCustomerAuthenticated &&
    !isDealerSession;

  // Redirect unauthorized users
  useEffect(() => {
    if (isDealerSession) {
      navigate("/dealer/dashboard", { replace: true });
      return;
    }

    if (!isCustomerSessionValid) {
      navigate("/customer/login", {
        replace: true,
        state: {
          from: "/account/my-listings",
          accountType: "customer",
        },
      });
    }
  }, [isDealerSession, isCustomerSessionValid, navigate]);

  // Filter only the current customer's active listings
  const activeCars = useMemo(() => {
    if (!isCustomerSessionValid || !customerId) return [];

    return allCars.filter((car) => car.sellerId === customerId);
  }, [allCars, customerId, isCustomerSessionValid]);

  // Filter only the current customer's deleted listings
  const deletedCars = useMemo(() => {
    if (!isCustomerSessionValid || !customerId) return [];

    return allDeletedCars.filter((item) => item.car.sellerId === customerId);
  }, [allDeletedCars, customerId, isCustomerSessionValid]);

  // Statistics
  const stats = useMemo(
    () => ({
      total: activeCars.length,
      available: activeCars.filter((car) => car.status === "available").length,
      sold: activeCars.filter((car) => car.status === "sold").length,
      deleted: deletedCars.length,
    }),
    [activeCars, deletedCars],
  );

  // Close modal with Escape key
  useEffect(() => {
    if (!editingCar) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) {
        setEditingCar(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [editingCar, isSaving]);

  // Recheck the current session before every mutation
  const validateCustomerSession = () => {
    const authState = useCustomerAuthStore.getState();
    const dealerState = useDealerAuthStore.getState();

    const customer = authState.currentCustomer;

    if (
      !customer ||
      !customer.id ||
      !authState.isAuthenticated() ||
      dealerState.currentDealer
    ) {
      toast.error("Your customer session is invalid. Please log in again.");
      return null;
    }

    return customer;
  };

  // Open edit modal
  const openEditModal = (car: UsedCar) => {
    const customer = validateCustomerSession();

    if (!customer || car.sellerId !== customer.id) {
      toast.error("You are not allowed to edit this listing.");
      return;
    }

    // Confirm the listing still exists and belongs to this customer.
    const latestCar = useUsedCarStore.getState().getCarById(car.id);

    if (!latestCar || latestCar.sellerId !== customer.id) {
      toast.error("This listing is no longer available.");
      return;
    }

    setEditingCar(latestCar);

    setEditForm({
      price: String(latestCar.price),
      mileage: String(latestCar.mileage),
      condition: latestCar.condition,
      description: latestCar.description,
      negotiable: latestCar.negotiable,
      status: latestCar.status,
    });
  };

  // Close edit modal
  const closeEditModal = () => {
    if (isSaving) return;
    setEditingCar(null);
  };

  // Update listing
  const handleEditSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editingCar) return;

    const customer = validateCustomerSession();

    if (!customer || editingCar.sellerId !== customer.id) {
      toast.error("You are not allowed to update this listing.");
      return;
    }

    // Recheck the latest listing before updating.
    const latestCar = useUsedCarStore.getState().getCarById(editingCar.id);

    if (!latestCar || latestCar.sellerId !== customer.id) {
      toast.error("This listing is no longer available.");
      setEditingCar(null);
      return;
    }

    const price = Number(editForm.price);
    const mileage = Number(editForm.mileage);
    const description = editForm.description.trim();

    if (!Number.isSafeInteger(price) || price <= 0) {
      toast.error("Please enter a valid selling price.");
      return;
    }

    if (!Number.isSafeInteger(mileage) || mileage < 0) {
      toast.error("Please enter a valid mileage.");
      return;
    }

    if (description.length > 3000) {
      toast.error("Description cannot exceed 3000 characters.");
      return;
    }

    setIsSaving(true);

    try {
      updateCar(editingCar.id, {
        price,
        mileage,
        condition: editForm.condition,
        description,
        negotiable: editForm.negotiable,
        status: editForm.status,
      });

      // Verify the mutation against the latest store state.
      const updatedCar = useUsedCarStore.getState().getCarById(editingCar.id);

      if (
        !updatedCar ||
        updatedCar.sellerId !== customer.id ||
        updatedCar.price !== price ||
        updatedCar.mileage !== mileage ||
        updatedCar.condition !== editForm.condition ||
        updatedCar.status !== editForm.status ||
        updatedCar.description !== description ||
        updatedCar.negotiable !== editForm.negotiable
      ) {
        toast.error("Unable to update your listing. Please check the details.");
        return;
      }

      toast.success("Your listing has been updated.");
      setEditingCar(null);
    } catch {
      toast.error("Something went wrong while updating your listing.");
    } finally {
      setIsSaving(false);
    }
  };

  // Delete listing
  const handleDelete = (car: UsedCar) => {
    const customer = validateCustomerSession();

    if (!customer || car.sellerId !== customer.id) {
      toast.error("You are not allowed to delete this listing.");
      return;
    }

    // Recheck ownership from the latest store state.
    const latestCar = useUsedCarStore.getState().getCarById(car.id);

    if (!latestCar || latestCar.sellerId !== customer.id) {
      toast.error("This listing is no longer available.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${latestCar.title}"? You can restore it later.`,
    );

    if (!confirmed) return;

    // Recheck session and ownership immediately before mutation.
    const verifiedCustomer = validateCustomerSession();

    const currentCar = useUsedCarStore.getState().getCarById(car.id);

    if (
      !verifiedCustomer ||
      verifiedCustomer.id !== customer.id ||
      !currentCar ||
      currentCar.sellerId !== customer.id
    ) {
      toast.error("Unable to verify listing ownership.");
      return;
    }

    deleteCar(car.id);

    const latestState = useUsedCarStore.getState();

    const stillExists = latestState.getCarById(car.id);

    const movedToDeleted = latestState.deletedCars.some(
      (item) => item.car.id === car.id && item.car.sellerId === customer.id,
    );

    if (stillExists || !movedToDeleted) {
      toast.error("Unable to delete this listing.");
      return;
    }

    toast.success("Your listing has been moved to deleted listings.");
  };

  // Restore listing
  const handleRestore = (car: UsedCar) => {
    const customer = validateCustomerSession();

    if (!customer || car.sellerId !== customer.id) {
      toast.error("You are not allowed to restore this listing.");
      return;
    }

    // Find the latest deleted record and verify ownership.
    const deletedItem = useUsedCarStore
      .getState()
      .deletedCars.find((item) => item.car.id === car.id);

    if (!deletedItem || deletedItem.car.sellerId !== customer.id) {
      toast.error("This deleted listing could not be found.");
      return;
    }

    // Recheck session before mutation.
    const verifiedCustomer = validateCustomerSession();

    if (!verifiedCustomer || verifiedCustomer.id !== customer.id) {
      return;
    }

    restoreCar(car.id);

    const latestState = useUsedCarStore.getState();
    const restoredCar = latestState.getCarById(car.id);

    const stillDeleted = latestState.deletedCars.some(
      (item) => item.car.id === car.id && item.car.sellerId === customer.id,
    );

    // The store restores the original car record and status.
    // Do not force every restored listing to "available".
    if (
      !restoredCar ||
      restoredCar.sellerId !== customer.id ||
      restoredCar.status !== deletedItem.car.status ||
      stillDeleted
    ) {
      toast.error(
        "Unable to restore this listing. Please check for duplicate listing details.",
      );
      return;
    }

    toast.success("Your car listing has been restored.");
    setActiveTab("active");
  };

  // Do not render private content before authentication is confirmed.
  if (!isCustomerSessionValid) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--background)] py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            type="button"
            onClick={() => navigate("/account")}
            className="mb-5 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--accent)]"
          >
            <ArrowLeft size={17} />
            Back to My Account
          </button>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                <CarFront size={25} />
              </div>

              <h1 className="text-3xl font-bold text-[var(--text)]">
                My Car Listings
              </h1>

              <p className="mt-2 text-sm text-[var(--muted)]">
                Manage, update and track the cars you have listed on AutoNest.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/sell-car/create")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
            >
              <Plus size={18} />
              Post Another Car
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Total Listings", value: stats.total, icon: CarFront },
            { label: "Available", value: stats.available, icon: CheckCircle2 },
            { label: "Sold", value: stats.sold, icon: Eye },
            { label: "Deleted", value: stats.deleted, icon: Trash2 },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--accent)]">
                  <Icon size={20} />
                </div>

                <p className="text-2xl font-bold text-[var(--text)]">
                  {item.value}
                </p>

                <p className="mt-1 text-xs text-[var(--muted)]">{item.label}</p>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-3 border-b border-[var(--border)]">
          <button
            type="button"
            onClick={() => setActiveTab("active")}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "active"
                ? "border-[var(--accent)] text-[var(--accent)]"
                : "border-transparent text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            My Listings ({activeCars.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("deleted")}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "deleted"
                ? "border-[var(--accent)] text-[var(--accent)]"
                : "border-transparent text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            Deleted ({deletedCars.length})
          </button>
        </div>

        {/* Active Listings */}
        {activeTab === "active" && (
          <>
            {activeCars.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--muted)]">
                  <CarFront size={30} />
                </div>

                <h2 className="text-xl font-semibold text-[var(--text)]">
                  No Car Listings Yet
                </h2>

                <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">
                  You haven't posted a car yet. Create your first listing and
                  connect with potential buyers.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/sell-car/create")}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
                >
                  <Plus size={18} />
                  Post Your Car
                </button>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {activeCars.map((car) => (
                  <article
                    key={car.id}
                    className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--accent)]"
                  >
                    <div className="relative aspect-[16/10] bg-[var(--surface-secondary)]">
                      {car.images?.[0] ? (
                        <img
                          src={car.images[0]}
                          alt={car.title}
                          className="h-full w-full object-cover"
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[var(--muted)]">
                          <CarFront size={42} />
                        </div>
                      )}

                      <span
                        className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(car.status)}`}
                      >
                        {car.status}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="mb-3">
                        <h2 className="line-clamp-1 text-lg font-bold text-[var(--text)]">
                          {car.title}
                        </h2>

                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {car.location} · {car.manufacturingYear}
                        </p>
                      </div>

                      <p className="text-xl font-bold text-[var(--accent)]">
                        {formatPrice(car.price)}
                      </p>

                      <div className="mt-4 grid grid-cols-2 gap-3 border-y border-[var(--border)] py-3 text-xs text-[var(--muted)]">
                        <div>
                          <p>Mileage</p>
                          <p className="mt-1 font-semibold text-[var(--text)]">
                            {Number(car.mileage).toLocaleString("en-BD")} KM
                          </p>
                        </div>

                        <div>
                          <p>Condition</p>
                          <p className="mt-1 font-semibold text-[var(--text)]">
                            {car.condition}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2 text-xs text-[var(--muted)]">
                        <Clock size={14} />
                        Posted {formatDate(car.createdAt)}
                      </div>

                      <div className="mt-5 grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/cars/${car.slug}`)}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-[var(--border)] px-2 py-2 text-xs font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                        >
                          <Eye size={14} />
                          View
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(car)}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-[var(--border)] px-2 py-2 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(car)}
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-500/20 px-2 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-500/10"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {/* Deleted Listings */}
        {activeTab === "deleted" && (
          <>
            {deletedCars.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
                <Trash2
                  size={36}
                  className="mx-auto mb-4 text-[var(--muted)]"
                />

                <h2 className="text-xl font-semibold text-[var(--text)]">
                  No Deleted Listings
                </h2>

                <p className="mt-2 text-sm text-[var(--muted)]">
                  Your deleted car listings will appear here.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {deletedCars.map((item) => (
                  <article
                    key={item.car.id}
                    className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                  >
                    <div className="relative aspect-[16/10] bg-[var(--surface-secondary)]">
                      {item.car.images?.[0] ? (
                        <img
                          src={item.car.images[0]}
                          alt={item.car.title}
                          className="h-full w-full object-cover opacity-70"
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[var(--muted)]">
                          <CarFront size={42} />
                        </div>
                      )}

                      <span className="absolute right-3 top-3 rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-500">
                        Deleted
                      </span>
                    </div>

                    <div className="p-5">
                      <h2 className="line-clamp-1 font-bold text-[var(--text)]">
                        {item.car.title}
                      </h2>

                      <p className="mt-2 text-lg font-bold text-[var(--muted)]">
                        {formatPrice(item.car.price)}
                      </p>

                      <p className="mt-3 text-xs text-[var(--muted)]">
                        Deleted on {formatDate(item.deletedAt)}
                      </p>

                      <button
                        type="button"
                        onClick={() => handleRestore(item.car)}
                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
                      >
                        <RotateCcw size={16} />
                        Restore Listing
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Modal */}
      {editingCar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-listing-title"
            className="my-auto w-full max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
              <div>
                <h2
                  id="edit-listing-title"
                  className="text-xl font-bold text-[var(--text)]"
                >
                  Edit Car Listing
                </h2>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  Update your listing information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                disabled={isSaving}
                className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text)] disabled:opacity-50"
                aria-label="Close edit modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-5 p-5">
              <div>
                <label className={labelClass}>Car</label>
                <p className="rounded-xl bg-[var(--surface-secondary)] px-4 py-3 text-sm font-semibold text-[var(--text)]">
                  {editingCar.title}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Selling Price (BDT)</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    className={inputClass}
                    value={editForm.price}
                    onChange={(event) =>
                      setEditForm((previous) => ({
                        ...previous,
                        price: event.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>Mileage (KM)</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    className={inputClass}
                    value={editForm.mileage}
                    onChange={(event) =>
                      setEditForm((previous) => ({
                        ...previous,
                        mileage: event.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>Condition</label>
                  <select
                    className={inputClass}
                    value={editForm.condition}
                    onChange={(event) =>
                      setEditForm((previous) => ({
                        ...previous,
                        condition: event.target.value as UsedCarCondition,
                      }))
                    }
                  >
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Listing Status</label>
                  <select
                    className={inputClass}
                    value={editForm.status}
                    onChange={(event) =>
                      setEditForm((previous) => ({
                        ...previous,
                        status: event.target.value as UsedCar["status"],
                      }))
                    }
                  >
                    <option value="available">Available</option>
                    <option value="sold">Sold</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={4}
                  maxLength={3000}
                  className={inputClass}
                  value={editForm.description}
                  onChange={(event) =>
                    setEditForm((previous) => ({
                      ...previous,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Describe your car..."
                />
                <p className="mt-1 text-right text-xs text-[var(--muted)]">
                  {editForm.description.length}/3000
                </p>
              </div>

              <label className="flex cursor-pointer items-center gap-3 text-sm text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={editForm.negotiable}
                  onChange={(event) =>
                    setEditForm((previous) => ({
                      ...previous,
                      negotiable: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                Price is negotiable
              </label>

              <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={closeEditModal}
                  className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={17} />
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
