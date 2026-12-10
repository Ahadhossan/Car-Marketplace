import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CarFront, ImagePlus, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useUsedCarStore } from "../../../store/usedCarStore";

import type {
  UsedCar,
  UsedCarCondition,
  UsedCarFuel,
  UsedCarTransmission,
} from "../../../types/usedCar";

const currentYear = new Date().getFullYear();

const inputClass =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]";

const labelClass = "mb-2 block text-sm font-medium text-[var(--text)]";

const districtsByDivision: Record<string, string[]> = {
  Dhaka: [
    "Dhaka",
    "Faridpur",
    "Gazipur",
    "Gopalganj",
    "Kishoreganj",
    "Madaripur",
    "Manikganj",
    "Munshiganj",
    "Narayanganj",
    "Narsingdi",
    "Rajbari",
    "Shariatpur",
    "Tangail",
  ],
  Chattogram: [
    "Bandarban",
    "Brahmanbaria",
    "Chandpur",
    "Chattogram",
    "Cumilla",
    "Cox's Bazar",
    "Feni",
    "Khagrachhari",
    "Lakshmipur",
    "Noakhali",
    "Rangamati",
  ],
  Rajshahi: [
    "Bogura",
    "Joypurhat",
    "Naogaon",
    "Natore",
    "Chapainawabganj",
    "Pabna",
    "Rajshahi",
    "Sirajganj",
  ],
  Khulna: [
    "Bagerhat",
    "Chuadanga",
    "Jashore",
    "Jhenaidah",
    "Khulna",
    "Kushtia",
    "Magura",
    "Meherpur",
    "Narail",
    "Satkhira",
  ],
  Barishal: [
    "Barguna",
    "Barishal",
    "Bhola",
    "Jhalokati",
    "Patuakhali",
    "Pirojpur",
  ],
  Sylhet: ["Habiganj", "Moulvibazar", "Sunamganj", "Sylhet"],
  Rangpur: [
    "Dinajpur",
    "Gaibandha",
    "Kurigram",
    "Lalmonirhat",
    "Nilphamari",
    "Panchagarh",
    "Rangpur",
    "Thakurgaon",
  ],
  Mymensingh: ["Jamalpur", "Mymensingh", "Netrokona", "Sherpur"],
};

const conditionOptions: UsedCarCondition[] = ["Excellent", "Good", "Fair"];

const fuelOptions: UsedCarFuel[] = [
  "Petrol",
  "Diesel",
  "Hybrid",
  "Electric",
  "CNG",
];

const transmissionOptions: UsedCarTransmission[] = ["Automatic", "Manual"];

const bodyTypes = [
  "Sedan",
  "SUV",
  "Hatchback",
  "Coupe",
  "Wagon",
  "MPV",
  "Pickup",
  "Other",
];

const registrationStatuses = ["Registered", "Not Registered", "Reconditioned"];

