import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, Bike, Info, Save } from "lucide-react";
import toast from "react-hot-toast";

import { useMotorcycleStore } from "../../../store/motorcycleStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";
import type { Motorcycle } from "../../../types/motorcycle";

type ConditionType = "New" | "Excellent" | "Good" | "Fair";

interface EditForm {
  price: string;
  mileage: string;
  condition: ConditionType;
  description: string;
  negotiable: boolean;
  stock: string;
}

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-lime-500 focus:ring-2 focus:ring-lime-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:border-lime-400";

const labelClass =
  "mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200";

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-BD")}`;
}

function getListingRoute(motorcycle: Motorcycle) {
  return motorcycle.listingType === "new"
    ? `/new-motorcycles/${motorcycle.slug}`
    : `/motorcycles/${motorcycle.slug}`;
}

function getEditRoute(motorcycle: Motorcycle) {
  return `${getListingRoute(motorcycle)}/edit`;
}

function getSellerRole(
  motorcycle: Motorcycle,
  dealer: ReturnType<typeof useDealerAuthStore.getState>["currentDealer"],
  isDealerAuthenticated: boolean,
  customer: ReturnType<typeof useCustomerAuthStore.getState>["currentCustomer"],
  isCustomerAuthenticated: boolean,
) {
  if (
    dealer &&
    isDealerAuthenticated &&
    isDealerEligibleForPublicListings(dealer)
  ) {
    const category = dealer.registrationCategory;

    if (
      category === "authorized-dealer" &&
      motorcycle.sellerType === "dealer"
    ) {
      return dealer.id === motorcycle.sellerId ? "dealer" : undefined;
    }

    if (
      category === "registered-showroom" &&
      motorcycle.listingType === "new" &&
      motorcycle.sellerType === "showroom"
    ) {
      return dealer.id === motorcycle.sellerId ? "showroom" : undefined;
    }

    return undefined;
  }

  if (
    customer &&
    isCustomerAuthenticated &&
    customer.accountStatus === "active" &&
    motorcycle.listingType === "used" &&
    motorcycle.sellerType === "individual" &&
    customer.id === motorcycle.sellerId
  ) {
    return "customer";
  }

  return undefined;
}

