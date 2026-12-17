import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  Bookmark,
  Search,
  CarFront,
  Bike,
  Pencil,
  Trash2,
  X,
  Check,
  ArrowUpRight,
  CalendarDays,
  SlidersHorizontal,
} from "lucide-react";
import toast from "react-hot-toast";

import { useCustomerAuthStore } from "../../../../store/customerAuthStore";
import { useSavedSearchStore } from "../../../../store/savedSearchStore";
import type {
  SavedSearch,
  SavedSearchMarketplace,
} from "../../../../types/savedSearch";

type MarketplaceFilter = "all" | SavedSearchMarketplace;

const FILTER_LABELS: Record<string, string> = {
  search: "Keyword",
  brand: "Brand",
  model: "Model",
  bodyType: "Body Type",
  fuel: "Fuel Type",
  transmission: "Transmission",
  district: "District",
  city: "City",
  area: "Area",
  minPrice: "Minimum Price",
  maxPrice: "Maximum Price",
  minEngineCC: "Minimum Engine CC",
  maxEngineCC: "Maximum Engine CC",
  maxMileage: "Maximum Mileage",
  condition: "Condition",
  sort: "Sort By",
  availability: "Availability",
  priceMode: "Price Mode",
};

const FILTER_VALUE_LABELS: Record<string, string> = {
  latest: "Newest First",
  "price-low": "Price: Low to High",
  "price-high": "Price: High to Low",
  "year-new": "Newest Year",
  "year-old": "Oldest Year",
  available: "Available",
  "seller-not-verified": "Seller Not Verified",
  "out-of-stock": "Out of Stock",
  all: "All",
  custom: "Custom",
};

const MARKETPLACE_DETAILS: Record<
  SavedSearchMarketplace,
  {
    label: string;
    shortLabel: string;
    path: string;
    icon: typeof CarFront;
  }
> = {
  new: {
    label: "New Cars",
    shortLabel: "New Cars",
    path: "/new-cars",
    icon: CarFront,
  },
  used: {
    label: "Used Cars",
    shortLabel: "Used Cars",
    path: "/cars",
    icon: CarFront,
  },
  "new-motorcycle": {
    label: "New Motorcycles",
    shortLabel: "New Motorcycles",
    path: "/new-motorcycles",
    icon: Bike,
  },
  "used-motorcycle": {
    label: "Used Motorcycles",
    shortLabel: "Used Motorcycles",
    path: "/motorcycles",
    icon: Bike,
  },
};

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

function getActiveFilters(search: SavedSearch) {
  return Object.entries(search.filters).filter(
    ([, value]) => typeof value === "string" && value.trim() !== "",
  );
}

function getFilterLabel(key: string) {
  return (
    FILTER_LABELS[key] ??
    key
      .replace(/([A-Z])/g, " $1")
      .replace(/[_-]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\b\w/g, (character) => character.toUpperCase())
  );
}

