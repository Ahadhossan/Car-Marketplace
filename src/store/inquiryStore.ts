import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  CarInquiry,
  MotorcycleInquiry,
  BicycleInquiry,
  MarketplaceInquiry,
  InquiryStatus,
  InquiryDealerResponse,
} from "../types/inquiry";

import type { NewCar } from "../types/newCar";
import type { Motorcycle } from "../types/motorcycle";
import type { Bicycle } from "../types/bicycle";

import { newCars as demoCars } from "../data/newCars";
import { dealers as demoDealers } from "../data/dealers";
import { demoMotorcycles } from "../data/motorcycles";
import { demoBicycles } from "../data/bicycles";

import { useCustomerAuthStore } from "./customerAuthStore";
import { useDealerAuthStore } from "./dealerAuthStore";
import { useNewCarStore } from "./newCarStore";
import { useMotorcycleStore } from "./motorcycleStore";
import { useBicycleStore } from "./bicycleStore";

// --------------------------------------------------
// STORE TYPES
// --------------------------------------------------

type InquiryActorRole = "customer" | "dealer" | "showroom" | "admin";

interface InquiryActor {
  id: string;
  name: string;
  role: InquiryActorRole;
}

interface InquiryState {
  inquiries: MarketplaceInquiry[];

  addInquiry: (inquiry: MarketplaceInquiry) => boolean;

  respondToInquiry: (
    inquiryId: string,
    actor: InquiryActor,
    message: string,
  ) => boolean;

  updateInquiryStatus: (
    inquiryId: string,
    actor: InquiryActor,
    status: InquiryStatus,
  ) => boolean;

  closeInquiry: (inquiryId: string, actor: InquiryActor) => boolean;

  getInquiryById: (inquiryId: string) => MarketplaceInquiry | undefined;
  getInquiryByReference: (reference: string) => MarketplaceInquiry | undefined;

  getInquiriesByCustomerId: (customerId: string) => MarketplaceInquiry[];
  getInquiriesByDealerId: (dealerId: string) => CarInquiry[];

  getInquiriesBySellerId: (sellerId: string) => MarketplaceInquiry[];
}

interface EligibleVehicle {
  id: string;
  slug: string;
  title: string;
  price: number;
  image?: string;
  sellerId: string;
  sellerName: string;
  sellerType: "dealer" | "showroom" | "individual" | "shop";
}

interface DemoDealer {
  id: string;
  name?: string;
  businessName?: string;
  verified?: boolean;
}

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const MAX_MESSAGE_LENGTH = 3000;
const MAX_RESPONSE_LENGTH = 3000;
const MAX_SUBJECT_LENGTH = 150;
const MAX_FUTURE_CLOCK_SKEW_MS = 60 * 1000;

const DEALER_ROLES: InquiryActorRole[] = ["dealer", "showroom"];

const SELLER_STATUSES: InquiryStatus[] = [
  "contacted",
  "follow-up",
  "resolved",
  "closed",
];

const VALID_ACTOR_ROLES: InquiryActorRole[] = [
  "customer",
  "dealer",
  "showroom",
  "admin",
];

const VALID_INQUIRY_STATUSES: InquiryStatus[] = [
  "new",
  "contacted",
  "follow-up",
  "resolved",
  "closed",
];

// --------------------------------------------------
// GENERAL VALIDATION
// --------------------------------------------------

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    !Number.isNaN(Date.parse(value))
  );
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidBangladeshPhone(phone: string): boolean {
  const normalizedPhone = phone.replace(/[\s()-]/g, "");

  return /^(?:01[3-9]\d{8}|\+?8801[3-9]\d{8})$/.test(normalizedPhone);
}

function isValidActor(actor: InquiryActor): boolean {
  return Boolean(
    actor &&
    isNonEmptyString(actor.id) &&
    isNonEmptyString(actor.name) &&
    VALID_ACTOR_ROLES.includes(actor.role),
  );
}

function isDealerActor(actor: InquiryActor): boolean {
  return DEALER_ROLES.includes(actor.role);
}

function isValidInquiryStatus(status: unknown): status is InquiryStatus {
  return (
    typeof status === "string" &&
    VALID_INQUIRY_STATUSES.includes(status as InquiryStatus)
  );
}

function isValidOptionalString(value: unknown, maxLength: number): boolean {
  return (
    value === undefined ||
    (typeof value === "string" && value.length <= maxLength)
  );
}

function isValidPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

// --------------------------------------------------
// INQUIRY CATEGORY HELPERS
// --------------------------------------------------

function isCarInquiry(inquiry: MarketplaceInquiry): inquiry is CarInquiry {
  return "carId" in inquiry;
}

