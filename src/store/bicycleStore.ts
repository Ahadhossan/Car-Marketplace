import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  Bicycle,
  BicycleListingType,
  BicycleListingStatus,
  BicycleSellerType,
  BicycleSellerVerificationStatus,
} from "../types/bicycle";

import { demoBicycles } from "../data/bicycles";

import { useCustomerAuthStore } from "./customerAuthStore";

import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "./dealerAuthStore";

// --------------------------------------------------
// STORE TYPES
// --------------------------------------------------

interface DeletedBicycle {
  bicycle: Bicycle;
  deletedAt: string;
}

interface StoreActionResult {
  success: boolean;
  message: string;
}

interface BicycleState {
  bicycles: Bicycle[];
  deletedBicycles: DeletedBicycle[];

  addBicycle: (bicycle: Bicycle) => StoreActionResult;
  updateBicycle: (
    id: string,
    updatedData: Partial<Bicycle>,
  ) => StoreActionResult;

  deleteBicycle: (id: string) => StoreActionResult;
  restoreBicycle: (id: string) => StoreActionResult;
  permanentlyDeleteBicycle: (id: string) => StoreActionResult;

  getBicycleById: (id: string) => Bicycle | undefined;

  getBicyclesBySellerId: (sellerId: string) => Bicycle[];
  getDeletedBicyclesBySellerId: (sellerId: string) => DeletedBicycle[];
}

interface PersistedBicycleState {
  bicycles?: unknown;
  deletedBicycles?: unknown;
}

interface ActiveSeller {
  id: string;
  name: string;
  phone: string;
  sellerType: BicycleSellerType;
  sellerVerified: boolean;
  sellerVerificationStatus: BicycleSellerVerificationStatus;
}

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const validListingTypes: BicycleListingType[] = ["new", "used"];

const validListingStatuses: BicycleListingStatus[] = [
  "pending",
  "active",
  "inactive",
  "suspended",
];

const validBicycleTypes = [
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

const validFrameMaterials = [
  "Aluminium",
  "Carbon Fiber",
  "Steel",
  "Chromoly",
  "Titanium",
  "Alloy",
  "Other",
];

const validBrakeTypes = [
  "Disc",
  "Hydraulic Disc",
  "Mechanical Disc",
  "V-Brake",
  "Caliper",
  "Coaster",
  "Drum",
  "Other",
];

const validSuspensions = ["None", "Front", "Rear", "Full"];

const validConditions = ["New", "Excellent", "Good", "Fair"];

const validSellerTypes: BicycleSellerType[] = [
  "individual",
  "dealer",
  "shop",
  "showroom",
];

const editableFields: (keyof Bicycle)[] = [
  "brand",
  "model",
  "variant",
  "title",
  "bicycleType",
  "manufacturingYear",
  "frameSize",
  "frameMaterial",
  "wheelSize",
  "gearCount",
  "brakeType",
  "suspension",
  "isElectric",
  "motorPowerKW",
  "batteryCapacityWh",
  "rangeKm",
  "condition",
  "price",
  "negotiable",
  "stock",
  "description",
  "features",
  "images",
  "location",
  "address",
  "locationDetails",
  "ownership",
];

// --------------------------------------------------
// AUTHENTICATED SELLER
// --------------------------------------------------

function getActiveSeller(listingType: BicycleListingType): ActiveSeller | null {
  const dealerAuth = useDealerAuthStore.getState();

  if (dealerAuth.currentDealer?.id) {
    if (!dealerAuth.isAuthenticated()) {
      return null;
    }

    const dealer = dealerAuth.dealers.find(
      (item) => item.id === dealerAuth.currentDealer?.id,
    );

    if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
      return null;
    }

    if (listingType === "new") {
      if (
        dealer.registrationCategory !== "authorized-dealer" &&
        dealer.registrationCategory !== "registered-showroom"
      ) {
        return null;
      }

      return {
        id: dealer.id,
        name: dealer.businessName,
        phone: dealer.phone,
        sellerType:
          dealer.registrationCategory === "registered-showroom"
            ? "showroom"
            : "dealer",
        sellerVerified: true,
        sellerVerificationStatus: "verified",
      };
    }

    if (
      listingType === "used" &&
      dealer.registrationCategory === "authorized-dealer"
    ) {
      return {
        id: dealer.id,
        name: dealer.businessName,
        phone: dealer.phone,
        sellerType: "dealer",
        sellerVerified: true,
        sellerVerificationStatus: "verified",
      };
    }

    return null;
  }

  // Individual customers can publish used bicycles only.
  if (listingType !== "used") {
    return null;
  }

  const customerAuth = useCustomerAuthStore.getState();

  if (!customerAuth.isAuthenticated() || !customerAuth.currentCustomer) {
    return null;
  }

  const customer = customerAuth.customers.find(
    (item) => item.id === customerAuth.currentCustomer?.id,
  );

  if (!customer || customer.accountStatus !== "active") {
    return null;
  }

  return {
    id: customer.id,
    name: customer.fullName,
    phone: customer.phone,
    sellerType: "individual",
    sellerVerified: false,
    sellerVerificationStatus: "not_submitted",
  };
}

