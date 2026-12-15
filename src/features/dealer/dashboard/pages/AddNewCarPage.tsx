import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Plus,
  CarFront,
  Search,
  Trash2,
  RotateCcw,
  Pencil,
  X,
  ImagePlus,
  ChevronDown,
  Package,
  AlertTriangle,
  MapPin,
} from "lucide-react";

import { useDealerAuthStore } from "../../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../../store/newCarStore";
import { useUsedCarStore } from "../../../../store/usedCarStore";

import type { NewCar } from "../../../../types/newCar";
import type { UsedCar } from "../../../../types/usedCar";

type ListingType = "new" | "used";
type ListingTab = "active" | "deleted";

type InventoryNavigationState = {
  editCarId?: string;
  listingType?: ListingType;
};

interface FormData {
  brand: string;
  model: string;
  variant: string;
  manufacturingYear: string;
  modelYear: string;
  registrationYear: string;
  price: string;
  fuel: string;
  transmission: string;
  engineCC: string;
  bodyType: string;
  exteriorColor: string;
  interiorColor: string;
  location: string;
  division: string;
  district: string;
  city: string;
  area: string;
  address: string;
  description: string;
  mileage: string;
  condition: string;
  negotiable: boolean;
  ownership: string;
  accidentHistory: boolean;
  registrationStatus: string;
  stock: string;
  warranty: string;
  images: string;
  features: string;
}

const currentYear = new Date().getFullYear();

const initialForm: FormData = {
  brand: "",
  model: "",
  variant: "",
  manufacturingYear: String(currentYear),
  modelYear: String(currentYear),
  registrationYear: String(currentYear),
  price: "",
  fuel: "Petrol",
  transmission: "Automatic",
  engineCC: "",
  bodyType: "Sedan",
  exteriorColor: "",
  interiorColor: "",
  location: "",
  division: "",
  district: "",
  city: "",
  area: "",
  address: "",
  description: "",
  mileage: "",
  condition: "Good",
  negotiable: true,
  ownership: "1",
  accidentHistory: false,
  registrationStatus: "Registered",
  stock: "1",
  warranty: "No Warranty",
  images: "",
  features: "",
};

const inputClass =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]";

const labelClass = "mb-2 block text-sm font-medium text-[var(--text)]";

const sectionClass =
  "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6";

const formatPrice = (price: number) => `৳ ${price.toLocaleString("en-BD")}`;

const createSlug = (brand: string, model: string, year: number) => {
  const slug = `${brand}-${model}-${year}`
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return slug || `car-${year}`;
};

const createUniqueId = (prefix: string, existingIds: string[]) => {
  const existing = new Set(existingIds);
  const timestamp = Date.now();

  let id = `${prefix}-${timestamp}`;
  let counter = 1;

  while (existing.has(id)) {
    id = `${prefix}-${timestamp}-${counter++}`;
  }

  return id;
};

const createUniqueSlug = (baseSlug: string, existingSlugs: string[]) => {
  const existing = new Set(existingSlugs);

  if (!existing.has(baseSlug)) return baseSlug;

  let counter = 2;

  while (existing.has(`${baseSlug}-${counter}`)) {
    counter++;
  }

  return `${baseSlug}-${counter}`;
};

const isValidImageUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const AddNewCarPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const newCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);
  const addNewCar = useNewCarStore((state) => state.addCar);
  const deleteNewCar = useNewCarStore((state) => state.deleteCar);
  const restoreNewCar = useNewCarStore((state) => state.restoreCar);
  const permanentlyDeleteNewCar = useNewCarStore(
    (state) => state.permanentlyDeleteCar,
  );

  const usedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);
  const addUsedCar = useUsedCarStore((state) => state.addCar);
  const deleteUsedCar = useUsedCarStore((state) => state.deleteCar);
  const restoreUsedCar = useUsedCarStore((state) => state.restoreCar);
  const permanentlyDeleteUsedCar = useUsedCarStore(
    (state) => state.permanentlyDeleteCar,
  );

  const [listingType, setListingType] = useState<ListingType>("new");
  const [activeTab, setActiveTab] = useState<ListingTab>("active");
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | ListingType>("all");
  const [form, setForm] = useState<FormData>({ ...initialForm });

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    type: ListingType;
    permanent: boolean;
  } | null>(null);

  const [editingCar, setEditingCar] = useState<{
    id: string;
    type: ListingType;
  } | null>(null);

  const dealerId = currentDealer?.id ?? "";
  const dealerName = currentDealer?.businessName ?? "";
  const dealerPhone = currentDealer?.phone ?? "";

  const isAuthorizedDealer =
    currentDealer?.registrationCategory === "authorized-dealer";

  const isRegisteredShowroom =
    currentDealer?.registrationCategory === "registered-showroom";

  const hasSupportedDealerCategory = isAuthorizedDealer || isRegisteredShowroom;

  const dealerVerified = Boolean(
    hasSupportedDealerCategory &&
    currentDealer?.registrationCompletedAt &&
    currentDealer?.registrationStatus === "approved" &&
    (currentDealer?.accountStatus ?? "active") === "active",
  );

  const dealerAccountActive =
    (currentDealer?.accountStatus ?? "active") === "active";

  const canManageNewCars = Boolean(
    currentDealer &&
    hasSupportedDealerCategory &&
    dealerVerified &&
    dealerAccountActive,
  );

  const canManageUsedCars = Boolean(
    currentDealer &&
    isAuthorizedDealer &&
    dealerVerified &&
    dealerAccountActive,
  );

  // Re-check the latest dealer session before sensitive inventory actions.
  const hasLatestDealerPermission = (type: ListingType) => {
    const latestDealer = useDealerAuthStore.getState().currentDealer;

    if (
      !latestDealer ||
      !dealerId ||
      latestDealer.id !== dealerId ||
      (latestDealer.accountStatus ?? "active") !== "active"
    ) {
      return false;
    }

    const supportedCategory =
      latestDealer.registrationCategory === "authorized-dealer" ||
      latestDealer.registrationCategory === "registered-showroom";

    const latestDealerVerified = Boolean(
      supportedCategory &&
      latestDealer.registrationCompletedAt &&
      latestDealer.registrationStatus === "approved",
    );

    if (!latestDealerVerified) return false;

    if (type === "new") return supportedCategory;

    return latestDealer.registrationCategory === "authorized-dealer";
  };

  const myNewCars = useMemo(
    () => newCars.filter((car) => car.dealerId === dealerId),
    [newCars, dealerId],
  );

  const myUsedCars = useMemo(
    () =>
      canManageUsedCars
        ? usedCars.filter(
            (car) => car.sellerId === dealerId && car.sellerType === "dealer",
          )
        : [],
    [usedCars, dealerId, canManageUsedCars],
  );

  const myDeletedNewCars = useMemo(
    () => deletedNewCars.filter((item) => item.car.dealerId === dealerId),
    [deletedNewCars, dealerId],
  );

  const myDeletedUsedCars = useMemo(
    () =>
      canManageUsedCars
        ? deletedUsedCars.filter(
            (item) =>
              item.car.sellerId === dealerId &&
              item.car.sellerType === "dealer",
          )
        : [],
    [deletedUsedCars, dealerId, canManageUsedCars],
  );

  const activeListings = useMemo(
    () => [
      ...myNewCars.map((car) => ({
        id: car.id,
        title: car.title,
        brand: car.brand,
        model: car.model,
        price: car.price,
        images: car.images,
        status: car.status,
        createdAt: car.createdAt,
        type: "new" as const,
      })),
      ...myUsedCars.map((car) => ({
        id: car.id,
        title: car.title,
        brand: car.brand,
        model: car.model,
        price: car.price,
        images: car.images,
        status: car.status,
        createdAt: car.createdAt,
        type: "used" as const,
      })),
    ],
    [myNewCars, myUsedCars],
  );

  const deletedListings = useMemo(
    () => [
      ...myDeletedNewCars.map((item) => ({
        id: item.car.id,
        title: item.car.title,
        brand: item.car.brand,
        model: item.car.model,
        price: item.car.price,
        images: item.car.images,
        createdAt: item.car.createdAt,
        deletedAt: item.deletedAt,
        type: "new" as const,
      })),
      ...myDeletedUsedCars.map((item) => ({
        id: item.car.id,
        title: item.car.title,
        brand: item.car.brand,
        model: item.car.model,
        price: item.car.price,
        images: item.car.images,
        createdAt: item.car.createdAt,
        deletedAt: item.deletedAt,
        type: "used" as const,
      })),
    ],
    [myDeletedNewCars, myDeletedUsedCars],
  );

  const visibleListings = (
    activeTab === "active" ? activeListings : deletedListings
  ).filter((car) => {
    const matchesSearch = `${car.title} ${car.brand} ${car.model}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesType = filterType === "all" || car.type === filterType;

    return matchesSearch && matchesType;
  });

  const updateField = <K extends keyof FormData>(
    field: K,
    value: FormData[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setForm({ ...initialForm });
    setEditingCar(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    if (!hasLatestDealerPermission("new")) {
      toast.error("Your dealer account is not eligible to manage listings.");
      return;
    }

    setListingType("new");
    setForm({ ...initialForm });
    setEditingCar(null);
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleEdit = useCallback(
    (id: string, type: ListingType) => {
      if (!hasLatestDealerPermission(type)) {
        toast.error("You are not authorized to manage this listing.");
        return;
      }

      if (type === "new" && !canManageNewCars) {
        toast.error("You are not authorized to manage new car listings.");
        return;
      }

      if (type === "used" && !canManageUsedCars) {
        toast.error("Only approved Authorized Dealers can manage used cars.");
        return;
      }

      const newCar =
        type === "new" ? myNewCars.find((car) => car.id === id) : undefined;

      const usedCar =
        type === "used" ? myUsedCars.find((car) => car.id === id) : undefined;

      const car = newCar ?? usedCar;

      if (!car) {
        toast.error("Car listing not found.");
        return;
      }

      const locationDetails = car.locationDetails;

      setListingType(type);
      setEditingCar({ id, type });

      setForm({
        ...initialForm,
        brand: car.brand,
        model: car.model,
        variant: car.variant,
        manufacturingYear: String(car.manufacturingYear),
        modelYear: String(newCar?.modelYear ?? car.manufacturingYear),
        registrationYear: String(
          usedCar?.registrationYear ?? car.manufacturingYear,
        ),
        price: String(car.price),
        fuel: car.fuel,
        transmission: car.transmission,
        engineCC: String(car.engineCC),
        bodyType: car.bodyType,
        exteriorColor: car.exteriorColor,
        interiorColor: car.interiorColor,
        location: car.location,
        division: locationDetails?.division ?? "",
        district: locationDetails?.district ?? "",
        city: locationDetails?.city ?? "",
        area: locationDetails?.area ?? "",
        address: usedCar?.address ?? "",
        description: car.description,
        mileage: String(usedCar?.mileage ?? ""),
        condition: usedCar?.condition ?? "Good",
        negotiable: usedCar?.negotiable ?? true,
        ownership: String(usedCar?.ownership ?? 1),
        accidentHistory: usedCar?.accidentHistory ?? false,
        registrationStatus: usedCar?.registrationStatus ?? "Registered",
        stock: String(newCar?.stock ?? 1),
        warranty: newCar?.warranty ?? "No Warranty",
        images: car.images.join("\n"),
        features: car.features.join(", "),
      });

      setShowForm(true);
      setActiveTab("active");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    },
    [myNewCars, myUsedCars, canManageNewCars, canManageUsedCars],
  );

  useEffect(() => {
    const navigationState = location.state as InventoryNavigationState | null;

    if (!navigationState?.editCarId || !navigationState.listingType) {
      return;
    }

    handleEdit(navigationState.editCarId, navigationState.listingType);

    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [location.key, location.pathname, location.state, navigate, handleEdit]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const latestDealer = useDealerAuthStore.getState().currentDealer;

    if (!latestDealer || !dealerId || latestDealer.id !== dealerId) {
      toast.error(
        "Your dealer session is no longer active. Please login again.",
      );
      navigate("/dealer/login");
      return;
    }

    if ((latestDealer.accountStatus ?? "active") !== "active") {
      toast.error("Your dealer account is inactive.");
      return;
    }

    const latestCategory = latestDealer.registrationCategory;

    const latestHasSupportedCategory =
      latestCategory === "authorized-dealer" ||
      latestCategory === "registered-showroom";

    const latestDealerVerified = Boolean(
      latestHasSupportedCategory &&
      latestDealer.registrationCompletedAt &&
      latestDealer.registrationStatus === "approved",
    );

    if (!latestDealerVerified) {
      toast.error(
        "Your dealer registration must be completed and approved before publishing listings.",
      );
      return;
    }

    if (listingType === "new" && !latestHasSupportedCategory) {
      toast.error("You are not authorized to publish new car listings.");
      return;
    }

    if (listingType === "used" && latestCategory !== "authorized-dealer") {
      toast.error("Only approved Authorized Dealers can publish used cars.");
      return;
    }

    if (listingType === "new" && !canManageNewCars) {
      toast.error("You are not authorized to publish new car listings.");
      return;
    }

    if (listingType === "used" && !canManageUsedCars) {
      toast.error("Only approved Authorized Dealers can publish used cars.");
      return;
    }

    const requiredFields = [
      form.brand,
      form.model,
      form.variant,
      form.price,
      form.location,
      form.description,
    ];

    if (requiredFields.some((value) => !value.trim())) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (editingCar && editingCar.type !== listingType) {
      toast.error("Listing type cannot be changed while editing.");
      return;
    }

    if (editingCar && !hasLatestDealerPermission(editingCar.type)) {
      toast.error("You are no longer authorized to edit this listing.");
      return;
    }

    const price = Number(form.price);
    const year = Number(form.manufacturingYear);
    const engineCC = form.engineCC.trim() ? Number(form.engineCC) : 0;
    const now = new Date().getFullYear();

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Please enter a valid car price.");
      return;
    }

    if (!Number.isInteger(year) || year < 1950 || year > now + 1) {
      toast.error("Please enter a valid manufacturing year.");
      return;
    }

    if (!Number.isInteger(engineCC) || engineCC < 0) {
      toast.error("Engine CC must be a valid non-negative whole number.");
      return;
    }

    const hasStructuredLocation = Boolean(
      form.division.trim() ||
      form.district.trim() ||
      form.city.trim() ||
      form.area.trim(),
    );

    if (hasStructuredLocation && !form.district.trim()) {
      toast.error("District is required when using structured location.");
      return;
    }

    if (form.district.trim() && !form.division.trim()) {
      toast.error("Division is required when district is entered.");
      return;
    }

    const images = form.images
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    const invalidImage = images.find((imageUrl) => !isValidImageUrl(imageUrl));

    if (invalidImage) {
      toast.error("Please enter valid HTTP or HTTPS image URLs.");
      return;
    }

    const features = Array.from(
      new Set(
        form.features
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    );

    const locationDetails = hasStructuredLocation
      ? {
          ...(form.division.trim() ? { division: form.division.trim() } : {}),
          district: form.district.trim(),
          ...(form.city.trim() ? { city: form.city.trim() } : {}),
          ...(form.area.trim() ? { area: form.area.trim() } : {}),
        }
      : undefined;

    const baseSlug = createSlug(form.brand.trim(), form.model.trim(), year);

    const activeDealerName = latestDealer.businessName;
    const activeDealerPhone = latestDealer.phone;

    if (listingType === "new") {
      const existingCar = editingCar
        ? myNewCars.find((item) => item.id === editingCar.id)
        : undefined;

      if (editingCar && !existingCar) {
        toast.error("Original listing could not be found.");
        return;
      }

      const modelYear = Number(form.modelYear);

      if (
        !Number.isInteger(modelYear) ||
        modelYear < year ||
        modelYear > now + 1
      ) {
        toast.error(
          "Model year must be between manufacturing year and next year.",
        );
        return;
      }

      const stock = Number(form.stock);

      if (!Number.isInteger(stock) || stock < 0) {
        toast.error("Stock quantity must be zero or greater.");
        return;
      }

      const newStore = useNewCarStore.getState();
      const usedStore = useUsedCarStore.getState();

      const allExistingNewCars = [
        ...newStore.cars,
        ...newStore.deletedCars.map((item) => item.car),
      ];

      const allExistingUsedCars = [
        ...usedStore.cars,
        ...usedStore.deletedCars.map((item) => item.car),
      ];

      const id =
        existingCar?.id ??
        createUniqueId("new-car", [
          ...allExistingNewCars.map((car) => car.id),
          ...allExistingUsedCars.map((car) => car.id),
        ]);

      const allSlugs = [
        ...allExistingNewCars
          .filter((car) => car.id !== existingCar?.id)
          .map((car) => car.slug),
        ...allExistingUsedCars.map((car) => car.slug),
      ];

      const slug = existingCar?.slug ?? createUniqueSlug(baseSlug, allSlugs);

      if (
        !existingCar &&
        [...allExistingNewCars, ...allExistingUsedCars].some(
          (car) => car.id === id || car.slug === slug,
        )
      ) {
        toast.error("A listing with the same ID or slug already exists.");
        return;
      }

      const car: NewCar = {
        id,
        slug,
        brand: form.brand.trim(),
        model: form.model.trim(),
        variant: form.variant.trim(),
        title: `${form.brand.trim()} ${form.model.trim()} ${form.variant.trim()}`,
        manufacturingYear: year,
        modelYear,
        price,
        fuel: form.fuel as NewCar["fuel"],
        transmission: form.transmission as NewCar["transmission"],
        engineCC,
        bodyType: form.bodyType,
        exteriorColor: form.exteriorColor.trim(),
        interiorColor: form.interiorColor.trim(),
        stock,
        warranty: form.warranty.trim() || "No Warranty",
        description: form.description.trim(),
        features,
        images,
        location: form.location.trim(),
        ...(locationDetails ? { locationDetails } : {}),
        dealerId,
        dealerName: activeDealerName,
        dealerVerified: latestDealerVerified,
        status: stock > 0 ? "available" : "out-of-stock",
        createdAt: existingCar?.createdAt ?? new Date().toISOString(),
      };

      if (existingCar) {
        newStore.updateCar(id, car);

        const updated = useNewCarStore
          .getState()
          .cars.find(
            (item) =>
              item.id === id &&
              item.dealerId === dealerId &&
              item.slug === slug,
          );

        if (!updated) {
          toast.error("Could not update the new car listing.");
          return;
        }

        toast.success("New car listing updated.");
      } else {
        addNewCar(car);

        const saved = useNewCarStore
          .getState()
          .cars.find(
            (item) =>
              item.id === id &&
              item.dealerId === dealerId &&
              item.slug === slug &&
              item.dealerVerified === latestDealerVerified,
          );

        if (!saved) {
          toast.error("Could not add the new car listing.");
          return;
        }

        toast.success("New car listing added.");
      }
    } else {
      const existingCar = editingCar
        ? myUsedCars.find((item) => item.id === editingCar.id)
        : undefined;

      if (editingCar && !existingCar) {
        toast.error("Original listing could not be found.");
        return;
      }

      const registrationYear = Number(form.registrationYear);
      const mileage = form.mileage.trim() ? Number(form.mileage) : 0;
      const ownership = Number(form.ownership);

      if (
        !Number.isInteger(registrationYear) ||
        registrationYear < year ||
        registrationYear > now + 1
      ) {
        toast.error(
          "Registration year must be between manufacturing year and next year.",
        );
        return;
      }

      if (!Number.isInteger(mileage) || mileage < 0) {
        toast.error("Mileage must be a valid non-negative whole number.");
        return;
      }

      if (!Number.isInteger(ownership) || ownership < 1 || ownership > 5) {
        toast.error("Ownership must be between 1 and 5.");
        return;
      }

      if (!activeDealerPhone.trim()) {
        toast.error(
          "Your dealer contact number is missing. Update your profile first.",
        );
        return;
      }

      const usedStore = useUsedCarStore.getState();
      const newStore = useNewCarStore.getState();

      const allExistingUsedCars = [
        ...usedStore.cars,
        ...usedStore.deletedCars.map((item) => item.car),
      ];

      const allExistingNewCars = [
        ...newStore.cars,
        ...newStore.deletedCars.map((item) => item.car),
      ];

      const id =
        existingCar?.id ??
        createUniqueId("used-car", [
          ...allExistingUsedCars.map((car) => car.id),
          ...allExistingNewCars.map((car) => car.id),
        ]);

      const allSlugs = [
        ...allExistingUsedCars
          .filter((car) => car.id !== existingCar?.id)
          .map((car) => car.slug),
        ...allExistingNewCars.map((car) => car.slug),
      ];

      const slug = existingCar?.slug ?? createUniqueSlug(baseSlug, allSlugs);

      if (
        !existingCar &&
        [...allExistingUsedCars, ...allExistingNewCars].some(
          (car) => car.id === id || car.slug === slug,
        )
      ) {
        toast.error("A listing with the same ID or slug already exists.");
        return;
      }

      const car: UsedCar = {
        id,
        slug,
        brand: form.brand.trim(),
        model: form.model.trim(),
        variant: form.variant.trim(),
        title: `${form.brand.trim()} ${form.model.trim()} ${form.variant.trim()}`,
        manufacturingYear: year,
        registrationYear,
        price,
        negotiable: form.negotiable,
        mileage,
        condition: form.condition as UsedCar["condition"],
        fuel: form.fuel as UsedCar["fuel"],
        transmission: form.transmission as UsedCar["transmission"],
        engineCC,
        bodyType: form.bodyType,
        exteriorColor: form.exteriorColor.trim(),
        interiorColor: form.interiorColor.trim(),
        description: form.description.trim(),
        features,
        images,
        location: form.location.trim(),
        address: form.address.trim() || form.location.trim(),
        ...(locationDetails ? { locationDetails } : {}),
        sellerType: "dealer",
        sellerId: dealerId,
        sellerName: activeDealerName,
        sellerVerified: latestDealerVerified,
        phone: activeDealerPhone,
        ownership,
        accidentHistory: form.accidentHistory,
        registrationStatus: form.registrationStatus.trim(),
        status: existingCar?.status ?? "available",
        createdAt: existingCar?.createdAt ?? new Date().toISOString(),
      };

      if (existingCar) {
        usedStore.updateCar(id, car);

        const updated = useUsedCarStore
          .getState()
          .cars.find(
            (item) =>
              item.id === id &&
              item.sellerType === "dealer" &&
              item.sellerId === dealerId &&
              item.sellerVerified === latestDealerVerified &&
              item.slug === slug,
          );

        if (!updated) {
          toast.error("Could not update the used car listing.");
          return;
        }

        toast.success("Used car listing updated.");
      } else {
        addUsedCar(car);

        const saved = useUsedCarStore
          .getState()
          .cars.find(
            (item) =>
              item.id === id &&
              item.sellerType === "dealer" &&
              item.sellerId === dealerId &&
              item.sellerVerified === latestDealerVerified &&
              item.slug === slug,
          );

        if (!saved) {
          toast.error("Could not add the used car listing.");
          return;
        }

        toast.success("Used car listing added.");
      }
    }

    resetForm();
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    const { id, type, permanent } = deleteTarget;

    if (!hasLatestDealerPermission(type)) {
      toast.error("You are not authorized to manage this listing.");
      setDeleteTarget(null);
      return;
    }

    if (
      (type === "new" && !canManageNewCars) ||
      (type === "used" && !canManageUsedCars)
    ) {
      toast.error("You are not authorized to manage this listing.");
      setDeleteTarget(null);
      return;
    }

    if (type === "new") {
      const store = useNewCarStore.getState();

      if (permanent) {
        const exists = store.deletedCars.some(
          (item) => item.car.id === id && item.car.dealerId === dealerId,
        );

        if (!exists) {
          toast.error("Deleted listing not found.");
          setDeleteTarget(null);
          return;
        }

        permanentlyDeleteNewCar(id);

        const stillExists = useNewCarStore
          .getState()
          .deletedCars.some((item) => item.car.id === id);

        if (stillExists) {
          toast.error("Could not permanently delete this listing.");
          setDeleteTarget(null);
          return;
        }

        toast.success("Listing permanently deleted.");
      } else {
        const exists = store.cars.some(
          (car) => car.id === id && car.dealerId === dealerId,
        );

        if (!exists) {
          toast.error("Your active listing was not found.");
          setDeleteTarget(null);
          return;
        }

        deleteNewCar(id);

        const latestStore = useNewCarStore.getState();
        const movedToDeleted = latestStore.deletedCars.some(
          (item) => item.car.id === id && item.car.dealerId === dealerId,
        );

        const remainsActive = latestStore.cars.some((car) => car.id === id);

        if (!movedToDeleted || remainsActive) {
          toast.error("Could not move this listing to Deleted Listings.");
          setDeleteTarget(null);
          return;
        }

        toast.success("Listing moved to Deleted Listings.");
      }
    } else {
      const store = useUsedCarStore.getState();

      if (permanent) {
        const exists = store.deletedCars.some(
          (item) =>
            item.car.id === id &&
            item.car.sellerId === dealerId &&
            item.car.sellerType === "dealer",
        );

        if (!exists) {
          toast.error("Deleted listing not found.");
          setDeleteTarget(null);
          return;
        }

        permanentlyDeleteUsedCar(id);

        const stillExists = useUsedCarStore
          .getState()
          .deletedCars.some((item) => item.car.id === id);

        if (stillExists) {
          toast.error("Could not permanently delete this listing.");
          setDeleteTarget(null);
          return;
        }

        toast.success("Listing permanently deleted.");
      } else {
        const exists = store.cars.some(
          (car) =>
            car.id === id &&
            car.sellerId === dealerId &&
            car.sellerType === "dealer",
        );

        if (!exists) {
          toast.error("Your active listing was not found.");
          setDeleteTarget(null);
          return;
        }

        deleteUsedCar(id);

        const latestStore = useUsedCarStore.getState();
        const movedToDeleted = latestStore.deletedCars.some(
          (item) =>
            item.car.id === id &&
            item.car.sellerId === dealerId &&
            item.car.sellerType === "dealer",
        );

        const remainsActive = latestStore.cars.some((car) => car.id === id);

        if (!movedToDeleted || remainsActive) {
          toast.error("Could not move this listing to Deleted Listings.");
          setDeleteTarget(null);
          return;
        }

        toast.success("Listing moved to Deleted Listings.");
      }
    }

    if (editingCar?.id === id && editingCar.type === type) {
      resetForm();
    }

    setDeleteTarget(null);
  };

  const handleRestore = (id: string, type: ListingType) => {
    if (!hasLatestDealerPermission(type)) {
      toast.error("You are not authorized to restore this listing.");
      return;
    }

    if (
      (type === "new" && !canManageNewCars) ||
      (type === "used" && !canManageUsedCars)
    ) {
      toast.error("You are not authorized to restore this listing.");
      return;
    }

    if (type === "new") {
      const store = useNewCarStore.getState();
      const usedStore = useUsedCarStore.getState();

      const deletedItem = store.deletedCars.find(
        (item) => item.car.id === id && item.car.dealerId === dealerId,
      );

      if (!deletedItem) {
        toast.error("Deleted listing not found.");
        return;
      }

      const conflict =
        store.cars.some(
          (car) => car.id === id || car.slug === deletedItem.car.slug,
        ) ||
        usedStore.cars.some(
          (car) => car.id === id || car.slug === deletedItem.car.slug,
        );

      if (conflict) {
        toast.error(
          "Cannot restore: another active listing has the same ID or slug.",
        );
        return;
      }

      restoreNewCar(id);

      const latestStore = useNewCarStore.getState();

      const restored = latestStore.cars.some(
        (car) => car.id === id && car.dealerId === dealerId,
      );

      const stillDeleted = latestStore.deletedCars.some(
        (item) => item.car.id === id,
      );

      if (!restored || stillDeleted) {
        toast.error("Could not restore this listing.");
        return;
      }
    } else {
      const store = useUsedCarStore.getState();
      const newStore = useNewCarStore.getState();

      const deletedItem = store.deletedCars.find(
        (item) =>
          item.car.id === id &&
          item.car.sellerId === dealerId &&
          item.car.sellerType === "dealer",
      );

      if (!deletedItem) {
        toast.error("Deleted listing not found.");
        return;
      }

      const conflict =
        store.cars.some(
          (car) => car.id === id || car.slug === deletedItem.car.slug,
        ) ||
        newStore.cars.some(
          (car) => car.id === id || car.slug === deletedItem.car.slug,
        );

      if (conflict) {
        toast.error(
          "Cannot restore: another active listing has the same ID or slug.",
        );
        return;
      }

      restoreUsedCar(id);

      const latestStore = useUsedCarStore.getState();

      const restored = latestStore.cars.some(
        (car) =>
          car.id === id &&
          car.sellerId === dealerId &&
          car.sellerType === "dealer",
      );

      const stillDeleted = latestStore.deletedCars.some(
        (item) => item.car.id === id,
      );

      if (!restored || stillDeleted) {
        toast.error("Could not restore this listing.");
        return;
      }
    }

    toast.success("Listing restored successfully.");
  };

  if (!currentDealer || !dealerAccountActive) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-[var(--text)]">
          Dealer Login Required
        </h2>

        <p className="mt-2 text-[var(--muted)]">
          {!currentDealer
            ? "Please login to manage your car listings."
            : "Your dealer account is inactive. Please contact support."}
        </p>

        {!currentDealer && (
          <Link
            to="/dealer/login"
            className="mt-6 inline-flex rounded-xl bg-[var(--accent)] px-6 py-3 font-semibold text-[var(--accent-foreground)]"
          >
            Login as Dealer
          </Link>
        )}
      </div>
    );
  }

  if (!dealerVerified) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/10 text-amber-600">
          <AlertTriangle size={28} />
        </div>

        <h2 className="mt-5 text-2xl font-bold text-[var(--text)]">
          Registration Approval Required
        </h2>

        <p className="mt-2 text-[var(--muted)]">
          Complete your dealer registration and wait for admin approval before
          publishing or managing public car listings.
        </p>

        <p className="mt-3 text-sm text-[var(--muted)]">
          Registration status:{" "}
          <span className="font-semibold capitalize">
            {currentDealer.registrationStatus ?? "Incomplete"}
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[var(--muted)]">
            Dealer Portal / Inventory
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[var(--text)] sm:text-3xl">
            Car Inventory
          </h1>

          <p className="mt-2 text-sm text-[var(--muted)]">
            {isAuthorizedDealer
              ? "Add and manage your new and used car listings."
              : "Add and manage your new car listings."}
          </p>

          {isRegisteredShowroom && (
            <p className="mt-2 text-xs text-[var(--muted)]">
              Registered Showroom accounts can manage New Car listings only.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
        >
          <Plus size={18} />
          Add New Car
        </button>
      </div>

      {/* Listing Statistics */}
      <div
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
          canManageUsedCars ? "lg:grid-cols-3" : "lg:grid-cols-2"
        }`}
      >
        <div className={sectionClass}>
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">Total Listings</p>
            <CarFront className="text-[var(--accent)]" />
          </div>

          <p className="mt-3 text-3xl font-bold text-[var(--text)]">
            {activeListings.length}
          </p>
        </div>

        <div className={sectionClass}>
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--muted)]">New Cars</p>
            <Package className="text-[var(--accent)]" />
          </div>

          <p className="mt-3 text-3xl font-bold text-[var(--text)]">
            {myNewCars.length}
          </p>
        </div>

        {canManageUsedCars && (
          <div className={sectionClass}>
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--muted)]">Used Cars</p>
              <CarFront className="text-[var(--accent)]" />
            </div>

            <p className="mt-3 text-3xl font-bold text-[var(--text)]">
              {myUsedCars.length}
            </p>
          </div>
        )}
      </div>

      {/* Add / Edit Car Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <section className={sectionClass}>
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[var(--text)]">
                  {editingCar ? "Edit Car Listing" : "Car Information"}
                </h2>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  {editingCar
                    ? "Update your existing car listing details."
                    : "Enter the details of the vehicle."}
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-secondary)]"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            {/* Listing Type Selector */}
            <div className="mb-5">
              <label className={labelClass}>Listing Type</label>

              <div
                className={`grid gap-3 ${
                  canManageUsedCars ? "grid-cols-2" : "grid-cols-1"
                }`}
              >
                {(canManageUsedCars
                  ? (["new", "used"] as const)
                  : (["new"] as const)
                ).map((type) => (
                  <button
                    key={type}
                    type="button"
                    disabled={Boolean(editingCar)}
                    onClick={() => {
                      setListingType(type);
                      setEditingCar(null);
                      setForm({ ...initialForm });
                    }}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold capitalize transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      listingType === type
                        ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]"
                        : "border-[var(--border)] text-[var(--muted)]"
                    }`}
                  >
                    {type === "new" ? (
                      <span className="inline-flex items-center gap-2">
                        <Package size={17} />
                        New Car
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        <CarFront size={17} />
                        Used Car
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className={labelClass}>Brand *</label>
                <input
                  className={inputClass}
                  value={form.brand}
                  onChange={(e) => updateField("brand", e.target.value)}
                  placeholder="Toyota"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Model *</label>
                <input
                  className={inputClass}
                  value={form.model}
                  onChange={(e) => updateField("model", e.target.value)}
                  placeholder="Corolla"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Variant *</label>
                <input
                  className={inputClass}
                  value={form.variant}
                  onChange={(e) => updateField("variant", e.target.value)}
                  placeholder="Hybrid Premium"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Manufacturing Year *</label>
                <input
                  type="number"
                  min="1950"
                  max={currentYear + 1}
                  step="1"
                  className={inputClass}
                  value={form.manufacturingYear}
                  onChange={(e) =>
                    updateField("manufacturingYear", e.target.value)
                  }
                  required
                />
              </div>

              {listingType === "new" ? (
                <div>
                  <label className={labelClass}>Model Year *</label>
                  <input
                    type="number"
                    min="1950"
                    max={currentYear + 1}
                    step="1"
                    className={inputClass}
                    value={form.modelYear}
                    onChange={(e) => updateField("modelYear", e.target.value)}
                    required
                  />
                </div>
              ) : (
                <div>
                  <label className={labelClass}>Registration Year *</label>
                  <input
                    type="number"
                    min="1950"
                    max={currentYear + 1}
                    step="1"
                    className={inputClass}
                    value={form.registrationYear}
                    onChange={(e) =>
                      updateField("registrationYear", e.target.value)
                    }
                    required
                  />
                </div>
              )}

              <div>
                <label className={labelClass}>Price (BDT) *</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  className={inputClass}
                  value={form.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  placeholder="5500000"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Fuel Type</label>
                <select
                  className={inputClass}
                  value={form.fuel}
                  onChange={(e) => updateField("fuel", e.target.value)}
                >
                  {["Petrol", "Diesel", "Hybrid", "Electric", "CNG"].map(
                    (item) => (
                      <option key={item}>{item}</option>
                    ),
                  )}
                </select>
              </div>

              <div>
                <label className={labelClass}>Transmission</label>
                <select
                  className={inputClass}
                  value={form.transmission}
                  onChange={(e) => updateField("transmission", e.target.value)}
                >
                  {["Automatic", "Manual"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Engine CC</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  className={inputClass}
                  value={form.engineCC}
                  onChange={(e) => updateField("engineCC", e.target.value)}
                  placeholder="1500"
                />
              </div>

              <div>
                <label className={labelClass}>Body Type</label>
                <select
                  className={inputClass}
                  value={form.bodyType}
                  onChange={(e) => updateField("bodyType", e.target.value)}
                >
                  {[
                    "Sedan",
                    "SUV",
                    "Hatchback",
                    "Coupe",
                    "MPV",
                    "Wagon",
                    "Pickup",
                    "Van",
                  ].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Exterior Color</label>
                <input
                  className={inputClass}
                  value={form.exteriorColor}
                  onChange={(e) => updateField("exteriorColor", e.target.value)}
                  placeholder="White"
                />
              </div>

              <div>
                <label className={labelClass}>Interior Color</label>
                <input
                  className={inputClass}
                  value={form.interiorColor}
                  onChange={(e) => updateField("interiorColor", e.target.value)}
                  placeholder="Black"
                />
              </div>
            </div>

            {/* Bangladesh Location */}
            <div className="mt-6 border-t border-[var(--border)] pt-5">
              <div className="mb-4 flex items-center gap-2">
                <MapPin size={19} className="text-[var(--accent)]" />
                <div>
                  <h3 className="font-semibold text-[var(--text)]">
                    Vehicle Location
                  </h3>
                  <p className="text-xs text-[var(--muted)]">
                    Add structured location for marketplace filters.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className={labelClass}>Division</label>
                  <input
                    className={inputClass}
                    value={form.division}
                    onChange={(e) => updateField("division", e.target.value)}
                    placeholder="Dhaka"
                  />
                </div>

                <div>
                  <label className={labelClass}>District</label>
                  <input
                    className={inputClass}
                    value={form.district}
                    onChange={(e) => updateField("district", e.target.value)}
                    placeholder="Dhaka"
                  />
                </div>

                <div>
                  <label className={labelClass}>City</label>
                  <input
                    className={inputClass}
                    value={form.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="Dhaka"
                  />
                </div>

                <div>
                  <label className={labelClass}>Area</label>
                  <input
                    className={inputClass}
                    value={form.area}
                    onChange={(e) => updateField("area", e.target.value)}
                    placeholder="Gulshan"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Location Display Name *</label>
                  <input
                    className={inputClass}
                    value={form.location}
                    onChange={(e) => updateField("location", e.target.value)}
                    placeholder="Gulshan, Dhaka"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Used Car Fields */}
            {listingType === "used" && canManageUsedCars && (
              <div className="mt-6 border-t border-[var(--border)] pt-5">
                <h3 className="mb-4 font-semibold text-[var(--text)]">
                  Used Car Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className={labelClass}>Mileage (KM)</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className={inputClass}
                      value={form.mileage}
                      onChange={(e) => updateField("mileage", e.target.value)}
                      placeholder="45000"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Condition</label>
                    <select
                      className={inputClass}
                      value={form.condition}
                      onChange={(e) => updateField("condition", e.target.value)}
                    >
                      {["Excellent", "Good", "Fair"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Ownership</label>
                    <select
                      className={inputClass}
                      value={form.ownership}
                      onChange={(e) => updateField("ownership", e.target.value)}
                    >
                      {["1", "2", "3", "4", "5"].map((item) => (
                        <option key={item} value={item}>
                          {item} Owner
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Registration Status</label>
                    <input
                      className={inputClass}
                      value={form.registrationStatus}
                      onChange={(e) =>
                        updateField("registrationStatus", e.target.value)
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Full Address</label>
                    <input
                      className={inputClass}
                      value={form.address}
                      onChange={(e) => updateField("address", e.target.value)}
                      placeholder="Road, Area, City"
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-5">
                  <label className="flex items-center gap-2 text-sm text-[var(--text)]">
                    <input
                      type="checkbox"
                      checked={form.negotiable}
                      onChange={(e) =>
                        updateField("negotiable", e.target.checked)
                      }
                    />
                    Price is negotiable
                  </label>

                  <label className="flex items-center gap-2 text-sm text-[var(--text)]">
                    <input
                      type="checkbox"
                      checked={form.accidentHistory}
                      onChange={(e) =>
                        updateField("accidentHistory", e.target.checked)
                      }
                    />
                    Accident history
                  </label>
                </div>
              </div>
            )}

            {/* New Car Fields */}
            {listingType === "new" && (
              <div className="mt-6 border-t border-[var(--border)] pt-5">
                <h3 className="mb-4 font-semibold text-[var(--text)]">
                  New Car Inventory
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Stock Quantity</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className={inputClass}
                      value={form.stock}
                      onChange={(e) => updateField("stock", e.target.value)}
                    />
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Zero stock automatically marks this car out of stock.
                    </p>
                  </div>

                  <div>
                    <label className={labelClass}>Warranty</label>
                    <input
                      className={inputClass}
                      value={form.warranty}
                      onChange={(e) => updateField("warranty", e.target.value)}
                      placeholder="5 Years / 100,000 KM"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Description and Features */}
          <section className={sectionClass}>
            <h2 className="mb-4 text-lg font-bold text-[var(--text)]">
              Description & Features
            </h2>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Description *</label>
                <textarea
                  rows={4}
                  className={inputClass}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Describe the car..."
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Features</label>
                <input
                  className={inputClass}
                  value={form.features}
                  onChange={(e) => updateField("features", e.target.value)}
                  placeholder="ABS, Airbags, Sunroof, Reverse Camera"
                />

                <p className="mt-1 text-xs text-[var(--muted)]">
                  Separate each feature with a comma.
                </p>
              </div>
            </div>
          </section>

          {/* Car Images */}
          <section className={sectionClass}>
            <div className="mb-3 flex items-center gap-2">
              <ImagePlus className="text-[var(--accent)]" />
              <h2 className="text-lg font-bold text-[var(--text)]">
                Car Images
              </h2>
            </div>

            <label className={labelClass}>Image URLs</label>

            <textarea
              rows={3}
              className={inputClass}
              value={form.images}
              onChange={(e) => updateField("images", e.target.value)}
              placeholder={
                "https://example.com/car-front.jpg\nhttps://example.com/car-side.jpg"
              }
            />

            <p className="mt-2 text-xs text-[var(--muted)]">
              Add one image URL per line. Only HTTP and HTTPS image URLs are
              accepted. Actual file upload will be connected with backend
              storage later.
            </p>
          </section>

          {/* Form Actions */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-[var(--border)] px-6 py-3 text-sm font-semibold text-[var(--text)]"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
            >
              {editingCar ? "Save Changes" : "Publish Listing"}
            </button>
          </div>
        </form>
      )}

      {/* Manage Listings */}
      <section className={sectionClass}>
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-xl font-bold text-[var(--text)]">
              Manage Listings
            </h2>

            <p className="mt-1 text-sm text-[var(--muted)]">
              Manage your active and deleted car listings.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("active")}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${
                activeTab === "active"
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border border-[var(--border)] text-[var(--muted)]"
              }`}
            >
              Active ({activeListings.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("deleted")}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${
                activeTab === "deleted"
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "border border-[var(--border)] text-[var(--muted)]"
              }`}
            >
              Deleted ({deletedListings.length})
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />

            <input
              className={`${inputClass} pl-10`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your listings..."
            />
          </div>

          <div className="relative sm:w-44">
            <select
              className={`${inputClass} appearance-none pr-10`}
              value={filterType}
              onChange={(e) =>
                setFilterType(e.target.value as "all" | ListingType)
              }
            >
              <option value="all">All Cars</option>
              <option value="new">New Cars</option>

              {canManageUsedCars && <option value="used">Used Cars</option>}
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
          </div>
        </div>

        {/* Listing Items */}
        <div className="mt-5 space-y-3">
          {visibleListings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border)] py-12 text-center">
              <CarFront size={34} className="mx-auto text-[var(--muted)]" />

              <h3 className="mt-3 font-semibold text-[var(--text)]">
                No listings found
              </h3>

              <p className="mt-1 text-sm text-[var(--muted)]">
                {activeTab === "active"
                  ? "Add your first car listing to get started."
                  : "Your deleted listings will appear here."}
              </p>
            </div>
          ) : (
            visibleListings.map((car) => (
              <div
                key={`${car.type}-${car.id}`}
                className="flex flex-col gap-4 rounded-xl border border-[var(--border)] p-4 sm:flex-row sm:items-center"
              >
                {/* Image */}
                <div className="h-24 w-full shrink-0 overflow-hidden rounded-lg bg-[var(--surface-secondary)] sm:w-32">
                  {car.images[0] ? (
                    <img
                      src={car.images[0]}
                      alt={car.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <CarFront className="text-[var(--muted)]" size={30} />
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[var(--surface-secondary)] px-2 py-1 text-xs font-semibold capitalize text-[var(--muted)]">
                      {car.type} car
                    </span>

                    {activeTab === "active" && (
                      <span className="rounded-md bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-600">
                        {car.status}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 truncate font-semibold text-[var(--text)]">
                    {car.title}
                  </h3>

                  <p className="mt-1 text-sm font-bold text-[var(--accent)]">
                    {formatPrice(car.price)}
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {activeTab === "active"
                      ? `Added ${new Date(car.createdAt).toLocaleDateString()}`
                      : `Deleted ${new Date(
                          "deletedAt" in car ? car.deletedAt : "",
                        ).toLocaleDateString()}`}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                  {activeTab === "active" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleEdit(car.id, car.type)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text)]"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            id: car.id,
                            type: car.type,
                            permanent: false,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-500"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleRestore(car.id, car.type)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 px-3 py-2 text-xs font-semibold text-emerald-600"
                      >
                        <RotateCcw size={14} />
                        Restore
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            id: car.id,
                            type: car.type,
                            permanent: true,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-500"
                      >
                        <Trash2 size={14} />
                        Delete Forever
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500">
              <AlertTriangle size={24} />
            </div>

            <h2 className="mt-4 text-xl font-bold text-[var(--text)]">
              {deleteTarget.permanent
                ? "Permanently Delete Listing?"
                : "Delete This Listing?"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              {deleteTarget.permanent
                ? "This listing will be permanently removed from your Deleted Listings. This action cannot be undone."
                : "Are you sure you want to delete this car? It will be removed from the active listing and moved to Deleted Listings. You can restore it later."}
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text)]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white"
              >
                {deleteTarget.permanent ? "Delete Forever" : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddNewCarPage;
