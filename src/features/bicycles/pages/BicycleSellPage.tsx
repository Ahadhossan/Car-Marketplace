import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bike,
  Camera,
  CheckCircle2,
  ChevronLeft,
  Info,
  Lock,
  MapPin,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import type {
  Bicycle,
  BicycleType,
  BicycleFrameMaterial,
  BicycleBrakeType,
  BicycleSuspension,
  BicycleCondition,
} from "../../../types/bicycle";
import { useBicycleStore } from "../../../store/bicycleStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";

type ListingType = "new" | "used";

const MAX_IMAGES = 8;
const MAX_DESCRIPTION_LENGTH = 3000;
const MAX_FEATURE_LENGTH = 100;

const BICYCLE_TYPES: BicycleType[] = [
  "Mountain",
  "Road",
  "Hybrid",
  "City",
  "BMX",
  "Folding",
  "Electric",
  "Gravel",
  "Touring",
  "Kids",
  "Other",
];

const FRAME_MATERIALS: BicycleFrameMaterial[] = [
  "Aluminium",
  "Carbon Fiber",
  "Steel",
  "Chromoly",
  "Titanium",
  "Alloy",
  "Other",
];

const BRAKE_TYPES: BicycleBrakeType[] = [
  "Disc",
  "Hydraulic Disc",
  "Mechanical Disc",
  "V-Brake",
  "Caliper",
  "Coaster",
  "Drum",
  "Other",
];

const SUSPENSION_TYPES: BicycleSuspension[] = ["None", "Front", "Rear", "Full"];

const WHEEL_SIZES = [12, 14, 16, 18, 20, 24, 26, 27.5, 28, 29];

interface BicycleForm {
  listingType: ListingType;
  brand: string;
  model: string;
  variant: string;
  manufacturingYear: string;
  bicycleType: BicycleType;
  frameSize: string;
  frameMaterial: BicycleFrameMaterial;
  wheelSize: string;
  gearCount: string;
  brakeType: BicycleBrakeType;
  suspension: BicycleSuspension;
  motorPowerKW: string;
  batteryCapacityWh: string;
  rangeKm: string;
  condition: BicycleCondition;
  ownership: string;
  price: string;
  negotiable: boolean;
  stock: string;
  description: string;
  features: string;
  images: string[];
  district: string;
  city: string;
  area: string;
  address: string;
  showPhone: boolean;
  showWhatsApp: boolean;
}

const currentYear = new Date().getFullYear();