// --------------------------------------------------
// VALIDATION HELPERS
// --------------------------------------------------

function isValidString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === "string";
}

function isValidNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isValidPositiveNumber(value: unknown): value is number {
  return isValidNumber(value) && value > 0;
}

function isValidNonNegativeNumber(value: unknown): value is number {
  return isValidNumber(value) && value >= 0;
}

function isValidYear(value: unknown): value is number {
  const currentYear = new Date().getFullYear();

  return (
    Number.isInteger(value) &&
    (value as number) >= 1950 &&
    (value as number) <= currentYear + 1
  );
}

function isValidStock(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    Number.isInteger(value) &&
    value >= 0
  );
}

function isValidBicycle(bicycle: Bicycle): boolean {
  if (
    !bicycle ||
    typeof bicycle !== "object" ||
    !isValidString(bicycle.id) ||
    !isValidString(bicycle.slug) ||
    !isValidString(bicycle.brand) ||
    !isValidString(bicycle.model) ||
    !isValidString(bicycle.variant) ||
    !isValidString(bicycle.title) ||
    !isValidString(bicycle.location) ||
    !isValidString(bicycle.sellerId) ||
    !isValidString(bicycle.sellerName) ||
    !isValidString(bicycle.phone) ||
    !isValidString(bicycle.createdAt)
  ) {
    return false;
  }

  if (!Number.isFinite(Date.parse(bicycle.createdAt))) {
    return false;
  }

  if (
    !validListingTypes.includes(bicycle.listingType) ||
    !isValidYear(bicycle.manufacturingYear) ||
    !isValidPositiveNumber(bicycle.price) ||
    !isValidStock(bicycle.stock) ||
    typeof bicycle.negotiable !== "boolean"
  ) {
    return false;
  }

  if (
    !validBicycleTypes.includes(bicycle.bicycleType) ||
    !validFrameMaterials.includes(bicycle.frameMaterial) ||
    !validBrakeTypes.includes(bicycle.brakeType) ||
    !validSuspensions.includes(bicycle.suspension)
  ) {
    return false;
  }

  if (
    !isValidString(bicycle.frameSize) ||
    !isValidPositiveNumber(bicycle.wheelSize) ||
    !isValidNonNegativeNumber(bicycle.gearCount)
  ) {
    return false;
  }

  if (
    !Number.isInteger(bicycle.gearCount) ||
    typeof bicycle.isElectric !== "boolean"
  ) {
    return false;
  }

  if (
    bicycle.motorPowerKW !== undefined &&
    !isValidPositiveNumber(bicycle.motorPowerKW)
  ) {
    return false;
  }

  if (
    bicycle.batteryCapacityWh !== undefined &&
    !isValidPositiveNumber(bicycle.batteryCapacityWh)
  ) {
    return false;
  }

  if (
    bicycle.rangeKm !== undefined &&
    !isValidPositiveNumber(bicycle.rangeKm)
  ) {
    return false;
  }

  if (
    bicycle.isElectric &&
    (!isValidPositiveNumber(bicycle.motorPowerKW) ||
      !isValidPositiveNumber(bicycle.batteryCapacityWh) ||
      !isValidPositiveNumber(bicycle.rangeKm))
  ) {
    return false;
  }

  if (!validConditions.includes(bicycle.condition)) {
    return false;
  }

  if (bicycle.listingType === "new" && bicycle.condition !== "New") {
    return false;
  }

  if (
    bicycle.listingType === "used" &&
    !["Excellent", "Good", "Fair"].includes(bicycle.condition)
  ) {
    return false;
  }

  if (
    !validSellerTypes.includes(bicycle.sellerType) ||
    typeof bicycle.sellerVerified !== "boolean"
  ) {
    return false;
  }

  if (bicycle.listingType === "used" && bicycle.sellerType === "showroom") {
    return false;
  }

  if (!["available", "out-of-stock", "sold"].includes(bicycle.status)) {
    return false;
  }

  if (
    bicycle.listingStatus !== undefined &&
    !validListingStatuses.includes(bicycle.listingStatus)
  ) {
    return false;
  }

  if (
    !Array.isArray(bicycle.images) ||
    !bicycle.images.every(isValidString) ||
    !Array.isArray(bicycle.features) ||
    !bicycle.features.every(isValidString)
  ) {
    return false;
  }

  if (
    !isOptionalString(bicycle.address) ||
    !isOptionalString(bicycle.updatedAt)
  ) {
    return false;
  }

  if (
    bicycle.ownership !== undefined &&
    (!Number.isInteger(bicycle.ownership) || bicycle.ownership < 1)
  ) {
    return false;
  }

  if (bicycle.locationDetails !== undefined) {
    const location = bicycle.locationDetails;

    if (
      !location ||
      !isValidString(location.district) ||
      !isOptionalString(location.division) ||
      !isOptionalString(location.city) ||
      !isOptionalString(location.area)
    ) {
      return false;
    }
  }

  if (bicycle.contactPrivacy !== undefined) {
    if (
      typeof bicycle.contactPrivacy.showPhone !== "boolean" ||
      typeof bicycle.contactPrivacy.showWhatsApp !== "boolean"
    ) {
      return false;
    }
  }

  if (bicycle.documents !== undefined) {
    if (
      !Array.isArray(bicycle.documents) ||
      !bicycle.documents.every(
        (document) =>
          document &&
          isValidString(document.label) &&
          isValidString(document.type) &&
          isValidString(document.status),
      )
    ) {
      return false;
    }
  }

  if (bicycle.inspection !== undefined) {
    if (
      !bicycle.inspection ||
      ![
        "not_inspected",
        "scheduled",
        "passed",
        "passed_with_notes",
        "failed",
      ].includes(bicycle.inspection.status)
    ) {
      return false;
    }
  }

  return true;
}

