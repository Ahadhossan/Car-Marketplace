
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  BatteryCharging,
  Bike,
  CarFront,
  CheckCircle2,
  Gauge,
  Info,
  MapPin,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";

import { useComparisonStore } from "../../../store/comparisonStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useDealerAuthStore, isDealerEligibleForPublicListings } from "../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useMotorcycleStore } from "../../../store/motorcycleStore";

import type {
  ComparisonItem,
  ComparisonItemType,
} from "../../../types/comparison";

type RecordData = Record<string, unknown>;

interface ComparisonView {
  item: ComparisonItem;
  id: string;
  slug: string;
  title: string;
  image: string;
  category: "car" | "motorcycle";
  type: ComparisonItemType;
  brand: string;
  model: string;
  variant: string;
  price: number;
  manufacturingYear: number;
  registrationYear?: number;
  fuel: string;
  transmission: string;
  engineCC?: number;
  bodyType?: string;
  motorPowerKW?: number;
  batteryCapacityKWh?: number;
  rangeKm?: number;
  mileage?: number;
  condition?: string;
  location: string;
  negotiable?: boolean;
  verified: boolean;
  available: boolean;
  availabilityLabel: string;
  detailsPath: string;
  isLive: boolean;
}

const asRecord = (value: unknown): RecordData =>
  value && typeof value === "object"
    ? (value as RecordData)
    : {};

const stringValue = (
  value: unknown,
  fallback = "Not specified",
): string => {
  return typeof value === "string" && value.trim()
    ? value.trim()
    : fallback;
};

const numberValue = (value: unknown): number | undefined => {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
};

const booleanValue = (value: unknown): boolean =>
  value === true;

const getCategory = (type: ComparisonItemType) =>
  type === "new-motorcycle" || type === "used-motorcycle"
    ? "motorcycle"
    : "car";

const isNewType = (type: ComparisonItemType) =>
  type === "new" || type === "new-motorcycle";

const getItemId = (item: ComparisonItem) =>
  getCategory(item.type) === "motorcycle"
    ? item.motorcycleId ?? ""
    : item.carId ?? "";

const getItemSlug = (item: ComparisonItem) =>
  getCategory(item.type) === "motorcycle"
    ? item.motorcycleSlug ?? ""
    : item.carSlug ?? "";

const getItemTitle = (item: ComparisonItem) =>
  getCategory(item.type) === "motorcycle"
    ? item.motorcycleTitle ?? `${item.brand} ${item.model}`
    : item.carTitle ?? `${item.brand} ${item.model}`;

const getDetailsPath = (
  type: ComparisonItemType,
  slug: string,
) => {
  switch (type) {
    case "new":
      return `/new-cars/${slug}`;
    case "used":
      return `/cars/${slug}`;
    case "new-motorcycle":
      return `/new-motorcycles/${slug}`;
    case "used-motorcycle":
      return `/motorcycles/${slug}`;
  }
};

const formatPrice = (price: number) =>
  `৳${price.toLocaleString("en-BD")}`;

