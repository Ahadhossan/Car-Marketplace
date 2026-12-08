import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Tag,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Percent,
  Gift,
  ToggleLeft,
  ToggleRight,
  CarFront,
  Clock,
  CheckCircle2,
  AlertCircle,
  TicketPercent,
  Banknote,
  ArrowRight,
  Store,
  Image as ImageIcon,
} from "lucide-react";
import toast from "react-hot-toast";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../../store/newCarStore";
import { useUsedCarStore } from "../../../../store/usedCarStore";
import { usePromotionStore } from "../../../../store/promotionStore";

import type {
  Promotion,
  PromotionType,
  DiscountType,
  PromotionCategory,
  PromotionCarType,
} from "../../../../store/promotionStore";

interface PromotionFormData {
  category: PromotionCategory;
  carType: PromotionCarType;
  selectedCarId: string;

  title: string;
  description: string;
  type: PromotionType;

  discountType: DiscountType;
  discountValue: string;

  originalPrice: string;
  offerPrice: string;

  carName: string;
  carId: string;
  carSlug: string;
  carPrice: string;
  imageUrl: string;

  startDate: string;
  endDate: string;
}

interface CarOption {
  id: string;
  slug: string;
  title: string;
  price: number;
  imageUrl: string;
  carType: PromotionCarType;
}

