import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  CarBooking,
  BookingActorRole,
  BookingCancellationRequest,
} from "../types/booking";

interface BookingActor {
  id: string;
  name: string;
  role: BookingActorRole;
}

interface BookingState {
  bookings: CarBooking[];

  addBooking: (booking: CarBooking) => boolean;
  expireBookings: () => void;

  approveBooking: (bookingId: string, admin: BookingActor) => boolean;
  adminCancelBooking: (bookingId: string, admin: BookingActor) => boolean;
  adminReactivateBooking: (bookingId: string, admin: BookingActor) => boolean;

  requestCancellation: (
    bookingId: string,
    actor: BookingActor,
    reason: string,
  ) => boolean;

  reviewCancellationRequest: (
    bookingId: string,
    admin: BookingActor,
    decision: "approved" | "rejected",
    reviewNote?: string,
  ) => boolean;

  finalCancelBooking: (bookingId: string, actor: BookingActor) => boolean;

  getBookingByReference: (reference: string) => CarBooking | undefined;
  getBookingsByCustomerId: (customerId: string) => CarBooking[];
  getBookingsByDealerId: (dealerId: string) => CarBooking[];
  getBookingsByBookedById: (accountId: string) => CarBooking[];
  getBookingsByActor: (
    accountId: string,
    role: BookingActorRole,
  ) => CarBooking[];
}

const BOOKING_EXPIRY_HOURS = 24;
const BOOKING_EXPIRY_MS = BOOKING_EXPIRY_HOURS * 60 * 60 * 1000;
const MAX_CANCELLATION_REASON_LENGTH = 500;
const MAX_REVIEW_NOTE_LENGTH = 500;

