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

  addBooking: (booking: CarBooking) => void;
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

function getExpiryDate(booking: CarBooking): number {
  if (booking.expiresAt) {
    return new Date(booking.expiresAt).getTime();
  }

  return new Date(booking.createdAt).getTime() + BOOKING_EXPIRY_MS;
}

function isExpired(booking: CarBooking): boolean {
  return Date.now() >= getExpiryDate(booking);
}

function wasBookedBy(booking: CarBooking, actor: BookingActor): boolean {
  if (booking.bookedById === actor.id && booking.bookedByRole === actor.role) {
    return true;
  }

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

  if (wasBookedBy(booking, actor)) {
    return true;
  }

  return isSellerOfBooking(booking, actor);
}

function isSameActor(
  request: BookingCancellationRequest,
  actor: BookingActor,
): boolean {
  return (
    request.requestedById === actor.id && request.requestedByRole === actor.role
  );
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      bookings: [],

      addBooking: (booking) => {
        const createdAt = booking.createdAt || new Date().toISOString();

        const newBooking: CarBooking = {
          ...booking,
          createdAt,
          expiresAt:
            booking.expiresAt ||
            new Date(
              new Date(createdAt).getTime() + BOOKING_EXPIRY_MS,
            ).toISOString(),
        };

        set((state) => ({
          bookings: [newBooking, ...state.bookings],
        }));
      },

      expireBookings: () => {
        set((state) => ({
          bookings: state.bookings.map((booking) => {
            if (
              (booking.status === "pending" ||
                booking.status === "confirmed") &&
              isExpired(booking)
            ) {
              return {
                ...booking,
                status: "expired",
              };
            }

            return booking;
          }),
        }));
      },

      // Admin can approve only pending bookings.
      approveBooking: (bookingId, admin) => {
        if (admin.role !== "admin") {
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

      // Admin can directly cancel PENDING bookings only.
      adminCancelBooking: (bookingId, admin) => {
        if (admin.role !== "admin") {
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
        if (admin.role !== "admin") {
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

            success = true;

            return {
              ...booking,
              status: "pending",
              createdAt,
              expiresAt,
            };
          }),
        }));

        return success;
      },

      // Booking creator or car seller can request cancellation.
      requestCancellation: (bookingId, actor, reason) => {
        let success = false;

        if (!reason.trim()) {
          return false;
        }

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
              id: crypto.randomUUID(),
              requestedById: actor.id,
              requestedByName: actor.name,
              requestedByRole: actor.role,
              reason: reason.trim(),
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

      // Admin approval of a cancellation request directly cancels the booking.
      reviewCancellationRequest: (
        bookingId,
        admin,
        decision,
        reviewNote = "",
      ) => {
        if (admin.role !== "admin") {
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
                status: "cancelled",
                cancellationRequest: {
                  ...request,
                  status: "approved",
                  reviewedAt,
                  reviewedById: admin.id,
                  reviewedByName: admin.name,
                  reviewNote,
                  finalCancelledAt: reviewedAt,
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
                reviewNote,
              },
            };
          }),
        }));

        return success;
      },

      // Kept for compatibility with existing components.
      finalCancelBooking: (bookingId, actor) => {
        if (actor.role === "admin") {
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
        get().bookings.filter(
          (booking) =>
            booking.customerId === customerId ||
            (booking.bookedById === customerId &&
              booking.bookedByRole === "customer"),
        ),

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
