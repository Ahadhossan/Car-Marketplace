import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  CarBooking,
  BookingActorRole,
  BookingCancellationRequest,
} from "../types/booking";

import { useNewCarStore } from "./newCarStore";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "./dealerAuthStore";
import { useCustomerAuthStore } from "./customerAuthStore";
import { newCars } from "../data/newCars";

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
const MAX_FUTURE_CLOCK_SKEW_MS = 60 * 1000;

const ALLOWED_BOOKING_TIMES = new Set([
  "10 AM",
  "11 AM",
  "12 PM",
  "2 PM",
  "3 PM",
  "4 PM",
  "5 PM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
]);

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
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    !Number.isNaN(new Date(value).getTime())
  );
}

function getDhakaDateString(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

function isValidBookingDate(value: string): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  if (
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month - 1 ||
    parsedDate.getUTCDate() !== day
  ) {
    return false;
  }

  return value >= getDhakaDateString();
}

function normalizeSlotValue(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Makes 10 AM and 10:00 AM equivalent.
 */
function normalizeBookingTime(value: string): string {
  const normalized = normalizeSlotValue(value);

  return normalized.replace(/^(\d{1,2}):00 (am|pm)$/, "$1 $2");
}

function isAllowedBookingTime(value: string): boolean {
  const normalizedTime = normalizeBookingTime(value);

  return [...ALLOWED_BOOKING_TIMES].some(
    (time) => normalizeBookingTime(time) === normalizedTime,
  );
}

/**
 * Booking expiry is always based on createdAt + 24 hours.
 *
 * Existing persisted records with a valid expiresAt use that value.
 * Older records without expiresAt use the calculated expiry.
 */
function getExpiryDate(booking: CarBooking): number {
  if (booking.expiresAt && isValidDate(booking.expiresAt)) {
    return new Date(booking.expiresAt).getTime();
  }

  if (!isValidDate(booking.createdAt)) {
    return Number.NaN;
  }

  return new Date(booking.createdAt).getTime() + BOOKING_EXPIRY_MS;
}

function isExpired(booking: CarBooking): boolean {
  const expiryDate = getExpiryDate(booking);

  return !Number.isFinite(expiryDate) || Date.now() >= expiryDate;
}

function isValidActor(actor: BookingActor): boolean {
  return Boolean(
    actor &&
    typeof actor.id === "string" &&
    actor.id.trim() &&
    typeof actor.name === "string" &&
    actor.name.trim() &&
    ["customer", "dealer", "showroom", "admin"].includes(actor.role),
  );
}

function hasAvailableStock(stock: number): boolean {
  return Number.isFinite(stock) && Number.isInteger(stock) && stock > 0;
}

/**
 * Returns the currently authenticated and active customer ID.
 *
 * Frontend validation only.
 * Production authorization must also be enforced by the backend.
 */
function getAuthenticatedCustomerId(): string | null {
  const auth = useCustomerAuthStore.getState();
  const currentCustomer = auth.currentCustomer;

  // Customer and dealer sessions must not be active together.
  if (
    !currentCustomer ||
    useDealerAuthStore.getState().currentDealer ||
    !auth.isAuthenticated()
  ) {
    return null;
  }

  const account = auth.customers.find(
    (customer) =>
      customer.id === currentCustomer.id && customer.accountStatus === "active",
  );

  return account?.id ?? null;
}

function isAuthenticatedCustomer(actor: BookingActor): boolean {
  if (actor.role !== "customer") {
    return false;
  }

  const authenticatedCustomerId = getAuthenticatedCustomerId();

  return Boolean(
    authenticatedCustomerId && authenticatedCustomerId === actor.id,
  );
}

function wasBookedBy(booking: CarBooking, actor: BookingActor): boolean {
  if (booking.bookedById === actor.id && booking.bookedByRole === actor.role) {
    return true;
  }

  // Legacy customer booking compatibility.
  if (
    actor.role === "customer" &&
    !booking.bookedById &&
    (booking.bookedByRole === undefined ||
      booking.bookedByRole === "customer") &&
    booking.customerId === actor.id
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

  if (actor.role === "customer") {
    return isAuthenticatedCustomer(actor) && wasBookedBy(booking, actor);
  }

  const currentDealer = useDealerAuthStore.getState().currentDealer;

  if (
    !currentDealer ||
    currentDealer.id !== actor.id ||
    currentDealer.accountStatus === "inactive"
  ) {
    return false;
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

function canActorFinalizeCancellation(
  booking: CarBooking,
  request: BookingCancellationRequest,
  actor: BookingActor,
): boolean {
  if (!isSameActor(request, actor)) {
    return false;
  }

  if (actor.role === "customer") {
    return isAuthenticatedCustomer(actor) && wasBookedBy(booking, actor);
  }

  if (actor.role === "dealer" || actor.role === "showroom") {
    const currentDealer = useDealerAuthStore.getState().currentDealer;

    return Boolean(
      currentDealer &&
      currentDealer.id === actor.id &&
      currentDealer.accountStatus !== "inactive" &&
      isSellerOfBooking(booking, actor),
    );
  }

  return false;
}

/**
 * Centralized registered dealer eligibility.
 *
 * Requires completed registration, approved registration
 * and an active dealer account.
 */
function isRegisteredDealerApproved(dealerId: string | undefined): boolean {
  if (!dealerId) {
    return false;
  }

  const registeredDealer = useDealerAuthStore
    .getState()
    .dealers.find((dealer) => dealer.id === dealerId);

  if (!registeredDealer) {
    return false;
  }

  return isDealerEligibleForPublicListings(registeredDealer);
}

/**
 * Checks whether a dealer showroom time slot is occupied.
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

  const requestedTime = normalizeBookingTime(newBooking.preferredTime);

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
      normalizeBookingTime(existingBooking.preferredTime) !== requestedTime
    ) {
      return false;
    }

    if (!SLOT_OCCUPYING_STATUSES.includes(existingBooking.status)) {
      return false;
    }

    // Expired pending and confirmed bookings no longer occupy a slot.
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

/**
 * Validates the latest inventory before creating, approving
 * or reactivating a new-car booking.
 *
 * Registered inventory:
 * - Exact ID, slug and dealer identity match.
 * - Listing must be active.
 * - Stock must be positive.
 * - Dealer must be eligible.
 *
 * Demo inventory:
 * - Used only when no registered inventory record matches.
 * - Exact ID, slug and dealer identity match.
 * - Listing must be active.
 * - Stock must be positive.
 * - Uses the demo car's own dealerVerified property.
 *
 * Used-car inventory validation remains unchanged until
 * its separate workflow is reviewed.
 */
function hasAvailableNewCarInventory(booking: CarBooking): boolean {
  if (booking.carType !== "new") {
    return booking.carType === "used";
  }

  if (
    !booking.carId?.trim() ||
    !booking.carSlug?.trim() ||
    !booking.dealerId?.trim()
  ) {
    return false;
  }

  const inventory = useNewCarStore.getState();

  // Deleted listings must never reappear through demo fallback.
  // deletedCars stores the original listing inside item.car.
  const wasDeleted = inventory.deletedCars.some(
    (item) =>
      item.car.id === booking.carId || item.car.slug === booking.carSlug,
  );

  if (wasDeleted) {
    return false;
  }

  /**
   * Search by either ID or slug.
   *
   * If either identifier matches registered inventory,
   * the listing must match all identifiers exactly.
   */
  const matchingStoreCar = inventory.cars.find(
    (car) => car.id === booking.carId || car.slug === booking.carSlug,
  );

  if (matchingStoreCar) {
    if (
      matchingStoreCar.id !== booking.carId ||
      matchingStoreCar.slug !== booking.carSlug ||
      matchingStoreCar.dealerId !== booking.dealerId ||
      (matchingStoreCar.listingStatus ?? "active") !== "active" ||
      !hasAvailableStock(matchingStoreCar.stock)
    ) {
      return false;
    }

    return isRegisteredDealerApproved(matchingStoreCar.dealerId);
  }

  // No registered inventory record exists.
  // Resolve the static demo inventory.
  const demoCar = newCars.find(
    (car) =>
      car.id === booking.carId &&
      car.slug === booking.carSlug &&
      car.dealerId === booking.dealerId,
  );

  if (
    !demoCar ||
    (demoCar.listingStatus ?? "active") !== "active" ||
    !hasAvailableStock(demoCar.stock)
  ) {
    return false;
  }

  // Demo inventory is independent of registered dealer records.
  return demoCar.dealerVerified === true;
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      bookings: [],

      /**
       * Creates a booking.
       * Only the currently authenticated active customer
       * can create a booking.
       */
      addBooking: (booking) => {
        if (!booking || typeof booking !== "object") {
          return false;
        }

        const authenticatedCustomerId = getAuthenticatedCustomerId();

        if (!authenticatedCustomerId) {
          return false;
        }

        if (
          booking.bookedByRole !== "customer" ||
          !booking.customerId?.trim() ||
          !booking.bookedById?.trim() ||
          booking.customerId !== authenticatedCustomerId ||
          booking.bookedById !== authenticatedCustomerId ||
          !booking.id?.trim() ||
          !booking.reference?.trim()
        ) {
          return false;
        }

        if (booking.carType !== "new" && booking.carType !== "used") {
          return false;
        }

        if (
          !booking.carId?.trim() ||
          !booking.carSlug?.trim() ||
          !booking.dealerId?.trim() ||
          !booking.dealerName?.trim() ||
          !booking.customerName?.trim() ||
          !booking.phone?.trim() ||
          !booking.email?.trim()
        ) {
          return false;
        }

        if (booking.status !== "pending") {
          return false;
        }

        if (
          !isValidBookingDate(booking.preferredDate) ||
          !isAllowedBookingTime(booking.preferredTime)
        ) {
          return false;
        }

        if (!isValidDate(booking.createdAt)) {
          return false;
        }

        const createdAtTime = new Date(booking.createdAt).getTime();

        if (createdAtTime > Date.now() + MAX_FUTURE_CLOCK_SKEW_MS) {
          return false;
        }

        // The store owns the expiry calculation.
        // Always calculate exactly 24 hours from createdAt.
        const expiresAt = new Date(
          createdAtTime + BOOKING_EXPIRY_MS,
        ).toISOString();

        if (Date.now() >= new Date(expiresAt).getTime()) {
          return false;
        }

        // Revalidate the latest inventory before creating.
        if (!hasAvailableNewCarInventory(booking)) {
          return false;
        }

        const newBooking: CarBooking = {
          ...booking,
          customerId: authenticatedCustomerId,
          bookedById: authenticatedCustomerId,
          bookedByRole: "customer",
          createdAt: booking.createdAt,
          expiresAt,
        };

        let success = false;

        set((state) => {
          const duplicateExists = state.bookings.some(
            (existingBooking) =>
              existingBooking.id === newBooking.id ||
              existingBooking.reference === newBooking.reference,
          );

          if (duplicateExists) {
            return state;
          }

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

      /**
       * Expires pending and confirmed bookings after 24 hours.
       */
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

      /**
       * Admin approves a pending booking.
       * The admin route/session must authorize the caller;
       * this frontend store does not own an admin auth store.
       */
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

            // Revalidate inventory and dealer eligibility.
            if (!hasAvailableNewCarInventory(booking)) {
              return booking;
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

      /**
       * Admin cancels a pending booking directly.
       * The admin route/session must authorize the caller.
       */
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

            if (isExpired(booking)) {
              return {
                ...booking,
                status: "expired",
              };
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

      /**
       * Admin reactivates a cancelled booking.
       * The admin route/session must authorize the caller.
       *
       * Revalidates expiry, inventory, dealer eligibility
       * and showroom slot availability.
       */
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

            if (!hasAvailableNewCarInventory(reactivatedBooking)) {
              return booking;
            }

            if (hasBookingConflict(state.bookings, reactivatedBooking)) {
              return booking;
            }

            success = true;

            return reactivatedBooking;
          }),
        }));

        return success;
      },

      /**
       * Customer or seller requests cancellation.
       */
      requestCancellation: (bookingId, actor, reason) => {
        if (
          !isValidActor(actor) ||
          actor.role === "admin" ||
          typeof reason !== "string"
        ) {
          return false;
        }

        const trimmedReason = reason.trim();

        if (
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

      /**
       * Admin reviews a cancellation request.
       * The admin route/session must authorize the caller.
       */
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
          typeof reviewNote !== "string" ||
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

            const restoredStatus = isExpired(booking)
              ? "expired"
              : request.previousBookingStatus || "pending";

            return {
              ...booking,
              status: restoredStatus,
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

      /**
       * The actor who requested cancellation completes
       * the final cancellation.
       */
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
              !canActorFinalizeCancellation(booking, request, actor)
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

      /**
       * Finds a booking using its public reference.
       */
      /**
       * Customer-only booking lookup by reference.
       * Admin/dealer dashboards must use their own role-authorized lookup.
       */
      getBookingByReference: (reference) => {
        const authenticatedCustomerId = getAuthenticatedCustomerId();

        if (!authenticatedCustomerId || !reference?.trim()) {
          return undefined;
        }

        get().expireBookings();

        return get().bookings.find(
          (booking) =>
            booking.reference === reference &&
            booking.customerId === authenticatedCustomerId &&
            wasBookedBy(booking, {
              id: authenticatedCustomerId,
              name: "Customer",
              role: "customer",
            }),
        );
      },

      /**
       * Returns bookings belonging to a specific customer.
       *
       * New bookings must match both customerId and bookedById.
       * Legacy records without bookedById remain supported.
       */
      getBookingsByCustomerId: (customerId) => {
        const authenticatedCustomerId = getAuthenticatedCustomerId();

        if (
          !authenticatedCustomerId ||
          customerId !== authenticatedCustomerId
        ) {
          return [];
        }

        get().expireBookings();

        return get().bookings.filter((booking) => {
          if (booking.bookedById) {
            return (
              booking.bookedByRole === "customer" &&
              booking.bookedById === authenticatedCustomerId &&
              booking.customerId === authenticatedCustomerId
            );
          }

          return (
            (booking.bookedByRole === undefined ||
              booking.bookedByRole === "customer") &&
            booking.customerId === authenticatedCustomerId
          );
        });
      },

      /**
       * Returns bookings received by a specific dealer.
       */
      getBookingsByDealerId: (dealerId) => {
        const currentDealer = useDealerAuthStore.getState().currentDealer;

        if (
          !currentDealer ||
          currentDealer.id !== dealerId ||
          currentDealer.accountStatus === "inactive"
        ) {
          return [];
        }

        get().expireBookings();

        return get().bookings.filter(
          (booking) =>
            booking.dealerId === currentDealer.id ||
            booking.sellerId === currentDealer.id,
        );
      },

      /**
       * Returns bookings created by a specific account.
       */
      getBookingsByBookedById: (accountId) => {
        const authenticatedCustomerId = getAuthenticatedCustomerId();

        if (!authenticatedCustomerId || authenticatedCustomerId !== accountId) {
          return [];
        }

        get().expireBookings();

        return get().bookings.filter(
          (booking) =>
            booking.bookedByRole === "customer" &&
            booking.bookedById === authenticatedCustomerId &&
            booking.customerId === authenticatedCustomerId,
        );
      },

      /**
       * Returns bookings created by a specific actor and role.
       */
      getBookingsByActor: (accountId, role) => {
        if (role === "customer") {
          const authenticatedCustomerId = getAuthenticatedCustomerId();

          if (
            !authenticatedCustomerId ||
            authenticatedCustomerId !== accountId
          ) {
            return [];
          }
        } else if (role === "dealer" || role === "showroom") {
          const currentDealer = useDealerAuthStore.getState().currentDealer;

          if (
            !currentDealer ||
            currentDealer.id !== accountId ||
            currentDealer.accountStatus === "inactive"
          ) {
            return [];
          }
        } else if (role === "admin") {
          // Admin access must be protected by the admin route/session.
          // This store has no admin-auth dependency.
        } else {
          return [];
        }

        get().expireBookings();

        return get().bookings.filter((booking) => {
          if (
            booking.bookedById === accountId &&
            booking.bookedByRole === role
          ) {
            return true;
          }

          return (
            role === "customer" &&
            !booking.bookedById &&
            (booking.bookedByRole === undefined ||
              booking.bookedByRole === "customer") &&
            booking.customerId === accountId
          );
        });
      },
    }),
    {
      name: "autonest-bookings",

      onRehydrateStorage: () => (state) => {
        state?.expireBookings();
      },
    },
  ),
);