export default function MotorcycleEditPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const motorcycles = useMotorcycleStore((state) => state.motorcycles);

  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  const updateMotorcycle = useMotorcycleStore(
    (state) => state.updateMotorcycle,
  );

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

  const motorcycle = useMemo(
    () => motorcycles.find((item) => item.slug === slug),
    [motorcycles, slug],
  );

  const isDeleted = useMemo(
    () => deletedMotorcycles.some((item) => item.slug === slug),
    [deletedMotorcycles, slug],
  );

  const dealerSessionActive = Boolean(currentDealer) && isDealerAuthenticated();

  const customerSessionActive =
    Boolean(currentCustomer) && isCustomerAuthenticated();

  const sellerRole = motorcycle
    ? getSellerRole(
        motorcycle,
        currentDealer,
        dealerSessionActive,
        currentCustomer,
        customerSessionActive,
      )
    : undefined;

  const isDealer = sellerRole === "dealer" || sellerRole === "showroom";

  const isCustomer = sellerRole === "customer";

  const sellerId = isDealer
    ? currentDealer?.id
    : isCustomer
      ? currentCustomer?.id
      : undefined;

  const isOwner =
    Boolean(sellerId) &&
    Boolean(motorcycle) &&
    motorcycle?.sellerId === sellerId &&
    Boolean(sellerRole);

  const [form, setForm] = useState<EditForm>({
    price: "",
    mileage: "",
    condition: "Good",
    description: "",
    negotiable: false,
    stock: "1",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!motorcycle || !isOwner) return;

    setForm({
      price: String(motorcycle.price),
      mileage: String(motorcycle.mileage ?? ""),
      condition: motorcycle.condition,
      description: motorcycle.description ?? "",
      negotiable: Boolean(motorcycle.negotiable),
      stock: String(motorcycle.stock),
    });
  }, [motorcycle, isOwner]);

  const updateField = <K extends keyof EditForm>(
    key: K,
    value: EditForm[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const backPath = isDealer
    ? "/dealer/dashboard/inventory"
    : "/account/my-motorcycle-listings";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving) return;

    if (!motorcycle || !sellerId || !isOwner) {
      toast.error("You are not authorized to edit this listing.");
      return;
    }

    // Recheck the current session before saving.
    const latestDealerState = useDealerAuthStore.getState();
    const latestCustomerState = useCustomerAuthStore.getState();

    const latestDealer = latestDealerState.currentDealer;
    const latestCustomer = latestCustomerState.currentCustomer;

    const latestDealerAuthenticated =
      Boolean(latestDealer) && latestDealerState.isAuthenticated();

    const latestCustomerAuthenticated =
      Boolean(latestCustomer) && latestCustomerState.isAuthenticated();

    const latestRole = getSellerRole(
      motorcycle,
      latestDealer,
      latestDealerAuthenticated,
      latestCustomer,
      latestCustomerAuthenticated,
    );

    const latestSellerId =
      latestRole === "dealer" || latestRole === "showroom"
        ? latestDealer?.id
        : latestRole === "customer"
          ? latestCustomer?.id
          : undefined;

    if (!latestRole || latestSellerId !== motorcycle.sellerId) {
      toast.error("Your account is not authorized to edit this listing.");
      return;
    }

    if (!form.price.trim()) {
      toast.error("Price is required.");
      return;
    }

    if (!form.stock.trim()) {
      toast.error("Stock quantity is required.");
      return;
    }

    if (motorcycle.listingType === "used" && !form.mileage.trim()) {
      toast.error("Mileage is required for used motorcycles.");
      return;
    }

    const price = Number(form.price);
    const stock = Number(form.stock);
    const mileage = Number(form.mileage);

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Please enter a valid motorcycle price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      toast.error("Stock must be a non-negative whole number.");
      return;
    }

    if (
      motorcycle.listingType === "used" &&
      (!Number.isFinite(mileage) || mileage < 0)
    ) {
      toast.error("Please enter a valid mileage.");
      return;
    }

    if (motorcycle.listingType === "new" && form.condition !== "New") {
      toast.error("New motorcycles must have New condition.");
      return;
    }

    if (
      motorcycle.listingType === "used" &&
      !["Excellent", "Good", "Fair"].includes(form.condition)
    ) {
      toast.error("Please select a valid used motorcycle condition.");
      return;
    }

    if (!form.description.trim()) {
      toast.error("Description is required.");
      return;
    }

    if (form.description.trim().length > 3000) {
      toast.error("Description cannot exceed 3000 characters.");
      return;
    }

    setSaving(true);

    try {
      const updates = {
        price,
        ...(motorcycle.listingType === "used" ? { mileage } : {}),
        condition: form.condition,
        description: form.description.trim(),
        negotiable: form.negotiable,
        stock,
      };

      const result = updateMotorcycle(motorcycle.id, updates);

      if (!result.success) {
        toast.error(result.message || "Unable to update motorcycle.");
        return;
      }

      toast.success("Motorcycle listing updated successfully.");

      navigate(backPath, { replace: true });
    } catch {
      toast.error("Something went wrong while updating the listing.");
    } finally {
      setSaving(false);
    }
  };

  if (!sellerId && !isDeleted) {
    return (
      <Navigate
        to="/customer/login"
        replace
        state={{
          from: slug
            ? `/motorcycles/${slug}/edit`
            : "/account/my-motorcycle-listings",
          accountType: "customer",
        }}
      />
    );
  }

  if (!motorcycle && !isDeleted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
          <AlertCircle size={36} className="mx-auto text-gray-400" />

          <h1 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
            Motorcycle Listing Not Found
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            This motorcycle may have been removed or may no longer exist.
          </p>

          <Link
            to={backPath}
            className="mt-5 inline-flex rounded-xl bg-lime-400 px-5 py-3 text-sm font-semibold text-gray-950"
          >
            Back to My Listings
          </Link>
        </div>
      </div>
    );
  }

  if (isDeleted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
          <AlertCircle size={36} className="mx-auto text-amber-500" />

          <h1 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
            Listing Has Been Deleted
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Restore this motorcycle from My Motorcycle Listings before editing.
          </p>

          <Link
            to={backPath}
            className="mt-5 inline-flex rounded-xl bg-lime-400 px-5 py-3 text-sm font-semibold text-gray-950"
          >
            Back to My Listings
          </Link>
        </div>
      </div>
    );
  }

  if (!motorcycle || !isOwner) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
          <AlertCircle size={36} className="mx-auto text-red-500" />

          <h1 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
            Access Denied
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            You can only edit motorcycle listings created by your account.
          </p>

          <Link
            to={backPath}
            className="mt-5 inline-flex rounded-xl bg-lime-400 px-5 py-3 text-sm font-semibold text-gray-950"
          >
            Back to My Listings
          </Link>
        </div>
      </div>
    );
  }

  // Keep the correct edit URL for each listing type.
  const canonicalEditPath = getEditRoute(motorcycle);

  if (window.location.pathname !== canonicalEditPath) {
    return <Navigate to={canonicalEditPath} replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 dark:bg-gray-950 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Link
          to={backPath}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to My Listings
        </Link>

        <div className="mb-7 flex items-center gap-3">
          <span className="rounded-2xl bg-lime-100 p-3 text-lime-800 dark:bg-lime-400/10 dark:text-lime-300">
            <Bike size={25} />
          </span>

          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
              Edit Motorcycle Listing
            </h1>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Update the editable information for {motorcycle.title}.
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex flex-col gap-4 sm:flex-row">
            {motorcycle.images?.[0] ? (
              <img
                src={motorcycle.images[0]}
                alt={motorcycle.title}
                loading="lazy"
                className="h-32 w-full rounded-xl object-cover sm:w-44"
              />
            ) : (
              <div className="flex h-32 w-full items-center justify-center rounded-xl bg-gray-100 text-gray-400 dark:bg-gray-800 sm:w-44">
                <Bike size={36} />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-lime-100 px-3 py-1 text-xs font-semibold capitalize text-lime-800 dark:bg-lime-400/10 dark:text-lime-300">
                  {motorcycle.listingType} Motorcycle
                </span>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  {motorcycle.listingStatus ?? "pending"}
                </span>
              </div>

              <h2 className="mt-3 text-lg font-bold text-gray-900 dark:text-white">
                {motorcycle.title}
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {motorcycle.brand} · {motorcycle.model} ·{" "}
                {motorcycle.manufacturingYear}
              </p>

              <p className="mt-2 text-lg font-bold text-lime-700 dark:text-lime-300">
                {formatPrice(motorcycle.price)}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-400/20 dark:bg-blue-400/5">
          <Info
            size={20}
            className="mt-0.5 shrink-0 text-blue-700 dark:text-blue-300"
          />

          <div>
            <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-200">
              Listing Moderation
            </h3>

            <p className="mt-1 text-sm leading-6 text-blue-800 dark:text-blue-300">
              Editing this listing does not grant approval or change its
              verification status. Admin-controlled publication and seller
              verification remain unchanged.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-7"
        >
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Editable Listing Information
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Update price, stock, condition and description.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Price (BDT)</label>

              <input
                type="number"
                min="1"
                step="1"
                required
                className={inputClass}
                value={form.price}
                onChange={(event) => updateField("price", event.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Stock Quantity</label>

              <input
                type="number"
                min="0"
                step="1"
                required
                className={inputClass}
                value={form.stock}
                onChange={(event) => updateField("stock", event.target.value)}
              />
            </div>

            {motorcycle.listingType === "used" && (
              <>
                <div>
                  <label className={labelClass}>Mileage (KM)</label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    className={inputClass}
                    value={form.mileage}
                    onChange={(event) =>
                      updateField("mileage", event.target.value)
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>Condition</label>

                  <select
                    className={inputClass}
                    value={form.condition}
                    onChange={(event) =>
                      updateField(
                        "condition",
                        event.target.value as ConditionType,
                      )
                    }
                  >
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>
              </>
            )}

            {motorcycle.listingType === "new" && (
              <div>
                <label className={labelClass}>Condition</label>

                <input
                  className={`${inputClass} cursor-not-allowed bg-gray-100 dark:bg-gray-800`}
                  value="New"
                  readOnly
                />
              </div>
            )}
          </div>

          <div>
            <label className={labelClass}>Description</label>

            <textarea
              rows={6}
              maxLength={3000}
              required
              className={inputClass}
              value={form.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              placeholder="Describe the motorcycle..."
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {form.description.length}/3000
            </p>
          </div>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={form.negotiable}
              onChange={(event) =>
                updateField("negotiable", event.target.checked)
              }
              className="h-4 w-4 rounded border-gray-300 text-lime-600 focus:ring-lime-500"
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
              Brand, model, listing type, manufacturing year, technical
              specifications, seller identity, location, images, contact
              privacy, verification and publication status cannot be changed
              from this edit form.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate(backPath)}
              disabled={saving}
              className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime-400 px-7 py-3 text-sm font-bold text-gray-950 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