// --------------------------------------------------
// NORMALIZATION
// --------------------------------------------------

function normalizeSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

function normalizeBicycle(value: unknown): Bicycle | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  try {
    const bicycle = value as Bicycle;

    if (
      !isValidString(bicycle.id) ||
      !isValidString(bicycle.slug) ||
      !isValidStock(bicycle.stock)
    ) {
      return null;
    }

    const listingStatus = bicycle.listingStatus ?? "pending";

    if (!validListingStatuses.includes(listingStatus)) {
      return null;
    }

    const normalized: Bicycle = {
      ...bicycle,
      id: bicycle.id.trim(),
      slug: bicycle.slug.trim(),
      brand: bicycle.brand.trim(),
      model: bicycle.model.trim(),
      variant: bicycle.variant.trim(),
      title: bicycle.title.trim(),
      frameSize: bicycle.frameSize.trim(),
      location: bicycle.location.trim(),
      address: bicycle.address?.trim(),
      sellerId: bicycle.sellerId.trim(),
      sellerName: bicycle.sellerName.trim(),
      phone: bicycle.phone?.trim(),
      description: bicycle.description.trim(),
      images: bicycle.images.map((image) => image.trim()),
      features: bicycle.features.map((feature) => feature.trim()),
      listingStatus,
      status:
        bicycle.status === "sold"
          ? "sold"
          : bicycle.stock > 0
            ? "available"
            : "out-of-stock",
    };

    return isValidBicycle(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

// --------------------------------------------------
// DUPLICATE HELPERS
// --------------------------------------------------

function hasDuplicateId(
  id: string,
  bicycles: Bicycle[],
  deletedBicycles: DeletedBicycle[],
  excludedId?: string,
): boolean {
  return (
    bicycles.some((item) => item.id !== excludedId && item.id === id) ||
    deletedBicycles.some(
      (item) => item.bicycle.id !== excludedId && item.bicycle.id === id,
    )
  );
}

function hasDuplicateSlug(
  slug: string,
  bicycles: Bicycle[],
  deletedBicycles: DeletedBicycle[],
  excludedId?: string,
): boolean {
  const normalizedSlug = normalizeSlug(slug);

  return (
    bicycles.some(
      (item) =>
        item.id !== excludedId && normalizeSlug(item.slug) === normalizedSlug,
    ) ||
    deletedBicycles.some(
      (item) =>
        item.bicycle.id !== excludedId &&
        normalizeSlug(item.bicycle.slug) === normalizedSlug,
    )
  );
}

// --------------------------------------------------
// SELLER OWNERSHIP
// --------------------------------------------------

function ownsBicycle(bicycle: Bicycle, seller: ActiveSeller): boolean {
  return (
    bicycle.sellerId === seller.id && bicycle.sellerType === seller.sellerType
  );
}

// --------------------------------------------------
// PERSISTED DATA NORMALIZATION
// --------------------------------------------------

function normalizeBicycles(value: unknown): Bicycle[] {
  if (!Array.isArray(value)) return [];

  const result: Bicycle[] = [];
  const usedIds = new Set<string>();
  const usedSlugs = new Set<string>();

  for (const item of value) {
    const bicycle = normalizeBicycle(item);

    if (!bicycle) continue;

    const id = bicycle.id;
    const slug = normalizeSlug(bicycle.slug);

    if (usedIds.has(id) || usedSlugs.has(slug)) {
      continue;
    }

    usedIds.add(id);
    usedSlugs.add(slug);
    result.push(bicycle);
  }

  return result;
}

function normalizeDeletedBicycles(value: unknown): DeletedBicycle[] {
  if (!Array.isArray(value)) return [];

  const result: DeletedBicycle[] = [];

  for (const item of value) {
    if (
      !item ||
      typeof item !== "object" ||
      typeof item.deletedAt !== "string" ||
      !Number.isFinite(Date.parse(item.deletedAt))
    ) {
      continue;
    }

    const bicycle = normalizeBicycle(item.bicycle);

    if (!bicycle) continue;

    result.push({
      bicycle,
      deletedAt: item.deletedAt,
    });
  }

  return result;
}

/**
 * Add missing demo records without replacing persisted records.
 *
 * Deleted demo bicycles are not seeded again after refresh.
 */
function mergeDemoBicycles(
  persistedBicycles: Bicycle[],
  deletedBicycles: DeletedBicycle[],
): Bicycle[] {
  const result = [...persistedBicycles];

  const usedIds = new Set<string>();
  const usedSlugs = new Set<string>();

  for (const bicycle of result) {
    usedIds.add(bicycle.id);
    usedSlugs.add(normalizeSlug(bicycle.slug));
  }

  for (const item of deletedBicycles) {
    usedIds.add(item.bicycle.id);
    usedSlugs.add(normalizeSlug(item.bicycle.slug));
  }

  const normalizedDemoBicycles = normalizeBicycles(demoBicycles);

  for (const demoBicycle of normalizedDemoBicycles) {
    const id = demoBicycle.id;
    const slug = normalizeSlug(demoBicycle.slug);

    if (usedIds.has(id) || usedSlugs.has(slug)) {
      continue;
    }

    result.push(demoBicycle);
    usedIds.add(id);
    usedSlugs.add(slug);
  }

  return result;
}

// --------------------------------------------------
// STORE
// --------------------------------------------------

export const useBicycleStore = create<BicycleState>()(
  persist(
    (set, get) => ({
      bicycles: normalizeBicycles(demoBicycles),
      deletedBicycles: [],

      // ----------------------------------------------
      // ADD BICYCLE
      // ----------------------------------------------

      addBicycle: (bicycle) => {
        if (!bicycle || !validListingTypes.includes(bicycle.listingType)) {
          return {
            success: false,
            message: "Invalid bicycle listing category.",
          };
        }

        const seller = getActiveSeller(bicycle.listingType);

        if (!seller) {
          return {
            success: false,
            message:
              "Your account is not eligible to publish this bicycle listing.",
          };
        }

        const newBicycle = normalizeBicycle({
          ...bicycle,
          sellerId: seller.id,
          sellerName: seller.name,
          sellerType: seller.sellerType,
          sellerVerified: seller.sellerVerified,
          sellerVerificationStatus: seller.sellerVerificationStatus,
          phone: seller.phone,
          contactPrivacy: bicycle.contactPrivacy ?? {
            showPhone: false,
            showWhatsApp: false,
          },
          listingStatus: "pending",
          status: "available",
        });

        if (!newBicycle) {
          return {
            success: false,
            message:
              "Some bicycle information is invalid. Please check the required fields.",
          };
        }

        const state = get();

        if (
          hasDuplicateId(newBicycle.id, state.bicycles, state.deletedBicycles)
        ) {
          return {
            success: false,
            message: "A bicycle listing with this ID already exists.",
          };
        }

        if (
          hasDuplicateSlug(
            newBicycle.slug,
            state.bicycles,
            state.deletedBicycles,
          )
        ) {
          return {
            success: false,
            message: "A bicycle listing with this URL already exists.",
          };
        }

        set((current) => ({
          bicycles: [newBicycle, ...current.bicycles],
        }));

        return {
          success: true,
          message:
            "Bicycle listing submitted successfully and is awaiting review.",
        };
      },

      // ----------------------------------------------
      // UPDATE BICYCLE
      // ----------------------------------------------

      updateBicycle: (id, updatedData) => {
        if (!id || !updatedData) {
          return {
            success: false,
            message: "Invalid bicycle update request.",
          };
        }

        const state = get();

        const existingBicycle = state.bicycles.find((item) => item.id === id);

        if (!existingBicycle) {
          return {
            success: false,
            message: "Bicycle listing not found.",
          };
        }

        const seller = getActiveSeller(existingBicycle.listingType);

        if (!seller || !ownsBicycle(existingBicycle, seller)) {
          return {
            success: false,
            message: "Listing not found or access denied.",
          };
        }

        const safeUpdates: Partial<Bicycle> = {};

        for (const field of editableFields) {
          if (Object.prototype.hasOwnProperty.call(updatedData, field)) {
            Object.assign(safeUpdates, {
              [field]: updatedData[field],
            });
          }
        }

        const updatedBicycle = normalizeBicycle({
          ...existingBicycle,
          ...safeUpdates,
          id: existingBicycle.id,
          slug: existingBicycle.slug,
          sellerId: existingBicycle.sellerId,
          sellerName: existingBicycle.sellerName,
          sellerType: existingBicycle.sellerType,
          sellerVerified: existingBicycle.sellerVerified,
          sellerVerificationStatus: existingBicycle.sellerVerificationStatus,
          listingStatus: existingBicycle.listingStatus,
          status: existingBicycle.status,
          phone: existingBicycle.phone,
          updatedAt: new Date().toISOString(),
        });

        if (!updatedBicycle) {
          return {
            success: false,
            message: "Invalid bicycle information.",
          };
        }

        if (
          hasDuplicateSlug(
            updatedBicycle.slug,
            state.bicycles,
            state.deletedBicycles,
            existingBicycle.id,
          )
        ) {
          return {
            success: false,
            message: "Another listing already uses this URL.",
          };
        }

        set((current) => ({
          bicycles: current.bicycles.map((item) =>
            item.id === id ? updatedBicycle : item,
          ),
        }));

        return {
          success: true,
          message: "Bicycle listing updated successfully.",
        };
      },

      // ----------------------------------------------
      // SOFT DELETE
      // ----------------------------------------------

      deleteBicycle: (id) => {
        const bicycle = get().bicycles.find((item) => item.id === id);

        if (!bicycle) {
          return {
            success: false,
            message: "Bicycle listing not found.",
          };
        }

        const seller = getActiveSeller(bicycle.listingType);

        if (!seller || !ownsBicycle(bicycle, seller)) {
          return {
            success: false,
            message: "Listing not found or access denied.",
          };
        }

        set((state) => ({
          bicycles: state.bicycles.filter((item) => item.id !== id),
          deletedBicycles: [
            {
              bicycle,
              deletedAt: new Date().toISOString(),
            },
            ...state.deletedBicycles,
          ],
        }));

        return {
          success: true,
          message: "Bicycle listing moved to deleted items.",
        };
      },

      // ----------------------------------------------
      // RESTORE BICYCLE
      // ----------------------------------------------

      restoreBicycle: (id) => {
        const state = get();

        const deletedItem = state.deletedBicycles.find(
          (item) => item.bicycle.id === id,
        );

        if (!deletedItem) {
          return {
            success: false,
            message: "Deleted bicycle listing not found.",
          };
        }

        const seller = getActiveSeller(deletedItem.bicycle.listingType);

        if (!seller || !ownsBicycle(deletedItem.bicycle, seller)) {
          return {
            success: false,
            message: "Listing not found or access denied.",
          };
        }

        const restoredBicycle = normalizeBicycle(deletedItem.bicycle);

        if (!restoredBicycle) {
          return {
            success: false,
            message: "Unable to restore invalid bicycle information.",
          };
        }

        const remainingDeleted = state.deletedBicycles.filter(
          (item) => item.bicycle.id !== id,
        );

        if (
          hasDuplicateId(
            restoredBicycle.id,
            state.bicycles,
            remainingDeleted,
          ) ||
          hasDuplicateSlug(
            restoredBicycle.slug,
            state.bicycles,
            remainingDeleted,
          )
        ) {
          return {
            success: false,
            message: "This bicycle conflicts with an existing listing.",
          };
        }

        set((current) => ({
          deletedBicycles: current.deletedBicycles.filter(
            (item) => item.bicycle.id !== id,
          ),
          bicycles: [restoredBicycle, ...current.bicycles],
        }));

        return {
          success: true,
          message: "Bicycle listing restored successfully.",
        };
      },

      // ----------------------------------------------
      // PERMANENTLY DELETE
      // ----------------------------------------------

      permanentlyDeleteBicycle: (id) => {
        const deletedItem = get().deletedBicycles.find(
          (item) => item.bicycle.id === id,
        );

        if (!deletedItem) {
          return {
            success: false,
            message: "Deleted bicycle listing not found.",
          };
        }

        const seller = getActiveSeller(deletedItem.bicycle.listingType);

        if (!seller || !ownsBicycle(deletedItem.bicycle, seller)) {
          return {
            success: false,
            message: "Listing not found or access denied.",
          };
        }

        set((state) => ({
          deletedBicycles: state.deletedBicycles.filter(
            (item) => item.bicycle.id !== id,
          ),
        }));

        return {
          success: true,
          message: "Bicycle listing permanently deleted.",
        };
      },

      // ----------------------------------------------
      // GET BICYCLE BY ID
      // ----------------------------------------------

      getBicycleById: (id) => {
        if (!id) return undefined;

        return get().bicycles.find((bicycle) => bicycle.id === id);
      },

      // ----------------------------------------------
      // GET BICYCLES BY SELLER
      // ----------------------------------------------

      getBicyclesBySellerId: (sellerId) => {
        const seller = getActiveSeller("used");

        const dealer = useDealerAuthStore.getState();

        const activeDealer = dealer.currentDealer?.id
          ? getActiveSeller("new")
          : null;

        const activeSeller =
          activeDealer?.id === sellerId ? activeDealer : seller;

        if (!activeSeller || activeSeller.id !== sellerId) {
          return [];
        }

        return get().bicycles.filter((bicycle) =>
          ownsBicycle(bicycle, activeSeller),
        );
      },

      // ----------------------------------------------
      // GET DELETED BICYCLES BY SELLER
      // ----------------------------------------------

      getDeletedBicyclesBySellerId: (sellerId) => {
        const customerSeller = getActiveSeller("used");

        const dealer = useDealerAuthStore.getState();

        const dealerSeller = dealer.currentDealer?.id
          ? getActiveSeller("new")
          : null;

        const activeSeller =
          dealerSeller?.id === sellerId ? dealerSeller : customerSeller;

        if (!activeSeller || activeSeller.id !== sellerId) {
          return [];
        }

        return get().deletedBicycles.filter((item) =>
          ownsBicycle(item.bicycle, activeSeller),
        );
      },
    }),
    {
      name: "autonest-bicycles",
      storage: createJSONStorage(() => localStorage),

      // ----------------------------------------------
      // SAFE PERSISTENCE + DEMO DATA SEEDING
      // ----------------------------------------------

      merge: (persistedState, currentState) => {
        const persisted = persistedState as PersistedBicycleState | undefined;

        const persistedBicycles = normalizeBicycles(persisted?.bicycles);

        const deletedBicycles = normalizeDeletedBicycles(
          persisted?.deletedBicycles,
        );

        const bicycles = mergeDemoBicycles(persistedBicycles, deletedBicycles);

        const activeIds = new Set(bicycles.map((item) => item.id));

        const activeSlugs = new Set(
          bicycles.map((item) => normalizeSlug(item.slug)),
        );

        const safeDeletedBicycles: DeletedBicycle[] = [];

        for (const item of deletedBicycles) {
          const id = item.bicycle.id;
          const slug = normalizeSlug(item.bicycle.slug);

          if (activeIds.has(id) || activeSlugs.has(slug)) {
            continue;
          }

          activeIds.add(id);
          activeSlugs.add(slug);

          safeDeletedBicycles.push(item);
        }

        return {
          ...currentState,
          bicycles,
          deletedBicycles: safeDeletedBicycles,
        };
      },
    },
  ),
);