function isMotorcycleInquiry(
  inquiry: MarketplaceInquiry,
): inquiry is MotorcycleInquiry {
  return "motorcycleId" in inquiry;
}

function isBicycleInquiry(
  inquiry: MarketplaceInquiry,
): inquiry is BicycleInquiry {
  return "bicycleId" in inquiry;
}

function getInquirySellerId(inquiry: MarketplaceInquiry): string {
  if (isCarInquiry(inquiry)) {
    return inquiry.dealerId;
  }

  return inquiry.sellerId;
}

function getInquirySellerName(inquiry: MarketplaceInquiry): string {
  if (isCarInquiry(inquiry)) {
    return inquiry.dealerName;
  }

  return inquiry.sellerName;
}

// --------------------------------------------------
// AUTHENTICATION HELPERS
// --------------------------------------------------

/**
 * An active dealer session blocks customer-side inquiry creation.
 */
function hasActiveDealerSession(): boolean {
  return Boolean(useDealerAuthStore.getState().currentDealer);
}

function getAuthenticatedCustomer() {
  if (hasActiveDealerSession()) {
    return null;
  }

  const customerState = useCustomerAuthStore.getState();
  const currentCustomer = customerState.currentCustomer;

  if (!currentCustomer || !customerState.isAuthenticated()) {
    return null;
  }

  const customer = customerState.customers.find(
    (item) => item.id === currentCustomer.id && item.accountStatus === "active",
  );

  if (!customer) {
    return null;
  }

  return {
    id: customer.id,
    fullName: customer.fullName,
    email: customer.email,
    phone: customer.phone,
  };
}

/**
 * Returns an authenticated and eligible dealer.
 */
function getAuthenticatedDealer() {
  const dealerState = useDealerAuthStore.getState();
  const currentDealer = dealerState.currentDealer;

  if (!currentDealer || !dealerState.isAuthenticated()) {
    return null;
  }

  const dealer = dealerState.dealers.find(
    (item) =>
      item.id === currentDealer.id &&
      (item.accountStatus ?? "active") === "active" &&
      item.registrationStatus === "approved" &&
      Boolean(item.registrationCompletedAt) &&
      (item.registrationCategory === "authorized-dealer" ||
        item.registrationCategory === "registered-showroom"),
  );

  if (!dealer) {
    return null;
  }

  return {
    id: dealer.id,
    businessName: dealer.businessName,
    registrationCategory: dealer.registrationCategory,
  };
}

function getApprovedRegisteredDealer(dealerId: string) {
  const dealerState = useDealerAuthStore.getState();

  const dealer = dealerState.dealers.find(
    (item) =>
      item.id === dealerId &&
      (item.accountStatus ?? "active") === "active" &&
      item.registrationStatus === "approved" &&
      Boolean(item.registrationCompletedAt) &&
      (item.registrationCategory === "authorized-dealer" ||
        item.registrationCategory === "registered-showroom"),
  );

  if (!dealer || !isNonEmptyString(dealer.businessName)) {
    return null;
  }

  return {
    id: dealer.id,
    businessName: dealer.businessName.trim(),
    registrationCategory: dealer.registrationCategory,
  };
}

function isAuthenticatedDealerActor(actor: InquiryActor): boolean {
  if (!isDealerActor(actor)) {
    return false;
  }

  const dealer = getAuthenticatedDealer();

  if (!dealer || dealer.id !== actor.id) {
    return false;
  }

  const expectedRole =
    dealer.registrationCategory === "registered-showroom"
      ? "showroom"
      : "dealer";

  return actor.role === expectedRole;
}

function isAuthenticatedCustomerActor(actor: InquiryActor): boolean {
  if (actor.role !== "customer") {
    return false;
  }

  const customer = getAuthenticatedCustomer();

  return Boolean(customer && customer.id === actor.id);
}

// --------------------------------------------------
// SELLER ACCESS
// --------------------------------------------------

function isInquirySeller(
  inquiry: MarketplaceInquiry,
  actor: InquiryActor,
): boolean {
  if (getInquirySellerId(inquiry) !== actor.id) {
    return false;
  }

  if (isCarInquiry(inquiry)) {
    return isAuthenticatedDealerActor(actor);
  }

  if (actor.role === "customer") {
    return isAuthenticatedCustomerActor(actor);
  }

  return isAuthenticatedDealerActor(actor);
}

function isInquiryCustomer(
  inquiry: MarketplaceInquiry,
  actor: InquiryActor,
): boolean {
  return isAuthenticatedCustomerActor(actor) && inquiry.customerId === actor.id;
}

