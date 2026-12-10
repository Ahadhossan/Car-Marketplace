import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CarFront,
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
} from "lucide-react";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../../store/newCarStore";
import { useUsedCarStore } from "../../../../store/usedCarStore";
import type { NewCar } from "../../../../types/newCar";
import type { UsedCar } from "../../../../types/usedCar";

type ListingType = "new" | "used";
type InventoryTab = "active" | "deleted";
type ListingFilter = "all" | ListingType;
type StatusFilter = "all" | "available" | "pending" | "sold" | "out-of-stock";

type InventoryItem = {
  id: string;
  type: ListingType;
  title: string;
  brand: string;
  model: string;
  price: number;
  status: string;
  image: string;
  createdAt: string;
  car: NewCar | UsedCar;
  deletedAt?: string;
};

const formatPrice = (price: number) => `৳${price.toLocaleString("en-BD")}`;

const formatDate = (date: string) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case "available":
      return "bg-emerald-500/10 text-emerald-500";

    case "pending":
      return "bg-amber-500/10 text-amber-500";

    case "sold":
      return "bg-blue-500/10 text-blue-500";

    case "out-of-stock":
      return "bg-red-500/10 text-red-500";

    default:
      return "bg-gray-500/10 text-gray-500";
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case "available":
      return "Available";
    case "pending":
      return "Pending";
    case "sold":
      return "Sold";
    case "out-of-stock":
      return "Out of Stock";
    default:
      return status;
  }
};

