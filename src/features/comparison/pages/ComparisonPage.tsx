import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowLeftRight,
  Bike,
  CarFront,
  CheckCircle2,
  Info,
  Package,
  ShieldCheck,
  Trash2,
  Wrench,
  X,
} from "lucide-react";

import { useComparisonStore } from "../../../store/comparisonStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useMotorcycleStore } from "../../../store/motorcycleStore";
import { useLanguage } from "../../../i18n/useLanguage";
import type { ComparisonItem } from "../../../types/comparison";

type RecordData = Record<string, unknown>;
type Category = "car" | "motorcycle" | "bicycle" | "part" | "service";

type Specification = {
  label: string;
  value: string;
};

type ComparisonView = {
  item: ComparisonItem;
  id: string;
  title: string;
  image: string;
  category: Category;
  type: string;
  brand: string;
  model: string;
  variant: string;
  price: number;
  location: string;
  available: boolean;
  availabilityLabel: string;
  verified: boolean;
  detailsPath: string;
  specifications: Specification[];
  isLive: boolean;
  liveDataSupported: boolean;
};

const CATEGORY_ORDER: Category[] = [
  "car",
  "motorcycle",
  "bicycle",
  "part",
  "service",
];

const CATEGORY_ICONS = {
  car: CarFront,
  motorcycle: Bike,
  bicycle: Bike,
  part: Package,
  service: Wrench,
};

const getCategoryLabel = (category: Category, bn: boolean) => {
  const labels: Record<Category, string> = {
    car: bn ? "গাড়ি" : "Cars",
    motorcycle: bn ? "মোটরসাইকেল" : "Motorcycles",
    bicycle: bn ? "সাইকেল" : "Bicycles",
    part: bn ? "পার্টস ও অ্যাক্সেসরিজ" : "Parts & Accessories",
    service: bn ? "সার্ভিস" : "Services",
  };

  return labels[category];
};

const asRecord = (value: unknown): RecordData =>
  value && typeof value === "object" ? (value as RecordData) : {};

const stringValue = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) {
      return String(value);
    }
  }

  return "";
};

const numberValue = (...values: unknown[]): number => {
  for (const value of values) {
    const parsed =
      typeof value === "number"
        ? value
        : typeof value === "string"
          ? Number(value.replace(/[^\d.-]/g, ""))
          : Number.NaN;

    if (Number.isFinite(parsed) && parsed >= 0) return parsed;
  }

  return 0;
};

const getItemCategory = (item: ComparisonItem): Category => {
  const value = String(item.category ?? item.type ?? "").toLowerCase();

  if (value.includes("motorcycle")) return "motorcycle";
  if (value.includes("bicycle")) return "bicycle";
  if (value.includes("part")) return "part";
  if (value.includes("service")) return "service";

  return "car";
};

const getItemId = (item: ComparisonItem): string => {
  const record = asRecord(item);

  return stringValue(record.itemId, record.id);
};

const getItemSlug = (item: ComparisonItem): string => {
  const record = asRecord(item);

  return stringValue(record.slug, record.itemSlug);
};

const getItemTitle = (item: ComparisonItem): string => {
  const record = asRecord(item);

  return stringValue(
    record.title,
    record.name,
    record.vehicleName,
    record.productName,
    record.serviceName,
    record.model,
    record.brand,
  );
};

const getDetailsPath = (item: ComparisonItem, category: Category): string => {
  const slug = getItemSlug(item);

  if (!slug) return "";

  const record = asRecord(item);
  const type = stringValue(record.type).toLowerCase();

  if (category === "car") {
    return type === "new" ? `/new-cars/${slug}` : `/cars/${slug}`;
  }

  if (category === "motorcycle") {
    return type === "new" ? `/new-motorcycles/${slug}` : `/motorcycles/${slug}`;
  }

  return "";
};

const formatPrice = (price: number): string => {
  if (!price) return "—";

  return `৳${price.toLocaleString("en-BD")}`;
};