function canCurrentUserAccessInquiry(inquiry: MarketplaceInquiry): boolean {
  if (hasActiveDealerSession()) {
    const dealer = getAuthenticatedDealer();

    return Boolean(dealer && getInquirySellerId(inquiry) === dealer.id);
  }

  const customer = getAuthenticatedCustomer();

  if (!customer) {
    return false;
  }

  // Customer can access inquiries they sent.
  if (inquiry.customerId === customer.id) {
    return true;
  }

  // Individual customers can also receive inquiries
  // for their own used Motorcycle/Bicycle listings.
  if (!isCarInquiry(inquiry) && getInquirySellerId(inquiry) === customer.id) {
    return true;
  }

  return false;
}

// --------------------------------------------------
// CAR INVENTORY VALIDATION
// --------------------------------------------------

interface InquiryCar {
  id: string;
  slug: string;
  title: string;
  price: number;
  images?: string[];
  stock?: number;
  status?: string;
  listingStatus?: string;
  dealerId: string;
}

function isValidInventoryCar(value: unknown): value is InquiryCar {
  if (!value || typeof value !== "object") {
    return false;
  }

  const car = value as Partial<InquiryCar>;

  return Boolean(
    isNonEmptyString(car.id) &&
    isNonEmptyString(car.slug) &&
    isNonEmptyString(car.title) &&
    isNonEmptyString(car.dealerId) &&
    isValidPrice(car.price),
  );
}

function getEligibleInquiryCar(
  carId: string,
  dealerId: string,
): EligibleVehicle | null {
  const normalizedCarId = carId.trim();
  const normalizedDealerId = dealerId.trim();

  if (!normalizedCarId || !normalizedDealerId) {
    return null;
  }

  // Registered inventory.
  const registeredCar = useNewCarStore.getState().getCarById(normalizedCarId);

  if (registeredCar) {
    const car = registeredCar as NewCar & InquiryCar;

    if (
      car.id !== normalizedCarId ||
      car.dealerId !== normalizedDealerId ||
      (car.listingStatus ?? "active") !== "active" ||
      !Number.isInteger(car.stock) ||
      car.stock <= 0 ||
      car.status !== "available" ||
      !isValidInventoryCar(car)
    ) {
      return null;
    }

    const dealer = getApprovedRegisteredDealer(car.dealerId);

    if (!dealer) {
      return null;
    }

    return {
      id: car.id,
      slug: car.slug,
      title: car.title,
      price: car.price,
      image: car.images?.[0],
      sellerId: dealer.id,
      sellerName: dealer.businessName,
      sellerType:
        dealer.registrationCategory === "registered-showroom"
          ? "showroom"
          : "dealer",
    };
  }

  // Demo inventory.
  const demoCar = (demoCars as unknown as InquiryCar[]).find(
    (item) => item.id === normalizedCarId,
  );

  if (
    !demoCar ||
    demoCar.dealerId !== normalizedDealerId ||
    !isValidInventoryCar(demoCar) ||
    (demoCar.status !== undefined && demoCar.status !== "available") ||
    (demoCar.listingStatus !== undefined &&
      demoCar.listingStatus !== "active") ||
    (demoCar.stock !== undefined &&
      (!Number.isInteger(demoCar.stock) || demoCar.stock <= 0))
  ) {
    return null;
  }

  const demoDealer = (demoDealers as unknown as DemoDealer[]).find(
    (item) => item.id === demoCar.dealerId,
  );

  if (!demoDealer || demoDealer.verified !== true) {
    return null;
  }

  const dealerName = demoDealer.businessName?.trim() || demoDealer.name?.trim();

  if (!isNonEmptyString(dealerName)) {
    return null;
  }

  return {
    id: demoCar.id,
    slug: demoCar.slug,
    title: demoCar.title,
    price: demoCar.price,
    image: demoCar.images?.[0],
    sellerId: demoDealer.id,
    sellerName: dealerName,
    sellerType: "dealer",
  };
}

// --------------------------------------------------
// MOTORCYCLE INVENTORY VALIDATION
// --------------------------------------------------

function isEligibleMotorcycle(motorcycle: Motorcycle): boolean {
  return Boolean(
    motorcycle &&
    isNonEmptyString(motorcycle.id) &&
    isNonEmptyString(motorcycle.slug) &&
    isNonEmptyString(motorcycle.title) &&
    isNonEmptyString(motorcycle.sellerId) &&
    isNonEmptyString(motorcycle.sellerName) &&
    isValidPrice(motorcycle.price) &&
    motorcycle.price > 0 &&
    motorcycle.status === "available" &&
    motorcycle.listingStatus === "active" &&
    Number.isInteger(motorcycle.stock) &&
    motorcycle.stock > 0,
  );
}