const initialForm: BicycleForm = {
  listingType: "used",
  brand: "",
  model: "",
  variant: "",
  manufacturingYear: String(currentYear - 2),
  bicycleType: "Mountain",
  frameSize: "",
  frameMaterial: "Aluminium",
  wheelSize: "26",
  gearCount: "21",
  brakeType: "Disc",
  suspension: "Front",
  motorPowerKW: "",
  batteryCapacityWh: "",
  rangeKm: "",
  condition: "Good",
  ownership: "1",
  price: "",
  negotiable: false,
  stock: "1",
  description: "",
  features: "",
  images: [],
  district: "",
  city: "",
  area: "",
  address: "",
  showPhone: false,
  showWhatsApp: false,
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-lime-500 focus:ring-2 focus:ring-lime-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:border-lime-400";

const labelClass =
  "mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200";

const sectionClass =
  "rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function isValidImageUrl(value: string) {
  try {
    const url = new URL(value);

    return (
      ["http:", "https:"].includes(url.protocol) &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password &&
      value.length <= 2048
    );
  } catch {
    return false;
  }
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label className={labelClass}>
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function SectionTitle({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lime-100 text-sm font-bold text-lime-800 dark:bg-lime-400/10 dark:text-lime-300">
        {number}
      </span>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </h2>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function BicycleSellPage() {
  const navigate = useNavigate();

  const addBicycle = useBicycleStore((state) => state.addBicycle);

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

  const [form, setForm] = useState<BicycleForm>(initialForm);
  const [imageInput, setImageInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isDealer = Boolean(currentDealer) && isDealerAuthenticated();

  const isCustomer =
    Boolean(currentCustomer) && isCustomerAuthenticated() && !isDealer;

  const isEligibleDealer =
    isDealer &&
    Boolean(currentDealer) &&
    isDealerEligibleForPublicListings(currentDealer!);

  const isAuthorizedDealer =
    isEligibleDealer &&
    currentDealer?.registrationCategory === "authorized-dealer";

  const isRegisteredShowroom =
    isEligibleDealer &&
    currentDealer?.registrationCategory === "registered-showroom";

  const isActiveCustomer =
    isCustomer && currentCustomer?.accountStatus === "active";

  const allowedListingTypes = useMemo<ListingType[]>(() => {
    if (isAuthorizedDealer) return ["new", "used"];
    if (isRegisteredShowroom) return ["new"];
    if (isActiveCustomer) return ["used"];

    return [];
  }, [isAuthorizedDealer, isRegisteredShowroom, isActiveCustomer]);

  const canSell = allowedListingTypes.length > 0;
  const isElectric = form.bicycleType === "Electric";

  const updateField = <K extends keyof BicycleForm>(
    key: K,
    value: BicycleForm[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const changeListingType = (value: ListingType) => {
    if (!allowedListingTypes.includes(value)) return;

    setForm((previous) => ({
      ...previous,
      listingType: value,
      condition: value === "new" ? "New" : "Good",
      ownership: value === "new" ? "" : "1",
      stock: "1",
    }));
  };

  const addImage = () => {
    const imageUrl = imageInput.trim();

    if (!imageUrl) {
      toast.error("Please enter an image URL.");
      return;
    }

    if (!isValidImageUrl(imageUrl)) {
      toast.error("Please enter a valid HTTP or HTTPS image URL.");
      return;
    }

    if (form.images.includes(imageUrl)) {
      toast.error("This image has already been added.");
      return;
    }

    if (form.images.length >= MAX_IMAGES) {
      toast.error(`You can add a maximum of ${MAX_IMAGES} images.`);
      return;
    }

    updateField("images", [...form.images, imageUrl]);
    setImageInput("");
  };

  const removeImage = (image: string) => {
    updateField(
      "images",
      form.images.filter((item) => item !== image),
    );
  };

  const validateForm = () => {
    const brand = form.brand.trim();
    const model = form.model.trim();
    const variant = form.variant.trim();

    if (!brand || !model) {
      toast.error("Brand and model are required.");
      return false;
    }

    if (brand.length > 60 || model.length > 80 || variant.length > 80) {
      toast.error("Brand, model or variant exceeds the allowed length.");
      return false;
    }

    const manufacturingYear = Number(form.manufacturingYear);

    if (
      !form.manufacturingYear.trim() ||
      !Number.isInteger(manufacturingYear) ||
      manufacturingYear < 1950 ||
      manufacturingYear > currentYear + 1
    ) {
      toast.error("Please enter a valid manufacturing year.");
      return false;
    }

    if (!form.frameSize.trim() || form.frameSize.trim().length > 40) {
      toast.error("Please enter a valid frame size.");
      return false;
    }

    const wheelSize = Number(form.wheelSize);

    if (
      !form.wheelSize.trim() ||
      !Number.isFinite(wheelSize) ||
      wheelSize <= 0 ||
      wheelSize > 100
    ) {
      toast.error("Please enter a valid wheel size.");
      return false;
    }

    if (form.listingType === "used") {
      if (!["1", "2", "3", "4"].includes(form.ownership)) {
        toast.error("Please select valid ownership information.");
        return false;
      }

      if (!["Excellent", "Good", "Fair"].includes(form.condition)) {
        toast.error("Please select a valid used bicycle condition.");
        return false;
      }
    }

    const gearCount = Number(form.gearCount);

    if (
      !form.gearCount.trim() ||
      !Number.isInteger(gearCount) ||
      gearCount < 0 ||
      gearCount > 100
    ) {
      toast.error("Please enter a valid gear count.");
      return false;
    }

    if (isElectric) {
      const motorPower = Number(form.motorPowerKW);
      const batteryCapacity = Number(form.batteryCapacityWh);
      const range = Number(form.rangeKm);

      if (
        !form.motorPowerKW.trim() ||
        !form.batteryCapacityWh.trim() ||
        !form.rangeKm.trim() ||
        !Number.isFinite(motorPower) ||
        motorPower <= 0 ||
        !Number.isFinite(batteryCapacity) ||
        batteryCapacity <= 0 ||
        !Number.isFinite(range) ||
        range <= 0
      ) {
        toast.error(
          "Electric bicycles require valid motor power, battery capacity and range.",
        );
        return false;
      }
    }

    const price = Number(form.price);

    if (
      !form.price.trim() ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isSafeInteger(price)
    ) {
      toast.error("Please enter a valid whole-number bicycle price.");
      return false;
    }

    const stock = Number(form.stock);

    if (
      !form.stock.trim() ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      stock > 100000
    ) {
      toast.error("Stock must be a valid non-negative whole number.");
      return false;
    }

    if (!form.district.trim() || !form.city.trim() || !form.area.trim()) {
      toast.error("District, city and area are required.");
      return false;
    }

    if (
      form.district.trim().length > 80 ||
      form.city.trim().length > 80 ||
      form.area.trim().length > 100 ||
      form.address.trim().length > 250
    ) {
      toast.error("Location information exceeds the allowed length.");
      return false;
    }

    const description = form.description.trim();

    if (!description) {
      toast.error("Please add a bicycle description.");
      return false;
    }

    if (description.length > MAX_DESCRIPTION_LENGTH) {
      toast.error(
        `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters.`,
      );
      return false;
    }

    const features = form.features
      .split(",")
      .map((feature) => feature.trim())
      .filter(Boolean);

    if (features.length > 30) {
      toast.error("You can add a maximum of 30 features.");
      return false;
    }

    if (features.some((feature) => feature.length > MAX_FEATURE_LENGTH)) {
      toast.error(
        `Each feature cannot exceed ${MAX_FEATURE_LENGTH} characters.`,
      );
      return false;
    }

    if (!form.images.length) {
      toast.error("Please add at least one bicycle image.");
      return false;
    }

    if (
      form.images.length > MAX_IMAGES ||
      form.images.some((image) => !isValidImageUrl(image))
    ) {
      toast.error("Please check your bicycle image URLs.");
      return false;
    }

    return true;
  };

  const getLatestSeller = () => {
    const customerState = useCustomerAuthStore.getState();
    const dealerState = useDealerAuthStore.getState();

    const latestDealer = dealerState.currentDealer;
    const latestCustomer = customerState.currentCustomer;

    const latestIsDealer =
      Boolean(latestDealer) && dealerState.isAuthenticated();

    if (latestIsDealer && latestDealer) {
      if (!isDealerEligibleForPublicListings(latestDealer)) {
        return null;
      }

      const category = latestDealer.registrationCategory;

      if (
        category !== "authorized-dealer" &&
        category !== "registered-showroom"
      ) {
        return null;
      }

      if (form.listingType === "used" && category !== "authorized-dealer") {
        return null;
      }

      return {
        sellerType:
          category === "registered-showroom"
            ? ("showroom" as const)
            : ("dealer" as const),
        sellerId: latestDealer.id,
        sellerName: latestDealer.businessName,
        phone: latestDealer.phone,
      };
    }

    const latestIsCustomer =
      Boolean(latestCustomer) && customerState.isAuthenticated();

    if (
      latestIsCustomer &&
      latestCustomer &&
      latestCustomer.accountStatus === "active" &&
      form.listingType === "used"
    ) {
      return {
        sellerType: "individual" as const,
        sellerId: latestCustomer.id,
        sellerName: latestCustomer.fullName,
        phone: latestCustomer.phone,
      };
    }

    return null;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    if (!canSell || !allowedListingTypes.includes(form.listingType)) {
      toast.error("Your account is not eligible for this listing.");
      return;
    }

    if (!validateForm()) return;

    const seller = getLatestSeller();

    if (!seller) {
      toast.error(
        "Your account session or listing eligibility has changed. Please sign in again.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const now = new Date().toISOString();

      const title = [form.brand.trim(), form.model.trim(), form.variant.trim()]
        .filter(Boolean)
        .join(" ");

      const timestamp = Date.now();
      const baseSlug = slugify(title);

      if (!baseSlug) {
        toast.error("Please provide a valid bicycle brand and model.");
        return;
      }

      const stock = Number(form.stock);

      const bicycle: Bicycle = {
        id: `BICYCLE-${timestamp}`,
        slug: `${baseSlug}-${timestamp}`,

        listingType: form.listingType,

        brand: form.brand.trim(),
        model: form.model.trim(),
        variant: form.variant.trim() || undefined,
        title,
        bicycleType: form.bicycleType,

        manufacturingYear: Number(form.manufacturingYear),

        frameSize: form.frameSize.trim(),
        frameMaterial: form.frameMaterial,

        wheelSize: Number(form.wheelSize),
        gearCount: Number(form.gearCount),
        brakeType: form.brakeType,
        suspension: form.suspension,

        isElectric,
        motorPowerKW: isElectric ? Number(form.motorPowerKW) : undefined,
        batteryCapacityWh: isElectric
          ? Number(form.batteryCapacityWh)
          : undefined,
        rangeKm: isElectric ? Number(form.rangeKm) : undefined,

        condition: form.listingType === "new" ? "New" : form.condition,

        ownership:
          form.listingType === "used" ? Number(form.ownership) : undefined,

        price: Number(form.price),
        negotiable: form.negotiable,
        stock,

        description: form.description.trim(),

        features: form.features
          .split(",")
          .map((feature) => feature.trim())
          .filter(Boolean),

        images: [...form.images],

        location: [
          form.area.trim(),
          form.city.trim(),
          form.district.trim(),
        ].join(", "),

        address: form.address.trim() || undefined,

        locationDetails: {
          district: form.district.trim(),
          city: form.city.trim(),
          area: form.area.trim(),
        },

        sellerType: seller.sellerType,
        sellerId: seller.sellerId,
        sellerName: seller.sellerName,

        sellerVerified: false,
        sellerVerificationStatus: "pending",

        phone: seller.phone,

        contactPrivacy: {
          showPhone: form.showPhone,
          showWhatsApp: form.showWhatsApp,
        },

        status: stock > 0 ? "available" : "out-of-stock",
        listingStatus: "pending",

        createdAt: now,
        updatedAt: now,
      };

      const result = addBicycle(bicycle);

      if (!result.success) {
        toast.error(result.message || "Unable to submit bicycle listing.");
        return;
      }

      toast.success("Bicycle listing submitted for admin review.");

      const destination =
        seller.sellerType === "individual"
          ? "/account/my-bicycle-listings"
          : "/dealer/dashboard/bicycles";

      navigate(destination, { replace: true });
    } catch {
      toast.error("Something went wrong while submitting your listing.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!canSell) {
    const accessMessage = isDealer
      ? "Your dealer or showroom account must complete registration, receive approval and remain active before creating bicycle listings."
      : isCustomer
        ? "An active customer account can publish used bicycle listings. New bicycle listings require an eligible authorized dealer or registered showroom."
        : "Please log in with an eligible customer, authorized dealer or registered showroom account to create a bicycle listing.";

    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className={sectionClass}>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
            <Lock size={26} />
          </div>

          <h1 className="mt-5 text-center text-2xl font-bold text-gray-900 dark:text-white">
            Bicycle Listing Access Required
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-6 text-gray-500 dark:text-gray-400">
            {accessMessage}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              Go Back
            </button>

            {!isDealer && !isCustomer && (
              <button
                type="button"
                onClick={() =>
                  navigate("/customer/login", {
                    state: {
                      from: "/sell-bicycle",
                      accountType: "customer",
                    },
                  })
                }
                className="rounded-xl bg-lime-400 px-5 py-3 text-sm font-semibold text-gray-950 hover:bg-lime-300"
              >
                Customer Login
              </button>
            )}

            {isDealer && (
              <button
                type="button"
                onClick={() => navigate("/dealer/dashboard")}
                className="rounded-xl bg-lime-400 px-5 py-3 text-sm font-semibold text-gray-950 hover:bg-lime-300"
              >
                Dealer Dashboard
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 dark:bg-gray-950 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
        >
          <ChevronLeft size={18} />
          Back
        </button>

        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-100 text-lime-800 dark:bg-lime-400/10 dark:text-lime-300">
              <Bike size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                Sell Your Bicycle
              </h1>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Create a bicycle listing on AutoNest.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 01 — Listing Type */}
          <section className={sectionClass}>
            <SectionTitle
              number="01"
              title="Listing Type"
              description="Choose whether you are listing a new or used bicycle."
            />

            <div className="grid gap-3 sm:grid-cols-2">
              {allowedListingTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => changeListingType(type)}
                  className={`rounded-xl border p-4 text-left transition ${
                    form.listingType === type
                      ? "border-lime-500 bg-lime-50 ring-2 ring-lime-100 dark:bg-lime-400/10 dark:ring-lime-400/10"
                      : "border-gray-200 hover:border-gray-300 dark:border-gray-700"
                  }`}
                >
                  <span className="font-semibold capitalize text-gray-900 dark:text-white">
                    {type} Bicycle
                  </span>

                  <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
                    {type === "new"
                      ? "Brand new bicycle inventory"
                      : "Pre-owned bicycle listing"}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* 02 — Bicycle Information */}
          <section className={sectionClass}>
            <SectionTitle
              number="02"
              title="Bicycle Information"
              description="Enter the basic details of your bicycle."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Brand" required>
                <input
                  className={inputClass}
                  maxLength={60}
                  placeholder="e.g. Trek"
                  value={form.brand}
                  onChange={(event) => updateField("brand", event.target.value)}
                />
              </Field>

              <Field label="Model" required>
                <input
                  className={inputClass}
                  maxLength={80}
                  placeholder="e.g. Marlin 5"
                  value={form.model}
                  onChange={(event) => updateField("model", event.target.value)}
                />
              </Field>

              <Field label="Variant">
                <input
                  className={inputClass}
                  maxLength={80}
                  placeholder="e.g. Gen 3 / Standard"
                  value={form.variant}
                  onChange={(event) =>
                    updateField("variant", event.target.value)
                  }
                />
              </Field>

              <Field label="Manufacturing Year" required>
                <input
                  type="number"
                  min="1950"
                  max={currentYear + 1}
                  step="1"
                  className={inputClass}
                  value={form.manufacturingYear}
                  onChange={(event) =>
                    updateField("manufacturingYear", event.target.value)
                  }
                />
              </Field>

              <Field label="Bicycle Type" required>
                <select
                  className={inputClass}
                  value={form.bicycleType}
                  onChange={(event) =>
                    updateField(
                      "bicycleType",
                      event.target.value as BicycleType,
                    )
                  }
                >
                  {BICYCLE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Frame Size" required>
                <input
                  className={inputClass}
                  maxLength={40}
                  placeholder="e.g. 17 inch / Medium"
                  value={form.frameSize}
                  onChange={(event) =>
                    updateField("frameSize", event.target.value)
                  }
                />
              </Field>

              {form.listingType === "used" && (
                <>
                  <Field label="Condition" required>
                    <select
                      className={inputClass}
                      value={form.condition}
                      onChange={(event) =>
                        updateField(
                          "condition",
                          event.target.value as BicycleCondition,
                        )
                      }
                    >
                      <option value="Excellent">Excellent</option>
                      <option value="Good">Good</option>
                      <option value="Fair">Fair</option>
                    </select>
                  </Field>

                  <Field label="Ownership" required>
                    <select
                      className={inputClass}
                      value={form.ownership}
                      onChange={(event) =>
                        updateField("ownership", event.target.value)
                      }
                    >
                      <option value="1">1st Owner</option>
                      <option value="2">2nd Owner</option>
                      <option value="3">3rd Owner</option>
                      <option value="4">4th Owner or More</option>
                    </select>
                  </Field>
                </>
              )}
            </div>
          </section>

          {/* 03 — Technical Specifications */}
          <section className={sectionClass}>
            <SectionTitle
              number="03"
              title="Technical Specifications"
              description="Provide the bicycle frame, wheel, gear and braking specifications."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Frame Material" required>
                <select
                  className={inputClass}
                  value={form.frameMaterial}
                  onChange={(event) =>
                    updateField(
                      "frameMaterial",
                      event.target.value as BicycleFrameMaterial,
                    )
                  }
                >
                  {FRAME_MATERIALS.map((material) => (
                    <option key={material} value={material}>
                      {material}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Wheel Size (Inches)" required>
                <select
                  className={inputClass}
                  value={form.wheelSize}
                  onChange={(event) =>
                    updateField("wheelSize", event.target.value)
                  }
                >
                  {WHEEL_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}"
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Gear Count" required>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  className={inputClass}
                  placeholder="e.g. 21"
                  value={form.gearCount}
                  onChange={(event) =>
                    updateField("gearCount", event.target.value)
                  }
                />
              </Field>

              <Field label="Brake Type" required>
                <select
                  className={inputClass}
                  value={form.brakeType}
                  onChange={(event) =>
                    updateField(
                      "brakeType",
                      event.target.value as BicycleBrakeType,
                    )
                  }
                >
                  {BRAKE_TYPES.map((brake) => (
                    <option key={brake} value={brake}>
                      {brake}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Suspension" required>
                <select
                  className={inputClass}
                  value={form.suspension}
                  onChange={(event) =>
                    updateField(
                      "suspension",
                      event.target.value as BicycleSuspension,
                    )
                  }
                >
                  {SUSPENSION_TYPES.map((suspension) => (
                    <option key={suspension} value={suspension}>
                      {suspension}
                    </option>
                  ))}
                </select>
              </Field>

              {isElectric && (
                <>
                  <Field label="Motor Power (KW)" required>
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      className={inputClass}
                      value={form.motorPowerKW}
                      onChange={(event) =>
                        updateField("motorPowerKW", event.target.value)
                      }
                    />
                  </Field>

                  <Field label="Battery Capacity (Wh)" required>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      className={inputClass}
                      value={form.batteryCapacityWh}
                      onChange={(event) =>
                        updateField("batteryCapacityWh", event.target.value)
                      }
                    />
                  </Field>

                  <Field label="Estimated Range (KM)" required>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      className={inputClass}
                      value={form.rangeKm}
                      onChange={(event) =>
                        updateField("rangeKm", event.target.value)
                      }
                    />
                  </Field>
                </>
              )}
            </div>

            {isElectric && (
              <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-800 dark:bg-blue-400/10 dark:text-blue-200">
                Electric bicycle range is an estimate and may vary depending on
                rider weight, terrain, speed and battery condition.
              </p>
            )}
          </section>

          {/* 04 — Price & Inventory */}
          <section className={sectionClass}>
            <SectionTitle
              number="04"
              title="Price & Inventory"
              description="Set your asking price and available stock."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Price (BDT)" required>
                <input
                  type="number"
                  min="1"
                  step="1"
                  className={inputClass}
                  placeholder="e.g. 35000"
                  value={form.price}
                  onChange={(event) => updateField("price", event.target.value)}
                />
              </Field>

              <Field label="Stock Quantity" required>
                <input
                  type="number"
                  min="0"
                  step="1"
                  className={inputClass}
                  value={form.stock}
                  onChange={(event) => updateField("stock", event.target.value)}
                />
              </Field>

              <label className="flex items-center gap-3 sm:col-span-2">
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
            </div>
          </section>

          {/* 05 — Description & Features */}
          <section className={sectionClass}>
            <SectionTitle
              number="05"
              title="Description & Features"
              description="Help buyers understand the bicycle."
            />

            <Field label="Description" required>
              <textarea
                rows={5}
                maxLength={MAX_DESCRIPTION_LENGTH}
                className={inputClass}
                placeholder="Describe the bicycle, its condition and important details..."
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {form.description.length}/{MAX_DESCRIPTION_LENGTH}
              </p>
            </Field>

            <div className="mt-5">
              <Field label="Features">
                <input
                  className={inputClass}
                  placeholder="Lightweight Frame, Front Suspension, LED Light (comma separated)"
                  value={form.features}
                  onChange={(event) =>
                    updateField("features", event.target.value)
                  }
                />

                <p className="mt-1 text-xs text-gray-400">
                  Separate features with commas. Each feature can contain up to{" "}
                  {MAX_FEATURE_LENGTH} characters.
                </p>
              </Field>
            </div>
          </section>

          {/* 06 — Images */}
          <section className={sectionClass}>
            <SectionTitle
              number="06"
              title="Bicycle Images"
              description={`Add image URLs. You can add up to ${MAX_IMAGES} images.`}
            />

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                className={inputClass}
                maxLength={2048}
                placeholder="https://example.com/bicycle.jpg"
                value={imageInput}
                onChange={(event) => setImageInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addImage();
                  }
                }}
              />

              <button
                type="button"
                onClick={addImage}
                disabled={form.images.length >= MAX_IMAGES}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-700 dark:hover:bg-gray-600"
              >
                <Upload size={17} />
                Add Image
              </button>
            </div>

            <p className="mt-2 text-xs text-gray-400">
              {form.images.length}/{MAX_IMAGES} images added.
            </p>

            {form.images.length > 0 ? (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {form.images.map((image) => (
                  <div
                    key={image}
                    className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700"
                  >
                    <img
                      src={image}
                      alt="Bicycle listing"
                      loading="lazy"
                      className="h-32 w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.style.opacity = "0.3";
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(image)}
                      aria-label="Remove image"
                      className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-gray-300 px-4 py-8 text-center dark:border-gray-700">
                <Camera size={26} className="text-gray-400" />

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  No images added yet.
                </p>
              </div>
            )}
          </section>

          {/* 07 — Location */}
          <section className={sectionClass}>
            <SectionTitle
              number="07"
              title="Location"
              description="Provide the bicycle's location in Bangladesh."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="District" required>
                <input
                  className={inputClass}
                  maxLength={80}
                  placeholder="e.g. Dhaka"
                  value={form.district}
                  onChange={(event) =>
                    updateField("district", event.target.value)
                  }
                />
              </Field>

              <Field label="City / Upazila" required>
                <input
                  className={inputClass}
                  maxLength={80}
                  placeholder="e.g. Dhanmondi"
                  value={form.city}
                  onChange={(event) => updateField("city", event.target.value)}
                />
              </Field>

              <Field label="Area" required>
                <input
                  className={inputClass}
                  maxLength={100}
                  placeholder="e.g. Road 27"
                  value={form.area}
                  onChange={(event) => updateField("area", event.target.value)}
                />
              </Field>

              <Field label="Full Address">
                <input
                  className={inputClass}
                  maxLength={250}
                  placeholder="Optional address"
                  value={form.address}
                  onChange={(event) =>
                    updateField("address", event.target.value)
                  }
                />
              </Field>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue-800 dark:bg-blue-400/10 dark:text-blue-200">
              <MapPin size={17} className="mt-0.5 shrink-0" />
              Your district, city and area help buyers find bicycles near them.
            </div>
          </section>

          {/* 08 — Contact Privacy */}
          <section className={sectionClass}>
            <SectionTitle
              number="08"
              title="Contact Privacy"
              description="You control which contact details are visible to buyers."
            />

            <div className="space-y-4">
              <label className="flex items-center justify-between gap-4">
                <span>
                  <span className="block text-sm font-medium text-gray-800 dark:text-gray-200">
                    Show Phone Number
                  </span>

                  <span className="text-xs text-gray-500">
                    Allow buyers to see your phone number.
                  </span>
                </span>

                <input
                  type="checkbox"
                  checked={form.showPhone}
                  onChange={(event) =>
                    updateField("showPhone", event.target.checked)
                  }
                  className="h-4 w-4 rounded border-gray-300 text-lime-600 focus:ring-lime-500"
                />
              </label>

              <div className="border-t border-gray-100 dark:border-gray-800" />

              <label className="flex items-center justify-between gap-4">
                <span>
                  <span className="block text-sm font-medium text-gray-800 dark:text-gray-200">
                    Show WhatsApp Contact
                  </span>

                  <span className="text-xs text-gray-500">
                    Allow buyers to contact you through WhatsApp.
                  </span>
                </span>

                <input
                  type="checkbox"
                  checked={form.showWhatsApp}
                  onChange={(event) =>
                    updateField("showWhatsApp", event.target.checked)
                  }
                  className="h-4 w-4 rounded border-gray-300 text-lime-600 focus:ring-lime-500"
                />
              </label>
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-400/10 dark:text-amber-200">
              <ShieldCheck size={18} className="mt-0.5 shrink-0" />
              Contact information is hidden by default. Public contact
              visibility is also subject to seller verification and listing
              privacy rules.
            </div>
          </section>

          {/* Admin Review */}
          <section className="rounded-2xl border border-lime-200 bg-lime-50 p-5 dark:border-lime-400/20 dark:bg-lime-400/5">
            <div className="flex items-start gap-3">
              <Info
                size={20}
                className="mt-0.5 shrink-0 text-lime-800 dark:text-lime-300"
              />

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Admin Review Required
                </h3>

                <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-300">
                  Your listing will be submitted for review. It will not appear
                  in the public marketplace until it has been approved and
                  activated.
                </p>
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate(-1)}
              disabled={submitting}
              className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime-400 px-7 py-3 text-sm font-bold text-gray-950 transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CheckCircle2 size={18} />
              {submitting ? "Submitting..." : "Submit Bicycle Listing"}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-xs text-gray-400">
          AutoNest Bicycle Marketplace
        </p>
      </div>
    </div>
  );
}