const getTodayDate = () => {
  const today = new Date();

  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

const initialFormData: PromotionFormData = {
  category: "car-specific",
  carType: "new",
  selectedCarId: "",

  title: "",
  description: "",
  type: "discount",

  discountType: "percentage",
  discountValue: "",

  originalPrice: "",
  offerPrice: "",

  carName: "",
  carId: "",
  carSlug: "",
  carPrice: "",
  imageUrl: "",

  startDate: getTodayDate(),
  endDate: "",
};

const offerTypes: { value: PromotionType; label: string }[] = [
  { value: "discount", label: "Discount Offer" },
  { value: "special-price", label: "Special Price" },
  { value: "emi", label: "EMI Offer" },
  { value: "free-accessories", label: "Free Accessories" },
  { value: "exchange", label: "Exchange Offer" },
  { value: "other", label: "Other Offer" },
];

const formatPrice = (price?: number) => {
  if (price === undefined || Number.isNaN(price)) return "—";
  return `৳ ${price.toLocaleString("en-BD")}`;
};

const formatDate = (date: string) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getOfferDateStatus = (promotion: Promotion) => {
  const today = getTodayDate();

  if (promotion.endDate < today) return "Expired";
  if (promotion.startDate > today) return "Scheduled";

  return "Running";
};

const getDiscountLabel = (promotion: Promotion) => {
  if (promotion.type !== "discount") return null;

  const value = promotion.discountValue ?? promotion.discountPercentage;

  if (value === undefined) return null;

  const discountType =
    promotion.discountType ??
    (promotion.discountPercentage !== undefined ? "percentage" : "amount");

  return discountType === "percentage"
    ? `${value}% OFF`
    : `${formatPrice(value)} OFF`;
};

export default function OffersPromotionsPage() {
  const navigate = useNavigate();

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  // Read live inventory from Zustand stores.
  const newCars = useNewCarStore((state) => state.cars);
  const usedCars = useUsedCarStore((state) => state.cars);

  const promotions = usePromotionStore((state) => state.promotions);
  const addPromotion = usePromotionStore((state) => state.addPromotion);
  const updatePromotion = usePromotionStore((state) => state.updatePromotion);
  const deletePromotion = usePromotionStore((state) => state.deletePromotion);
  const togglePromotionStatus = usePromotionStore(
    (state) => state.togglePromotionStatus,
  );

  const [showForm, setShowForm] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(
    null,
  );

  const [formData, setFormData] = useState<PromotionFormData>(initialFormData);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Dealer's own New Cars from newCarStore.
  const dealerNewCars = useMemo<CarOption[]>(() => {
    if (!currentDealer) return [];

    return newCars
      .filter(
        (car) =>
          car.dealerId === currentDealer.id &&
          car.status === "available" &&
          (car.stock ?? 0) > 0,
      )
      .map((car) => ({
        id: car.id,
        slug: car.slug,
        title: car.title,
        price: car.price,
        imageUrl: car.images?.[0] ?? "",
        carType: "new",
      }));
  }, [newCars, currentDealer]);

  // Dealer's own Used Cars from usedCarStore.
  const dealerUsedCars = useMemo<CarOption[]>(() => {
    if (!currentDealer) return [];

    return usedCars
      .filter(
        (car) =>
          car.sellerId === currentDealer.id &&
          car.sellerType === "dealer" &&
          car.status === "available",
      )
      .map((car) => ({
        id: car.id,
        slug: car.slug,
        title: car.title,
        price: car.price,
        imageUrl: car.images?.[0] ?? "",
        carType: "used",
      }));
  }, [usedCars, currentDealer]);

  const availableCars =
    formData.carType === "new" ? dealerNewCars : dealerUsedCars;

  const dealerPromotions = useMemo(() => {
    if (!currentDealer) return [];

    return promotions
      .filter((promotion) => promotion.dealerId === currentDealer.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [promotions, currentDealer]);

  const filteredPromotions = useMemo(() => {
    return dealerPromotions.filter((promotion) => {
      const keyword = searchTerm.toLowerCase();

      const matchesSearch =
        promotion.title.toLowerCase().includes(keyword) ||
        promotion.description.toLowerCase().includes(keyword) ||
        (promotion.carName ?? "").toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "all" || promotion.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [dealerPromotions, searchTerm, statusFilter]);

  const activeCount = dealerPromotions.filter(
    (promotion) =>
      promotion.status === "active" &&
      getOfferDateStatus(promotion) === "Running",
  ).length;

  const scheduledCount = dealerPromotions.filter(
    (promotion) =>
      promotion.status === "active" &&
      getOfferDateStatus(promotion) === "Scheduled",
  ).length;

  const expiredCount = dealerPromotions.filter(
    (promotion) => getOfferDateStatus(promotion) === "Expired",
  ).length;

  const resetForm = () => {
    setFormData({
      ...initialFormData,
      startDate: getTodayDate(),
    });
  };

  const openCreateForm = () => {
    setEditingPromotion(null);
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (promotion: Promotion) => {
    const category: PromotionCategory =
      promotion.category ??
      (promotion.carId || promotion.carSlug ? "car-specific" : "general");

    const carType: PromotionCarType = promotion.carType ?? "new";

    setEditingPromotion(promotion);

    setFormData({
      category,
      carType,
      selectedCarId: promotion.carId ?? "",

      title: promotion.title,
      description: promotion.description,
      type: promotion.type,

      discountType:
        promotion.discountType ??
        (promotion.discountPercentage !== undefined ? "percentage" : "amount"),

      discountValue:
        promotion.discountValue?.toString() ??
        promotion.discountPercentage?.toString() ??
        "",

      originalPrice: promotion.originalPrice?.toString() ?? "",
      offerPrice: promotion.offerPrice?.toString() ?? "",

      carName: promotion.carName ?? "",
      carId: promotion.carId ?? "",
      carSlug: promotion.carSlug ?? "",
      carPrice: promotion.carPrice?.toString() ?? "",
      imageUrl: promotion.imageUrl ?? "",

      startDate: promotion.startDate,
      endDate: promotion.endDate,
    });

    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingPromotion(null);
    resetForm();
  };

  const handleCategoryChange = (category: PromotionCategory) => {
    setFormData((previous) => ({
      ...previous,
      category,

      selectedCarId: "",
      carId: "",
      carName: "",
      carSlug: "",
      carPrice: "",
      imageUrl: "",

      originalPrice: "",
      offerPrice: "",
    }));
  };

  const handleCarTypeChange = (carType: PromotionCarType) => {
    setFormData((previous) => ({
      ...previous,
      carType,

      selectedCarId: "",
      carId: "",
      carName: "",
      carSlug: "",
      carPrice: "",
      imageUrl: "",

      originalPrice: "",
      offerPrice: "",
    }));
  };

  const handleCarSelection = (carId: string) => {
    const selectedCar = availableCars.find((car) => car.id === carId);

    if (!selectedCar) {
      setFormData((previous) => ({
        ...previous,
        selectedCarId: "",
        carId: "",
        carName: "",
        carSlug: "",
        carPrice: "",
        imageUrl: "",
        originalPrice: "",
      }));

      return;
    }

    setFormData((previous) => ({
      ...previous,
      selectedCarId: selectedCar.id,

      carId: selectedCar.id,
      carName: selectedCar.title,
      carSlug: selectedCar.slug,
      carPrice: selectedCar.price.toString(),
      imageUrl: selectedCar.imageUrl,

      originalPrice:
        previous.type === "special-price"
          ? selectedCar.price.toString()
          : previous.originalPrice,
    }));
  };

  const handleTypeChange = (type: PromotionType) => {
    setFormData((previous) => ({
      ...previous,
      type,

      discountType: "percentage",
      discountValue: "",

      originalPrice:
        type === "special-price" && previous.category === "car-specific"
          ? previous.carPrice
          : "",

      offerPrice: "",
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!currentDealer) {
      toast.error("Dealer account not found.");
      return;
    }

    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error("Please enter the offer title and description.");
      return;
    }

    if (!formData.startDate || !formData.endDate) {
      toast.error("Please select the offer validity dates.");
      return;
    }

    if (formData.endDate < formData.startDate) {
      toast.error("End date cannot be earlier than start date.");
      return;
    }

    let selectedCar: CarOption | undefined;

    if (formData.category === "car-specific") {
      selectedCar = availableCars.find(
        (car) => car.id === formData.selectedCarId,
      );

      if (!selectedCar) {
        toast.error("Please select a car for this promotion.");
        return;
      }
    }

    const discountValue = formData.discountValue
      ? Number(formData.discountValue)
      : undefined;

    const originalPrice = formData.originalPrice
      ? Number(formData.originalPrice)
      : undefined;

    const offerPrice = formData.offerPrice
      ? Number(formData.offerPrice)
      : undefined;

    if (formData.type === "discount") {
      if (
        discountValue === undefined ||
        !Number.isFinite(discountValue) ||
        discountValue <= 0
      ) {
        toast.error("Please enter a valid discount value.");
        return;
      }

      if (formData.discountType === "percentage" && discountValue > 100) {
        toast.error("Percentage discount cannot exceed 100%.");
        return;
      }
    }

    if (formData.type === "special-price") {
      if (
        originalPrice === undefined ||
        offerPrice === undefined ||
        !Number.isFinite(originalPrice) ||
        !Number.isFinite(offerPrice) ||
        originalPrice <= 0 ||
        offerPrice <= 0
      ) {
        toast.error("Please enter valid original and offer prices.");
        return;
      }

      if (offerPrice > originalPrice) {
        toast.error("Offer price cannot be greater than original price.");
        return;
      }
    }

    if (
      formData.category === "car-specific" &&
      selectedCar &&
      formData.type === "special-price" &&
      originalPrice !== selectedCar.price
    ) {
      toast.error("Original price must match the selected car's price.");
      return;
    }

    const promotionData = {
      category: formData.category,

      title: formData.title.trim(),
      description: formData.description.trim(),
      type: formData.type,

      discountType:
        formData.type === "discount" ? formData.discountType : undefined,

      discountValue: formData.type === "discount" ? discountValue : undefined,

      discountPercentage:
        formData.type === "discount" && formData.discountType === "percentage"
          ? discountValue
          : undefined,

      originalPrice:
        formData.type === "special-price" ? originalPrice : undefined,

      offerPrice: formData.type === "special-price" ? offerPrice : undefined,

      carType:
        formData.category === "car-specific" ? formData.carType : undefined,

      carId: selectedCar?.id,
      carName: selectedCar?.title,
      carSlug: selectedCar?.slug,
      carPrice: selectedCar?.price,
      imageUrl:
        formData.category === "car-specific"
          ? selectedCar?.imageUrl || undefined
          : formData.imageUrl.trim() || undefined,

      startDate: formData.startDate,
      endDate: formData.endDate,
    };

    if (editingPromotion) {
      updatePromotion(editingPromotion.id, promotionData);
      toast.success("Offer updated successfully.");
    } else {
      addPromotion({
        ...promotionData,
        dealerId: currentDealer.id,
        dealerName: currentDealer.businessName,
        status: "active",
      });

      toast.success("New offer created successfully.");
    }

    closeForm();
  };

  const handleDelete = (promotion: Promotion) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${promotion.title}"?`,
    );

    if (!confirmed) return;

    deletePromotion(promotion.id);
    toast.success("Offer deleted successfully.");
  };

  if (!currentDealer) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-3 h-10 w-10 text-amber-500" />

          <h2 className="text-lg font-semibold text-[var(--text)]">
            Dealer account not found
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Please login with your dealer account to manage promotions.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
              <Tag size={21} />
            </div>

            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Marketing Center
            </span>
          </div>

          <h1 className="text-2xl font-bold text-[var(--text)]">
            Offers & Promotions
          </h1>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Create and manage special offers for your customers.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
        >
          <Plus size={18} />
          Create New Offer
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Offers",
            value: dealerPromotions.length,
            description: "All created promotions",
            icon: Tag,
            color: "text-[var(--accent)]",
          },
          {
            label: "Running Offers",
            value: activeCount,
            description: "Currently available",
            icon: CheckCircle2,
            color: "text-emerald-500",
          },
          {
            label: "Scheduled",
            value: scheduledCount,
            description: "Starting in the future",
            icon: CalendarDays,
            color: "text-blue-500",
          },
          {
            label: "Expired",
            value: expiredCount,
            description: "Past validity date",
            icon: Clock,
            color: "text-rose-500",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--muted)]">{stat.label}</p>
                <Icon className={stat.color} size={20} />
              </div>

              <p className="mt-3 text-3xl font-bold text-[var(--text)]">
                {stat.value}
              </p>

              <p className="mt-1 text-xs text-[var(--muted)]">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[var(--text)]">
                {editingPromotion ? "Edit Promotion" : "Create New Promotion"}
              </h2>

              <p className="mt-1 text-xs text-[var(--muted)]">
                Choose a promotion category and configure your offer.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-5">
            {/* Promotion Category */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-[var(--text)]">
                Promotion Category *
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleCategoryChange("car-specific")}
                  className={`rounded-xl border p-4 text-left transition ${
                    formData.category === "car-specific"
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--border)] bg-[var(--surface-secondary)] hover:border-[var(--accent)]"
                  }`}
                >
                  <CarFront
                    size={23}
                    className={
                      formData.category === "car-specific"
                        ? "text-[var(--accent)]"
                        : "text-[var(--muted)]"
                    }
                  />

                  <p className="mt-3 text-sm font-semibold text-[var(--text)]">
                    Car-specific Offer
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Create an offer for one of your listed cars.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleCategoryChange("general")}
                  className={`rounded-xl border p-4 text-left transition ${
                    formData.category === "general"
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--border)] bg-[var(--surface-secondary)] hover:border-[var(--accent)]"
                  }`}
                >
                  <Store
                    size={23}
                    className={
                      formData.category === "general"
                        ? "text-[var(--accent)]"
                        : "text-[var(--muted)]"
                    }
                  />

                  <p className="mt-3 text-sm font-semibold text-[var(--text)]">
                    General Offer
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Create a showroom-wide or seasonal promotion.
                  </p>
                </button>
              </div>
            </div>

            {/* Car Selection */}
            {formData.category === "car-specific" && (
              <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text)]">
                    Select Your Car
                  </h3>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Only your own available inventory is shown here.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--text)]">
                      Car Type *
                    </label>

                    <select
                      value={formData.carType}
                      onChange={(event) =>
                        handleCarTypeChange(
                          event.target.value as PromotionCarType,
                        )
                      }
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    >
                      <option value="new">New Cars</option>
                      <option value="used">Used Cars</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--text)]">
                      Select Car *
                    </label>

                    <select
                      required
                      value={formData.selectedCarId}
                      onChange={(event) =>
                        handleCarSelection(event.target.value)
                      }
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    >
                      <option value="">Choose a car</option>

                      {availableCars.map((car) => (
                        <option key={car.id} value={car.id}>
                          {car.title} — {formatPrice(car.price)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {availableCars.length === 0 && (
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-600">
                    No available {formData.carType} cars found in your
                    inventory.
                  </div>
                )}

                {formData.selectedCarId && (
                  <div className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:flex-row">
                    <div className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--surface-secondary)] sm:w-36">
                      {formData.imageUrl ? (
                        <img
                          src={formData.imageUrl}
                          alt={formData.carName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <CarFront size={30} className="text-[var(--muted)]" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[var(--accent)]/15 px-2.5 py-1 text-[10px] font-semibold text-[var(--accent)]">
                          {formData.carType === "new" ? "NEW CAR" : "USED CAR"}
                        </span>

                        <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-500">
                          Selected
                        </span>
                      </div>

                      <h4 className="mt-2 font-semibold text-[var(--text)]">
                        {formData.carName}
                      </h4>

                      <p className="mt-1 text-sm font-bold text-[var(--accent)]">
                        {formatPrice(Number(formData.carPrice))}
                      </p>

                      <p className="mt-1 break-all text-xs text-[var(--muted)]">
                        Slug: {formData.carSlug}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* General Offer Image */}
            {formData.category === "general" && (
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-[var(--text)]">
                  <ImageIcon size={16} />
                  Offer Image URL
                </label>

                <input
                  type="url"
                  value={formData.imageUrl}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      imageUrl: event.target.value,
                    })
                  }
                  placeholder="https://example.com/offer-image.jpg"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />

                <p className="text-xs text-[var(--muted)]">
                  Optional. Add a promotional banner or showroom offer image.
                </p>

                {formData.imageUrl && (
                  <img
                    src={formData.imageUrl}
                    alt="Offer preview"
                    className="h-40 w-full rounded-xl border border-[var(--border)] object-cover"
                  />
                )}
              </div>
            )}

            {/* Main Offer Fields */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Title */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-[var(--text)]">
                  Offer Title *
                </label>

                <input
                  required
                  value={formData.title}
                  onChange={(event) =>
                    setFormData({ ...formData, title: event.target.value })
                  }
                  placeholder="e.g. Eid Special Discount"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>

              {/* Offer Type */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-[var(--text)]">
                  Offer Type *
                </label>

                <select
                  value={formData.type}
                  onChange={(event) =>
                    handleTypeChange(event.target.value as PromotionType)
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                >
                  {offerTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Discount Fields */}
              {formData.type === "discount" && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--text)]">
                      Discount Type *
                    </label>

                    <select
                      value={formData.discountType}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          discountType: event.target.value as DiscountType,
                          discountValue: "",
                        })
                      }
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="amount">Fixed Amount (৳)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--text)]">
                      {formData.discountType === "percentage"
                        ? "Discount Percentage *"
                        : "Discount Amount (BDT) *"}
                    </label>

                    <div className="relative">
                      <input
                        required
                        type="number"
                        min="0.01"
                        max={
                          formData.discountType === "percentage"
                            ? 100
                            : undefined
                        }
                        step="any"
                        value={formData.discountValue}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            discountValue: event.target.value,
                          })
                        }
                        placeholder={
                          formData.discountType === "percentage"
                            ? "e.g. 10"
                            : "e.g. 50000"
                        }
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 pr-11 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                      />

                      {formData.discountType === "percentage" ? (
                        <Percent
                          size={17}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                        />
                      ) : (
                        <Banknote
                          size={17}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                        />
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* Special Price Fields */}
              {formData.type === "special-price" && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--text)]">
                      Original Price (BDT) *
                    </label>

                    <input
                      required
                      type="number"
                      min="1"
                      value={formData.originalPrice}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          originalPrice: event.target.value,
                        })
                      }
                      readOnly={formData.category === "car-specific"}
                      placeholder="e.g. 5500000"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)] read-only:cursor-not-allowed read-only:opacity-70"
                    />

                    {formData.category === "car-specific" && (
                      <p className="text-xs text-[var(--muted)]">
                        Automatically taken from the selected car.
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--text)]">
                      Offer Price (BDT) *
                    </label>

                    <input
                      required
                      type="number"
                      min="1"
                      value={formData.offerPrice}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          offerPrice: event.target.value,
                        })
                      }
                      placeholder="e.g. 5200000"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                </>
              )}

              {/* Description */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-[var(--text)]">
                  {formData.type === "emi"
                    ? "EMI Offer Details *"
                    : formData.type === "free-accessories"
                      ? "Free Accessories Details *"
                      : formData.type === "exchange"
                        ? "Exchange Offer Details *"
                        : formData.type === "other"
                          ? "Custom Offer Details *"
                          : "Description *"}
                </label>

                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      description: event.target.value,
                    })
                  }
                  placeholder={
                    formData.type === "emi"
                      ? "e.g. 30% down payment, 36 months installment, 8% interest..."
                      : formData.type === "free-accessories"
                        ? "e.g. Free floor mats, dash camera and car care kit..."
                        : formData.type === "exchange"
                          ? "Describe the exchange conditions and benefits..."
                          : "Describe your offer and its benefits..."
                  }
                  className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />

                <p className="text-xs text-[var(--muted)]">
                  Include the relevant terms, conditions and benefits of this
                  offer.
                </p>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-[var(--text)]">
                  Start Date *
                </label>

                <input
                  required
                  type="date"
                  min={getTodayDate()}
                  value={formData.startDate}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      startDate: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-[var(--text)]">
                  End Date *
                </label>

                <input
                  required
                  type="date"
                  min={formData.startDate || getTodayDate()}
                  value={formData.endDate}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      endDate: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-[var(--border)] pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-medium text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                {editingPromotion ? "Save Changes" : "Create Offer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          />

          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search offers..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-11 pr-4 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
        >
          <option value="all">All Offers</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Promotions List */}
      {filteredPromotions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-secondary)]">
            <Gift size={26} className="text-[var(--muted)]" />
          </div>

          <h3 className="text-lg font-semibold text-[var(--text)]">
            {dealerPromotions.length === 0
              ? "No Promotions Yet"
              : "No Matching Promotions"}
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">
            {dealerPromotions.length === 0
              ? "Create your first special offer to attract more customers to your showroom."
              : "Try changing your search keyword or status filter."}
          </p>

          {dealerPromotions.length === 0 && (
            <button
              type="button"
              onClick={openCreateForm}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
            >
              <Plus size={17} />
              Create Your First Offer
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filteredPromotions.map((promotion) => {
            const dateStatus = getOfferDateStatus(promotion);
            const discountLabel = getDiscountLabel(promotion);

            const category =
              promotion.category ??
              (promotion.carId || promotion.carSlug
                ? "car-specific"
                : "general");

            return (
              <div
                key={promotion.id}
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row">
                  <div className="flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--surface-secondary)] sm:w-28">
                    {promotion.imageUrl ? (
                      <img
                        src={promotion.imageUrl}
                        alt={promotion.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Gift size={30} className="text-[var(--muted)]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--accent)]/15 px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)]">
                        {offerTypes.find(
                          (type) => type.value === promotion.type,
                        )?.label ?? "Offer"}
                      </span>

                      <span className="rounded-full bg-blue-500/10 px-2.5 py-1 text-[11px] font-semibold text-blue-500">
                        {category === "car-specific"
                          ? `${promotion.carType === "used" ? "Used Car" : "New Car"} Offer`
                          : "General Offer"}
                      </span>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          promotion.status === "active"
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-gray-500/10 text-[var(--muted)]"
                        }`}
                      >
                        {promotion.status === "active" ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <h3 className="mt-3 truncate font-semibold text-[var(--text)]">
                      {promotion.title}
                    </h3>

                    <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">
                      {promotion.description}
                    </p>

                    {promotion.carName && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-[var(--muted)]">
                        <CarFront size={14} />
                        {promotion.carName}
                      </p>
                    )}

                    {discountLabel && (
                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-rose-500/10 px-2.5 py-1 text-sm font-bold text-rose-500">
                        <TicketPercent size={15} />
                        {discountLabel}
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t border-[var(--border)] px-5 py-4">
                  {promotion.type === "special-price" && (
                    <div className="mb-4 grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-[var(--muted)]">
                          Offer Price
                        </p>

                        <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                          {formatPrice(promotion.offerPrice)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[var(--muted)]">
                          Original Price
                        </p>

                        <p className="mt-1 text-sm font-medium text-[var(--muted)]">
                          {formatPrice(promotion.originalPrice)}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-[var(--muted)]">Valid From</p>
                      <p className="mt-1 text-sm text-[var(--text)]">
                        {formatDate(promotion.startDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[var(--muted)]">Valid Until</p>
                      <p className="mt-1 text-sm text-[var(--text)]">
                        {formatDate(promotion.endDate)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                    <span
                      className={`text-xs font-semibold ${
                        dateStatus === "Running"
                          ? "text-emerald-500"
                          : dateStatus === "Scheduled"
                            ? "text-blue-500"
                            : "text-rose-500"
                      }`}
                    >
                      {dateStatus}
                    </span>

                    <div className="flex flex-wrap items-center gap-1">
                      {promotion.carSlug &&
                        promotion.status === "active" &&
                        dateStatus === "Running" && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                promotion.carType === "used"
                                  ? `/cars/${encodeURIComponent(promotion.carSlug!)}`
                                  : `/new-cars/${encodeURIComponent(promotion.carSlug!)}/book`,
                              )
                            }
                            className="mr-1 inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
                          >
                            {promotion.carType === "used"
                              ? "View Car"
                              : "Book Now"}
                            <ArrowRight size={14} />
                          </button>
                        )}

                      <button
                        type="button"
                        onClick={() => {
                          togglePromotionStatus(promotion.id);

                          toast.success(
                            promotion.status === "active"
                              ? "Offer deactivated."
                              : "Offer activated.",
                          );
                        }}
                        title={
                          promotion.status === "active"
                            ? "Deactivate offer"
                            : "Activate offer"
                        }
                        className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
                      >
                        {promotion.status === "active" ? (
                          <ToggleRight size={20} className="text-emerald-500" />
                        ) : (
                          <ToggleLeft size={20} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditForm(promotion)}
                        title="Edit offer"
                        className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--accent)]"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(promotion)}
                        title="Delete offer"
                        className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
