import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  CarInquiry,
  InquiryStatus,
  InquiryDealerResponse,
} from "../types/inquiry";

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

const DEALER_ROLES: InquiryActorRole[] = ["dealer", "showroom"];

const SELLER_STATUSES: InquiryStatus[] = [
  "contacted",
  "follow-up",
  "resolved",
  "closed",
];

function createId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function isValidDate(value: string): boolean {
  return !Number.isNaN(new Date(value).getTime());
}

function isValidActor(actor: InquiryActor): boolean {
  return Boolean(
    actor &&
    actor.id?.trim() &&
    actor.name?.trim() &&
    ["customer", "dealer", "showroom", "admin"].includes(actor.role),
  );
}

function isDealerActor(actor: InquiryActor): boolean {
  return DEALER_ROLES.includes(actor.role);
}

function isInquirySeller(inquiry: CarInquiry, actor: InquiryActor): boolean {
  return isDealerActor(actor) && inquiry.dealerId === actor.id;
}

function isInquiryCustomer(inquiry: CarInquiry, actor: InquiryActor): boolean {
  return actor.role === "customer" && inquiry.customerId === actor.id;
}

export const useInquiryStore = create<InquiryState>()(
  persist(
    (set, get) => ({
      inquiries: [],

      // Only customer accounts can create new inquiries.
      addInquiry: (inquiry) => {
        if (
          !inquiry ||
          !inquiry.id?.trim() ||
          !inquiry.referenceNumber?.trim() ||
          !inquiry.carId?.trim() ||
          !inquiry.carSlug?.trim() ||
          !inquiry.customerId?.trim() ||
          !inquiry.customerName?.trim() ||
          !inquiry.customerEmail?.trim() ||
          !inquiry.customerPhone?.trim() ||
          !inquiry.dealerId?.trim() ||
          !inquiry.dealerName?.trim() ||
          !inquiry.message?.trim()
        ) {
          return false;
        }

        if (
          inquiry.message.trim().length > MAX_MESSAGE_LENGTH ||
          (inquiry.subject?.trim().length ?? 0) > MAX_SUBJECT_LENGTH
        ) {
          return false;
        }

        // New inquiries must start with the new status.
        if (inquiry.status !== "new" || inquiry.dealerResponse) {
          return false;
        }

        if (!Number.isFinite(inquiry.carPrice) || inquiry.carPrice < 0) {
          return false;
        }

        const createdAt = inquiry.createdAt || new Date().toISOString();

        if (!isValidDate(createdAt)) {
          return false;
        }

        const now = new Date().toISOString();

        const newInquiry: CarInquiry = {
          ...inquiry,
          subject: inquiry.subject?.trim() || undefined,
          message: inquiry.message.trim(),
          customerName: inquiry.customerName.trim(),
          customerEmail: inquiry.customerEmail.trim().toLowerCase(),
          customerPhone: inquiry.customerPhone.trim(),
          dealerName: inquiry.dealerName.trim(),
          createdAt,
          updatedAt: now,
          status: "new",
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

      // Only the dealer/showroom that owns the inquiry can respond.
      respondToInquiry: (inquiryId, actor, message) => {
        const trimmedMessage = message.trim();

        if (
          !isValidActor(actor) ||
          !isDealerActor(actor) ||
          !trimmedMessage ||
          trimmedMessage.length > MAX_RESPONSE_LENGTH
        ) {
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
              respondedById: actor.id,
              respondedByName: actor.name.trim(),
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

      // Only the owning dealer/showroom can update workflow status.
      updateInquiryStatus: (inquiryId, actor, status) => {
        if (
          !isValidActor(actor) ||
          !isDealerActor(actor) ||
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
              inquiry.status === "closed"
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
                status === "closed" ? inquiry.closedAt || updatedAt : undefined,
            };
          }),
        }));

        return success;
      },

      // Customer can close their own inquiry.
      // The owning dealer/showroom can also close it.
      closeInquiry: (inquiryId, actor) => {
        if (!isValidActor(actor) || actor.role === "admin") {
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
              closedAt: now,
              updatedAt: now,
            };
          }),
        }));

        return success;
      },

      getInquiryById: (inquiryId) =>
        get().inquiries.find((inquiry) => inquiry.id === inquiryId),

      getInquiryByReference: (reference) =>
        get().inquiries.find(
          (inquiry) => inquiry.referenceNumber === reference,
        ),

      getInquiriesByCustomerId: (customerId) =>
        get().inquiries.filter((inquiry) => inquiry.customerId === customerId),

      getInquiriesByDealerId: (dealerId) =>
        get().inquiries.filter((inquiry) => inquiry.dealerId === dealerId),
    }),
    {
      name: "autonest-inquiries",
    },
  ),
);
