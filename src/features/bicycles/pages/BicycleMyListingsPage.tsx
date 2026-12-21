import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  Bike,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  Eye,
  MapPin,
  Package,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import type { Bicycle } from "../../../types/bicycle";
import { useBicycleStore } from "../../../store/bicycleStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";

type ListingFilter =
  | "all"
  | "pending"
  | "active"
  | "inactive"
  | "suspended"
  | "available"
  | "out-of-stock"
  | "sold"
  | "deleted";

interface EditForm {
  price: string;
  condition: Bicycle["condition"];
  description: string;
  negotiable: boolean;
  stock: string;
}

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-lime-500 focus:ring-2 focus:ring-lime-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white";

const statusStyles: Record<string, string> = {
  pending:
    "bg-amber-100 text-amber-800 dark:bg-amber-400/10 dark:text-amber-300",
  active:
    "bg-green-100 text-green-800 dark:bg-green-400/10 dark:text-green-300",
  inactive: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  suspended: "bg-red-100 text-red-800 dark:bg-red-400/10 dark:text-red-300",
  available:
    "bg-green-100 text-green-800 dark:bg-green-400/10 dark:text-green-300",
  "out-of-stock":
    "bg-orange-100 text-orange-800 dark:bg-orange-400/10 dark:text-orange-300",
  sold: "bg-blue-100 text-blue-800 dark:bg-blue-400/10 dark:text-blue-300",
  deleted: "bg-red-100 text-red-800 dark:bg-red-400/10 dark:text-red-300",
};

const filterOptions: { value: ListingFilter; label: string }[] = [
  { value: "all", label: "All Listings" },
  { value: "pending", label: "Pending Review" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "suspended", label: "Suspended" },
  { value: "available", label: "Available" },
  { value: "out-of-stock", label: "Out of Stock" },
  { value: "sold", label: "Sold" },
  { value: "deleted", label: "Deleted" },
];

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-BD")}`;
}

function formatDate(date?: string) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getAvailability(bicycle: Bicycle) {
  if (bicycle.status === "sold") return "sold";

  if (bicycle.status === "out-of-stock" || bicycle.stock <= 0) {
    return "out-of-stock";
  }

  return "available";
}

function getListingStatus(bicycle: Bicycle) {
  return bicycle.listingStatus ?? "inactive";
}