const formatValue = (value: unknown, bn: boolean): string => {
  if (value === null || value === undefined || value === "") {
    return bn ? "উল্লেখ নেই" : "Not specified";
  }

  if (typeof value === "boolean") {
    return value ? (bn ? "হ্যাঁ" : "Yes") : bn ? "না" : "No";
  }

  if (typeof value === "number") {
    return value.toLocaleString("en-BD");
  }

  if (Array.isArray(value)) {
    return value.length
      ? value.map(String).join(", ")
      : bn
        ? "উল্লেখ নেই"
        : "Not specified";
  }

  return String(value);
};

const getField = (record: RecordData, ...keys: string[]): unknown => {
  for (const key of keys) {
    if (
      record[key] !== undefined &&
      record[key] !== null &&
      record[key] !== ""
    ) {
      return record[key];
    }
  }

  return undefined;
};

const buildSpecifications = (
  item: ComparisonItem,
  liveRecord: RecordData | undefined,
  category: Category,
  bn: boolean,
): Specification[] => {
  const snapshot = asRecord(item);
  const record = liveRecord ?? snapshot;

  const commonFields: Specification[] = [
    {
      label: bn ? "ব্র্যান্ড" : "Brand",
      value: formatValue(getField(record, "brand", "brandName"), bn),
    },
    {
      label: bn ? "মডেল" : "Model",
      value: formatValue(getField(record, "model", "modelName", "name"), bn),
    },
    {
      label: bn ? "ভ্যারিয়েন্ট" : "Variant",
      value: formatValue(getField(record, "variant", "trim"), bn),
    },
    {
      label: bn ? "অবস্থান" : "Location",
      value: formatValue(
        getField(record, "area", "location", "city", "district"),
        bn,
      ),
    },
    {
      label: bn ? "কন্ডিশন" : "Condition",
      value: formatValue(getField(record, "condition"), bn),
    },
    {
      label: bn ? "আলোচনাযোগ্য" : "Negotiable",
      value: formatValue(getField(record, "negotiable"), bn),
    },
  ];

  const categoryFields: Record<Category, Specification[]> = {
    car: [
      {
        label: bn ? "বডি টাইপ" : "Body Type",
        value: formatValue(getField(record, "bodyType", "body_type"), bn),
      },
      {
        label: bn ? "ইঞ্জিন ক্যাপাসিটি" : "Engine Capacity",
        value: formatValue(getField(record, "engineCapacity", "engine"), bn),
      },
      {
        label: bn ? "ফুয়েল টাইপ" : "Fuel Type",
        value: formatValue(getField(record, "fuelType", "fuel"), bn),
      },
      {
        label: bn ? "ট্রান্সমিশন" : "Transmission",
        value: formatValue(getField(record, "transmission"), bn),
      },
      {
        label: bn ? "মাইলেজ" : "Mileage",
        value: formatValue(getField(record, "mileage"), bn),
      },
      {
        label: bn ? "মডেল ইয়ার" : "Model Year",
        value: formatValue(getField(record, "year", "modelYear"), bn),
      },
      {
        label: bn ? "রেজিস্ট্রেশন ইয়ার" : "Registration Year",
        value: formatValue(getField(record, "registrationYear"), bn),
      },
    ],
    motorcycle: [
      {
        label: bn ? "ইঞ্জিন সিসি" : "Engine CC",
        value: formatValue(
          getField(record, "engineCC", "engineCapacity", "cc"),
          bn,
        ),
      },
      {
        label: bn ? "মাইলেজ" : "Mileage",
        value: formatValue(getField(record, "mileage"), bn),
      },
      {
        label: bn ? "ফুয়েল টাইপ" : "Fuel Type",
        value: formatValue(getField(record, "fuelType", "fuel"), bn),
      },
      {
        label: bn ? "ট্রান্সমিশন" : "Transmission",
        value: formatValue(getField(record, "transmission"), bn),
      },
      {
        label: bn ? "মডেল ইয়ার" : "Model Year",
        value: formatValue(getField(record, "year", "modelYear"), bn),
      },
      {
        label: bn ? "ABS" : "ABS",
        value: formatValue(getField(record, "abs"), bn),
      },
    ],
    bicycle: [
      {
        label: bn ? "বাইকের ধরন" : "Bicycle Type",
        value: formatValue(
          getField(record, "bicycleType", "bikeType", "type"),
          bn,
        ),
      },
      {
        label: bn ? "ফ্রেম ম্যাটেরিয়াল" : "Frame Material",
        value: formatValue(getField(record, "frameMaterial"), bn),
      },
      {
        label: bn ? "হুইল সাইজ" : "Wheel Size",
        value: formatValue(getField(record, "wheelSize"), bn),
      },
      {
        label: bn ? "গিয়ার" : "Gears",
        value: formatValue(getField(record, "gears", "gearCount"), bn),
      },
      {
        label: bn ? "সাসপেনশন" : "Suspension",
        value: formatValue(getField(record, "suspension"), bn),
      },
    ],
    part: [
      {
        label: bn ? "পার্টস ক্যাটাগরি" : "Part Category",
        value: formatValue(
          getField(record, "partCategory", "categoryName"),
          bn,
        ),
      },
      {
        label: bn ? "কম্প্যাটিবিলিটি" : "Compatibility",
        value: formatValue(
          getField(record, "compatibility", "compatibleWith"),
          bn,
        ),
      },
      {
        label: bn ? "ব্র্যান্ড/মেকার" : "Manufacturer",
        value: formatValue(getField(record, "manufacturer", "brand"), bn),
      },
      {
        label: bn ? "স্টক" : "Stock",
        value: formatValue(getField(record, "stock", "quantity"), bn),
      },
      {
        label: bn ? "ওয়ারেন্টি" : "Warranty",
        value: formatValue(getField(record, "warranty"), bn),
      },
    ],
    service: [
      {
        label: bn ? "সার্ভিস ক্যাটাগরি" : "Service Category",
        value: formatValue(
          getField(record, "serviceCategory", "categoryName"),
          bn,
        ),
      },
      {
        label: bn ? "প্রোভাইডার" : "Provider",
        value: formatValue(
          getField(record, "providerName", "provider", "businessName"),
          bn,
        ),
      },
      {
        label: bn ? "সার্ভিস এরিয়া" : "Service Area",
        value: formatValue(
          getField(record, "serviceArea", "area", "location"),
          bn,
        ),
      },
      {
        label: bn ? "আনুমানিক সময়" : "Estimated Duration",
        value: formatValue(
          getField(record, "duration", "estimatedDuration"),
          bn,
        ),
      },
      {
        label: bn ? "হোম সার্ভিস" : "Home Service",
        value: formatValue(getField(record, "homeService"), bn),
      },
    ],
  };

  return [...commonFields, ...categoryFields[category]];
};