function getEligibleInquiryMotorcycle(
  motorcycleId: string,
  sellerId: string,
): EligibleVehicle | null {
  const id = motorcycleId.trim();
  const normalizedSellerId = sellerId.trim();

  if (!id || !normalizedSellerId) {
    return null;
  }

  const registeredMotorcycle = useMotorcycleStore
    .getState()
    .getMotorcycleById(id);

  if (registeredMotorcycle) {
    if (
      registeredMotorcycle.sellerId !== normalizedSellerId ||
      !isEligibleMotorcycle(registeredMotorcycle)
    ) {
      return null;
    }

    if (registeredMotorcycle.sellerType === "individual") {
      const customerState = useCustomerAuthStore.getState();

      const seller = customerState.customers.find(
        (item) =>
          item.id === normalizedSellerId && item.accountStatus === "active",
      );

      if (!seller) {
        return null;
      }
    } else {
      const dealer = getApprovedRegisteredDealer(normalizedSellerId);

      if (!dealer) {
        return null;
      }
    }

    return {
      id: registeredMotorcycle.id,
      slug: registeredMotorcycle.slug,
      title: registeredMotorcycle.title,
      price: registeredMotorcycle.price,
      image: registeredMotorcycle.images?.[0],
      sellerId: registeredMotorcycle.sellerId,
      sellerName: registeredMotorcycle.sellerName,
      sellerType: registeredMotorcycle.sellerType,
    };
  }

  // Trusted demo seed inventory.
  const demoMotorcycle = demoMotorcycles.find((item) => item.id === id);

  if (
    !demoMotorcycle ||
    demoMotorcycle.sellerId !== normalizedSellerId ||
    !isEligibleMotorcycle(demoMotorcycle)
  ) {
    return null;
  }

  return {
    id: demoMotorcycle.id,
    slug: demoMotorcycle.slug,
    title: demoMotorcycle.title,
    price: demoMotorcycle.price,
    image: demoMotorcycle.images?.[0],
    sellerId: demoMotorcycle.sellerId,
    sellerName: demoMotorcycle.sellerName,
    sellerType: demoMotorcycle.sellerType,
  };
}

// --------------------------------------------------
// BICYCLE INVENTORY VALIDATION
// --------------------------------------------------

function isEligibleBicycle(bicycle: Bicycle): boolean {
  return Boolean(
    bicycle &&
    isNonEmptyString(bicycle.id) &&
    isNonEmptyString(bicycle.slug) &&
    isNonEmptyString(bicycle.title) &&
    isNonEmptyString(bicycle.sellerId) &&
    isNonEmptyString(bicycle.sellerName) &&
    isValidPrice(bicycle.price) &&
    bicycle.price > 0 &&
    bicycle.status === "available" &&
    bicycle.listingStatus === "active" &&
    Number.isInteger(bicycle.stock) &&
    bicycle.stock > 0,
  );
}

function getEligibleInquiryBicycle(
  bicycleId: string,
  sellerId: string,
): EligibleVehicle | null {
  const id = bicycleId.trim();
  const normalizedSellerId = sellerId.trim();

  if (!id || !normalizedSellerId) {
    return null;
  }

  const registeredBicycle = useBicycleStore.getState().getBicycleById(id);

  if (registeredBicycle) {
    if (
      registeredBicycle.sellerId !== normalizedSellerId ||
      !isEligibleBicycle(registeredBicycle)
    ) {
      return null;
    }

    if (registeredBicycle.sellerType === "individual") {
      const customerState = useCustomerAuthStore.getState();

      const seller = customerState.customers.find(
        (item) =>
          item.id === normalizedSellerId && item.accountStatus === "active",
      );

      if (!seller) {
        return null;
      }
    } else {
      const dealer = getApprovedRegisteredDealer(normalizedSellerId);

      if (!dealer) {
        return null;
      }
    }

    return {
      id: registeredBicycle.id,
      slug: registeredBicycle.slug,
      title: registeredBicycle.title,
      price: registeredBicycle.price,
      image: registeredBicycle.images?.[0],
      sellerId: registeredBicycle.sellerId,
      sellerName: registeredBicycle.sellerName,
      sellerType: registeredBicycle.sellerType,
    };
  }

  // Trusted demo seed inventory.
  const demoBicycle = demoBicycles.find((item) => item.id === id);

  if (
    !demoBicycle ||
    demoBicycle.sellerId !== normalizedSellerId ||
    !isEligibleBicycle(demoBicycle)
  ) {
    return null;
  }

  return {
    id: demoBicycle.id,
    slug: demoBicycle.slug,
    title: demoBicycle.title,
    price: demoBicycle.price,
    image: demoBicycle.images?.[0],
    sellerId: demoBicycle.sellerId,
    sellerName: demoBicycle.sellerName,
    sellerType: demoBicycle.sellerType,
  };
}

