import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CarFront,
  Bike,
  Search,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  AlertTriangle,
  Package,
  CheckCircle2,
  Clock,
  XCircle,
  Archive,
  Image as ImageIcon,
  Filter,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../../store/newCarStore";
import { useUsedCarStore } from "../../../../store/usedCarStore";
import { useMotorcycleStore } from "../../../../store/motorcycleStore";

import type { NewCar } from "../../../../types/newCar";
import type { UsedCar } from "../../../../types/usedCar";
import type { Motorcycle } from "../../../../types/motorcycle";

type InventoryTab = "active" | "deleted";

type InventoryType =
  | "new-car"
  | "used-car"
  | "new-motorcycle"
  | "used-motorcycle";

type TypeFilter = "all" | InventoryType;

type StatusFilter =
  | "all"
  | "pending"
  | "active"
  | "inactive"
  | "suspended"
  | "rejected"
  | "available"
  | "out-of-stock"
  | "sold";

type InventoryRecord = {
  id: string;
  type: InventoryType;
  title: string;
  brand: string;
  model: string;
  price: number;
  status: string;
  listingStatus: string;
  image: string;
  createdAt: string;
  deletedAt?: string;
  slug: string;
  item: NewCar | UsedCar | Motorcycle;
};

type DeletedRecord<T> = {
  car?: T;
  motorcycle?: T;
  deletedAt?: string;
};

const formatPrice = (price: number) => `৳${price.toLocaleString("en-BD")}`;

const formatDate = (date?: string) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
};

const getTypeLabel = (type: InventoryType) => {
  switch (type) {
    case "new-car":
      return "New Car";
    case "used-car":
      return "Used Car";
    case "new-motorcycle":
      return "New Motorcycle";
    case "used-motorcycle":
      return "Used Motorcycle";
  }
};

const getStatusLabel = (listingStatus: string, availabilityStatus: string) => {
  if (listingStatus === "pending") return "Pending Approval";
  if (listingStatus === "inactive") return "Inactive";
  if (listingStatus === "suspended") return "Suspended";
  if (listingStatus === "rejected") return "Rejected";

  if (availabilityStatus === "sold") return "Sold";
  if (availabilityStatus === "out-of-stock") return "Out of Stock";

  if (listingStatus === "active" && availabilityStatus === "available") {
    return "Available";
  }

  return listingStatus || availabilityStatus || "Unknown";
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case "Available":
      return "bg-emerald-500/10 text-emerald-500";
    case "Pending Approval":
      return "bg-amber-500/10 text-amber-500";
    case "Inactive":
    case "Out of Stock":
      return "bg-orange-500/10 text-orange-500";
    case "Suspended":
    case "Rejected":
      return "bg-red-500/10 text-red-500";
    case "Sold":
      return "bg-blue-500/10 text-blue-500";
    default:
      return "bg-gray-500/10 text-gray-500";
  }
};

function isSuccessful(result: unknown) {
  if (result && typeof result === "object" && "success" in result) {
    return Boolean(result.success);
  }

  return true;
}

function getActionMessage(result: unknown, fallback: string) {
  if (
    result &&
    typeof result === "object" &&
    "message" in result &&
    typeof result.message === "string"
  ) {
    return result.message;
  }

  return fallback;
}

function getDeletedItem<T>(record: DeletedRecord<T>): T | undefined {
  return record.car ?? record.motorcycle;
}

function getInventoryStatus(item: {
  status?: string;
  listingStatus?: string;
  availability?: string;
}) {
  return getStatusLabel(
    item.listingStatus ?? "",
    item.status ?? item.availability ?? "",
  );
}

function InventoryStat({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: typeof CarFront;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted)]">{title}</p>
        <Icon size={21} className="shrink-0 text-[var(--accent)]" />
      </div>

      <h2 className="mt-3 text-3xl font-bold text-[var(--text)]">{value}</h2>

      <p className="mt-1 text-xs text-[var(--muted)]">{description}</p>
    </div>
  );
}