const getRecordId = (record: RecordData): string =>
  stringValue(record.id, record._id);

const getRecordSlug = (record: RecordData): string => stringValue(record.slug);

const findRecord = (
  records: unknown[],
  item: ComparisonItem,
): RecordData | undefined => {
  const id = getItemId(item);
  const slug = getItemSlug(item);

  return records
    .map(asRecord)
    .find(
      (record) =>
        (id && getRecordId(record) === id) ||
        (slug && getRecordSlug(record) === slug),
    );
};

const getDealerEligible = (record: RecordData, dealers: unknown[]): boolean => {
  const sellerId = stringValue(record.dealerId, record.sellerId);

  if (!sellerId) return false;

  const dealer = dealers
    .map(asRecord)
    .find((entry) => getRecordId(entry) === sellerId);

  return dealer ? isDealerEligibleForPublicListings(dealer as never) : false;
};

const getLiveStatus = (
  item: ComparisonItem,
  record: RecordData | undefined,
  dealers: unknown[],
  bn: boolean,
): {
  available: boolean;
  verified: boolean;
  label: string;
} => {
  const category = getItemCategory(item);

  if (!record) {
    return {
      available: false,
      verified: false,
      label:
        category === "bicycle" || category === "part" || category === "service"
          ? bn
            ? "লাইভ ডেটা পাওয়া যায়নি"
            : "Live data unavailable"
          : bn
            ? "লিস্টিং পাওয়া যায়নি"
            : "Listing unavailable",
    };
  }

  const status = stringValue(record.status, record.listingStatus).toLowerCase();

  const listingStatus = stringValue(
    record.listingStatus,
    record.publicationStatus,
  ).toLowerCase();

  const isActive =
    status === "active" ||
    status === "available" ||
    listingStatus === "active" ||
    listingStatus === "published";

  const isAvailable =
    record.available === true ||
    status === "available" ||
    status === "active" ||
    record.status === undefined;

  const stock = numberValue(record.stock, record.quantity);

  const hasStock =
    record.stock === undefined && record.quantity === undefined
      ? true
      : stock > 0;

  const type = stringValue(record.type).toLowerCase();
  const sellerType = stringValue(
    record.sellerType,
    record.seller_type,
  ).toLowerCase();

  const isDealer = Boolean(
    record.dealerId || sellerType === "dealer" || sellerType === "showroom",
  );

  let dealerEligible = false;

  if (isDealer) {
    dealerEligible = getDealerEligible(record, dealers);
  }

  let verified = false;
  let categoryEligible = true;

  if (category === "car") {
    if (type === "new") {
      categoryEligible =
        sellerType === "authorized-dealer" ||
        sellerType === "authorized_dealer" ||
        sellerType === "dealer";

      verified = dealerEligible && categoryEligible;
    } else {
      categoryEligible = !isDealer || sellerType === "dealer";
      verified = dealerEligible && categoryEligible;
    }
  }

  if (category === "motorcycle") {
    if (type === "new") {
      categoryEligible =
        sellerType === "authorized-dealer" ||
        sellerType === "authorized_dealer" ||
        sellerType === "dealer" ||
        sellerType === "registered-showroom" ||
        sellerType === "registered_showroom" ||
        sellerType === "showroom";

      verified = dealerEligible && categoryEligible;
    } else {
      categoryEligible = !isDealer || sellerType === "dealer";
      verified = dealerEligible && categoryEligible;
    }
  }

  const available =
    isActive &&
    isAvailable &&
    hasStock &&
    categoryEligible &&
    (!isDealer || dealerEligible);

  return {
    available,
    verified,
    label: available
      ? bn
        ? "সক্রিয় ও পাওয়া যাচ্ছে"
        : "Active & Available"
      : bn
        ? "বর্তমানে পাওয়া যাচ্ছে না"
        : "Currently unavailable",
  };
};