// --------------------------------------------------
// STATUS TRANSITIONS
// --------------------------------------------------

function canTransitionStatus(
  currentStatus: InquiryStatus,
  nextStatus: InquiryStatus,
): boolean {
  if (currentStatus === nextStatus || currentStatus === "closed") {
    return false;
  }

  switch (currentStatus) {
    case "new":
      return nextStatus === "contacted" || nextStatus === "closed";

    case "contacted":
      return (
        nextStatus === "follow-up" ||
        nextStatus === "resolved" ||
        nextStatus === "closed"
      );

    case "follow-up":
      return (
        nextStatus === "contacted" ||
        nextStatus === "resolved" ||
        nextStatus === "closed"
      );

    case "resolved":
      return nextStatus === "closed";

    default:
      return false;
  }
}

// --------------------------------------------------
// PERSISTED DATA VALIDATION
// --------------------------------------------------

function isValidCommonInquiry(value: unknown): boolean {
  if (!value || typeof value !== "object") {
    return false;
  }

  const item = value as Record<string, unknown>;

  return Boolean(
    isNonEmptyString(item.id) &&
    isNonEmptyString(item.referenceNumber) &&
    isNonEmptyString(item.customerId) &&
    isNonEmptyString(item.customerName) &&
    isNonEmptyString(item.customerEmail) &&
    isNonEmptyString(item.customerPhone) &&
    isNonEmptyString(item.message) &&
    isValidInquiryStatus(item.status) &&
    isValidDate(item.createdAt) &&
    isValidDate(item.updatedAt) &&
    isValidPrice(item.carPrice ?? item.motorcyclePrice ?? item.bicyclePrice) &&
    isValidEmail(item.customerEmail as string) &&
    isValidBangladeshPhone(item.customerPhone as string) &&
    (item.message as string).trim().length > 0 &&
    (item.message as string).length <= MAX_MESSAGE_LENGTH &&
    (item.subject === undefined ||
      (typeof item.subject === "string" &&
        item.subject.length <= MAX_SUBJECT_LENGTH)),
  );
}

function isValidDealerResponse(
  value: unknown,
  sellerId: string,
): value is InquiryDealerResponse {
  if (!value || typeof value !== "object") {
    return false;
  }

  const response = value as Partial<InquiryDealerResponse>;

  return Boolean(
    isNonEmptyString(response.message) &&
    response.message.length <= MAX_RESPONSE_LENGTH &&
    isNonEmptyString(response.respondedById) &&
    response.respondedById === sellerId &&
    isNonEmptyString(response.respondedByName) &&
    isValidDate(response.respondedAt),
  );
}

function isPersistedInquiry(value: unknown): value is MarketplaceInquiry {
  if (!isValidCommonInquiry(value)) {
    return false;
  }

  const item = value as Record<string, unknown>;

  let sellerId: string;

  if ("carId" in item) {
    const car = item as unknown as CarInquiry;

    if (
      !isNonEmptyString(car.carId) ||
      !isNonEmptyString(car.carSlug) ||
      !isNonEmptyString(car.carTitle) ||
      !isNonEmptyString(car.dealerId) ||
      !isNonEmptyString(car.dealerName) ||
      !isValidPrice(car.carPrice)
    ) {
      return false;
    }

    sellerId = car.dealerId;
  } else if ("motorcycleId" in item) {
    const motorcycle = item as unknown as MotorcycleInquiry;

    if (
      motorcycle.category !== "motorcycle" ||
      !isNonEmptyString(motorcycle.motorcycleId) ||
      !isNonEmptyString(motorcycle.motorcycleSlug) ||
      !isNonEmptyString(motorcycle.motorcycleTitle) ||
      !isNonEmptyString(motorcycle.sellerId) ||
      !isNonEmptyString(motorcycle.sellerName) ||
      !isValidPrice(motorcycle.motorcyclePrice) ||
      !["individual", "dealer", "showroom"].includes(motorcycle.sellerType)
    ) {
      return false;
    }

    sellerId = motorcycle.sellerId;
  } else if ("bicycleId" in item) {
    const bicycle = item as unknown as BicycleInquiry;

    if (
      bicycle.category !== "bicycle" ||
      !isNonEmptyString(bicycle.bicycleId) ||
      !isNonEmptyString(bicycle.bicycleSlug) ||
      !isNonEmptyString(bicycle.bicycleTitle) ||
      !isNonEmptyString(bicycle.sellerId) ||
      !isNonEmptyString(bicycle.sellerName) ||
      !isValidPrice(bicycle.bicyclePrice) ||
      !["individual", "dealer", "shop", "showroom"].includes(bicycle.sellerType)
    ) {
      return false;
    }

    sellerId = bicycle.sellerId;
  } else {
    return false;
  }

  if (
    item.dealerResponse !== undefined &&
    !isValidDealerResponse(item.dealerResponse, sellerId)
  ) {
    return false;
  }

  if (item.respondedAt !== undefined && !isValidDate(item.respondedAt)) {
    return false;
  }

  if (item.closedAt !== undefined && !isValidDate(item.closedAt)) {
    return false;
  }

  if (
    item.status === "closed" &&
    !isValidDate(item.closedAt ?? item.updatedAt)
  ) {
    return false;
  }

  return (
    new Date(item.updatedAt as string).getTime() >=
    new Date(item.createdAt as string).getTime()
  );
}

