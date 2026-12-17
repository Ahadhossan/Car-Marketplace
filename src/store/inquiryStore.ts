import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  CarInquiry,
  InquiryStatus,
  InquiryDealerResponse,
} from "../types/inquiry";
import type { NewCar } from "../types/newCar";

import { newCars as demoCars } from "../data/newCars";
import { dealers as demoDealers } from "../data/dealers";

import { useCustomerAuthStore } from "./customerAuthStore";
import { useDealerAuthStore } from "./dealerAuthStore";
import { useNewCarStore } from "./newCarStore";

type InquiryActorRole = "customer" | "dealer" | "showroom" | "admin";

interface InquiryActor {
  id: string;
  name: string;
  role: InquiryActorRole;
}

interface InquiryState {
  inquiries: CarInquiry[];

  addInquiry: (inquiry: CarInquiry) => boolean;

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

  getInquiryById: (inquiryId: string) => CarInquiry | undefined;
  getInquiryByReference: (reference: string) => CarInquiry | undefined;

  getInquiriesByCustomerId: (customerId: string) => CarInquiry[];
  getInquiriesByDealerId: (dealerId: string) => CarInquiry[];
}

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
  dealerName?: string;
}

interface DemoDealer {
  id: string;
  name?: string;
  businessName?: string;
  verified?: boolean;
}

interface EligibleInquiryCar {
  id: string;
  slug: string;
  title: string;
  price: number;
  image?: string;
  dealerId: string;
  dealerName: string;
}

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
// Validation helpers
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
    typeof car.price === "number" &&
    Number.isFinite(car.price) &&
    car.price >= 0,
  );
}

// --------------------------------------------------
// Authentication helpers
// --------------------------------------------------

/**
 * A dealer session blocks customer-only inquiry access.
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
 * Returns the currently authenticated, eligible dealer.
 * Used for dealer-side inquiry actions only.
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

/**
 * Validates a registered dealer independently of the active session.
 * Customer inquiry creation must not require the seller to be logged in.
 */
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

function isInquirySeller(inquiry: CarInquiry, actor: InquiryActor): boolean {
  return isAuthenticatedDealerActor(actor) && inquiry.dealerId === actor.id;
}

function isInquiryCustomer(inquiry: CarInquiry, actor: InquiryActor): boolean {
  return isAuthenticatedCustomerActor(actor) && inquiry.customerId === actor.id;
}

function canCurrentUserAccessInquiry(inquiry: CarInquiry): boolean {
  if (hasActiveDealerSession()) {
    const dealer = getAuthenticatedDealer();

    return Boolean(dealer && inquiry.dealerId === dealer.id);
  }

  const customer = getAuthenticatedCustomer();

  return Boolean(customer && inquiry.customerId === customer.id);
}

// --------------------------------------------------
// Vehicle validation
// --------------------------------------------------

/**
 * Registered inventory is preferred.
 * If no registered inventory car exists, the demo dataset is checked.
 *
 * The seller's account is validated from dealerAuthStore.dealers,
 * not from currentDealer. This allows customers to inquire while
 * the seller is logged out.
 */