const ComparisonImage = ({
  src,
  title,
  category,
}: {
  src: string;
  title: string;
  category: Category;
}) => {
  const [failed, setFailed] = useState(false);
  const Icon = CATEGORY_ICONS[category];

  if (!src || failed) {
    return (
      <div className="flex h-36 w-full items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--muted)]">
        <Icon size={42} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      onError={() => setFailed(true)}
      className="h-36 w-full rounded-xl bg-[var(--surface)] object-contain"
      loading="lazy"
    />
  );
};

function ComparisonPage() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const bn = language === "bn";

  const [differencesOnly, setDifferencesOnly] = useState(false);

  const comparisonItems = useComparisonStore((state) => state.items);
  const removeFromComparison = useComparisonStore(
    (state) => state.removeFromComparison,
  );
  const clearComparison = useComparisonStore((state) => state.clearComparison);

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

  const newCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const usedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const motorcycles = useMotorcycleStore((state) => state.motorcycles);
  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  const dealers = useDealerAuthStore((state) => state.dealers);

  const isCustomer =
    Boolean(currentCustomer) &&
    isCustomerAuthenticated() &&
    currentCustomer?.accountStatus === "active" &&
    !(currentDealer && isDealerAuthenticated());

  const customerItems = useMemo(
    () =>
      isCustomer && currentCustomer
        ? comparisonItems.filter(
            (item) => item.customerId === currentCustomer.id,
          )
        : [],
    [comparisonItems, currentCustomer, isCustomer],
  );

  const deletedNewIds = useMemo(
    () =>
      new Set(
        deletedNewCars.map((record) => {
          const value = asRecord(record);
          return getRecordId(value);
        }),
      ),
    [deletedNewCars],
  );

  const deletedNewSlugs = useMemo(
    () =>
      new Set(deletedNewCars.map((record) => getRecordSlug(asRecord(record)))),
    [deletedNewCars],
  );

  const deletedUsedIds = useMemo(
    () =>
      new Set(deletedUsedCars.map((record) => getRecordId(asRecord(record)))),
    [deletedUsedCars],
  );

  const deletedUsedSlugs = useMemo(
    () =>
      new Set(deletedUsedCars.map((record) => getRecordSlug(asRecord(record)))),
    [deletedUsedCars],
  );

  const deletedMotorcycleIds = useMemo(
    () =>
      new Set(
        deletedMotorcycles.map((record) => getRecordId(asRecord(record))),
      ),
    [deletedMotorcycles],
  );

  const deletedMotorcycleSlugs = useMemo(
    () =>
      new Set(
        deletedMotorcycles.map((record) => getRecordSlug(asRecord(record))),
      ),
    [deletedMotorcycles],
  );

  const views = useMemo<ComparisonView[]>(() => {
    return customerItems.map((item) => {
      const category = getItemCategory(item);
      const snapshot = asRecord(item);

      let liveRecord: RecordData | undefined;

      if (category === "car") {
        const type = stringValue(snapshot.type).toLowerCase();

        liveRecord =
          type === "new"
            ? findRecord(newCars, item)
            : findRecord(usedCars, item);

        if (liveRecord) {
          const id = getRecordId(liveRecord);
          const slug = getRecordSlug(liveRecord);

          const deleted =
            type === "new"
              ? deletedNewIds.has(id) || deletedNewSlugs.has(slug)
              : deletedUsedIds.has(id) || deletedUsedSlugs.has(slug);

          if (deleted) liveRecord = undefined;
        }
      }

      if (category === "motorcycle") {
        liveRecord = findRecord(motorcycles, item);

        if (liveRecord) {
          const id = getRecordId(liveRecord);
          const slug = getRecordSlug(liveRecord);

          if (
            deletedMotorcycleIds.has(id) ||
            deletedMotorcycleSlugs.has(slug)
          ) {
            liveRecord = undefined;
          }
        }
      }

      const status = getLiveStatus(item, liveRecord, dealers, bn);

      const title = stringValue(
        liveRecord?.title,
        liveRecord?.name,
        liveRecord?.model,
        getItemTitle(item),
        bn ? "নাম উল্লেখ নেই" : "Untitled",
      );

      const id = getItemId(item);
      const price = numberValue(
        liveRecord?.price,
        liveRecord?.askingPrice,
        liveRecord?.sellingPrice,
        snapshot.price,
      );

      const liveDataSupported = category === "car" || category === "motorcycle";

      return {
        item,
        id,
        title,
        image: stringValue(
          liveRecord?.image,
          liveRecord?.imageUrl,
          liveRecord?.thumbnail,
          snapshot.image,
          snapshot.imageUrl,
        ),
        category,
        type: stringValue(snapshot.type),
        brand: stringValue(liveRecord?.brand, snapshot.brand),
        model: stringValue(liveRecord?.model, snapshot.model),
        variant: stringValue(liveRecord?.variant, snapshot.variant),
        price,
        location: stringValue(
          liveRecord?.area,
          liveRecord?.location,
          liveRecord?.city,
          snapshot.location,
        ),
        available: status.available,
        availabilityLabel: status.label,
        verified: status.verified,
        detailsPath: getDetailsPath(item, category),
        specifications: buildSpecifications(item, liveRecord, category, bn),
        isLive: Boolean(liveRecord),
        liveDataSupported,
      };
    });
  }, [
    customerItems,
    newCars,
    usedCars,
    motorcycles,
    deletedNewIds,
    deletedNewSlugs,
    deletedUsedIds,
    deletedUsedSlugs,
    deletedMotorcycleIds,
    deletedMotorcycleSlugs,
    dealers,
    bn,
  ]);

  const groups = useMemo(() => {
    return CATEGORY_ORDER.map((category) => ({
      category,
      items: views.filter((view) => view.category === category),
    })).filter((group) => group.items.length > 0);
  }, [views]);

  const bestPriceIds = useMemo(() => {
    const result = new Set<string>();

    groups.forEach((group) => {
      const available = group.items.filter(
        (item) => item.isLive && item.available && item.price > 0,
      );

      if (available.length < 2) return;

      const lowest = Math.min(...available.map((item) => item.price));

      available
        .filter((item) => item.price === lowest)
        .forEach((item) => result.add(item.id));
    });

    return result;
  }, [groups]);

  const specificationRows = useMemo(() => {
    return groups.map((group) => {
      const allLabels = Array.from(
        new Set(
          group.items.flatMap((item) =>
            item.specifications.map((spec) => spec.label),
          ),
        ),
      );

      const rows = allLabels.map((label) => {
        const values = group.items.map((item) => {
          const specification = item.specifications.find(
            (spec) => spec.label === label,
          );

          return specification?.value ?? (bn ? "উল্লেখ নেই" : "Not specified");
        });

        return {
          label,
          values,
          different: new Set(values).size > 1,
        };
      });

      return {
        ...group,
        rows: differencesOnly ? rows.filter((row) => row.different) : rows,
      };
    });
  }, [groups, differencesOnly, bn]);

  const handleRemove = (item: ComparisonView) => {
    removeFromComparison(item.id, item.item.type, item.category);
  };

  const handleClear = () => {
    const confirmed = window.confirm(
      bn
        ? "তুমি কি সব Comparison item মুছে ফেলতে চাও?"
        : "Are you sure you want to clear all comparison items?",
    );

    if (confirmed) clearComparison();
  };

  if (!isCustomer) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <div className="mb-5 rounded-full bg-[var(--surface)] p-5">
          <ArrowLeftRight size={38} className="text-[var(--accent)]" />
        </div>

        <h1 className="text-2xl font-bold text-[var(--text)]">
          {bn ? "Comparison দেখতে Login করো" : "Login to Compare"}
        </h1>

        <p className="mt-2 text-[var(--muted)]">
          {bn
            ? "তোমার Comparison তালিকা দেখতে Customer Account প্রয়োজন।"
            : "A customer account is required to access your comparison list."}
        </p>

        <button
          onClick={() =>
            navigate("/customer/login", {
              state: { from: "/compare" },
            })
          }
          className="mt-6 rounded-xl bg-[var(--accent)] px-6 py-3 font-semibold text-black"
        >
          {bn ? "Customer Login" : "Customer Login"}
        </button>
      </div>
    );
  }

  if (views.length === 0) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-12 text-center">
        <div className="mb-5 rounded-full bg-[var(--surface)] p-6">
          <ArrowLeftRight size={44} className="text-[var(--muted)]" />
        </div>

        <h1 className="text-2xl font-bold text-[var(--text)]">
          {bn ? "তুলনা করার মতো কিছু নেই" : "Nothing to Compare Yet"}
        </h1>

        <p className="mt-3 max-w-md text-[var(--muted)]">
          {bn
            ? "গাড়ি বা মোটরসাইকেলের তালিকা থেকে Compare যোগ করলে এখানে দেখতে পাবে।"
            : "Add cars or motorcycles to comparison and they will appear here."}
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/new-cars"
            className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-black"
          >
            {bn ? "নতুন গাড়ি দেখো" : "Explore New Cars"}
          </Link>

          <Link
            to="/cars"
            className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold text-[var(--text)]"
          >
            {bn ? "ব্যবহৃত গাড়ি দেখো" : "Explore Used Cars"}
          </Link>

          <Link
            to="/new-motorcycles"
            className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold text-[var(--text)]"
          >
            {bn ? "মোটরসাইকেল দেখো" : "Explore Motorcycles"}
          </Link>
        </div>

        <p className="mt-5 text-sm text-[var(--muted)]">
          {bn
            ? "সাইকেল, পার্টস ও সার্ভিসের Comparison Snapshot ভিত্তিকভাবে দেখানো হবে।"
            : "Bicycle, parts and service comparisons will use saved snapshots until their live stores are implemented."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-3 py-8 sm:px-5 lg:px-8">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[var(--muted)]">
            <Link to="/" className="hover:text-[var(--accent)]">
              {bn ? "হোম" : "Home"}
            </Link>
            <span>/</span>
            <span>{bn ? "তুলনা" : "Compare"}</span>
          </div>

          <h1 className="text-2xl font-bold text-[var(--text)] sm:text-3xl">
            {bn ? "তুলনা করো" : "Compare Items"}
          </h1>

          <p className="mt-1 text-sm text-[var(--muted)]">
            {views.length} {bn ? "টি আইটেম" : "items"} · {groups.length}{" "}
            {bn ? "টি ক্যাটাগরি" : "categories"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)]">
            <input
              type="checkbox"
              checked={differencesOnly}
              onChange={(event) => setDifferencesOnly(event.target.checked)}
              className="accent-[var(--accent)]"
            />
            {bn ? "শুধু পার্থক্য" : "Differences Only"}
          </label>

          <button
            onClick={handleClear}
            className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-500/10"
          >
            <Trash2 size={16} />
            {bn ? "সব মুছো" : "Clear All"}
          </button>
        </div>
      </div>

      <div className="mb-6 flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <Info size={19} className="mt-0.5 shrink-0 text-[var(--accent)]" />

        <p className="text-sm leading-6 text-[var(--muted)]">
          {bn
            ? "সর্বোচ্চ ৩টি আইটেম একই ক্যাটাগরির মধ্যে তুলনা করা যায়। গাড়ি ও মোটরসাইকেলের Live তথ্য Store থেকে যাচাই করা হয়। অন্য ক্যাটাগরির ক্ষেত্রে আপাতত সংরক্ষিত Snapshot দেখানো হচ্ছে।"
            : "Up to 3 items can be compared within each category. Cars and motorcycles use live store data. Other categories currently display saved comparison snapshots."}
        </p>
      </div>

      <div className="space-y-10">
        {specificationRows.map((group) => {
          const CategoryIcon = CATEGORY_ICONS[group.category];

          return (
            <section
              key={group.category}
              className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]"
            >
              <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-4 sm:px-6">
                <div className="rounded-xl bg-[var(--surface)] p-2.5 text-[var(--accent)]">
                  <CategoryIcon size={22} />
                </div>

                <div>
                  <h2 className="font-bold text-[var(--text)]">
                    {getCategoryLabel(group.category, bn)}
                  </h2>
                  <p className="text-xs text-[var(--muted)]">
                    {group.items.length} {bn ? "টি আইটেম" : "items"}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] border-collapse text-left">
                  <thead>
                    <tr>
                      <th className="w-40 border-b border-r border-[var(--border)] bg-[var(--surface)] p-4 text-sm font-semibold text-[var(--muted)]">
                        {bn ? "বৈশিষ্ট্য" : "Specification"}
                      </th>

                      {group.items.map((item) => (
                        <th
                          key={`${item.category}-${item.id}`}
                          className="min-w-[220px] border-b border-[var(--border)] p-4 align-top"
                        >
                          <div className="flex h-full flex-col">
                            <ComparisonImage
                              src={item.image}
                              title={item.title}
                              category={item.category}
                            />

                            <h3 className="mt-3 line-clamp-2 text-base font-bold text-[var(--text)]">
                              {item.title}
                            </h3>

                            <p className="mt-1 text-sm text-[var(--muted)]">
                              {[item.brand, item.model, item.variant]
                                .filter(Boolean)
                                .join(" · ") || "—"}
                            </p>

                            <p className="mt-2 text-lg font-bold text-[var(--accent)]">
                              {formatPrice(item.price)}
                            </p>

                            {bestPriceIds.has(item.id) && (
                              <span className="mt-2 inline-flex w-fit items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600">
                                <CheckCircle2 size={13} />
                                {bn ? "সর্বনিম্ন দাম" : "Lowest Price"}
                              </span>
                            )}

                            <div className="mt-3 space-y-2">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                                  item.available
                                    ? "bg-emerald-500/10 text-emerald-600"
                                    : "bg-amber-500/10 text-amber-600"
                                }`}
                              >
                                {item.availabilityLabel}
                              </span>

                              {item.verified && (
                                <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                                  <ShieldCheck size={14} />
                                  {bn ? "যাচাইকৃত ব্যবসা" : "Verified Business"}
                                </span>
                              )}

                              {!item.liveDataSupported && (
                                <p className="text-xs text-[var(--muted)]">
                                  {bn
                                    ? "Snapshot ভিত্তিক তথ্য"
                                    : "Snapshot-based information"}
                                </p>
                              )}

                              {item.liveDataSupported && !item.isLive && (
                                <p className="text-xs text-[var(--muted)]">
                                  {bn
                                    ? "বর্তমান Live Listing পাওয়া যায়নি"
                                    : "Current live listing not found"}
                                </p>
                              )}
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                              {item.detailsPath && (
                                <Link
                                  to={item.detailsPath}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-black"
                                >
                                  {bn ? "বিস্তারিত দেখো" : "View Details"}
                                </Link>
                              )}

                              <button
                                onClick={() => handleRemove(item)}
                                aria-label={
                                  bn
                                    ? `${item.title} তুলনা থেকে সরাও`
                                    : `Remove ${item.title} from comparison`
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-3 py-2 text-xs font-medium text-red-500 hover:bg-red-500/10"
                              >
                                <X size={14} />
                                {bn ? "সরাও" : "Remove"}
                              </button>
                            </div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    <tr>
                      <td className="border-b border-r border-[var(--border)] bg-[var(--surface)] p-4 text-sm font-semibold text-[var(--text)]">
                        {bn ? "দাম" : "Price"}
                      </td>

                      {group.items.map((item) => (
                        <td
                          key={`${item.id}-price`}
                          className="border-b border-[var(--border)] p-4 text-sm font-semibold text-[var(--text)]"
                        >
                          {formatPrice(item.price)}
                        </td>
                      ))}
                    </tr>

                    {group.rows.map((row) => (
                      <tr key={row.label}>
                        <td className="border-b border-r border-[var(--border)] bg-[var(--surface)] p-4 text-sm font-medium text-[var(--muted)]">
                          {row.label}
                        </td>

                        {group.items.map((item, index) => (
                          <td
                            key={`${item.id}-${row.label}`}
                            className={`border-b border-[var(--border)] p-4 text-sm ${
                              row.different
                                ? "font-semibold text-[var(--text)]"
                                : "text-[var(--muted)]"
                            }`}
                          >
                            {row.values[index]}
                          </td>
                        ))}
                      </tr>
                    ))}

                    {differencesOnly && group.rows.length === 0 && (
                      <tr>
                        <td
                          colSpan={group.items.length + 1}
                          className="p-6 text-center text-sm text-[var(--muted)]"
                        >
                          {bn
                            ? "কোনো আলাদা বৈশিষ্ট্য পাওয়া যায়নি।"
                            : "No differing specifications found."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex items-start gap-3">
          <Info size={20} className="mt-0.5 shrink-0 text-[var(--accent)]" />

          <div>
            <h3 className="font-semibold text-[var(--text)]">
              {bn ? "Comparison সম্পর্কে" : "About Comparison"}
            </h3>

            <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
              {bn
                ? "দাম, স্টক ও লিস্টিংয়ের অবস্থা পরিবর্তিত হতে পারে। সিদ্ধান্ত নেওয়ার আগে সংশ্লিষ্ট বিক্রেতা বা ব্যবসার সঙ্গে তথ্য যাচাই করো। Snapshot-এ দেখানো তথ্য বর্তমান Live Listing-এর নিশ্চয়তা নয়।"
                : "Prices, stock and listing status may change. Confirm details with the seller or business before making a decision. Snapshot information does not guarantee a currently active listing."}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface)]"
        >
          <ArrowLeft size={17} />
          {bn ? "আগের পেজে যাও" : "Go Back"}
        </button>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/new-cars"
            className="rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-black"
          >
            {bn ? "গাড়ি যোগ করো" : "Explore Cars"}
          </Link>

          <Link
            to="/new-motorcycles"
            className="rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)]"
          >
            {bn ? "মোটরসাইকেল যোগ করো" : "Explore Motorcycles"}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ComparisonPage;