function formatFilterValue(value: string) {
  const normalized = value.trim();

  if (!normalized) return "";

  const knownLabel = FILTER_VALUE_LABELS[normalized.toLowerCase()];

  if (knownLabel) return knownLabel;

  return normalized
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function buildSearchUrl(search: SavedSearch) {
  const params = new URLSearchParams();

  Object.entries(search.filters).forEach(([key, value]) => {
    if (typeof value === "string" && value.trim()) {
      params.set(key, value.trim());
    }
  });

  const basePath = MARKETPLACE_DETAILS[search.marketplace].path;
  const query = params.toString();

  return query ? `${basePath}?${query}` : basePath;
}

function SavedSearchesPage() {
  const navigate = useNavigate();

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const isAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  const savedSearches = useSavedSearchStore((state) => state.savedSearches);

  const updateSavedSearch = useSavedSearchStore(
    (state) => state.updateSavedSearch,
  );

  const removeSavedSearch = useSavedSearchStore(
    (state) => state.removeSavedSearch,
  );

  const [activeFilter, setActiveFilter] = useState<MarketplaceFilter>("all");

  const [editingSearchId, setEditingSearchId] = useState<string | null>(null);

  const [editingName, setEditingName] = useState("");

  const [deletingSearchId, setDeletingSearchId] = useState<string | null>(null);

  const customerSearches = useMemo(() => {
    if (!currentCustomer) return [];

    return savedSearches
      .filter((search) => search.customerId === currentCustomer.id)
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
  }, [savedSearches, currentCustomer?.id]);

  const filteredSearches = useMemo(() => {
    if (activeFilter === "all") return customerSearches;

    return customerSearches.filter(
      (search) => search.marketplace === activeFilter,
    );
  }, [customerSearches, activeFilter]);

  const deletingSearch = useMemo(
    () => customerSearches.find((search) => search.id === deletingSearchId),
    [customerSearches, deletingSearchId],
  );

  const newCarCount = customerSearches.filter(
    (search) => search.marketplace === "new",
  ).length;

  const usedCarCount = customerSearches.filter(
    (search) => search.marketplace === "used",
  ).length;

  const newMotorcycleCount = customerSearches.filter(
    (search) => search.marketplace === "new-motorcycle",
  ).length;

  const usedMotorcycleCount = customerSearches.filter(
    (search) => search.marketplace === "used-motorcycle",
  ).length;

  useEffect(() => {
    if (!deletingSearchId) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDeletingSearchId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [deletingSearchId]);

  if (!currentCustomer || !isAuthenticated()) {
    return (
      <Navigate
        to="/customer/login"
        replace
        state={{
          from: "/account/saved-searches",
          accountType: "customer",
        }}
      />
    );
  }

  const handleStartEdit = (search: SavedSearch) => {
    setEditingSearchId(search.id);
    setEditingName(search.name);
  };

  const handleCancelEdit = () => {
    setEditingSearchId(null);
    setEditingName("");
  };

  const handleSaveName = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editingSearchId) return;

    const name = editingName.trim();

    if (!name) {
      toast.error("Please enter a search name.");
      return;
    }

    if (name.length > 80) {
      toast.error("Search name cannot exceed 80 characters.");
      return;
    }

    const result = updateSavedSearch(currentCustomer.id, editingSearchId, {
      name,
    });

    if (!result) {
      toast.error("Could not update this saved search.");
      return;
    }

    toast.success("Saved search name updated.");
    handleCancelEdit();
  };

  const handleDelete = () => {
    if (!deletingSearchId) return;

    const result = removeSavedSearch(currentCustomer.id, deletingSearchId);

    if (!result) {
      toast.error("Could not delete this saved search.");
      setDeletingSearchId(null);
      return;
    }

    toast.success("Saved search deleted.");
    setDeletingSearchId(null);
  };

  const handleApplySearch = (search: SavedSearch) => {
    navigate(buildSearchUrl(search));
  };

  const filterOptions: {
    id: MarketplaceFilter;
    label: string;
  }[] = [
    { id: "all", label: "All Searches" },
    { id: "new", label: "New Cars" },
    { id: "used", label: "Used Cars" },
    { id: "new-motorcycle", label: "New Motorcycles" },
    { id: "used-motorcycle", label: "Used Motorcycles" },
  ];

  return (
    <div className="min-h-screen bg-[var(--background)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-[var(--accent)]">
            CUSTOMER ACCOUNT
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-[var(--text)] sm:text-4xl">
                Saved Searches
              </h1>

              <p className="mt-2 text-sm text-[var(--muted)]">
                Keep your vehicle searches organized and quickly return to your
                preferred filters.
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-foreground)]">
              <Bookmark size={23} />
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--muted)]">
                <Bookmark size={19} />
              </div>
              <div>
                <p className="text-sm text-[var(--muted)]">Total Searches</p>
                <p className="text-2xl font-bold text-[var(--text)]">
                  {customerSearches.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--muted)]">
                <CarFront size={19} />
              </div>
              <div>
                <p className="text-sm text-[var(--muted)]">Car Searches</p>
                <p className="text-2xl font-bold text-[var(--text)]">
                  {newCarCount + usedCarCount}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  New: {newCarCount} · Used: {usedCarCount}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--muted)]">
                <Bike size={19} />
              </div>
              <div>
                <p className="text-sm text-[var(--muted)]">
                  Motorcycle Searches
                </p>
                <p className="text-2xl font-bold text-[var(--text)]">
                  {newMotorcycleCount + usedMotorcycleCount}
                </p>
                <p className="text-xs text-[var(--muted)]">
                  New: {newMotorcycleCount} · Used: {usedMotorcycleCount}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--muted)]">
                <Search size={19} />
              </div>
              <div>
                <p className="text-sm text-[var(--muted)]">
                  Active Category Filters
                </p>
                <p className="text-2xl font-bold text-[var(--text)]">
                  {filteredSearches.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Marketplace Filters */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {filterOptions.map((option) => {
              const isActive = activeFilter === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setActiveFilter(option.id)}
                  aria-pressed={isActive}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <p className="text-sm text-[var(--muted)]">
            {filteredSearches.length}{" "}
            {filteredSearches.length === 1 ? "search" : "searches"}
          </p>
        </div>

        {/* Saved Search List */}
        {filteredSearches.length > 0 ? (
          <div className="grid gap-4">
            {filteredSearches.map((search) => {
              const filters = getActiveFilters(search);
              const isEditing = editingSearchId === search.id;
              const marketplace = MARKETPLACE_DETAILS[search.marketplace];

              const MarketplaceIcon = marketplace.icon;

              return (
                <article
                  key={search.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)] sm:p-6"
                >
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--muted)]">
                          <MarketplaceIcon size={21} />
                        </div>

                        <div className="min-w-0 flex-1">
                          {isEditing ? (
                            <form
                              onSubmit={handleSaveName}
                              className="flex flex-wrap items-center gap-2"
                            >
                              <input
                                autoFocus
                                type="text"
                                value={editingName}
                                maxLength={80}
                                onChange={(event) =>
                                  setEditingName(event.target.value)
                                }
                                className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                                aria-label="Saved search name"
                              />

                              <button
                                type="submit"
                                aria-label="Save name"
                                title="Save name"
                                className="rounded-lg bg-[var(--accent)] p-2 text-[var(--accent-foreground)]"
                              >
                                <Check size={17} />
                              </button>

                              <button
                                type="button"
                                onClick={handleCancelEdit}
                                aria-label="Cancel editing"
                                title="Cancel editing"
                                className="rounded-lg border border-[var(--border)] p-2 text-[var(--muted)] hover:text-[var(--text)]"
                              >
                                <X size={17} />
                              </button>
                            </form>
                          ) : (
                            <h2 className="break-words text-lg font-bold text-[var(--text)]">
                              {search.name}
                            </h2>
                          )}

                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-[var(--surface-secondary)] px-3 py-1 text-xs font-semibold text-[var(--muted)]">
                              {marketplace.label}
                            </span>

                            <span className="flex items-center gap-1 text-xs text-[var(--muted)]">
                              <CalendarDays size={13} />
                              Saved {formatDate(search.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {!isEditing && (
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(search)}
                            aria-label={`Edit ${search.name}`}
                            title="Edit name"
                            className="rounded-lg border border-[var(--border)] p-2.5 text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--text)]"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingSearchId(search.id)}
                            aria-label={`Delete ${search.name}`}
                            title="Delete search"
                            className="rounded-lg border border-[var(--border)] p-2.5 text-red-500 transition hover:border-red-500 hover:bg-red-500/5"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Active Search Filters */}
                    <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                        <SlidersHorizontal size={16} />
                        Search Filters
                      </div>

                      {filters.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {filters.map(([key, value]) => (
                            <span
                              key={key}
                              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--muted)]"
                            >
                              <span className="font-semibold text-[var(--text)]">
                                {getFilterLabel(key)}:
                              </span>{" "}
                              {formatFilterValue(value)}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-[var(--muted)]">
                          No active filters.
                        </p>
                      )}
                    </div>

                    {/* Apply Search */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-[var(--muted)]">
                        Last updated: {formatDate(search.updatedAt)}
                      </p>

                      <button
                        type="button"
                        onClick={() => handleApplySearch(search)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
                      >
                        Apply Search
                        <ArrowUpRight size={17} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-16 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--muted)]">
              <Bookmark size={29} />
            </div>

            <h2 className="text-xl font-bold text-[var(--text)]">
              {customerSearches.length === 0
                ? "No Saved Searches Yet"
                : "No Searches Found"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
              {customerSearches.length === 0
                ? "Save your favourite filters from the vehicle marketplaces. You can quickly apply them whenever you return."
                : "There are no saved searches in this category yet."}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/new-cars")}
                className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                Explore New Cars
              </button>

              <button
                type="button"
                onClick={() => navigate("/cars")}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
              >
                Explore Used Cars
              </button>

              <button
                type="button"
                onClick={() => navigate("/new-motorcycles")}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
              >
                Explore New Motorcycles
              </button>

              <button
                type="button"
                onClick={() => navigate("/motorcycles")}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
              >
                Explore Used Motorcycles
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      {deletingSearchId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setDeletingSearchId(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-search-title"
            aria-describedby="delete-search-description"
            className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
              <Trash2 size={22} />
            </div>

            <h2
              id="delete-search-title"
              className="text-xl font-bold text-[var(--text)]"
            >
              Delete Saved Search?
            </h2>

            <p
              id="delete-search-description"
              className="mt-2 text-sm leading-6 text-[var(--muted)]"
            >
              {deletingSearch
                ? `"${deletingSearch.name}" will be permanently removed from your account. This action cannot be undone.`
                : "This saved search will be permanently removed from your account. This action cannot be undone."}
            </p>

            <p className="mt-2 text-xs text-[var(--muted)]">
              Press Escape to close this confirmation.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingSearchId(null)}
                className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-secondary)]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={!deletingSearch}
                className="rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Delete Search
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SavedSearchesPage;
