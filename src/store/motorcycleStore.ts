import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  Motorcycle,
  MotorcycleListingType,
  MotorcycleListingStatus,
  MotorcycleSellerType,
  MotorcycleSellerVerificationStatus,
} from "../types/motorcycle";

import { demoMotorcycles } from "../data/motorcycles";

import { useCustomerAuthStore } from "./customerAuthStore";

import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "./dealerAuthStore";

// --------------------------------------------------
// STORE TYPES
// --------------------------------------------------

interface DeletedMotorcycle {
  motorcycle: Motorcycle;
  deletedAt: string;
}

interface StoreActionResult {
  success: boolean;
  message: string;
}

interface MotorcycleState {
  motorcycles: Motorcycle[];
  deletedMotorcycles: DeletedMotorcycle[];

  addMotorcycle: (motorcycle: Motorcycle) => StoreActionResult;
  updateMotorcycle: (
    id: string,
    updatedData: Partial<Motorcycle>,
  ) => StoreActionResult;

  deleteMotorcycle: (id: string) => StoreActionResult;
  restoreMotorcycle: (id: string) => StoreActionResult;
  permanentlyDeleteMotorcycle: (id: string) => StoreActionResult;

  getMotorcycleById: (id: string) => Motorcycle | undefined;

  getMotorcyclesBySellerId: (sellerId: string) => Motorcycle[];
  getDeletedMotorcyclesBySellerId: (sellerId: string) => DeletedMotorcycle[];
}

interface PersistedMotorcycleState {
  motorcycles?: unknown;
  deletedMotorcycles?: unknown;
}

interface ActiveSeller {
  id: string;
  name: string;
  phone: string;
  sellerType: MotorcycleSellerType;
  sellerVerified: boolean;
  sellerVerificationStatus: MotorcycleSellerVerificationStatus;
}

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const validListingTypes: MotorcycleListingType[] = ["new", "used"];

const validListingStatuses: MotorcycleListingStatus[] = [
  "pending",
  "active",
  "inactive",
  "suspended",
];