function CreateCarListingPage() {
  const navigate = useNavigate();

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const addCar = useUsedCarStore((state) => state.addCar);

  const [images, setImages] = useState<string[]>([""]);
  const [features, setFeatures] = useState<string[]>([]);
  const [featureInput, setFeatureInput] = useState("");

  const [form, setForm] = useState({
    brand: "",
    model: "",
    variant: "",
    manufacturingYear: "",
    registrationYear: "",
    price: "",
    negotiable: true,
    mileage: "",
    condition: "Good" as UsedCarCondition,
    fuel: "Petrol" as UsedCarFuel,
    transmission: "Automatic" as UsedCarTransmission,
    engineCC: "",
    bodyType: "Sedan",
    exteriorColor: "",
    interiorColor: "",
    description: "",
    division: "",
    district: "",
    city: "",
    area: "",
    address: "",
    ownership: "1",
    accidentHistory: false,
    registrationStatus: "Registered",
  });

  const updateField = (field: keyof typeof form, value: string | boolean) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateImage = (index: number, value: string) => {
    setImages((previous) =>
      previous.map((image, i) => (i === index ? value : image)),
    );
  };

  const addImageField = () => {
    if (images.length >= 5) {
      toast.error("You can add up to 5 images.");
      return;
    }

    setImages((previous) => [...previous, ""]);
  };

  const removeImageField = (index: number) => {
    setImages((previous) => previous.filter((_, i) => i !== index));
  };

  const addFeature = () => {
    const value = featureInput.trim();

    if (!value) return;

    if (features.some((item) => item.toLowerCase() === value.toLowerCase())) {
      toast.error("This feature is already added.");
      return;
    }

    setFeatures((previous) => [...previous, value]);
    setFeatureInput("");
  };

  const removeFeature = (feature: string) => {
    setFeatures((previous) => previous.filter((item) => item !== feature));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!currentCustomer) {
      toast.error("Please login to post your car.");
      navigate("/customer/login", {
        state: { from: "/sell-car/create" },
      });
      return;
    }

    const requiredFields = [
      form.brand,
      form.model,
      form.manufacturingYear,
      form.registrationYear,
      form.price,
      form.mileage,
      form.engineCC,
      form.exteriorColor,
      form.district,
      form.address,
    ];

    if (requiredFields.some((value) => !value.trim())) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const manufacturingYear = Number(form.manufacturingYear);
    const registrationYear = Number(form.registrationYear);
    const price = Number(form.price);
    const mileage = Number(form.mileage);
    const engineCC = Number(form.engineCC);
    const ownership = Number(form.ownership);

    if (
      !Number.isInteger(manufacturingYear) ||
      !Number.isInteger(registrationYear) ||
      manufacturingYear < 1980 ||
      manufacturingYear > currentYear ||
      registrationYear < manufacturingYear ||
      registrationYear > currentYear
    ) {
      toast.error("Please enter valid manufacturing and registration years.");
      return;
    }

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isFinite(mileage) ||
      mileage < 0 ||
      !Number.isFinite(engineCC) ||
      engineCC <= 0 ||
      !Number.isInteger(ownership) ||
      ownership < 1
    ) {
      toast.error("Please enter valid car specifications.");
      return;
    }

    const validImages = images.map((image) => image.trim()).filter(Boolean);

    if (validImages.length === 0) {
      toast.error("Please add at least one car image URL.");
      return;
    }

    const hasInvalidImage = validImages.some((image) => {
      try {
        const url = new URL(image);
        return !["http:", "https:"].includes(url.protocol);
      } catch {
        return true;
      }
    });

    if (hasInvalidImage) {
      toast.error("Please enter valid image URLs.");
      return;
    }

    const selectedDivision = Object.entries(districtsByDivision).find(
      ([, districts]) => districts.includes(form.district),
    )?.[0];

    if (!selectedDivision) {
      toast.error("Please select a valid Bangladesh district.");
      return;
    }

    const slug =
      `${form.brand}-${form.model}-${manufacturingYear}-${Date.now()}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const location = [form.city.trim(), form.district]
      .filter(Boolean)
      .join(", ");

    const newCar: UsedCar = {
      id: `used-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      slug,
      brand: form.brand.trim(),
      model: form.model.trim(),
      variant: form.variant.trim(),
      title: [
        manufacturingYear,
        form.brand.trim(),
        form.model.trim(),
        form.variant.trim(),
      ]
        .filter(Boolean)
        .join(" "),
      manufacturingYear,
      registrationYear,
      price,
      negotiable: form.negotiable,
      mileage,
      condition: form.condition,
      fuel: form.fuel,
      transmission: form.transmission,
      engineCC,
      bodyType: form.bodyType,
      exteriorColor: form.exteriorColor.trim(),
      interiorColor: form.interiorColor.trim(),
      description: form.description.trim(),
      features,
      images: validImages,
      location,
      address: form.address.trim(),
      locationDetails: {
        division: selectedDivision,
        district: form.district,
        city: form.city.trim() || undefined,
        area: form.area.trim() || undefined,
      },
      sellerType: "individual",
      sellerId: currentCustomer.id,
      sellerName: currentCustomer.fullName,
      sellerVerified: false,
      phone: currentCustomer.phone,
      ownership,
      accidentHistory: form.accidentHistory,
      registrationStatus: form.registrationStatus,
      status: "available",
      createdAt: new Date().toISOString(),
    };

    addCar(newCar);

    // Confirm the store accepted the listing before showing success.
    const savedCar = useUsedCarStore.getState().getCarById(newCar.id);

    if (!savedCar) {
      toast.error("Unable to create your listing. Please try again.");
      return;
    }

    toast.success("Your car listing has been created!");
    navigate("/account");
  };

  return (
    <div className="min-h-screen bg-[var(--background)] py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate("/sell-car")}
          className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--accent)]"
        >
          <ArrowLeft size={17} />
          Back to Sell Your Car
        </button>

        <div className="mb-8">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-foreground)]">
            <CarFront size={25} />
          </div>

          <h1 className="text-3xl font-bold text-[var(--text)]">
            Post Your Car
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Enter your car details and reach potential buyers across Bangladesh.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
            <h2 className="mb-6 text-xl font-semibold text-[var(--text)]">
              Basic Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Brand *</label>
                <input
                  className={inputClass}
                  placeholder="e.g. Toyota"
                  value={form.brand}
                  onChange={(e) => updateField("brand", e.target.value)}
                  required
                  maxLength={60}
                />
              </div>

              <div>
                <label className={labelClass}>Model *</label>
                <input
                  className={inputClass}
                  placeholder="e.g. Corolla Axio"
                  value={form.model}
                  onChange={(e) => updateField("model", e.target.value)}
                  required
                  maxLength={60}
                />
              </div>

              <div>
                <label className={labelClass}>Variant</label>
                <input
                  className={inputClass}
                  placeholder="e.g. G Package"
                  value={form.variant}
                  onChange={(e) => updateField("variant", e.target.value)}
                  maxLength={60}
                />
              </div>

              <div>
                <label className={labelClass}>Manufacturing Year *</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1980"
                  max={currentYear}
                  className={inputClass}
                  placeholder="e.g. 2018"
                  value={form.manufacturingYear}
                  onChange={(e) =>
                    updateField("manufacturingYear", e.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Registration Year *</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1980"
                  max={currentYear}
                  className={inputClass}
                  placeholder="e.g. 2019"
                  value={form.registrationYear}
                  onChange={(e) =>
                    updateField("registrationYear", e.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Body Type</label>
                <select
                  className={inputClass}
                  value={form.bodyType}
                  onChange={(e) => updateField("bodyType", e.target.value)}
                >
                  {bodyTypes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Pricing and Condition */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
            <h2 className="mb-6 text-xl font-semibold text-[var(--text)]">
              Price & Condition
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Selling Price (BDT) *</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  className={inputClass}
                  placeholder="e.g. 1850000"
                  value={form.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  required
                />
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Enter your asking price in Bangladeshi Taka (৳).
                </p>
              </div>

              <div>
                <label className={labelClass}>Mileage (KM) *</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  className={inputClass}
                  placeholder="e.g. 65000"
                  value={form.mileage}
                  onChange={(e) => updateField("mileage", e.target.value)}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Condition</label>
                <select
                  className={inputClass}
                  value={form.condition}
                  onChange={(e) =>
                    updateField("condition", e.target.value as UsedCarCondition)
                  }
                >
                  {conditionOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Previous Owners</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  className={inputClass}
                  value={form.ownership}
                  onChange={(e) => updateField("ownership", e.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="flex cursor-pointer items-center gap-3 text-sm text-[var(--text)]">
                  <input
                    type="checkbox"
                    checked={form.negotiable}
                    onChange={(e) =>
                      updateField("negotiable", e.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  Price is negotiable
                </label>
              </div>
            </div>
          </section>

          {/* Specifications */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
            <h2 className="mb-6 text-xl font-semibold text-[var(--text)]">
              Car Specifications
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Fuel Type</label>
                <select
                  className={inputClass}
                  value={form.fuel}
                  onChange={(e) =>
                    updateField("fuel", e.target.value as UsedCarFuel)
                  }
                >
                  {fuelOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Transmission</label>
                <select
                  className={inputClass}
                  value={form.transmission}
                  onChange={(e) =>
                    updateField(
                      "transmission",
                      e.target.value as UsedCarTransmission,
                    )
                  }
                >
                  {transmissionOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Engine Capacity (CC) *</label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  className={inputClass}
                  placeholder="e.g. 1500"
                  value={form.engineCC}
                  onChange={(e) => updateField("engineCC", e.target.value)}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Exterior Color *</label>
                <input
                  className={inputClass}
                  placeholder="e.g. Pearl White"
                  value={form.exteriorColor}
                  onChange={(e) => updateField("exteriorColor", e.target.value)}
                  required
                  maxLength={40}
                />
              </div>

              <div>
                <label className={labelClass}>Interior Color</label>
                <input
                  className={inputClass}
                  placeholder="e.g. Black"
                  value={form.interiorColor}
                  onChange={(e) => updateField("interiorColor", e.target.value)}
                  maxLength={40}
                />
              </div>

              <div>
                <label className={labelClass}>Registration Status</label>
                <select
                  className={inputClass}
                  value={form.registrationStatus}
                  onChange={(e) =>
                    updateField("registrationStatus", e.target.value)
                  }
                >
                  {registrationStatuses.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="flex cursor-pointer items-center gap-3 text-sm text-[var(--text)]">
                  <input
                    type="checkbox"
                    checked={form.accidentHistory}
                    onChange={(e) =>
                      updateField("accidentHistory", e.target.checked)
                    }
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  This car has accident history
                </label>
              </div>
            </div>
          </section>

          {/* Photos */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <ImagePlus className="text-[var(--accent)]" size={22} />
              <div>
                <h2 className="text-xl font-semibold text-[var(--text)]">
                  Car Photos
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  Add at least one publicly accessible image URL. Maximum 5
                  images.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {images.map((image, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="url"
                    className={inputClass}
                    placeholder="https://example.com/car-image.jpg"
                    value={image}
                    onChange={(e) => updateImage(index, e.target.value)}
                    aria-label={`Car image URL ${index + 1}`}
                  />

                  {images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeImageField(index)}
                      className="rounded-xl border border-[var(--border)] px-3 text-red-500 hover:bg-red-500/10"
                      aria-label={`Remove image ${index + 1}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {images.length < 5 && (
              <button
                type="button"
                onClick={addImageField}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)]"
              >
                <Plus size={17} />
                Add another image
              </button>
            )}
          </section>

          {/* Features and Description */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
            <h2 className="mb-6 text-xl font-semibold text-[var(--text)]">
              Features & Description
            </h2>

            <label className={labelClass}>Car Features</label>

            <div className="mb-4 flex gap-2">
              <input
                className={inputClass}
                placeholder="e.g. Sunroof, ABS, Reverse Camera"
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addFeature();
                  }
                }}
              />

              <button
                type="button"
                onClick={addFeature}
                aria-label="Add car feature"
                className="rounded-xl bg-[var(--accent)] px-4 text-[var(--accent-foreground)]"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="mb-6 flex flex-wrap gap-2">
              {features.map((feature) => (
                <span
                  key={feature}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--surface-secondary)] px-3 py-2 text-xs text-[var(--text)]"
                >
                  {feature}
                  <button
                    type="button"
                    onClick={() => removeFeature(feature)}
                    className="text-red-500"
                    aria-label={`Remove ${feature}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </span>
              ))}
            </div>

            <label className={labelClass}>Description</label>
            <textarea
              rows={5}
              maxLength={3000}
              className={inputClass}
              placeholder="Tell buyers about your car, its condition, maintenance history and other details..."
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
            />
            <p className="mt-1 text-right text-xs text-[var(--muted)]">
              {form.description.length}/3000
            </p>
          </section>

          {/* Bangladesh Location */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
            <h2 className="mb-2 text-xl font-semibold text-[var(--text)]">
              Car Location
            </h2>
            <p className="mb-6 text-sm text-[var(--muted)]">
              Select your vehicle's district and provide its more specific
              location.
            </p>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Division *</label>
                <select
                  className={inputClass}
                  value={form.division}
                  onChange={(e) => {
                    const division = e.target.value;
                    updateField("division", division);
                    updateField("district", "");
                  }}
                  required
                >
                  <option value="">Select division</option>
                  {Object.keys(districtsByDivision).map((division) => (
                    <option key={division} value={division}>
                      {division}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>District *</label>
                <select
                  className={inputClass}
                  value={form.district}
                  onChange={(e) => updateField("district", e.target.value)}
                  disabled={!form.division}
                  required
                >
                  <option value="">Select district</option>
                  {(districtsByDivision[form.division] || []).map(
                    (district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div>
                <label className={labelClass}>City / Municipality</label>
                <input
                  className={inputClass}
                  placeholder="e.g. Uttara, Dhaka"
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  maxLength={80}
                />
              </div>

              <div>
                <label className={labelClass}>Area / Locality</label>
                <input
                  className={inputClass}
                  placeholder="e.g. Sector 7"
                  value={form.area}
                  onChange={(e) => updateField("area", e.target.value)}
                  maxLength={80}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Full Address / Landmark *</label>
                <input
                  className={inputClass}
                  placeholder="Road, area or nearby landmark"
                  value={form.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  required
                  maxLength={200}
                />
              </div>
            </div>
          </section>

          {/* Seller Information */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
            <h2 className="mb-4 text-xl font-semibold text-[var(--text)]">
              Seller Information
            </h2>

            <p className="text-sm text-[var(--muted)]">
              Your listing will use the name and phone number saved in your
              AutoNest account.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[var(--muted)]">Seller Name</p>
                <p className="mt-1 font-medium text-[var(--text)]">
                  {currentCustomer?.fullName || "Not available"}
                </p>
              </div>

              <div>
                <p className="text-xs text-[var(--muted)]">Contact Number</p>
                <p className="mt-1 font-medium text-[var(--text)]">
                  {currentCustomer?.phone || "Not available"}
                </p>
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate("/sell-car")}
              className="rounded-xl border border-[var(--border)] px-7 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-[var(--accent)] px-8 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
            >
              Publish Car Listing
            </button>
          </div>

          <p className="text-center text-xs text-[var(--muted)]">
            Demo version: your listing is saved in this browser only.
          </p>
        </form>
      </div>
    </div>
  );
}

export default CreateCarListingPage;