export default function DealerInventoryPage() {
  const navigate = useNavigate();

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const dealers = useDealerAuthStore((state) => state.dealers);

  const newCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);
  const deleteNewCar = useNewCarStore((state) => state.deleteCar);
  const restoreNewCar = useNewCarStore((state) => state.restoreCar);
  const permanentlyDeleteNewCar = useNewCarStore(
    (state) => state.permanentlyDeleteCar,
  );

  const usedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);
  const deleteUsedCar = useUsedCarStore((state) => state.deleteCar);
  const restoreUsedCar = useUsedCarStore((state) => state.restoreCar);
  const permanentlyDeleteUsedCar = useUsedCarStore(
    (state) => state.permanentlyDeleteCar,
  );

  const motorcycles = useMotorcycleStore((state) => state.motorcycles);

  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  const deleteMotorcycle = useMotorcycleStore(
    (state) => state.deleteMotorcycle,
  );

  const restoreMotorcycle = useMotorcycleStore(
    (state) => state.restoreMotorcycle,
  );

  const permanentlyDeleteMotorcycle = useMotorcycleStore(
    (state) => state.permanentlyDeleteMotorcycle,
  );

  const [activeTab, setActiveTab] = useState<InventoryTab>("active");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  const dealerId = currentDealer?.id;

  const latestDealer = dealers.find((dealer) => dealer.id === dealerId);

  const isEligible = Boolean(
    latestDealer && isDealerEligibleForPublicListings(latestDealer),
  );

  const isAuthorizedDealer =
    currentDealer?.registrationCategory === "authorized-dealer";

  const isRegisteredShowroom =
    currentDealer?.registrationCategory === "registered-showroom";

  const canManageCarInventory =
    isEligible && (isAuthorizedDealer || isRegisteredShowroom);

  const canManageMotorcycleInventory =
    isEligible && (isAuthorizedDealer || isRegisteredShowroom);

  const activeItems = useMemo<InventoryRecord[]>(() => {
    if (!dealerId) return [];

    const newCarItems: InventoryRecord[] = canManageCarInventory
      ? newCars
          .filter((car) => car.dealerId === dealerId)
          .map((car) => ({
            id: car.id,
            type: "new-car",
            title: car.title,
            brand: car.brand,
            model: car.model,
            price: car.price,
            status: car.status,
            listingStatus: car.listingStatus ?? "",
            image: car.images?.[0] ?? "",
            createdAt: car.createdAt,
            slug: car.slug,
            item: car,
          }))
      : [];

    const usedCarItems: InventoryRecord[] = canManageCarInventory
      ? usedCars
          .filter(
            (car) => car.sellerId === dealerId && car.sellerType === "dealer",
          )
          .map((car) => ({
            id: car.id,
            type: "used-car",
            title: car.title,
            brand: car.brand,
            model: car.model,
            price: car.price,
            status: car.status,
            listingStatus: car.listingStatus ?? "",
            image: car.images?.[0] ?? "",
            createdAt: car.createdAt,
            slug: car.slug,
            item: car,
          }))
      : [];

    const motorcycleItems: InventoryRecord[] = canManageMotorcycleInventory
      ? motorcycles
          .filter((motorcycle) => motorcycle.sellerId === dealerId)
          .map((motorcycle) => ({
            id: motorcycle.id,
            type:
              motorcycle.listingType === "new"
                ? "new-motorcycle"
                : "used-motorcycle",
            title: motorcycle.title,
            brand: motorcycle.brand,
            model: motorcycle.model,
            price: motorcycle.price,
            status: motorcycle.status,
            listingStatus: motorcycle.listingStatus ?? "",
            image: motorcycle.images?.[0] ?? "",
            createdAt: motorcycle.createdAt,
            slug: motorcycle.slug,
            item: motorcycle,
          }))
      : [];

    return [...newCarItems, ...usedCarItems, ...motorcycleItems].sort(
      (a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();

        return (
          (Number.isNaN(dateB) ? 0 : dateB) - (Number.isNaN(dateA) ? 0 : dateA)
        );
      },
    );
  }, [
    dealerId,
    canManageCarInventory,
    canManageMotorcycleInventory,
    newCars,
    usedCars,
    motorcycles,
  ]);

  const deletedItems = useMemo<InventoryRecord[]>(() => {
    if (!dealerId) return [];

    const deletedNewItems: InventoryRecord[] = canManageCarInventory
      ? deletedNewCars
          .filter((record) => record.car.dealerId === dealerId)
          .map((record) => ({
            id: record.car.id,
            type: "new-car",
            title: record.car.title,
            brand: record.car.brand,
            model: record.car.model,
            price: record.car.price,
            status: record.car.status,
            listingStatus: record.car.listingStatus ?? "",
            image: record.car.images?.[0] ?? "",
            createdAt: record.car.createdAt,
            slug: record.car.slug,
            deletedAt: record.deletedAt,
            item: record.car,
          }))
      : [];

    const deletedUsedItems: InventoryRecord[] = canManageCarInventory
      ? deletedUsedCars
          .filter(
            (record) =>
              record.car.sellerId === dealerId &&
              record.car.sellerType === "dealer",
          )
          .map((record) => ({
            id: record.car.id,
            type: "used-car",
            title: record.car.title,
            brand: record.car.brand,
            model: record.car.model,
            price: record.car.price,
            status: record.car.status,
            listingStatus: record.car.listingStatus ?? "",
            image: record.car.images?.[0] ?? "",
            createdAt: record.car.createdAt,
            slug: record.car.slug,
            deletedAt: record.deletedAt,
            item: record.car,
          }))
      : [];

    const deletedMotorcycleItems: InventoryRecord[] =
      canManageMotorcycleInventory
        ? deletedMotorcycles.flatMap((record) => {
            const motorcycle = getDeletedItem(
              record as DeletedRecord<Motorcycle>,
            );

            if (!motorcycle || motorcycle.sellerId !== dealerId) {
              return [];
            }

            return [
              {
                id: motorcycle.id,
                type:
                  motorcycle.listingType === "new"
                    ? "new-motorcycle"
                    : "used-motorcycle",
                title: motorcycle.title,
                brand: motorcycle.brand,
                model: motorcycle.model,
                price: motorcycle.price,
                status: motorcycle.status,
                listingStatus: motorcycle.listingStatus ?? "",
                image: motorcycle.images?.[0] ?? "",
                createdAt: motorcycle.createdAt,
                slug: motorcycle.slug,
                deletedAt: (record as DeletedRecord<Motorcycle>).deletedAt,
                item: motorcycle,
              },
            ];
          })
        : [];

    return [
      ...deletedNewItems,
      ...deletedUsedItems,
      ...deletedMotorcycleItems,
    ].sort((a, b) => {
      const dateA = new Date(a.deletedAt ?? "").getTime();
      const dateB = new Date(b.deletedAt ?? "").getTime();

      return (
        (Number.isNaN(dateB) ? 0 : dateB) - (Number.isNaN(dateA) ? 0 : dateA)
      );
    });
  }, [
    dealerId,
    canManageCarInventory,
    canManageMotorcycleInventory,
    deletedNewCars,
    deletedUsedCars,
    deletedMotorcycles,
  ]);

  const currentItems = activeTab === "active" ? activeItems : deletedItems;

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return currentItems.filter((item) => {
      const matchesType = typeFilter === "all" || item.type === typeFilter;

      const status = getInventoryStatus(item);

      const matchesStatus =
        activeTab === "deleted" ||
        statusFilter === "all" ||
        (statusFilter === "available" && status === "Available") ||
        (statusFilter === "out-of-stock" && status === "Out of Stock") ||
        (statusFilter === "sold" && status === "Sold") ||
        (statusFilter === "pending" && status === "Pending Approval") ||
        (statusFilter === "active" && item.listingStatus === "active") ||
        (statusFilter === "inactive" && status === "Inactive") ||
        (statusFilter === "suspended" && status === "Suspended") ||
        (statusFilter === "rejected" && status === "Rejected");

      const matchesSearch =
        !query ||
        [
          item.title,
          item.brand,
          item.model,
          item.type,
          item.id,
          item.slug,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query),
        );

      return matchesType && matchesStatus && matchesSearch;
    });
  }, [currentItems, search, typeFilter, statusFilter, activeTab]);

  const availableCount = activeItems.filter(
    (item) => getInventoryStatus(item) === "Available",
  ).length;

  const pendingCount = activeItems.filter(
    (item) => getInventoryStatus(item) === "Pending Approval",
  ).length;

  const outOfStockCount = activeItems.filter(
    (item) => getInventoryStatus(item) === "Out of Stock",
  ).length;

  const handleAddListing = () => {
    if (!isEligible) {
      toast.error("Your dealer registration must be approved first.");
      return;
    }

    navigate("/dealer/dashboard/add-new-car");
  };

  const handleDelete = (item: InventoryRecord) => {
    const confirmed = window.confirm(
      `Are you sure you want to move "${item.title}" to Deleted Listings?`,
    );

    if (!confirmed) return;

    let result: unknown;

    if (item.type === "new-car") {
      result = deleteNewCar(item.id);
    } else if (item.type === "used-car") {
      result = deleteUsedCar(item.id);
    } else {
      result = deleteMotorcycle(item.id);
    }

    if (!isSuccessful(result)) {
      toast.error(getActionMessage(result, "Unable to delete listing."));
      return;
    }

    toast.success("Listing moved to Deleted Listings.");
  };

  const handleRestore = (item: InventoryRecord) => {
    let result: unknown;

    if (item.type === "new-car") {
      result = restoreNewCar(item.id);
    } else if (item.type === "used-car") {
      result = restoreUsedCar(item.id);
    } else {
      result = restoreMotorcycle(item.id);
    }

    if (!isSuccessful(result)) {
      toast.error(getActionMessage(result, "Unable to restore listing."));
      return;
    }

    toast.success("Listing restored successfully.");
  };

  const handlePermanentDelete = (item: InventoryRecord) => {
    const confirmed = window.confirm(
      `Permanently delete "${item.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    let result: unknown;

    if (item.type === "new-car") {
      result = permanentlyDeleteNewCar(item.id);
    } else if (item.type === "used-car") {
      result = permanentlyDeleteUsedCar(item.id);
    } else {
      result = permanentlyDeleteMotorcycle(item.id);
    }

    if (!isSuccessful(result)) {
      toast.error(
        getActionMessage(result, "Unable to permanently delete listing."),
      );
      return;
    }

    toast.success("Listing permanently deleted.");
  };

  const handleEdit = (item: InventoryRecord) => {
    if (item.type === "new-motorcycle") {
      navigate(`/new-motorcycles/${item.slug}/edit`);
      return;
    }

    if (item.type === "used-motorcycle") {
      navigate(`/motorcycles/${item.slug}/edit`);
      return;
    }

    navigate("/dealer/dashboard/add-new-car", {
      state: {
        editCarId: item.id,
        listingType: item.type === "new-car" ? "new" : "used",
      },
    });
  };

  if (!currentDealer) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <AlertTriangle size={36} className="mx-auto text-amber-500" />

        <h2 className="mt-3 text-lg font-semibold text-[var(--text)]">
          Dealer account not found
        </h2>

        <p className="mt-1 text-sm text-[var(--muted)]">
          Please log in with your dealer account to view inventory.
        </p>
      </div>
    );
  }

  if (!latestDealer || latestDealer.accountStatus === "inactive") {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <AlertTriangle size={36} className="mx-auto text-amber-500" />

        <h2 className="mt-3 text-lg font-semibold text-[var(--text)]">
          Inventory Access Restricted
        </h2>

        <p className="mt-1 text-sm text-[var(--muted)]">
          Your dealer account is inactive or unavailable.
        </p>
      </div>
    );
  }

  if (!isAuthorizedDealer && !isRegisteredShowroom) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <AlertTriangle size={36} className="mx-auto text-amber-500" />

        <h2 className="mt-3 text-lg font-semibold text-[var(--text)]">
          Business Registration Required
        </h2>

        <p className="mt-1 text-sm text-[var(--muted)]">
          Complete your dealer or showroom registration before managing business
          inventory.
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Package size={25} className="text-[var(--accent)]" />

            <h1 className="text-2xl font-bold text-[var(--text)]">
              Dealer Inventory
            </h1>
          </div>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Manage your car and motorcycle listings from one place.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddListing}
          disabled={!isEligible}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />
          Add Car
        </button>
      </section>

      {!isEligible && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <AlertTriangle size={19} className="mt-0.5 shrink-0 text-amber-500" />

          <div>
            <p className="text-sm font-semibold text-[var(--text)]">
              Public listing access is not active
            </p>

            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
              Your inventory is available for review, but creating or publishing
              listings requires approved business registration.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <InventoryStat
          title="Total Listings"
          value={activeItems.length}
          description="All current inventory"
          icon={Package}
        />

        <InventoryStat
          title="Available"
          value={availableCount}
          description="Approved and available listings"
          icon={CheckCircle2}
        />

        <InventoryStat
          title="Pending Approval"
          value={pendingCount}
          description="Awaiting publication review"
          icon={Clock}
        />

        <InventoryStat
          title="Out of Stock"
          value={outOfStockCount}
          description="Published listings without stock"
          icon={XCircle}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(
          [
            ["new-car", "New Cars", CarFront],
            ["used-car", "Used Cars", CarFront],
            ["new-motorcycle", "New Motorcycles", Bike],
            ["used-motorcycle", "Used Motorcycles", Bike],
          ] as const
        ).map(([type, label, Icon]) => (
          <button
            key={type}
            type="button"
            onClick={() => {
              setActiveTab("active");
              setTypeFilter(type);
              setStatusFilter("all");
            }}
            className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
              typeFilter === type && activeTab === "active"
                ? "border-[var(--accent)] bg-[var(--accent)]/5"
                : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]"
            }`}
          >
            <Icon size={20} className="shrink-0 text-[var(--accent)]" />

            <span className="min-w-0 text-xs font-semibold text-[var(--text)] sm:text-sm">
              {label}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)]">
        <button
          type="button"
          onClick={() => {
            setActiveTab("active");
            setStatusFilter("all");
          }}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "active"
              ? "border-[var(--accent)] text-[var(--text)]"
              : "border-transparent text-[var(--muted)] hover:text-[var(--text)]"
          }`}
        >
          <Package size={17} />
          Active Listings
          <span className="rounded-full bg-[var(--surface-secondary)] px-2 py-0.5 text-xs">
            {activeItems.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("deleted");
            setStatusFilter("all");
          }}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "deleted"
              ? "border-[var(--accent)] text-[var(--text)]"
              : "border-transparent text-[var(--muted)] hover:text-[var(--text)]"
          }`}
        >
          <Archive size={17} />
          Deleted Listings
          <span className="rounded-full bg-[var(--surface-secondary)] px-2 py-0.5 text-xs">
            {deletedItems.length}
          </span>
        </button>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by listing name, brand, model or ID..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
          />
        </div>

        <div className="flex min-w-0 items-center gap-2">
          <Filter size={17} className="shrink-0 text-[var(--muted)]" />

          <select
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(event.target.value as TypeFilter)
            }
            className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
          >
            <option value="all">All Categories</option>
            <option value="new-car">New Cars</option>
            <option value="used-car">Used Cars</option>
            <option value="new-motorcycle">New Motorcycles</option>
            <option value="used-motorcycle">Used Motorcycles</option>
          </select>

          {activeTab === "active" && (
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending Approval</option>
              <option value="active">Published</option>
              <option value="available">Available</option>
              <option value="out-of-stock">Out of Stock</option>
              <option value="sold">Sold</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
              <option value="rejected">Rejected</option>
            </select>
          )}
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--border)] px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-[var(--text)]">
              {activeTab === "active"
                ? "Your Current Inventory"
                : "Deleted Inventory"}
            </h2>

            <p className="mt-1 text-xs text-[var(--muted)]">
              {filteredItems.length} listing(s) found
            </p>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="px-5 py-16 text-center">
            {activeTab === "active" ? (
              <Package
                size={42}
                className="mx-auto text-[var(--muted)] opacity-50"
              />
            ) : (
              <Archive
                size={42}
                className="mx-auto text-[var(--muted)] opacity-50"
              />
            )}

            <h3 className="mt-4 font-semibold text-[var(--text)]">
              {search
                ? "No matching listings found"
                : activeTab === "active"
                  ? "No inventory found"
                  : "No deleted listings"}
            </h3>

            <p className="mt-1 text-sm text-[var(--muted)]">
              {search
                ? "Try another search keyword or filter."
                : "Your listings will appear here when added."}
            </p>

            {activeTab === "active" && !search && isEligible && (
              <button
                type="button"
                onClick={handleAddListing}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
              >
                <Plus size={17} />
                Add Your First Listing
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {filteredItems.map((item) => {
              const status = getInventoryStatus(item);

              const isMotorcycle =
                item.type === "new-motorcycle" ||
                item.type === "used-motorcycle";

              return (
                <div
                  key={`${item.type}-${item.id}`}
                  className="flex flex-col gap-4 p-5 transition hover:bg-[var(--surface-secondary)] lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-24 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--surface-secondary)]">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : isMotorcycle ? (
                        <Bike size={28} className="text-[var(--muted)]" />
                      ) : (
                        <ImageIcon size={28} className="text-[var(--muted)]" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-[10px] font-semibold text-[var(--muted)]">
                          {getTypeLabel(item.type).toUpperCase()}
                        </span>

                        {activeTab === "active" ? (
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(status)}`}
                          >
                            {status}
                          </span>
                        ) : (
                          <span className="rounded-full bg-red-500/10 px-2.5 py-1 text-[10px] font-semibold text-red-500">
                            Deleted
                          </span>
                        )}
                      </div>

                      <h3 className="truncate font-semibold text-[var(--text)]">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {item.brand} · {item.model}
                      </p>

                      <p className="mt-2 text-base font-bold text-[var(--accent)]">
                        {formatPrice(item.price)}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} />
                          Added: {formatDate(item.createdAt)}
                        </span>

                        {activeTab === "deleted" && (
                          <span className="inline-flex items-center gap-1">
                            <Trash2 size={13} />
                            Deleted: {formatDate(item.deletedAt)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {activeTab === "active" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2.5 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2.5 text-xs font-semibold text-red-500 transition hover:bg-red-500/10"
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleRestore(item)}
                          className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/20 px-3 py-2.5 text-xs font-semibold text-emerald-500 transition hover:bg-emerald-500/10"
                        >
                          <RotateCcw size={15} />
                          Restore
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePermanentDelete(item)}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2.5 text-xs font-semibold text-red-500 transition hover:bg-red-500/10"
                        >
                          <XCircle size={15} />
                          Delete Permanently
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" />

          <p className="text-xs leading-6 text-[var(--muted)]">
            <strong className="text-[var(--text)]">Demo Notice:</strong>{" "}
            Inventory is currently managed through browser local storage.
            Deleted listings can be restored or permanently deleted. Server-side
            inventory synchronization requires backend integration.
          </p>
        </div>
      </div>
    </div>
  );
}