/**
 * Keeps valid legacy Car inquiries and new category inquiries.
 * Removes malformed records and duplicate IDs/references.
 */
function normalizePersistedInquiries(value: unknown): MarketplaceInquiry[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const inquiries: MarketplaceInquiry[] = [];
  const seenIds = new Set<string>();
  const seenReferences = new Set<string>();

  for (const item of value) {
    if (!isPersistedInquiry(item)) {
      continue;
    }

    const id = item.id.trim();
    const reference = item.referenceNumber.trim().toLowerCase();

    if (seenIds.has(id) || seenReferences.has(reference)) {
      continue;
    }

    seenIds.add(id);
    seenReferences.add(reference);

    inquiries.push({
      ...item,
      id,
      referenceNumber: item.referenceNumber.trim(),
      customerId: item.customerId.trim(),
      customerName: item.customerName.trim(),
      customerEmail: item.customerEmail.trim().toLowerCase(),
      customerPhone: item.customerPhone.trim(),
      subject: item.subject?.trim() || undefined,
      message: item.message.trim(),
      closedAt:
        item.status === "closed"
          ? item.closedAt || item.updatedAt
          : item.closedAt,
    } as MarketplaceInquiry);
  }

  return inquiries;
}

// --------------------------------------------------
// TRUSTED INQUIRY CREATION
// --------------------------------------------------

function createTrustedInquiry(
  inquiry: MarketplaceInquiry,
  customer: NonNullable<ReturnType<typeof getAuthenticatedCustomer>>,
  vehicle: EligibleVehicle,
): MarketplaceInquiry {
  const createdAt = new Date(inquiry.createdAt).toISOString();

  const common = {
    id: inquiry.id.trim(),
    referenceNumber: inquiry.referenceNumber.trim(),

    customerId: customer.id,
    customerName: customer.fullName.trim(),
    customerEmail: customer.email.trim().toLowerCase(),
    customerPhone: customer.phone.trim(),

    subject: inquiry.subject?.trim() || undefined,
    message: inquiry.message.trim(),

    status: "new" as const,
    createdAt,
    updatedAt: createdAt,
  };

  if (isCarInquiry(inquiry)) {
    return {
      ...common,
      carId: vehicle.id,
      carSlug: vehicle.slug,
      carTitle: vehicle.title,
      carImage: vehicle.image,
      carPrice: vehicle.price,
      dealerId: vehicle.sellerId,
      dealerName: vehicle.sellerName,
    };
  }

  if (isMotorcycleInquiry(inquiry)) {
    return {
      ...common,
      category: "motorcycle",
      motorcycleId: vehicle.id,
      motorcycleSlug: vehicle.slug,
      motorcycleTitle: vehicle.title,
      motorcycleImage: vehicle.image,
      motorcyclePrice: vehicle.price,
      sellerId: vehicle.sellerId,
      sellerName: vehicle.sellerName,
      sellerType: vehicle.sellerType as MotorcycleInquiry["sellerType"],
    };
  }

  return {
    ...common,
    category: "bicycle",
    bicycleId: vehicle.id,
    bicycleSlug: vehicle.slug,
    bicycleTitle: vehicle.title,
    bicycleImage: vehicle.image,
    bicyclePrice: vehicle.price,
    sellerId: vehicle.sellerId,
    sellerName: vehicle.sellerName,
    sellerType: vehicle.sellerType as BicycleInquiry["sellerType"],
  };
}

// --------------------------------------------------
// STORE
// --------------------------------------------------