function getEligibleInquiryCar(
  carId: string,
  dealerId: string,
): EligibleInquiryCar | null {
  const normalizedCarId = carId.trim();
  const normalizedDealerId = dealerId.trim();

  if (!normalizedCarId || !normalizedDealerId) {
    return null;
  }

  // ----------------------------------------------
  // 1. Registered dealer inventory
  // ----------------------------------------------

  const registeredCar = useNewCarStore.getState().getCarById(normalizedCarId);

  if (registeredCar) {
    const car = registeredCar as NewCar & InquiryCar;
    const listingStatus = car.listingStatus ?? "active";

    if (
      car.id !== normalizedCarId ||
      car.dealerId !== normalizedDealerId ||
      listingStatus !== "active" ||
      car.stock <= 0 ||
      car.status !== "available" ||
      !Number.isInteger(car.stock) ||
      !Number.isFinite(car.stock) ||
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
      dealerId: dealer.id,
      dealerName: dealer.businessName,
    };
  }

  // ----------------------------------------------
  // 2. Demo inventory
  // ----------------------------------------------

  const demoCar = (demoCars as unknown as InquiryCar[]).find(
    (item) => item.id === normalizedCarId,
  );

  if (
    !demoCar ||
    demoCar.id !== normalizedCarId ||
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

  const demoDealerName =
    demoDealer.businessName?.trim() || demoDealer.name?.trim();

  if (!isNonEmptyString(demoDealerName)) {
    return null;
  }

  return {
    id: demoCar.id,
    slug: demoCar.slug,
    title: demoCar.title,
    price: demoCar.price,
    image: demoCar.images?.[0],
    dealerId: demoDealer.id,
    dealerName: demoDealerName,
  };
}

// --------------------------------------------------
// Status transition helper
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
// Persisted data validation
// --------------------------------------------------

function isPersistedInquiry(value: unknown): value is CarInquiry {
  if (!value || typeof value !== "object") {
    return false;
  }

  const inquiry = value as Partial<CarInquiry>;

  const requiredStrings: (keyof CarInquiry)[] = [
    "id",
    "referenceNumber",
    "carId",
    "carSlug",
    "carTitle",
    "customerId",
    "customerName",
    "customerEmail",
    "customerPhone",
    "dealerId",
    "dealerName",
    "message",
    "createdAt",
    "updatedAt",
  ];

  const hasRequiredStrings = requiredStrings.every((key) =>
    isNonEmptyString(inquiry[key]),
  );

  if (
    !hasRequiredStrings ||
    !isValidInquiryStatus(inquiry.status) ||
    typeof inquiry.carPrice !== "number" ||
    !Number.isFinite(inquiry.carPrice) ||
    inquiry.carPrice < 0 ||
    !isValidEmail(inquiry.customerEmail!) ||
    !isValidBangladeshPhone(inquiry.customerPhone!) ||
    !isValidDate(inquiry.createdAt) ||
    !isValidDate(inquiry.updatedAt) ||
    new Date(inquiry.updatedAt).getTime() <
      new Date(inquiry.createdAt).getTime()
  ) {
    return false;
  }

  if (
    !isValidOptionalString(inquiry.subject, MAX_SUBJECT_LENGTH) ||
    !isValidOptionalString(inquiry.carImage, 10000) ||
    inquiry.message!.length > MAX_MESSAGE_LENGTH
  ) {
    return false;
  }

  if (inquiry.dealerResponse !== undefined) {
    const response = inquiry.dealerResponse;

    if (
      !response ||
      typeof response.message !== "string" ||
      !response.message.trim() ||
      response.message.length > MAX_RESPONSE_LENGTH ||
      !isNonEmptyString(response.respondedById) ||
      !isNonEmptyString(response.respondedByName) ||
      !isValidDate(response.respondedAt)
    ) {
      return false;
    }

    if (
      response.respondedById !== inquiry.dealerId ||
      inquiry.respondedAt !== response.respondedAt
    ) {
      return false;
    }
  }

  if (inquiry.respondedAt !== undefined && !isValidDate(inquiry.respondedAt)) {
    return false;
  }

  if (inquiry.closedAt !== undefined && !isValidDate(inquiry.closedAt)) {
    return false;
  }

  return true;
}

/**
 * Removes malformed records and duplicate IDs/references.
 * Older closed records without closedAt are retained and normalized.
 */
function normalizePersistedInquiries(value: unknown): CarInquiry[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const inquiries: CarInquiry[] = [];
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
      carId: item.carId.trim(),
      carSlug: item.carSlug.trim(),
      customerId: item.customerId.trim(),
      dealerId: item.dealerId.trim(),
      customerEmail: item.customerEmail.trim().toLowerCase(),
      subject: item.subject?.trim() || undefined,
      message: item.message.trim(),
      closedAt:
        item.status === "closed"
          ? item.closedAt || item.updatedAt
          : item.closedAt,
    });
  }

  return inquiries;
}

// --------------------------------------------------
// Store
// --------------------------------------------------

export const useInquiryStore = create<InquiryState>()(
  persist(
    (set, get) => ({
      inquiries: [],

      // ----------------------------------------------
      // Create Inquiry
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
          !isNonEmptyString(inquiry.carId) ||
          !isNonEmptyString(inquiry.customerId) ||
          !isNonEmptyString(inquiry.dealerId) ||
          typeof inquiry.message !== "string" ||
          !inquiry.message.trim()
        ) {
          return false;
        }

        if (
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

        // Vehicle and seller information come from trusted inventory.
        const car = getEligibleInquiryCar(inquiry.carId, inquiry.dealerId);

        if (!car) {
          return false;
        }

        if (
          !isValidDate(inquiry.createdAt) ||
          new Date(inquiry.createdAt).getTime() >
            Date.now() + MAX_FUTURE_CLOCK_SKEW_MS
        ) {
          return false;
        }

        const createdAt = new Date(inquiry.createdAt).toISOString();

        const newInquiry: CarInquiry = {
          id: inquiry.id.trim(),
          referenceNumber: inquiry.referenceNumber.trim(),

          // Trusted vehicle snapshot.
          carId: car.id,
          carSlug: car.slug,
          carTitle: car.title,
          carImage: car.image,
          carPrice: car.price,

          // Trusted customer snapshot.
          customerId: customer.id,
          customerName: customer.fullName.trim(),
          customerEmail: customer.email.trim().toLowerCase(),
          customerPhone: customer.phone.trim(),

          // Trusted seller snapshot.
          dealerId: car.dealerId,
          dealerName: car.dealerName,

          subject: inquiry.subject?.trim() || undefined,
          message: inquiry.message.trim(),

          status: "new",
          createdAt,
          updatedAt: createdAt,
        };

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
      // Dealer Response
      // ----------------------------------------------

      respondToInquiry: (inquiryId, actor, message) => {
        if (
          !isNonEmptyString(inquiryId) ||
          !isValidActor(actor) ||
          !isAuthenticatedDealerActor(actor) ||
          typeof message !== "string"
        ) {
          return false;
        }

        const dealer = getAuthenticatedDealer();

        if (!dealer) {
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

            const response: InquiryDealerResponse = {
              message: trimmedMessage,
              respondedById: dealer.id,
              respondedByName: dealer.businessName,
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
      // Update Inquiry Status
      // ----------------------------------------------

      updateInquiryStatus: (inquiryId, actor, status) => {
        if (
          !isNonEmptyString(inquiryId) ||
          !isValidActor(actor) ||
          !isAuthenticatedDealerActor(actor) ||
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
      // Close Inquiry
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
      // Get Inquiry By ID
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
      // Get Inquiry By Reference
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
      // Get Customer Inquiries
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
      // Get Dealer Inquiries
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
          (inquiry) => inquiry.dealerId === dealer.id,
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
