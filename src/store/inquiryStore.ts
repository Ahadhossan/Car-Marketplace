import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  CarInquiry,
  InquiryStatus,
  InquiryDealerResponse,
} from "../types/inquiry";

import { useCustomerAuthStore } from "./customerAuthStore";
import { useDealerAuthStore } from "./dealerAuthStore";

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

function isValidDate(value: string): boolean {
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
    typeof actor.id === "string" &&
    actor.id.trim() &&
    typeof actor.name === "string" &&
    actor.name.trim() &&
    VALID_ACTOR_ROLES.includes(actor.role),
  );
}

function isDealerActor(actor: InquiryActor): boolean {
  return DEALER_ROLES.includes(actor.role);
}

function isValidInquiryStatus(status: InquiryStatus): boolean {
  return VALID_INQUIRY_STATUSES.includes(status);
}

// --------------------------------------------------
// Authentication helpers
// --------------------------------------------------

/**
 * Any active dealer session blocks customer-only inquiry creation.
 * Registration approval is intentionally not required here.
 */
function hasActiveDealerSession(): boolean {
  return Boolean(useDealerAuthStore.getState().currentDealer);
}

function getAuthenticatedCustomer() {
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

function getAuthenticatedDealer() {
  const dealerState = useDealerAuthStore.getState();
  const currentDealer = dealerState.currentDealer;

  if (!currentDealer) {
    return null;
  }

  const dealer = dealerState.dealers.find(
    (item) =>
      item.id === currentDealer.id &&
      (item.accountStatus ?? "active") === "active" &&
      item.registrationStatus === "approved" &&
      Boolean(item.registrationCompletedAt) &&
      Boolean(item.registrationCategory),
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
  const customer = getAuthenticatedCustomer();

  if (customer && inquiry.customerId === customer.id) {
    return true;
  }

  const dealer = getAuthenticatedDealer();

  return Boolean(dealer && inquiry.dealerId === dealer.id);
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

  const hasRequiredStrings = requiredStrings.every((key) => {
    const field = inquiry[key];

    return typeof field === "string" && field.trim().length > 0;
  });

  if (!hasRequiredStrings) {
    return false;
  }

  if (
    !isValidInquiryStatus(inquiry.status as InquiryStatus) ||
    typeof inquiry.carPrice !== "number" ||
    !Number.isFinite(inquiry.carPrice) ||
    inquiry.carPrice < 0 ||
    !isValidEmail(inquiry.customerEmail!) ||
    !isValidBangladeshPhone(inquiry.customerPhone!) ||
    !isValidDate(inquiry.createdAt!) ||
    !isValidDate(inquiry.updatedAt!)
  ) {
    return false;
  }

  if (
    inquiry.subject !== undefined &&
    (typeof inquiry.subject !== "string" ||
      inquiry.subject.length > MAX_SUBJECT_LENGTH)
  ) {
    return false;
  }

  if (
    inquiry.message!.length > MAX_MESSAGE_LENGTH ||
    (inquiry.carImage !== undefined && typeof inquiry.carImage !== "string")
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
      typeof response.respondedById !== "string" ||
      !response.respondedById.trim() ||
      typeof response.respondedByName !== "string" ||
      !response.respondedByName.trim() ||
      typeof response.respondedAt !== "string" ||
      !isValidDate(response.respondedAt)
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
        // Dealer sessions cannot create customer inquiries.
        // This blocks even when a customer session also exists.
        if (hasActiveDealerSession()) {
          return false;
        }

        const customer = getAuthenticatedCustomer();

        if (!customer || !inquiry || typeof inquiry !== "object") {
          return false;
        }

        if (
          !inquiry.id?.trim() ||
          !inquiry.referenceNumber?.trim() ||
          !inquiry.carId?.trim() ||
          !inquiry.carSlug?.trim() ||
          !inquiry.carTitle?.trim() ||
          !inquiry.customerId?.trim() ||
          !inquiry.dealerId?.trim() ||
          !inquiry.dealerName?.trim() ||
          typeof inquiry.message !== "string" ||
          !inquiry.message.trim()
        ) {
          return false;
        }

        // The inquiry must belong to the authenticated customer.
        if (inquiry.customerId !== customer.id) {
          return false;
        }

        if (
          inquiry.message.trim().length > MAX_MESSAGE_LENGTH ||
          (inquiry.subject?.trim().length ?? 0) > MAX_SUBJECT_LENGTH
        ) {
          return false;
        }

        // Use the authenticated customer's current profile data.
        if (
          !isValidEmail(customer.email) ||
          !isValidBangladeshPhone(customer.phone)
        ) {
          return false;
        }

        if (
          typeof inquiry.carPrice !== "number" ||
          !Number.isFinite(inquiry.carPrice) ||
          inquiry.carPrice < 0
        ) {
          return false;
        }

        // New inquiries must always start with the new status.
        if (
          inquiry.status !== "new" ||
          inquiry.dealerResponse ||
          inquiry.respondedAt ||
          inquiry.closedAt
        ) {
          return false;
        }

        if (
          typeof inquiry.createdAt !== "string" ||
          !isValidDate(inquiry.createdAt)
        ) {
          return false;
        }

        const createdAtTime = new Date(inquiry.createdAt).getTime();

        if (createdAtTime > Date.now() + MAX_FUTURE_CLOCK_SKEW_MS) {
          return false;
        }

        const createdAt = new Date(createdAtTime).toISOString();

        const newInquiry: CarInquiry = {
          ...inquiry,
          id: inquiry.id.trim(),
          referenceNumber: inquiry.referenceNumber.trim(),
          carId: inquiry.carId.trim(),
          carSlug: inquiry.carSlug.trim(),
          carTitle: inquiry.carTitle.trim(),

          customerId: customer.id,
          customerName: customer.fullName.trim(),
          customerEmail: customer.email.trim().toLowerCase(),
          customerPhone: customer.phone.trim(),

          dealerId: inquiry.dealerId.trim(),
          dealerName: inquiry.dealerName.trim(),

          subject: inquiry.subject?.trim() || undefined,
          message: inquiry.message.trim(),

          status: "new",
          createdAt,
          updatedAt: createdAt,

          dealerResponse: undefined,
          respondedAt: undefined,
          closedAt: undefined,
        };

        let success = false;

        set((state) => {
          const duplicateExists = state.inquiries.some(
            (existing) =>
              existing.id === newInquiry.id ||
              existing.referenceNumber === newInquiry.referenceNumber,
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
          !inquiryId?.trim() ||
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
              inquiry.id !== inquiryId ||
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
          !inquiryId?.trim() ||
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
              inquiry.id !== inquiryId ||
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
          !inquiryId?.trim() ||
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
              inquiry.id !== inquiryId ||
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
      // Only the owning customer or dealer can access it.
      // ----------------------------------------------

      getInquiryById: (inquiryId) => {
        if (!inquiryId?.trim()) {
          return undefined;
        }

        const inquiry = get().inquiries.find((item) => item.id === inquiryId);

        if (!inquiry || !canCurrentUserAccessInquiry(inquiry)) {
          return undefined;
        }

        return inquiry;
      },

      // ----------------------------------------------
      // Get Inquiry By Reference
      // Only the owning customer or dealer can access it.
      // ----------------------------------------------

      getInquiryByReference: (reference) => {
        if (!reference?.trim()) {
          return undefined;
        }

        const inquiry = get().inquiries.find(
          (item) => item.referenceNumber === reference,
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
        if (!customerId?.trim()) {
          return [];
        }

        const customer = getAuthenticatedCustomer();

        if (!customer || customer.id !== customerId) {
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
        if (!dealerId?.trim()) {
          return [];
        }

        const dealer = getAuthenticatedDealer();

        if (!dealer || dealer.id !== dealerId) {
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

      // Keep only valid persisted inquiry records.
      merge: (persistedState, currentState) => {
        const persisted = persistedState as { inquiries?: unknown } | undefined;

        const inquiries = Array.isArray(persisted?.inquiries)
          ? persisted.inquiries.filter(isPersistedInquiry)
          : [];

        return {
          ...currentState,
          inquiries,
        };
      },
    },
  ),
);