const DealerInventoryPage = () => {
  const navigate = useNavigate();

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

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

  const [activeTab, setActiveTab] = useState<InventoryTab>("active");
  const [listingFilter, setListingFilter] = useState<ListingFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  const dealerId = currentDealer?.id;

  // Dealer's active listings
  const activeItems = useMemo<InventoryItem[]>(() => {
    if (!dealerId) return [];

    const dealerNewCars = newCars
      .filter((car) => car.dealerId === dealerId)
      .map((car) => ({
        id: car.id,
        type: "new" as const,
        title: car.title,
        brand: car.brand,
        model: car.model,
        price: car.price,
        status: car.status,
        image: car.images?.[0] ?? "",
        createdAt: car.createdAt,
        car,
      }));

    const dealerUsedCars = usedCars
      .filter((car) => car.sellerId === dealerId && car.sellerType === "dealer")
      .map((car) => ({
        id: car.id,
        type: "used" as const,
        title: car.title,
        brand: car.brand,
        model: car.model,
        price: car.price,
        status: car.status,
        image: car.images?.[0] ?? "",
        createdAt: car.createdAt,
        car,
      }));

    return [...dealerNewCars, ...dealerUsedCars].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [dealerId, newCars, usedCars]);

  // Dealer's deleted listings
  const deletedItems = useMemo<InventoryItem[]>(() => {
    if (!dealerId) return [];

    const dealerDeletedNewCars = deletedNewCars
      .filter((item) => item.car.dealerId === dealerId)
      .map((item) => ({
        id: item.car.id,
        type: "new" as const,
        title: item.car.title,
        brand: item.car.brand,
        model: item.car.model,
        price: item.car.price,
        status: item.car.status,
        image: item.car.images?.[0] ?? "",
        createdAt: item.car.createdAt,
        car: item.car,
        deletedAt: item.deletedAt,
      }));

    const dealerDeletedUsedCars = deletedUsedCars
      .filter(
        (item) =>
          item.car.sellerId === dealerId && item.car.sellerType === "dealer",
      )
      .map((item) => ({
        id: item.car.id,
        type: "used" as const,
        title: item.car.title,
        brand: item.car.brand,
        model: item.car.model,
        price: item.car.price,
        status: item.car.status,
        image: item.car.images?.[0] ?? "",
        createdAt: item.car.createdAt,
        car: item.car,
        deletedAt: item.deletedAt,
      }));

    return [...dealerDeletedNewCars, ...dealerDeletedUsedCars].sort(
      (a, b) =>
        new Date(b.deletedAt ?? "").getTime() -
        new Date(a.deletedAt ?? "").getTime(),
    );
  }, [dealerId, deletedNewCars, deletedUsedCars]);

  const currentItems = activeTab === "active" ? activeItems : deletedItems;

  const filteredItems = useMemo(() => {
    const query = search.toLowerCase().trim();

    return currentItems.filter((item) => {
      const matchesType =
        listingFilter === "all" || item.type === listingFilter;

      const matchesStatus =
        activeTab === "deleted" ||
        statusFilter === "all" ||
        item.status === statusFilter;

      const matchesSearch =
        !query ||
        [item.title, item.brand, item.model, item.type, item.id].some((value) =>
          value.toLowerCase().includes(query),
        );

      return matchesType && matchesStatus && matchesSearch;
    });
  }, [currentItems, search, listingFilter, statusFilter, activeTab]);

  const totalNewCars = activeItems.filter((item) => item.type === "new").length;

  const totalUsedCars = activeItems.filter(
    (item) => item.type === "used",
  ).length;

  const availableCount = activeItems.filter(
    (item) => item.status === "available",
  ).length;

  const pendingCount = activeItems.filter(
    (item) => item.status === "pending" || item.status === "out-of-stock",
  ).length;

  const handleDelete = (item: InventoryItem) => {
    const confirmed = window.confirm(
      `Are you sure you want to move "${item.title}" to Deleted Listings?`,
    );

    if (!confirmed) return;

    if (item.type === "new") {
      deleteNewCar(item.id);
    } else {
      deleteUsedCar(item.id);
    }

    toast.success("Listing moved to Deleted Listings.");
  };

  const handleRestore = (item: InventoryItem) => {
    if (item.type === "new") {
      restoreNewCar(item.id);
    } else {
      restoreUsedCar(item.id);
    }

    toast.success("Listing restored successfully.");
  };

  const handlePermanentDelete = (item: InventoryItem) => {
    const confirmed = window.confirm(
      `Permanently delete "${item.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    if (item.type === "new") {
      permanentlyDeleteNewCar(item.id);
    } else {
      permanentlyDeleteUsedCar(item.id);
    }

    toast.success("Listing permanently deleted.");
  };

  const handleEdit = (item: InventoryItem) => {
    const targetPath =
      item.type === "new"
        ? "/dealer/dashboard/add-new-car"
        : "/dealer/dashboard/add-used-car";

    navigate(targetPath, {
      state: {
        editCarId: item.id,
        listingType: item.type,
      },
    });
  };

  const handleAddCar = () => {
    navigate("/dealer/dashboard/add-car");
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Package size={25} className="text-[var(--accent)]" />
            <h1 className="text-2xl font-bold text-[var(--text)]">
              Dealer Inventory
            </h1>
          </div>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Manage all your new and used car listings from one place.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddCar}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
        >
          <Plus size={18} />
          Add Car
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">Total Active Listings</p>
            <CarFront size={21} className="text-[var(--accent)]" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-[var(--text)]">
            {activeItems.length}
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            All active inventory
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">New Cars</p>
            <CarFront size={21} className="text-blue-500" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-[var(--text)]">
            {totalNewCars}
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">New car listings</p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">Used Cars</p>
            <CarFront size={21} className="text-purple-500" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-[var(--text)]">
            {totalUsedCars}
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">Used car listings</p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">Available</p>
            <CheckCircle2 size={21} className="text-emerald-500" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-[var(--text)]">
            {availableCount}
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            {pendingCount} pending / out of stock
          </p>
        </div>
      </div>

      {/* Tabs */}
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

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by car name, brand or model..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
          />
        </div>

        <select
          value={listingFilter}
          onChange={(event) =>
            setListingFilter(event.target.value as ListingFilter)
          }
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
        >
          <option value="all">All Listing Types</option>
          <option value="new">New Cars</option>
          <option value="used">Used Cars</option>
        </select>

        {activeTab === "active" && (
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
          >
            <option value="all">All Statuses</option>
            <option value="available">Available</option>
            <option value="pending">Pending</option>
            <option value="sold">Sold</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
        )}
      </div>

      {/* Inventory List */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--border)] px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-[var(--text)]">
              {activeTab === "active"
                ? "Your Active Inventory"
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
              <CarFront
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
                  ? "No active listings yet"
                  : "No deleted listings"}
            </h3>

            <p className="mt-1 text-sm text-[var(--muted)]">
              {search
                ? "Try another search keyword or filter."
                : activeTab === "active"
                  ? "Add your first car to start building your inventory."
                  : "Listings you delete will appear here."}
            </p>

            {activeTab === "active" && !search && (
              <button
                type="button"
                onClick={handleAddCar}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
              >
                <Plus size={17} />
                Add Your First Car
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {filteredItems.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="flex flex-col gap-4 p-5 transition hover:bg-[var(--surface-secondary)] lg:flex-row lg:items-center lg:justify-between"
              >
                {/* Car Information */}
                <div className="flex min-w-0 items-start gap-4">
                  <div className="flex h-24 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--surface-secondary)]">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon size={28} className="text-[var(--muted)]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          item.type === "new"
                            ? "bg-blue-500/10 text-blue-500"
                            : "bg-purple-500/10 text-purple-500"
                        }`}
                      >
                        {item.type === "new" ? "NEW CAR" : "USED CAR"}
                      </span>

                      {activeTab === "active" ? (
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(item.status)}`}
                        >
                          {getStatusLabel(item.status)}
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

                      {activeTab === "deleted" && item.deletedAt && (
                        <span className="inline-flex items-center gap-1">
                          <Trash2 size={13} />
                          Deleted: {formatDate(item.deletedAt)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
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
            ))}
          </div>
        )}
      </section>

      {/* Demo Notice */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" />
          <p className="text-xs leading-6 text-[var(--muted)]">
            <strong className="text-[var(--text)]">Demo Notice:</strong>{" "}
            Inventory data is currently managed through browser local storage.
            Deleting a listing moves it to Deleted Listings, where it can be
            restored or permanently deleted. Public marketplace synchronization
            and server-side inventory management require backend integration.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DealerInventoryPage;