function StatusBadge({ value }: { value: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        statusStyles[value] ?? statusStyles.inactive
      }`}
    >
      {value.replaceAll("-", " ")}
    </span>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Bike;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>

        <span className="rounded-xl bg-lime-100 p-2 text-lime-800 dark:bg-lime-400/10 dark:text-lime-300">
          <Icon size={18} />
        </span>
      </div>

      <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}

/**
 * Returns the seller ID only when the currently authenticated
 * account is authorized to manage bicycle listings.
 *
 * An authenticated but ineligible dealer session must not
 * fall through to a customer session.
 */
function getOwnSellerId() {
  const dealerState = useDealerAuthStore.getState();
  const customerState = useCustomerAuthStore.getState();

  const dealer = dealerState.currentDealer;
  const dealerAuthenticated = Boolean(dealer) && dealerState.isAuthenticated();

  if (dealerAuthenticated) {
    if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
      return undefined;
    }

    return dealer.id;
  }

  const customer = customerState.currentCustomer;

  if (
    customer &&
    customerState.isAuthenticated() &&
    customer.accountStatus === "active"
  ) {
    return customer.id;
  }

  return undefined;
}

export default function BicycleMyListingsPage() {
  const navigate = useNavigate();

  const bicycles = useBicycleStore((state) => state.bicycles);
  const deletedBicycles = useBicycleStore((state) => state.deletedBicycles);

  const updateBicycle = useBicycleStore((state) => state.updateBicycle);
  const deleteBicycle = useBicycleStore((state) => state.deleteBicycle);
  const restoreBicycle = useBicycleStore((state) => state.restoreBicycle);

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );
  const isCustomerAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);
  const isDealerAuthenticated = useDealerAuthStore(
    (state) => state.isAuthenticated,
  );

  const hasDealerSession = Boolean(currentDealer) && isDealerAuthenticated();

  const isDealer =
    hasDealerSession &&
    Boolean(currentDealer) &&
    isDealerEligibleForPublicListings(currentDealer);

  const isCustomer =
    !hasDealerSession &&
    Boolean(currentCustomer) &&
    isCustomerAuthenticated() &&
    currentCustomer?.accountStatus === "active";

  const sellerId = isDealer
    ? currentDealer?.id
    : isCustomer
      ? currentCustomer?.id
      : undefined;

  const [filter, setFilter] = useState<ListingFilter>("all");
  const [search, setSearch] = useState("");

  const [editingBicycle, setEditingBicycle] = useState<Bicycle | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [saving, setSaving] = useState(false);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const editTriggerRef = useRef<HTMLElement | null>(null);

  const ownListings = useMemo(() => {
    if (!sellerId) return [];

    return bicycles.filter((bicycle) => bicycle.sellerId === sellerId);
  }, [bicycles, sellerId]);

  const ownDeletedListings = useMemo(() => {
    if (!sellerId) return [];

    return deletedBicycles.filter(
      (entry) => entry.bicycle.sellerId === sellerId,
    );
  }, [deletedBicycles, sellerId]);

  const stats = useMemo(
    () => ({
      total: ownListings.length,

      pending: ownListings.filter(
        (item) => getListingStatus(item) === "pending",
      ).length,

      active: ownListings.filter((item) => getListingStatus(item) === "active")
        .length,

      inactive: ownListings.filter(
        (item) => getListingStatus(item) === "inactive",
      ).length,

      suspended: ownListings.filter(
        (item) => getListingStatus(item) === "suspended",
      ).length,

      available: ownListings.filter(
        (item) => getAvailability(item) === "available",
      ).length,

      outOfStock: ownListings.filter(
        (item) => getAvailability(item) === "out-of-stock",
      ).length,

      sold: ownListings.filter((item) => getAvailability(item) === "sold")
        .length,

      deleted: ownDeletedListings.length,
    }),
    [ownListings, ownDeletedListings],
  );

  const filteredListings = useMemo(() => {
    const query = search.trim().toLowerCase();

    const source =
      filter === "deleted"
        ? ownDeletedListings.map((entry) => entry.bicycle)
        : ownListings;

    return source
      .filter((bicycle) => {
        if (query) {
          const searchable = [
            bicycle.title,
            bicycle.brand,
            bicycle.model,
            bicycle.variant,
            bicycle.slug,
            bicycle.location,
            bicycle.bicycleType,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          if (!searchable.includes(query)) return false;
        }

        if (filter === "all" || filter === "deleted") {
          return true;
        }

        if (
          filter === "pending" ||
          filter === "active" ||
          filter === "inactive" ||
          filter === "suspended"
        ) {
          return getListingStatus(bicycle) === filter;
        }

        return getAvailability(bicycle) === filter;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [ownListings, ownDeletedListings, filter, search]);

  const closeEdit = useCallback(() => {
    if (saving) return;

    setEditingBicycle(null);
    setEditForm(null);

    requestAnimationFrame(() => {
      editTriggerRef.current?.focus();
    });
  }, [saving]);

  useEffect(() => {
    if (!editingBicycle) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeEdit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [editingBicycle, closeEdit]);

  const openEdit = (bicycle: Bicycle) => {
    const latestSellerId = getOwnSellerId();

    if (
      !latestSellerId ||
      latestSellerId !== sellerId ||
      bicycle.sellerId !== latestSellerId
    ) {
      toast.error("You are not allowed to edit this listing.");
      return;
    }

    editTriggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    setEditingBicycle(bicycle);

    setEditForm({
      price: String(bicycle.price),
      condition: bicycle.condition,
      description: bicycle.description ?? "",
      negotiable: Boolean(bicycle.negotiable),
      stock: String(bicycle.stock),
    });
  };

  const handleEditSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving || !editingBicycle || !editForm || !sellerId) return;

    const latestSellerId = getOwnSellerId();

    if (
      !latestSellerId ||
      latestSellerId !== sellerId ||
      latestSellerId !== editingBicycle.sellerId
    ) {
      toast.error("Your account is not authorized to edit this listing.");
      return;
    }

    if (!editForm.price.trim()) {
      toast.error("Price is required.");
      return;
    }

    if (!editForm.stock.trim()) {
      toast.error("Stock quantity is required.");
      return;
    }

    const price = Number(editForm.price);
    const stock = Number(editForm.stock);

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Please enter a valid price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      toast.error("Stock must be a non-negative whole number.");
      return;
    }

    if (editingBicycle.listingType === "new" && editForm.condition !== "New") {
      toast.error("New bicycles must have New condition.");
      return;
    }

    if (
      editingBicycle.listingType === "used" &&
      !["Excellent", "Good", "Fair"].includes(editForm.condition)
    ) {
      toast.error("Please select a valid used bicycle condition.");
      return;
    }

    if (!editForm.description.trim()) {
      toast.error("Description is required.");
      return;
    }

    if (editForm.description.trim().length > 3000) {
      toast.error("Description cannot exceed 3000 characters.");
      return;
    }

    setSaving(true);

    try {
      const result = updateBicycle(editingBicycle.id, {
        price,
        condition: editForm.condition,
        description: editForm.description.trim(),
        negotiable: editForm.negotiable,
        stock,
      });

      if (!result.success) {
        toast.error(result.message || "Unable to update listing.");
        return;
      }

      toast.success("Bicycle listing updated successfully.");

      setEditingBicycle(null);
      setEditForm(null);

      requestAnimationFrame(() => {
        editTriggerRef.current?.focus();
      });
    } catch {
      toast.error("Unable to update bicycle listing.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (bicycle: Bicycle) => {
    const latestSellerId = getOwnSellerId();

    if (
      !latestSellerId ||
      latestSellerId !== sellerId ||
      bicycle.sellerId !== latestSellerId
    ) {
      toast.error("You are not allowed to delete this listing.");
      return;
    }

    const confirmed = window.confirm(
      `Delete "${bicycle.title}" from your listings? You can restore it later.`,
    );

    if (!confirmed) return;

    // Recheck authorization after confirmation as well.
    const confirmedSellerId = getOwnSellerId();

    if (
      !confirmedSellerId ||
      confirmedSellerId !== latestSellerId ||
      confirmedSellerId !== bicycle.sellerId
    ) {
      toast.error(
        "Your account is no longer authorized to delete this listing.",
      );
      return;
    }

    const result = deleteBicycle(bicycle.id);

    if (!result.success) {
      toast.error(result.message || "Unable to delete listing.");
      return;
    }

    toast.success("Bicycle listing moved to deleted listings.");
  };

  const handleRestore = (bicycle: Bicycle) => {
    const latestSellerId = getOwnSellerId();

    if (
      !latestSellerId ||
      latestSellerId !== sellerId ||
      bicycle.sellerId !== latestSellerId
    ) {
      toast.error("You are not allowed to restore this listing.");
      return;
    }

    const result = restoreBicycle(bicycle.id);

    if (!result.success) {
      toast.error(result.message || "Unable to restore listing.");
      return;
    }

    toast.success(
      "Bicycle listing restored. Publication status remains subject to review.",
    );
  };

  if (!sellerId || (!isDealer && !isCustomer)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
          <Bike size={36} className="mx-auto text-gray-400" />

          <h1 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
            Account Required
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Please sign in with an active customer or eligible dealer account to
            manage your bicycle listings.
          </p>

          <button
            type="button"
            onClick={() =>
              navigate("/customer/login", {
                state: {
                  from: "/account/my-bicycle-listings",
                  accountType: "customer",
                },
              })
            }
            className="mt-5 rounded-xl bg-lime-400 px-5 py-3 text-sm font-semibold text-gray-950"
          >
            Customer Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 dark:bg-gray-950 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-lime-100 p-3 text-lime-800 dark:bg-lime-400/10 dark:text-lime-300">
              <Bike size={24} />
            </span>

            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                My Bicycle Listings
              </h1>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Manage your bicycle inventory and listing status.
              </p>
            </div>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          <SummaryCard label="Total Listings" value={stats.total} icon={Bike} />
          <SummaryCard
            label="Pending Review"
            value={stats.pending}
            icon={Clock3}
          />
          <SummaryCard
            label="Active Listings"
            value={stats.active}
            icon={CheckCircle2}
          />
          <SummaryCard
            label="Available"
            value={stats.available}
            icon={Package}
          />
          <SummaryCard
            label="Out of Stock"
            value={stats.outOfStock}
            icon={Package}
          />
          <SummaryCard label="Sold" value={stats.sold} icon={CheckCircle2} />
          <SummaryCard label="Inactive" value={stats.inactive} icon={Eye} />
          <SummaryCard label="Suspended" value={stats.suspended} icon={X} />
          <SummaryCard label="Deleted" value={stats.deleted} icon={Trash2} />
        </div>

        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by brand, model, type or location..."
                className={`${inputClass} pl-10`}
              />
            </div>

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value as ListingFilter)
              }
              className={`${inputClass} lg:max-w-xs`}
            >
              {filterOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredListings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center dark:border-gray-700 dark:bg-gray-900">
            <Bike size={38} className="mx-auto text-gray-400" />

            <h2 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
              No bicycle listings found
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {search
                ? "Try changing your search keyword or filter."
                : "Your bicycle listings will appear here."}
            </p>

            {(search || filter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
                className="mt-4 text-sm font-semibold text-lime-700 hover:underline dark:text-lime-300"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredListings.map((bicycle) => {
              const deleted = filter === "deleted";
              const availability = getAvailability(bicycle);
              const listingStatus = getListingStatus(bicycle);
              const image = bicycle.images?.[0];

              return (
                <article
                  key={bicycle.id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="relative h-52 bg-gray-100 dark:bg-gray-800">
                    {image ? (
                      <img
                        src={image}
                        alt={bicycle.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400">
                        <Bike size={42} />
                      </div>
                    )}

                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold capitalize text-gray-800">
                      {bicycle.listingType} Bicycle
                    </span>

                    <span className="absolute right-3 top-3">
                      <StatusBadge
                        value={deleted ? "deleted" : listingStatus}
                      />
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="truncate text-lg font-bold text-gray-900 dark:text-white">
                          {bicycle.title}
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          {bicycle.brand} · {bicycle.model}
                        </p>
                      </div>

                      <p className="shrink-0 font-bold text-lime-700 dark:text-lime-300">
                        {formatPrice(bicycle.price)}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <StatusBadge value={availability} />
                      <StatusBadge
                        value={bicycle.sellerVerificationStatus ?? "pending"}
                      />
                    </div>

                    <div className="mt-4 space-y-2 text-sm text-gray-500 dark:text-gray-400">
                      <p className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        Manufactured: {bicycle.manufacturingYear}
                      </p>

                      <p className="flex items-center gap-2">
                        <Bike size={15} />
                        {bicycle.bicycleType} · {bicycle.frameMaterial}
                      </p>

                      <p className="flex items-center gap-2">
                        <Package size={15} />
                        {bicycle.wheelSize || "—"} wheel ·{" "}
                        {bicycle.gearCount ?? "—"} gears
                      </p>

                      {bicycle.isElectric && (
                        <p className="flex items-center gap-2">
                          <Package size={15} />
                          Electric · {bicycle.motorPowerKW ?? "—"} KW motor
                        </p>
                      )}

                      <p className="flex items-center gap-2">
                        <MapPin size={15} />
                        <span className="truncate">{bicycle.location}</span>
                      </p>

                      <p className="text-xs">
                        Created: {formatDate(bicycle.createdAt)}
                      </p>
                    </div>

                    {!deleted && (
                      <div className="mt-4 rounded-xl bg-gray-50 p-3 dark:bg-gray-800/70">
                        <p className="text-xs leading-5 text-gray-500 dark:text-gray-400">
                          Publication status and seller verification are
                          controlled by the platform review process.
                        </p>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap gap-2">
                      {deleted ? (
                        <button
                          type="button"
                          onClick={() => handleRestore(bicycle)}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-lime-400 px-3 py-2.5 text-sm font-semibold text-gray-950 hover:bg-lime-300"
                        >
                          <RotateCcw size={16} />
                          Restore
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => openEdit(bicycle)}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                          >
                            <Edit3 size={16} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/${bicycle.listingType === "new" ? "new-bicycles" : "bicycles"}/${bicycle.slug}`,
                              )
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                          >
                            <Eye size={16} />
                            View
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(bicycle)}
                            aria-label="Delete listing"
                            className="inline-flex items-center justify-center rounded-xl border border-red-200 px-3 py-2.5 text-red-600 hover:bg-red-50 dark:border-red-400/20 dark:hover:bg-red-400/10"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {editingBicycle && editForm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !saving) {
                closeEdit();
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="edit-bicycle-title"
              aria-describedby="edit-bicycle-description"
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl dark:bg-gray-900 sm:p-7"
              onKeyDown={(event) => {
                if (event.key !== "Tab") return;

                const focusable =
                  event.currentTarget.querySelectorAll<HTMLElement>(
                    'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
                  );

                if (!focusable.length) return;

                const first = focusable[0];
                const last = focusable[focusable.length - 1];

                if (event.shiftKey && document.activeElement === first) {
                  event.preventDefault();
                  last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                  event.preventDefault();
                  first.focus();
                }
              }}
            >
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <h2
                    id="edit-bicycle-title"
                    className="text-xl font-bold text-gray-900 dark:text-white"
                  >
                    Edit Bicycle Listing
                  </h2>

                  <p
                    id="edit-bicycle-description"
                    className="mt-1 text-sm text-gray-500 dark:text-gray-400"
                  >
                    {editingBicycle.title}
                  </p>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeEdit}
                  disabled={saving}
                  aria-label="Close edit dialog"
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-gray-800"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                      Price (BDT)
                    </label>

                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      className={inputClass}
                      value={editForm.price}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          price: event.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                      Stock Quantity
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      className={inputClass}
                      value={editForm.stock}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          stock: event.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                      Condition
                    </label>

                    {editingBicycle.listingType === "new" ? (
                      <input
                        className={`${inputClass} cursor-not-allowed bg-gray-100 dark:bg-gray-800`}
                        value="New"
                        readOnly
                      />
                    ) : (
                      <select
                        className={inputClass}
                        value={editForm.condition}
                        onChange={(event) =>
                          setEditForm({
                            ...editForm,
                            condition: event.target
                              .value as Bicycle["condition"],
                          })
                        }
                      >
                        <option value="Excellent">Excellent</option>
                        <option value="Good">Good</option>
                        <option value="Fair">Fair</option>
                      </select>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                    Description
                  </label>

                  <textarea
                    rows={5}
                    maxLength={3000}
                    required
                    className={inputClass}
                    value={editForm.description}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        description: event.target.value,
                      })
                    }
                  />

                  <p className="mt-1 text-right text-xs text-gray-400">
                    {editForm.description.length}/3000
                  </p>
                </div>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={editForm.negotiable}
                    onChange={(event) =>
                      setEditForm({
                        ...editForm,
                        negotiable: event.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-gray-300 text-lime-600"
                  />

                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Price is negotiable
                  </span>
                </label>

                <div className="border-t border-gray-100 pt-5 dark:border-gray-800">
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                    Protected Information
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
                    Brand, model, bicycle type, manufacturing year, frame and
                    technical specifications, seller identity, location, images,
                    contact privacy, verification and publication status cannot
                    be changed from this edit form.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeEdit}
                    disabled={saving}
                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-lime-400 px-6 py-3 text-sm font-bold text-gray-950 hover:bg-lime-300 disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