export const useInquiryStore = create<InquiryState>()(
  persist(
    (set, get) => ({
      inquiries: [],

      // ----------------------------------------------
      // CREATE INQUIRY
      // ----------------------------------------------

      addInquiry: (inquiry) => {
        if (
          hasActiveDealerSession() ||
          !inquiry ||
          typeof inquiry !== "object"
        ) {
          return false;
        }

        const customer = getAuthenticatedCustomer();

        if (!customer) {
          return false;
        }

        if (
          !isNonEmptyString(inquiry.id) ||
          !isNonEmptyString(inquiry.referenceNumber) ||
          !isNonEmptyString(inquiry.customerId) ||
          !isNonEmptyString(inquiry.message) ||
          inquiry.customerId.trim() !== customer.id ||
          inquiry.message.trim().length > MAX_MESSAGE_LENGTH ||
          !isValidOptionalString(inquiry.subject, MAX_SUBJECT_LENGTH) ||
          (inquiry.status !== "new" && inquiry.status !== undefined)
        ) {
          return false;
        }

        if (
          !isValidEmail(customer.email) ||
          !isValidBangladeshPhone(customer.phone)
        ) {
          return false;
        }

        if (
          !isValidDate(inquiry.createdAt) ||
          new Date(inquiry.createdAt).getTime() >
            Date.now() + MAX_FUTURE_CLOCK_SKEW_MS
        ) {
          return false;
        }

        let vehicle: EligibleVehicle | null = null;

        if (isCarInquiry(inquiry)) {
          if (
            !isNonEmptyString(inquiry.carId) ||
            !isNonEmptyString(inquiry.dealerId)
          ) {
            return false;
          }

          vehicle = getEligibleInquiryCar(inquiry.carId, inquiry.dealerId);
        } else if (isMotorcycleInquiry(inquiry)) {
          if (
            inquiry.category !== "motorcycle" ||
            !isNonEmptyString(inquiry.motorcycleId) ||
            !isNonEmptyString(inquiry.sellerId)
          ) {
            return false;
          }

          vehicle = getEligibleInquiryMotorcycle(
            inquiry.motorcycleId,
            inquiry.sellerId,
          );
        } else if (isBicycleInquiry(inquiry)) {
          if (
            inquiry.category !== "bicycle" ||
            !isNonEmptyString(inquiry.bicycleId) ||
            !isNonEmptyString(inquiry.sellerId)
          ) {
            return false;
          }

          vehicle = getEligibleInquiryBicycle(
            inquiry.bicycleId,
            inquiry.sellerId,
          );
        } else {
          return false;
        }

        if (!vehicle) {
          return false;
        }

        const newInquiry = createTrustedInquiry(inquiry, customer, vehicle);

        let success = false;

        set((state) => {
          const duplicateExists = state.inquiries.some(
            (existing) =>
              existing.id === newInquiry.id ||
              existing.referenceNumber.toLowerCase() ===
                newInquiry.referenceNumber.toLowerCase(),
          );

          if (duplicateExists) {
            return state;
          }

          success = true;

          return {
            inquiries: [newInquiry, ...state.inquiries],
          };
        });

        return success;
      },

      // ----------------------------------------------
      // SELLER RESPONSE
      // ----------------------------------------------

      respondToInquiry: (inquiryId, actor, message) => {
        if (
          !isNonEmptyString(inquiryId) ||
          !isValidActor(actor) ||
          typeof message !== "string"
        ) {
          return false;
        }

        const trimmedMessage = message.trim();

        if (!trimmedMessage || trimmedMessage.length > MAX_RESPONSE_LENGTH) {
          return false;
        }

        let success = false;

        set((state) => ({
          inquiries: state.inquiries.map((inquiry) => {
            if (
              inquiry.id !== inquiryId.trim() ||
              !isInquirySeller(inquiry, actor) ||
              inquiry.status === "resolved" ||
              inquiry.status === "closed"
            ) {
              return inquiry;
            }

            const respondedAt = new Date().toISOString();
            const sellerName = getInquirySellerName(inquiry);

            const response: InquiryDealerResponse = {
              message: trimmedMessage,
              respondedById: actor.id,
              respondedByName: sellerName,
              respondedAt,
            };

            success = true;

            return {
              ...inquiry,
              dealerResponse: response,
              respondedAt,
              status: "contacted",
              updatedAt: respondedAt,
            };
          }),
        }));

        return success;
      },

      // ----------------------------------------------
      // UPDATE INQUIRY STATUS
      // ----------------------------------------------

      updateInquiryStatus: (inquiryId, actor, status) => {
        if (
          !isNonEmptyString(inquiryId) ||
          !isValidActor(actor) ||
          !isValidInquiryStatus(status) ||
          !SELLER_STATUSES.includes(status)
        ) {
          return false;
        }

        let success = false;

        set((state) => ({
          inquiries: state.inquiries.map((inquiry) => {
            if (
              inquiry.id !== inquiryId.trim() ||
              !isInquirySeller(inquiry, actor) ||
              !canTransitionStatus(inquiry.status, status)
            ) {
              return inquiry;
            }

            const updatedAt = new Date().toISOString();

            success = true;

            return {
              ...inquiry,
              status,
              updatedAt,
              closedAt:
                status === "closed"
                  ? inquiry.closedAt || updatedAt
                  : inquiry.closedAt,
            };
          }),
        }));

        return success;
      },

      // ----------------------------------------------
      // CLOSE INQUIRY
      // ----------------------------------------------

      closeInquiry: (inquiryId, actor) => {
        if (
          !isNonEmptyString(inquiryId) ||
          !isValidActor(actor) ||
          actor.role === "admin"
        ) {
          return false;
        }

        let success = false;

        set((state) => ({
          inquiries: state.inquiries.map((inquiry) => {
            const hasAccess =
              isInquiryCustomer(inquiry, actor) ||
              isInquirySeller(inquiry, actor);

            if (
              inquiry.id !== inquiryId.trim() ||
              !hasAccess ||
              inquiry.status === "closed"
            ) {
              return inquiry;
            }

            const now = new Date().toISOString();

            success = true;

            return {
              ...inquiry,
              status: "closed",
              closedAt: inquiry.closedAt || now,
              updatedAt: now,
            };
          }),
        }));

        return success;
      },

      // ----------------------------------------------
      // GET BY ID
      // ----------------------------------------------

      getInquiryById: (inquiryId) => {
        if (!isNonEmptyString(inquiryId)) {
          return undefined;
        }

        const inquiry = get().inquiries.find(
          (item) => item.id === inquiryId.trim(),
        );

        if (!inquiry || !canCurrentUserAccessInquiry(inquiry)) {
          return undefined;
        }

        return inquiry;
      },

      // ----------------------------------------------
      // GET BY REFERENCE
      // ----------------------------------------------

      getInquiryByReference: (reference) => {
        if (!isNonEmptyString(reference)) {
          return undefined;
        }

        const normalizedReference = reference.trim().toLowerCase();

        const inquiry = get().inquiries.find(
          (item) => item.referenceNumber.toLowerCase() === normalizedReference,
        );

        if (!inquiry || !canCurrentUserAccessInquiry(inquiry)) {
          return undefined;
        }

        return inquiry;
      },

      // ----------------------------------------------
      // CUSTOMER INQUIRIES
      // ----------------------------------------------

      getInquiriesByCustomerId: (customerId) => {
        if (!isNonEmptyString(customerId)) {
          return [];
        }

        const customer = getAuthenticatedCustomer();

        if (!customer || customer.id !== customerId.trim()) {
          return [];
        }

        return get().inquiries.filter(
          (inquiry) => inquiry.customerId === customer.id,
        );
      },

      // ----------------------------------------------
      // EXISTING CAR DEALER INQUIRIES
      // ----------------------------------------------

      getInquiriesByDealerId: (dealerId) => {
        if (!isNonEmptyString(dealerId)) {
          return [];
        }

        const dealer = getAuthenticatedDealer();

        if (!dealer || dealer.id !== dealerId.trim()) {
          return [];
        }

        return get().inquiries.filter(
          (inquiry): inquiry is CarInquiry =>
            isCarInquiry(inquiry) && inquiry.dealerId === dealer.id,
        );
      },

      // ----------------------------------------------
      // ALL CATEGORY SELLER INQUIRIES
      // ----------------------------------------------

      getInquiriesBySellerId: (sellerId) => {
        if (!isNonEmptyString(sellerId)) {
          return [];
        }

        const normalizedSellerId = sellerId.trim();

        if (hasActiveDealerSession()) {
          const dealer = getAuthenticatedDealer();

          if (!dealer || dealer.id !== normalizedSellerId) {
            return [];
          }
        } else {
          const customer = getAuthenticatedCustomer();

          if (!customer || customer.id !== normalizedSellerId) {
            return [];
          }
        }

        return get().inquiries.filter(
          (inquiry) => getInquirySellerId(inquiry) === normalizedSellerId,
        );
      },
    }),
    {
      name: "autonest-inquiries",
      storage: createJSONStorage(() => localStorage),

      merge: (persistedState, currentState) => {
        const persisted = persistedState as { inquiries?: unknown } | undefined;

        return {
          ...currentState,
          inquiries: normalizePersistedInquiries(persisted?.inquiries),
        };
      },
    },
  ),
);