// These statuses continue to occupy a dealer's appointment slot.
const SLOT_OCCUPYING_STATUSES: CarBooking["status"][] = [
  "pending",
  "confirmed",
  "cancellation-requested",
  "cancellation-approved",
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

function getExpiryDate(booking: CarBooking): number {
  if (booking.expiresAt) {
    return new Date(booking.expiresAt).getTime();
  }

  return new Date(booking.createdAt).getTime() + BOOKING_EXPIRY_MS;
}

function isExpired(booking: CarBooking): boolean {
  const expiryDate = getExpiryDate(booking);

  return Number.isNaN(expiryDate) || Date.now() >= expiryDate;
}

function isValidActor(actor: BookingActor): boolean {
  return Boolean(
    actor &&
    actor.id?.trim() &&
    actor.name?.trim() &&
    ["customer", "dealer", "showroom", "admin"].includes(actor.role),
  );
}

function wasBookedBy(booking: CarBooking, actor: BookingActor): boolean {
  if (booking.bookedById === actor.id && booking.bookedByRole === actor.role) {
    return true;
  }

  // Backward compatibility for older customer bookings.
  if (
    actor.role === "customer" &&
    booking.customerId === actor.id &&
    !booking.bookedById
  ) {
    return true;
  }

  return false;
}

function isSellerOfBooking(booking: CarBooking, actor: BookingActor): boolean {
  if (actor.role !== "dealer" && actor.role !== "showroom") {
    return false;
  }

  return booking.dealerId === actor.id || booking.sellerId === actor.id;
}

function canActorRequestCancellation(
  booking: CarBooking,
  actor: BookingActor,
): boolean {
  if (actor.role === "admin") {
    return false;
  }

  return wasBookedBy(booking, actor) || isSellerOfBooking(booking, actor);
}

function isSameActor(
  request: BookingCancellationRequest,
  actor: BookingActor,
): boolean {
  return (
    request.requestedById === actor.id && request.requestedByRole === actor.role
  );
}

function normalizeSlotValue(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Checks whether a dealer already has an active booking
 * for the requested date and time.
 */
function hasBookingConflict(
  bookings: CarBooking[],
  newBooking: CarBooking,
): boolean {
  const dealerId = newBooking.dealerId || newBooking.sellerId;

  if (
    !dealerId ||
    !newBooking.preferredDate?.trim() ||
    !newBooking.preferredTime?.trim()
  ) {
    return true;
  }

  const requestedDate = normalizeSlotValue(newBooking.preferredDate);
  const requestedTime = normalizeSlotValue(newBooking.preferredTime);

  return bookings.some((existingBooking) => {
    if (existingBooking.id === newBooking.id) {
      return false;
    }

    const existingDealerId =
      existingBooking.dealerId || existingBooking.sellerId;

    if (existingDealerId !== dealerId) {
      return false;
    }

    if (
      normalizeSlotValue(existingBooking.preferredDate) !== requestedDate ||
      normalizeSlotValue(existingBooking.preferredTime) !== requestedTime
    ) {
      return false;
    }

    if (!SLOT_OCCUPYING_STATUSES.includes(existingBooking.status)) {
      return false;
    }

    // Expired pending/confirmed bookings do not block a slot.
    if (
      (existingBooking.status === "pending" ||
        existingBooking.status === "confirmed") &&
      isExpired(existingBooking)
    ) {
      return false;
    }

    return true;
  });
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      bookings: [],

      addBooking: (booking) => {
        // New bookings can only be created by customer accounts.
        if (
          !booking ||
          booking.bookedByRole !== "customer" ||
          !booking.customerId?.trim() ||
          !booking.id?.trim() ||
          !booking.reference?.trim()
        ) {
          return false;
        }

        // If bookedById is provided, it must match the customer.
        if (booking.bookedById && booking.bookedById !== booking.customerId) {
          return false;
        }

        // A newly created booking must start as pending.
        if (booking.status !== "pending") {
          return false;
        }

        const createdAt = booking.createdAt || new Date().toISOString();

        if (!isValidDate(createdAt)) {
          return false;
        }

        const expiresAt =
          booking.expiresAt ||
          new Date(
            new Date(createdAt).getTime() + BOOKING_EXPIRY_MS,
          ).toISOString();

        if (
          !isValidDate(expiresAt) ||
          new Date(expiresAt).getTime() <= Date.now()
        ) {
          return false;
        }

        const newBooking: CarBooking = {
          ...booking,
          createdAt,
          expiresAt,
        };

        let success = false;

        set((state) => {
          // Prevent duplicate booking IDs and references.
          const duplicateExists = state.bookings.some(
            (existingBooking) =>
              existingBooking.id === newBooking.id ||
              existingBooking.reference === newBooking.reference,
          );

          if (duplicateExists) {
            return state;
          }

          // Prevent two customers from booking the same dealer slot.
          if (hasBookingConflict(state.bookings, newBooking)) {
            return state;
          }

          success = true;

          return {
            bookings: [newBooking, ...state.bookings],
          };
        });

        return success;
      },

      expireBookings: () => {
        set((state) => {
          let changed = false;

          const bookings = state.bookings.map((booking) => {
            if (
              (booking.status === "pending" ||
                booking.status === "confirmed") &&
              isExpired(booking)
            ) {
              changed = true;

              return {
                ...booking,
                status: "expired" as const,
              };
            }

            return booking;
          });

          return changed ? { bookings } : state;
        });
      },

      // Admin can approve only pending bookings.
      approveBooking: (bookingId, admin) => {
        if (!isValidActor(admin) || admin.role !== "admin") {
          return false;
        }

        let success = false;

        set((state) => ({
          bookings: state.bookings.map((booking) => {
            if (booking.id !== bookingId || booking.status !== "pending") {
              return booking;
            }

            if (isExpired(booking)) {
              return {
                ...booking,
                status: "expired",
              };
            }

            success = true;

            return {
              ...booking,
              status: "confirmed",
            };
          }),
        }));

        return success;
      },

      // Admin can directly cancel pending bookings only.
      adminCancelBooking: (bookingId, admin) => {
        if (!isValidActor(admin) || admin.role !== "admin") {
          return false;
        }

        let success = false;

        set((state) => ({
          bookings: state.bookings.map((booking) => {
            if (booking.id !== bookingId || booking.status !== "pending") {
              return booking;
            }

            success = true;

            return {
              ...booking,
              status: "cancelled",
            };
          }),
        }));

        return success;
      },

      // Admin can reactivate cancelled bookings.
      // A fresh 24-hour expiry period starts after reactivation.
      adminReactivateBooking: (bookingId, admin) => {
        if (!isValidActor(admin) || admin.role !== "admin") {
          return false;
        }

        let success = false;

        set((state) => ({
          bookings: state.bookings.map((booking) => {
            if (booking.id !== bookingId || booking.status !== "cancelled") {
              return booking;
            }

            const now = new Date();
            const createdAt = now.toISOString();
            const expiresAt = new Date(
              now.getTime() + BOOKING_EXPIRY_MS,
            ).toISOString();

            const reactivatedBooking: CarBooking = {
              ...booking,
              status: "pending",
              createdAt,
              expiresAt,
              cancellationRequest: undefined,
            };

            // A cancelled booking can only be reactivated
            // if its original dealer slot is still available.
            if (hasBookingConflict(state.bookings, reactivatedBooking)) {
              return booking;
            }

            success = true;

            return reactivatedBooking;
          }),
        }));

        return success;
      },

      // Booking creator or car seller can request cancellation.
      requestCancellation: (bookingId, actor, reason) => {
        const trimmedReason = reason.trim();

        if (
          !isValidActor(actor) ||
          actor.role === "admin" ||
          !trimmedReason ||
          trimmedReason.length > MAX_CANCELLATION_REASON_LENGTH
        ) {
          return false;
        }

        let success = false;

        set((state) => ({
          bookings: state.bookings.map((booking) => {
            if (booking.id !== bookingId) {
              return booking;
            }

            if (
              booking.status !== "pending" &&
              booking.status !== "confirmed"
            ) {
              return booking;
            }

            if (!canActorRequestCancellation(booking, actor)) {
              return booking;
            }

            if (isExpired(booking)) {
              return {
                ...booking,
                status: "expired",
              };
            }

            const cancellationRequest: BookingCancellationRequest = {
              id: createId(),
              requestedById: actor.id,
              requestedByName: actor.name,
              requestedByRole: actor.role,
              reason: trimmedReason,
              requestedAt: new Date().toISOString(),
              status: "pending",
              previousBookingStatus: booking.status,
            };

            success = true;

            return {
              ...booking,
              status: "cancellation-requested",
              cancellationRequest,
            };
          }),
        }));

        return success;
      },

      // Admin approval changes the status to cancellation-approved.
      // The requesting actor must perform the final cancellation.
      reviewCancellationRequest: (
        bookingId,
        admin,
        decision,
        reviewNote = "",
      ) => {
        if (
          !isValidActor(admin) ||
          admin.role !== "admin" ||
          !["approved", "rejected"].includes(decision) ||
          reviewNote.trim().length > MAX_REVIEW_NOTE_LENGTH
        ) {
          return false;
        }

        let success = false;

        set((state) => ({
          bookings: state.bookings.map((booking) => {
            if (booking.id !== bookingId) {
              return booking;
            }

            const request = booking.cancellationRequest;

            if (
              booking.status !== "cancellation-requested" ||
              !request ||
              request.status !== "pending"
            ) {
              return booking;
            }

            success = true;

            const reviewedAt = new Date().toISOString();

            if (decision === "approved") {
              return {
                ...booking,
                status: "cancellation-approved",
                cancellationRequest: {
                  ...request,
                  status: "approved",
                  reviewedAt,
                  reviewedById: admin.id,
                  reviewedByName: admin.name,
                  reviewNote: reviewNote.trim(),
                },
              };
            }

            return {
              ...booking,
              status: request.previousBookingStatus || "pending",
              cancellationRequest: {
                ...request,
                status: "rejected",
                reviewedAt,
                reviewedById: admin.id,
                reviewedByName: admin.name,
                reviewNote: reviewNote.trim(),
              },
            };
          }),
        }));

        return success;
      },

      // The original requesting actor completes an approved cancellation.
      finalCancelBooking: (bookingId, actor) => {
        if (!isValidActor(actor) || actor.role === "admin") {
          return false;
        }

        let success = false;

        set((state) => ({
          bookings: state.bookings.map((booking) => {
            if (
              booking.id !== bookingId ||
              booking.status !== "cancellation-approved"
            ) {
              return booking;
            }

            const request = booking.cancellationRequest;

            if (
              !request ||
              request.status !== "approved" ||
              !isSameActor(request, actor)
            ) {
              return booking;
            }

            success = true;

            return {
              ...booking,
              status: "cancelled",
              cancellationRequest: {
                ...request,
                finalCancelledAt: new Date().toISOString(),
              },
            };
          }),
        }));

        return success;
      },

      getBookingByReference: (reference) =>
        get().bookings.find((booking) => booking.reference === reference),

      getBookingsByCustomerId: (customerId) =>
        get().bookings.filter((booking) => {
          const isCustomerBooking =
            booking.bookedByRole === undefined ||
            booking.bookedByRole === "customer";

          const belongsToCustomer =
            booking.customerId === customerId ||
            (booking.bookedById === customerId &&
              booking.bookedByRole === "customer");

          return isCustomerBooking && belongsToCustomer;
        }),

      getBookingsByDealerId: (dealerId) =>
        get().bookings.filter(
          (booking) =>
            booking.dealerId === dealerId || booking.sellerId === dealerId,
        ),

      getBookingsByBookedById: (accountId) =>
        get().bookings.filter((booking) => booking.bookedById === accountId),

      getBookingsByActor: (accountId, role) =>
        get().bookings.filter((booking) => {
          if (
            booking.bookedById === accountId &&
            booking.bookedByRole === role
          ) {
            return true;
          }

          return (
            role === "customer" &&
            !booking.bookedById &&
            booking.customerId === accountId
          );
        }),
    }),
    {
      name: "autonest-bookings",

      onRehydrateStorage: () => (state) => {
        state?.expireBookings();
      },
    },
  ),
);

// Check expiry every minute while the app is running.
if (typeof window !== "undefined") {
  window.setInterval(() => {
    useBookingStore.getState().expireBookings();
  }, 60 * 1000);
}