const editableFields: (keyof Motorcycle)[] = [
  "brand",
  "model",
  "variant",
  "title",
  "manufacturingYear",
  "registrationYear",
  "engineCC",
  "motorPowerKW",
  "batteryCapacityKWh",
  "rangeKm",
  "mileage",
  "fuel",
  "transmission",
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

function getActiveSeller(
  listingType: MotorcycleListingType,
): ActiveSeller | null {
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

  // Individual customers can publish used motorcycles only.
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

function isValidMotorcycle(motorcycle: Motorcycle): boolean {
  if (
    !motorcycle ||
    typeof motorcycle !== "object" ||
    !isValidString(motorcycle.id) ||
    !isValidString(motorcycle.slug) ||
    !isValidString(motorcycle.brand) ||
    !isValidString(motorcycle.model) ||
    !isValidString(motorcycle.variant) ||
    !isValidString(motorcycle.title) ||
    !isValidString(motorcycle.location) ||
    !isValidString(motorcycle.sellerId) ||
    !isValidString(motorcycle.sellerName) ||
    !isValidString(motorcycle.phone) ||
    !isValidString(motorcycle.createdAt)
  ) {
    return false;
  }

  if (!Number.isFinite(Date.parse(motorcycle.createdAt))) {
    return false;
  }

  if (
    !validListingTypes.includes(motorcycle.listingType) ||
    !isValidYear(motorcycle.manufacturingYear) ||
    !isValidNonNegativeNumber(motorcycle.mileage) ||
    !isValidPositiveNumber(motorcycle.price) ||
    !isValidStock(motorcycle.stock) ||
    typeof motorcycle.negotiable !== "boolean"
  ) {
    return false;
  }

  if (
    motorcycle.registrationYear !== undefined &&
    (!isValidYear(motorcycle.registrationYear) ||
      motorcycle.registrationYear < motorcycle.manufacturingYear)
  ) {
    return false;
  }

  if (
    motorcycle.engineCC !== undefined &&
    !isValidNonNegativeNumber(motorcycle.engineCC)
  ) {
    return false;
  }

  if (
    motorcycle.motorPowerKW !== undefined &&
    !isValidPositiveNumber(motorcycle.motorPowerKW)
  ) {
    return false;
  }

  if (
    motorcycle.batteryCapacityKWh !== undefined &&
    !isValidPositiveNumber(motorcycle.batteryCapacityKWh)
  ) {
    return false;
  }

  if (
    motorcycle.rangeKm !== undefined &&
    !isValidPositiveNumber(motorcycle.rangeKm)
  ) {
    return false;
  }

  if (
    motorcycle.fuel !== "Electric" &&
    !isValidPositiveNumber(motorcycle.engineCC)
  ) {
    return false;
  }

  if (
    !["Petrol", "Electric", "Hybrid"].includes(motorcycle.fuel) ||
    !["Manual", "Automatic", "Semi-Automatic", "CVT"].includes(
      motorcycle.transmission,
    )
  ) {
    return false;
  }

  if (motorcycle.listingType === "new" && motorcycle.condition !== "New") {
    return false;
  }

  if (
    motorcycle.listingType === "used" &&
    !["Excellent", "Good", "Fair"].includes(motorcycle.condition)
  ) {
    return false;
  }

  if (
    !["individual", "dealer", "showroom"].includes(motorcycle.sellerType) ||
    typeof motorcycle.sellerVerified !== "boolean"
  ) {
    return false;
  }

  if (
    motorcycle.listingType === "used" &&
    motorcycle.sellerType === "showroom"
  ) {
    return false;
  }

  if (!["available", "out-of-stock", "sold"].includes(motorcycle.status)) {
    return false;
  }

  if (
    motorcycle.listingStatus !== undefined &&
    !validListingStatuses.includes(motorcycle.listingStatus)
  ) {
    return false;
  }

  if (
    !Array.isArray(motorcycle.images) ||
    !motorcycle.images.every(isValidString) ||
    !Array.isArray(motorcycle.features) ||
    !motorcycle.features.every(isValidString)
  ) {
    return false;
  }

  if (
    !isOptionalString(motorcycle.address) ||
    !isOptionalString(motorcycle.updatedAt)
  ) {
    return false;
  }

  if (
    motorcycle.ownership !== undefined &&
    (!Number.isInteger(motorcycle.ownership) || motorcycle.ownership < 1)
  ) {
    return false;
  }

  if (motorcycle.locationDetails !== undefined) {
    const location = motorcycle.locationDetails;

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

  if (motorcycle.contactPrivacy !== undefined) {
    if (
      typeof motorcycle.contactPrivacy.showPhone !== "boolean" ||
      typeof motorcycle.contactPrivacy.showWhatsApp !== "boolean"
    ) {
      return false;
    }
  }

  if (motorcycle.documents !== undefined) {
    if (
      !Array.isArray(motorcycle.documents) ||
      !motorcycle.documents.every(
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

  if (motorcycle.inspection !== undefined) {
    if (
      !motorcycle.inspection ||
      ![
        "not_inspected",
        "scheduled",
        "passed",
        "passed_with_notes",
        "failed",
      ].includes(motorcycle.inspection.status)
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

function normalizeMotorcycle(value: unknown): Motorcycle | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  try {
    const motorcycle = value as Motorcycle;

    if (
      !isValidString(motorcycle.id) ||
      !isValidString(motorcycle.slug) ||
      !isValidStock(motorcycle.stock)
    ) {
      return null;
    }

    const listingStatus = motorcycle.listingStatus ?? "pending";

    if (!validListingStatuses.includes(listingStatus)) {
      return null;
    }

    const normalized: Motorcycle = {
      ...motorcycle,
      id: motorcycle.id.trim(),
      slug: motorcycle.slug.trim(),
      brand: motorcycle.brand.trim(),
      model: motorcycle.model.trim(),
      variant: motorcycle.variant.trim(),
      title: motorcycle.title.trim(),
      location: motorcycle.location.trim(),
      address: motorcycle.address?.trim(),
      sellerId: motorcycle.sellerId.trim(),
      sellerName: motorcycle.sellerName.trim(),
      phone: motorcycle.phone?.trim(),
      description: motorcycle.description.trim(),
      images: motorcycle.images.map((image) => image.trim()),
      features: motorcycle.features.map((feature) => feature.trim()),
      listingStatus,
      status:
        motorcycle.status === "sold"
          ? "sold"
          : motorcycle.stock > 0
            ? "available"
            : "out-of-stock",
    };

    return isValidMotorcycle(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

// --------------------------------------------------
// DUPLICATE HELPERS
// --------------------------------------------------

function hasDuplicateId(
  id: string,
  motorcycles: Motorcycle[],
  deletedMotorcycles: DeletedMotorcycle[],
  excludedId?: string,
): boolean {
  return (
    motorcycles.some((item) => item.id !== excludedId && item.id === id) ||
    deletedMotorcycles.some(
      (item) => item.motorcycle.id !== excludedId && item.motorcycle.id === id,
    )
  );
}

function hasDuplicateSlug(
  slug: string,
  motorcycles: Motorcycle[],
  deletedMotorcycles: DeletedMotorcycle[],
  excludedId?: string,
): boolean {
  const normalizedSlug = normalizeSlug(slug);

  return (
    motorcycles.some(
      (item) =>
        item.id !== excludedId && normalizeSlug(item.slug) === normalizedSlug,
    ) ||
    deletedMotorcycles.some(
      (item) =>
        item.motorcycle.id !== excludedId &&
        normalizeSlug(item.motorcycle.slug) === normalizedSlug,
    )
  );
}

// --------------------------------------------------
// SELLER OWNERSHIP
// --------------------------------------------------

function ownsMotorcycle(motorcycle: Motorcycle, seller: ActiveSeller): boolean {
  return (
    motorcycle.sellerId === seller.id &&
    motorcycle.sellerType === seller.sellerType
  );
}

// --------------------------------------------------
// PERSISTED DATA NORMALIZATION
// --------------------------------------------------

function normalizeMotorcycles(value: unknown): Motorcycle[] {
  if (!Array.isArray(value)) return [];

  const result: Motorcycle[] = [];
  const usedIds = new Set<string>();
  const usedSlugs = new Set<string>();

  for (const item of value) {
    const motorcycle = normalizeMotorcycle(item);

    if (!motorcycle) continue;

    const id = motorcycle.id;
    const slug = normalizeSlug(motorcycle.slug);

    if (usedIds.has(id) || usedSlugs.has(slug)) {
      continue;
    }

    usedIds.add(id);
    usedSlugs.add(slug);
    result.push(motorcycle);
  }

  return result;
}

function normalizeDeletedMotorcycles(value: unknown): DeletedMotorcycle[] {
  if (!Array.isArray(value)) return [];

  const result: DeletedMotorcycle[] = [];

  for (const item of value) {
    if (
      !item ||
      typeof item !== "object" ||
      typeof item.deletedAt !== "string" ||
      !Number.isFinite(Date.parse(item.deletedAt))
    ) {
      continue;
    }

    const motorcycle = normalizeMotorcycle(item.motorcycle);

    if (!motorcycle) continue;

    result.push({
      motorcycle,
      deletedAt: item.deletedAt,
    });
  }

  return result;
}

/**
 * Add missing demo records without replacing persisted records.
 *
 * A demo motorcycle already present in active or deleted data
 * will not be seeded again. This preserves user edits and
 * prevents deleted demo records from reappearing after refresh.
 */
function mergeDemoMotorcycles(
  persistedMotorcycles: Motorcycle[],
  deletedMotorcycles: DeletedMotorcycle[],
): Motorcycle[] {
  const result = [...persistedMotorcycles];

  const usedIds = new Set<string>();
  const usedSlugs = new Set<string>();

  for (const motorcycle of result) {
    usedIds.add(motorcycle.id);
    usedSlugs.add(normalizeSlug(motorcycle.slug));
  }

  for (const item of deletedMotorcycles) {
    usedIds.add(item.motorcycle.id);
    usedSlugs.add(normalizeSlug(item.motorcycle.slug));
  }

  const normalizedDemoMotorcycles = normalizeMotorcycles(demoMotorcycles);

  for (const demoMotorcycle of normalizedDemoMotorcycles) {
    const id = demoMotorcycle.id;
    const slug = normalizeSlug(demoMotorcycle.slug);

    if (usedIds.has(id) || usedSlugs.has(slug)) {
      continue;
    }

    result.push(demoMotorcycle);
    usedIds.add(id);
    usedSlugs.add(slug);
  }

  return result;
}

// --------------------------------------------------
// STORE
// --------------------------------------------------

export const useMotorcycleStore = create<MotorcycleState>()(
  persist(
    (set, get) => ({
      motorcycles: normalizeMotorcycles(demoMotorcycles),
      deletedMotorcycles: [],

      // ----------------------------------------------
      // ADD MOTORCYCLE
      // ----------------------------------------------

      addMotorcycle: (motorcycle) => {
        if (
          !motorcycle ||
          !validListingTypes.includes(motorcycle.listingType)
        ) {
          return {
            success: false,
            message: "Invalid motorcycle listing category.",
          };
        }

        const seller = getActiveSeller(motorcycle.listingType);

        if (!seller) {
          return {
            success: false,
            message:
              "Your account is not eligible to publish this motorcycle listing.",
          };
        }

        const newMotorcycle = normalizeMotorcycle({
          ...motorcycle,
          sellerId: seller.id,
          sellerName: seller.name,
          sellerType: seller.sellerType,
          sellerVerified: seller.sellerVerified,
          sellerVerificationStatus: seller.sellerVerificationStatus,
          phone: seller.phone,
          contactPrivacy: motorcycle.contactPrivacy ?? {
            showPhone: false,
            showWhatsApp: false,
          },
          listingStatus: "pending",
          status: "available",
        });

        if (!newMotorcycle) {
          return {
            success: false,
            message:
              "Some motorcycle information is invalid. Please check the required fields.",
          };
        }

        const state = get();

        if (
          hasDuplicateId(
            newMotorcycle.id,
            state.motorcycles,
            state.deletedMotorcycles,
          )
        ) {
          return {
            success: false,
            message: "A motorcycle listing with this ID already exists.",
          };
        }

        if (
          hasDuplicateSlug(
            newMotorcycle.slug,
            state.motorcycles,
            state.deletedMotorcycles,
          )
        ) {
          return {
            success: false,
            message: "A motorcycle listing with this URL already exists.",
          };
        }

        set((current) => ({
          motorcycles: [newMotorcycle, ...current.motorcycles],
        }));

        return {
          success: true,
          message:
            "Motorcycle listing submitted successfully and is awaiting review.",
        };
      },

      // ----------------------------------------------
      // UPDATE MOTORCYCLE
      // ----------------------------------------------

      updateMotorcycle: (id, updatedData) => {
        if (!id || !updatedData) {
          return {
            success: false,
            message: "Invalid motorcycle update request.",
          };
        }

        const state = get();

        const existingMotorcycle = state.motorcycles.find(
          (item) => item.id === id,
        );

        if (!existingMotorcycle) {
          return {
            success: false,
            message: "Motorcycle listing not found.",
          };
        }

        const seller = getActiveSeller(existingMotorcycle.listingType);

        if (!seller || !ownsMotorcycle(existingMotorcycle, seller)) {
          return {
            success: false,
            message: "Listing not found or access denied.",
          };
        }

        const safeUpdates: Partial<Motorcycle> = {};

        for (const field of editableFields) {
          if (Object.prototype.hasOwnProperty.call(updatedData, field)) {
            Object.assign(safeUpdates, {
              [field]: updatedData[field],
            });
          }
        }

        const updatedMotorcycle = normalizeMotorcycle({
          ...existingMotorcycle,
          ...safeUpdates,
          id: existingMotorcycle.id,
          slug: existingMotorcycle.slug,
          sellerId: existingMotorcycle.sellerId,
          sellerName: existingMotorcycle.sellerName,
          sellerType: existingMotorcycle.sellerType,
          sellerVerified: existingMotorcycle.sellerVerified,
          sellerVerificationStatus: existingMotorcycle.sellerVerificationStatus,
          listingStatus: existingMotorcycle.listingStatus,
          status: existingMotorcycle.status,
          phone: existingMotorcycle.phone,
          updatedAt: new Date().toISOString(),
        });

        if (!updatedMotorcycle) {
          return {
            success: false,
            message: "Invalid motorcycle information.",
          };
        }

        if (
          hasDuplicateSlug(
            updatedMotorcycle.slug,
            state.motorcycles,
            state.deletedMotorcycles,
            existingMotorcycle.id,
          )
        ) {
          return {
            success: false,
            message: "Another listing already uses this URL.",
          };
        }

        set((current) => ({
          motorcycles: current.motorcycles.map((item) =>
            item.id === id ? updatedMotorcycle : item,
          ),
        }));

        return {
          success: true,
          message: "Motorcycle listing updated successfully.",
        };
      },

      // ----------------------------------------------
      // SOFT DELETE
      // ----------------------------------------------

      deleteMotorcycle: (id) => {
        const motorcycle = get().motorcycles.find((item) => item.id === id);

        if (!motorcycle) {
          return {
            success: false,
            message: "Motorcycle listing not found.",
          };
        }

        const seller = getActiveSeller(motorcycle.listingType);

        if (!seller || !ownsMotorcycle(motorcycle, seller)) {
          return {
            success: false,
            message: "Listing not found or access denied.",
          };
        }

        set((state) => ({
          motorcycles: state.motorcycles.filter((item) => item.id !== id),
          deletedMotorcycles: [
            {
              motorcycle,
              deletedAt: new Date().toISOString(),
            },
            ...state.deletedMotorcycles,
          ],
        }));

        return {
          success: true,
          message: "Motorcycle listing moved to deleted items.",
        };
      },

      // ----------------------------------------------
      // RESTORE MOTORCYCLE
      // ----------------------------------------------

      restoreMotorcycle: (id) => {
        const state = get();

        const deletedItem = state.deletedMotorcycles.find(
          (item) => item.motorcycle.id === id,
        );

        if (!deletedItem) {
          return {
            success: false,
            message: "Deleted motorcycle listing not found.",
          };
        }

        const seller = getActiveSeller(deletedItem.motorcycle.listingType);

        if (!seller || !ownsMotorcycle(deletedItem.motorcycle, seller)) {
          return {
            success: false,
            message: "Listing not found or access denied.",
          };
        }

        const restoredMotorcycle = normalizeMotorcycle(deletedItem.motorcycle);

        if (!restoredMotorcycle) {
          return {
            success: false,
            message: "Unable to restore invalid motorcycle information.",
          };
        }

        const remainingDeleted = state.deletedMotorcycles.filter(
          (item) => item.motorcycle.id !== id,
        );

        if (
          hasDuplicateId(
            restoredMotorcycle.id,
            state.motorcycles,
            remainingDeleted,
          ) ||
          hasDuplicateSlug(
            restoredMotorcycle.slug,
            state.motorcycles,
            remainingDeleted,
          )
        ) {
          return {
            success: false,
            message: "This motorcycle conflicts with an existing listing.",
          };
        }

        set((current) => ({
          deletedMotorcycles: current.deletedMotorcycles.filter(
            (item) => item.motorcycle.id !== id,
          ),
          motorcycles: [restoredMotorcycle, ...current.motorcycles],
        }));

        return {
          success: true,
          message: "Motorcycle listing restored successfully.",
        };
      },

      // ----------------------------------------------
      // PERMANENTLY DELETE
      // ----------------------------------------------

      permanentlyDeleteMotorcycle: (id) => {
        const deletedItem = get().deletedMotorcycles.find(
          (item) => item.motorcycle.id === id,
        );

        if (!deletedItem) {
          return {
            success: false,
            message: "Deleted motorcycle listing not found.",
          };
        }

        const seller = getActiveSeller(deletedItem.motorcycle.listingType);

        if (!seller || !ownsMotorcycle(deletedItem.motorcycle, seller)) {
          return {
            success: false,
            message: "Listing not found or access denied.",
          };
        }

        set((state) => ({
          deletedMotorcycles: state.deletedMotorcycles.filter(
            (item) => item.motorcycle.id !== id,
          ),
        }));

        return {
          success: true,
          message: "Motorcycle listing permanently deleted.",
        };
      },

      // ----------------------------------------------
      // GET MOTORCYCLE BY ID
      // ----------------------------------------------

      getMotorcycleById: (id) => {
        if (!id) return undefined;

        return get().motorcycles.find((motorcycle) => motorcycle.id === id);
      },

      // ----------------------------------------------
      // GET MOTORCYCLES BY SELLER
      // ----------------------------------------------

      getMotorcyclesBySellerId: (sellerId) => {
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

        return get().motorcycles.filter((motorcycle) =>
          ownsMotorcycle(motorcycle, activeSeller),
        );
      },

      // ----------------------------------------------
      // GET DELETED MOTORCYCLES BY SELLER
      // ----------------------------------------------

      getDeletedMotorcyclesBySellerId: (sellerId) => {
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

        return get().deletedMotorcycles.filter((item) =>
          ownsMotorcycle(item.motorcycle, activeSeller),
        );
      },
    }),
    {
      name: "autonest-motorcycles",
      storage: createJSONStorage(() => localStorage),

      // ----------------------------------------------
      // SAFE PERSISTENCE + DEMO DATA SEEDING
      // ----------------------------------------------

      merge: (persistedState, currentState) => {
        const persisted = persistedState as
          | PersistedMotorcycleState
          | undefined;

        const persistedMotorcycles = normalizeMotorcycles(
          persisted?.motorcycles,
        );

        const deletedMotorcycles = normalizeDeletedMotorcycles(
          persisted?.deletedMotorcycles,
        );

        // Preserve existing data and add only missing demo records.
        const motorcycles = mergeDemoMotorcycles(
          persistedMotorcycles,
          deletedMotorcycles,
        );

        // Remove deleted records that conflict with active records
        // or duplicate another deleted record.
        const activeIds = new Set(motorcycles.map((item) => item.id));

        const activeSlugs = new Set(
          motorcycles.map((item) => normalizeSlug(item.slug)),
        );

        const safeDeletedMotorcycles: DeletedMotorcycle[] = [];

        for (const item of deletedMotorcycles) {
          const id = item.motorcycle.id;
          const slug = normalizeSlug(item.motorcycle.slug);

          if (activeIds.has(id) || activeSlugs.has(slug)) {
            continue;
          }

          activeIds.add(id);
          activeSlugs.add(slug);

          safeDeletedMotorcycles.push(item);
        }

        return {
          ...currentState,
          motorcycles,
          deletedMotorcycles: safeDeletedMotorcycles,
        };
      },
    },
  ),
);