const formatValue = (value: unknown, suffix = "") => {
  if (value === undefined || value === null || value === "") {
    return "Not specified";
  }

  if (typeof value === "number") {
    return `${value.toLocaleString("en-BD")}${suffix}`;
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return `${String(value)}${suffix}`;
};

const getDealer = (
  sellerId: string,
  dealers: RecordData[],
) => dealers.find((dealer) => dealer.id === sellerId);

const isDealerEligible = (
  sellerId: string,
  dealers: RecordData[],
  requiredCategory?: "authorized-dealer" | "registered-showroom",
) => {
  const dealer = getDealer(sellerId, dealers);

  if (!dealer) return false;

  if (
    requiredCategory &&
    dealer.registrationCategory !== requiredCategory
  ) {
    return false;
  }

  return isDealerEligibleForPublicListings(dealer as never);
};

const getCarPublicStatus = (
  record: RecordData,
  type: "new" | "used",
  dealers: RecordData[],
) => {
  if (type === "new") {
    const sellerId = stringValue(record.dealerId, "");
    const stock = numberValue(record.stock) ?? 0;

    const eligible =
      Boolean(sellerId) &&
      isDealerEligible(
        sellerId,
        dealers,
        "authorized-dealer",
      );

    return {
      available:
        record.listingStatus === "active" &&
        stock > 0 &&
        Number.isInteger(stock) &&
        eligible,
      verified: eligible,
      label:
        record.listingStatus !== "active"
          ? "Not publicly listed"
          : stock <= 0
            ? "Out of stock"
            : eligible
              ? "Available"
              : "Seller verification unavailable",
    };
  }

  const sellerType = stringValue(record.sellerType, "");
  const sellerId = stringValue(record.sellerId, "");

  if (sellerType === "dealer") {
    const eligible = isDealerEligible(
      sellerId,
      dealers,
      "authorized-dealer",
    );

    return {
      available: record.status === "available" && eligible,
      verified: eligible,
      label:
        record.status !== "available"
          ? "Not available"
          : eligible
            ? "Available"
            : "Seller verification unavailable",
    };
  }

  return {
    available: record.status === "available",
    verified: false,
    label:
      record.status === "available"
        ? "Available"
        : "Not available",
  };
};

const getMotorcyclePublicStatus = (
  record: RecordData,
  type: "new-motorcycle" | "used-motorcycle",
  dealers: RecordData[],
) => {
  const sellerType = stringValue(record.sellerType, "");
  const sellerId = stringValue(record.sellerId, "");
  const listingActive = record.listingStatus === "active";
  const stock = numberValue(record.stock) ?? 0;
  const inStock =
    stock > 0 && Number.isInteger(stock);

  if (type === "new-motorcycle") {
    const category =
      sellerType === "showroom"
        ? "registered-showroom"
        : "authorized-dealer";

    const eligible =
      (sellerType === "dealer" || sellerType === "showroom") &&
      isDealerEligible(sellerId, dealers, category);

    return {
      available: listingActive && inStock && eligible,
      verified: eligible,
      label: !listingActive
        ? "Not publicly listed"
        : !inStock
          ? "Out of stock"
          : eligible
            ? "Available"
            : "Seller verification unavailable",
    };
  }

  if (sellerType === "showroom") {
    return {
      available: false,
      verified: false,
      label: "Showroom used listing unavailable",
    };
  }

  if (sellerType === "dealer") {
    const eligible = isDealerEligible(
      sellerId,
      dealers,
      "authorized-dealer",
    );

    return {
      available:
        listingActive &&
        record.status === "available" &&
        inStock &&
        eligible,
      verified: eligible,
      label: !listingActive
        ? "Not publicly listed"
        : !inStock
          ? "Out of stock"
          : eligible
            ? "Available"
            : "Seller verification unavailable",
    };
  }

  return {
    available:
      listingActive &&
      record.status === "available" &&
      inStock,
    verified: false,
    label:
      listingActive && record.status === "available" && inStock
        ? "Available"
        : "Not available",
  };
};

const findRecord = (
  records: RecordData[],
  id: string,
  slug: string,
) =>
  records.find(
    (record) =>
      (id && record.id === id) ||
      (slug && record.slug === slug),
  );

const buildComparisonView = (
  item: ComparisonItem,
  liveRecord: RecordData | undefined,
  dealers: RecordData[],
): ComparisonView => {
  const category = getCategory(item.type);
  const isMotorcycle = category === "motorcycle";
  const record = liveRecord ?? {};
  const isLive = Boolean(liveRecord);

  const id = stringValue(
    record.id,
    getItemId(item),
  );

  const slug = stringValue(
    record.slug,
    getItemSlug(item),
  );

  const status = isLive
    ? isMotorcycle
      ? getMotorcyclePublicStatus(
          record,
          item.type as "new-motorcycle" | "used-motorcycle",
          dealers,
        )
      : getCarPublicStatus(
          record,
          item.type as "new" | "used",
          dealers,
        )
    : {
        available: false,
        verified: false,
        label: "Listing unavailable",
      };

  const images = Array.isArray(record.images)
    ? record.images
    : [];

  const image = stringValue(
    images[0] ?? record.imageUrl,
    item.carImage,
  );

  const brand = stringValue(record.brand, item.brand);
  const model = stringValue(record.model, item.model);
  const variant = stringValue(record.variant, item.variant);

  return {
    item,
    id,
    slug,
    title: stringValue(
      record.title,
      getItemTitle(item),
    ),
    image,
    category,
    type: item.type,
    brand,
    model,
    variant,
    price: numberValue(record.price) ?? item.price,
    manufacturingYear:
      numberValue(record.manufacturingYear) ??
      item.manufacturingYear,
    registrationYear:
      numberValue(record.registrationYear) ??
      item.registrationYear,
    fuel: stringValue(record.fuel, item.fuel),
    transmission: stringValue(
      record.transmission,
      item.transmission,
    ),
    engineCC:
      numberValue(record.engineCC) ?? item.engineCC,
    bodyType: stringValue(
      record.bodyType,
      item.bodyType ?? "Not specified",
    ),
    motorPowerKW:
      numberValue(record.motorPowerKW) ??
      item.motorPowerKW,
    batteryCapacityKWh:
      numberValue(record.batteryCapacityKWh) ??
      item.batteryCapacityKWh,
    rangeKm:
      numberValue(record.rangeKm) ?? item.rangeKm,
    mileage:
      numberValue(record.mileage) ?? item.mileage,
    condition: stringValue(
      record.condition,
      item.condition ?? "Not specified",
    ),
    location: stringValue(record.location, item.location),
    negotiable:
      typeof record.negotiable === "boolean"
        ? record.negotiable
        : item.negotiable,
    verified: status.verified,
    available: status.available,
    availabilityLabel: status.label,
    detailsPath: slug
      ? getDetailsPath(item.type, slug)
      : "",
    isLive,
  };
};

const ComparisonPage = () => {
  const navigate = useNavigate();

  const [differencesOnly, setDifferencesOnly] =
    useState(false);

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const isCustomerAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  const currentDealer = useDealerAuthStore(
    (state) => state.currentDealer,
  );

  const isDealerAuthenticated = useDealerAuthStore(
    (state) => state.isAuthenticated,
  );

  const comparisonItems = useComparisonStore(
    (state) => state.items,
  );

  const removeFromComparison = useComparisonStore(
    (state) => state.removeFromComparison,
  );

  const clearComparison = useComparisonStore(
    (state) => state.clearComparison,
  );

  const newCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore(
    (state) => state.deletedCars,
  );

  const usedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore(
    (state) => state.deletedCars,
  );

  const motorcycles = useMotorcycleStore(
    (state) => state.motorcycles,
  );

  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  const dealers = useDealerAuthStore(
    (state) => state.dealers,
  );

  const isCustomer =
    Boolean(currentCustomer) &&
    isCustomerAuthenticated() &&
    currentCustomer?.accountStatus === "active" &&
    !(
      currentDealer &&
      isDealerAuthenticated()
    );

  const customerItems = useMemo(
    () =>
      isCustomer && currentCustomer?.id
        ? comparisonItems.filter(
            (item) => item.customerId === currentCustomer.id,
          )
        : [],
    [comparisonItems, currentCustomer?.id, isCustomer],
  );

  const comparisonViews = useMemo(() => {
    const dealerRecords = (dealers ?? []) as unknown as RecordData[];
    const newCarRecords = (newCars ?? []) as unknown as RecordData[];
    const usedCarRecords = (usedCars ?? []) as unknown as RecordData[];
    const motorcycleRecords = (motorcycles ?? []) as unknown as RecordData[];

    return customerItems.map((item) => {
      const id = getItemId(item);
      const slug = getItemSlug(item);
      let record: RecordData | undefined;

      if (item.type === "new") {
        record = findRecord(newCarRecords, id, slug);
      } else if (item.type === "used") {
        record = findRecord(usedCarRecords, id, slug);
      } else {
        record = findRecord(motorcycleRecords, id, slug);
      }

      return buildComparisonView(
        item,
        record,
        dealerRecords,
      );
    });
  }, [
    customerItems,
    dealers,
    newCars,
    usedCars,
    motorcycles,
  ]);

  const groups = useMemo(() => {
    const types: ComparisonItemType[] = [
      "new",
      "used",
      "new-motorcycle",
      "used-motorcycle",
    ];

    return types
      .map((type) => ({
        type,
        items: comparisonViews.filter(
          (item) => item.type === type,
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [comparisonViews]);

  const groupLabels: Record<ComparisonItemType, string> = {
    new: "New Cars",
    used: "Used Cars",
    "new-motorcycle": "New Motorcycles",
    "used-motorcycle": "Used Motorcycles",
  };

  const removeItem = (item: ComparisonView) => {
    removeFromComparison(
      getItemId(item.item),
      item.type,
    );
  };

  const getSpecifications = (
    item: ComparisonView,
  ) => {
    const common = [
      { label: "Brand", value: item.brand },
      { label: "Model", value: item.model },
      { label: "Variant", value: item.variant },
      {
        label: "Manufacturing Year",
        value: formatValue(item.manufacturingYear),
      },
      { label: "Fuel Type", value: item.fuel },
      { label: "Transmission", value: item.transmission },
      { label: "Location", value: item.location },
      {
        label: "Price",
        value: formatPrice(item.price),
      },
      {
        label: "Price Negotiable",
        value: formatValue(item.negotiable),
      },
      {
        label: "Seller Verification",
        value: item.verified ? "Verified" : "Not verified",
      },
      {
        label: "Availability",
        value: item.availabilityLabel,
      },
    ];

    if (item.category === "motorcycle") {
      return [
        ...common,
        {
          label: "Engine Capacity",
          value: item.engineCC
            ? `${item.engineCC.toLocaleString("en-BD")} CC`
            : "Not specified",
        },
        {
          label: "Motor Power",
          value: formatValue(item.motorPowerKW, " kW"),
        },
        {
          label: "Battery Capacity",
          value: formatValue(
            item.batteryCapacityKWh,
            " kWh",
          ),
        },
        {
          label: "Estimated Range",
          value: formatValue(item.rangeKm, " km"),
        },
        {
          label: "Registration Year",
          value: formatValue(item.registrationYear),
        },
        {
          label: "Mileage",
          value: formatValue(item.mileage, " km"),
        },
        {
          label: "Condition",
          value: item.condition ?? "Not specified",
        },
      ];
    }

    if (item.type === "new") {
      return [
        ...common,
        {
          label: "Engine Capacity",
          value: formatValue(item.engineCC, " CC"),
        },
        {
          label: "Body Type",
          value: item.bodyType ?? "Not specified",
        },
      ];
    }

    return [
      ...common,
      {
        label: "Engine Capacity",
        value: formatValue(item.engineCC, " CC"),
      },
      {
        label: "Body Type",
        value: item.bodyType ?? "Not specified",
      },
      {
        label: "Mileage",
        value: formatValue(item.mileage, " km"),
      },
      {
        label: "Condition",
        value: item.condition ?? "Not specified",
      },
    ];
  };

  const getVisibleSpecifications = (
    items: ComparisonView[],
  ) => {
    if (!differencesOnly || items.length < 2) {
      return getSpecifications(items[0] ?? {} as ComparisonView);
    }

    const allRows = getSpecifications(items[0]);

    return allRows.filter((row, index) => {
      const values = items.map(
        (item) => getSpecifications(item)[index]?.value,
      );

      return new Set(values).size > 1;
    });
  };

  const getGroupBestPriceId = (
    items: ComparisonView[],
  ) => {
    if (items.length < 2) return null;

    return [...items].sort(
      (a, b) => a.price - b.price,
    )[0]?.id;
  };

  const isLoggedOut = !isCustomer;

  if (isLoggedOut) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-600">
          <ArrowLeftRight size={30} />
        </div>

        <h1 className="text-2xl font-bold text-gray-900">
          Customer Account Required
        </h1>

        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-600">
          Login with your customer account to compare cars
          and motorcycles.
        </p>

        <button
          type="button"
          onClick={() =>
            navigate("/customer/login", {
              state: {
                from: "/compare",
                accountType: "customer",
              },
            })
          }
          className="mt-6 rounded-lg bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-700"
        >
          Customer Login
        </button>
      </div>
    );
  }

  const emptyLinks = [
    {
      label: "New Cars",
      path: "/new-cars",
      icon: CarFront,
    },
    {
      label: "Used Cars",
      path: "/cars",
      icon: CarFront,
    },
    {
      label: "New Motorcycles",
      path: "/new-motorcycles",
      icon: Bike,
    },
    {
      label: "Used Motorcycles",
      path: "/motorcycles",
      icon: Bike,
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
              <ArrowLeftRight size={16} />
              Vehicle Comparison
            </div>

            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Compare Vehicles
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              Compare cars and motorcycles side by side.
              You can compare up to 3 vehicles.
            </p>
          </div>

          {customerItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    "Are you sure you want to clear all comparison items?",
                  )
                ) {
                  clearComparison();
                }
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <Trash2 size={16} />
              Clear Comparison
            </button>
          )}
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4">
          <div>
            <p className="text-sm font-semibold text-gray-900">
              Selected Vehicles
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {customerItems.length} of 3 vehicles selected
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="differences-only"
              className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-700"
            >
              <input
                id="differences-only"
                type="checkbox"
                checked={differencesOnly}
                onChange={(event) =>
                  setDifferencesOnly(event.target.checked)
                }
                className="h-4 w-4 rounded border-gray-300 text-gray-900 focus:ring-gray-500"
              />
              Differences Only
            </label>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
              {customerItems.length}/3
            </span>
          </div>
        </div>

        {customerItems.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-500">
              <ArrowLeftRight size={30} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              No Vehicles to Compare
            </h2>

            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-600">
              Add vehicles from their listing cards or details
              pages. Your selected vehicles will appear here.
            </p>

            <div className="mx-auto mt-8 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {emptyLinks.map((link) => {
                const Icon = link.icon;

                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-400 hover:bg-gray-50"
                  >
                    <Icon size={17} />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </section>
        ) : (
          <div className="space-y-10">
            {groups.map((group) => {
              const items = group.items;
              const Icon =
                group.type === "new-motorcycle" ||
                group.type === "used-motorcycle"
                  ? Bike
                  : CarFront;

              const bestPriceId =
                getGroupBestPriceId(items);

              const specifications =
                getVisibleSpecifications(items);

              return (
                <section
                  key={group.type}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
                        <Icon size={21} />
                      </div>

                      <div>
                        <h2 className="font-bold text-gray-900">
                          {groupLabels[group.type]}
                        </h2>
                        <p className="text-xs text-gray-500">
                          {items.length} vehicle
                          {items.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>

                    {items.length < 2 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
                        <Info size={13} />
                        Add another {group.type.includes("motorcycle") ? "motorcycle" : "car"} to compare
                      </span>
                    )}
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-left">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="sticky left-0 z-10 w-48 border-b border-r border-gray-200 bg-gray-50 p-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Vehicle Details
                          </th>

                          {items.map((item) => (
                            <th
                              key={`${item.type}-${item.id}`}
                              className="w-72 border-b border-gray-200 p-4 align-top"
                            >
                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() => removeItem(item)}
                                  aria-label={`Remove ${item.title} from comparison`}
                                  className="absolute right-0 top-0 rounded-full p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                                >
                                  <X size={17} />
                                </button>

                                <div className="mb-3 flex h-36 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                                  {item.image &&
                                  item.image !== "Not specified" ? (
                                    <img
                                      src={item.image}
                                      alt={item.title}
                                      className="h-full w-full object-cover"
                                      loading="lazy"
                                    />
                                  ) : (
                                    <Icon
                                      size={42}
                                      className="text-gray-400"
                                    />
                                  )}
                                </div>

                                <h3 className="pr-6 text-sm font-bold text-gray-900">
                                  {item.title}
                                </h3>

                                <p className="mt-1 text-xs text-gray-500">
                                  {item.brand} {item.model}{" "}
                                  {item.variant}
                                </p>

                                <p className="mt-3 text-lg font-bold text-gray-900">
                                  {formatPrice(item.price)}
                                </p>

                                <div className="mt-3 flex flex-wrap gap-2">
                                  {item.available ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[11px] font-semibold text-green-700">
                                      <CheckCircle2 size={12} />
                                      Available
                                    </span>
                                  ) : (
                                    <span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] font-semibold text-gray-600">
                                      {item.availabilityLabel}
                                    </span>
                                  )}

                                  {item.verified && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700">
                                      <ShieldCheck size={12} />
                                      Verified
                                    </span>
                                  )}

                                  {bestPriceId === item.id && (
                                    <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
                                      Lowest Price
                                    </span>
                                  )}
                                </div>

                                {item.detailsPath && (
                                  <Link
                                    to={item.detailsPath}
                                    className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
                                  >
                                    View Details
                                  </Link>
                                )}

                                {!item.isLive && (
                                  <p className="mt-2 text-[11px] text-amber-700">
                                    Saved comparison information is shown.
                                    Current listing could not be found.
                                  </p>
                                )}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {specifications.map((specification) => (
                          <tr
                            key={specification.label}
                            className="border-b border-gray-100 last:border-b-0"
                          >
                            <th className="sticky left-0 z-10 border-r border-gray-100 bg-white p-4 text-xs font-semibold text-gray-600">
                              {specification.label}
                            </th>

                            {items.map((item) => {
                              const value = getSpecifications(item).find(
                                (row) =>
                                  row.label === specification.label,
                              )?.value ?? "Not specified";

                              return (
                                <td
                                  key={`${item.type}-${item.id}-${specification.label}`}
                                  className="p-4 text-sm text-gray-800"
                                >
                                  {value}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {items.length >= 2 && (
                    <div className="border-t border-gray-200 bg-gray-50 px-5 py-3 text-xs text-gray-500">
                      Lowest price is identified within this category only.
                      It does not indicate the best overall vehicle.
                    </div>
                  )}
                </section>
              );
            })}

            {customerItems.length < 3 && (
              <section className="rounded-xl border border-dashed border-gray-300 bg-white p-6">
                <div className="mb-4 flex items-center gap-2">
                  <Plus size={18} className="text-gray-500" />
                  <h2 className="font-semibold text-gray-900">
                    Add More Vehicles
                  </h2>
                </div>

                <p className="mb-5 text-sm text-gray-600">
                  You can add {3 - customerItems.length} more vehicle
                  {3 - customerItems.length !== 1 ? "s" : ""} to your
                  comparison.
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {emptyLinks.map((link) => {
                    const LinkIcon = link.icon;

                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-400 hover:bg-gray-50"
                      >
                        <LinkIcon size={17} />
                        {link.label}
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50 p-4">
          <div className="flex items-start gap-3">
            <Info
              size={18}
              className="mt-0.5 shrink-0 text-blue-700"
            />
            <div>
              <h3 className="text-sm font-semibold text-blue-900">
                Comparison Information
              </h3>
              <p className="mt-1 text-xs leading-5 text-blue-800">
                Vehicle specifications and prices are based on
                available listing information. Availability and
                seller verification may change. Always confirm
                details with the seller before making a purchase.
                Lowest price does not necessarily mean best value.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ComparisonPage;
