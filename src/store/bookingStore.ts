import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type {
  CarBooking,
  BookingActorRole,
  BookingCancellationRequest,
} from "../types/booking";

import { useNewCarStore } from "./newCarStore";
import { useUsedCarStore } from "./usedCarStore";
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

const ALLOWED_BOOKING_TIMES = [
  "10 AM",
  "11 AM",
  "12 PM",
  "2 PM",
  "3 PM",
  "4 PM",
  "5 PM",
];

const SLOT_OCCUPYING_STATUSES: CarBooking["status"][] = [
  "pending",
  "confirmed",
  "cancellation-requested",
  "cancellation-approved",
];

const ACTIVE_BOOKING_STATUSES: CarBooking["status"][] = [
  "pending",
  "confirmed",
];

const VALID_BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "expired",
  "cancellation-requested",
  "cancellation-approved",
  "cancelled",
] as const;

function createId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function isValidDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    Number.isFinite(Date.parse(value))
  );
}

function getDhakaDateTime(): {
  date: string;
  minutes: number;
} {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

function normalizeSlotValue(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function normalizeBookingTime(value: string): string {
  return normalizeSlotValue(value).replace(/^(\d{1,2}):00 (am|pm)$/, "$1 $2");
}

function getBookingTimeMinutes(value: string): number | null {
  const normalized = normalizeBookingTime(value);
  const match = normalized.match(/^(\d{1,2}) (am|pm)$/);

  if (!match) return null;

  const hour = Number(match[1]);
  const period = match[2];

  if (hour < 1 || hour > 12) return null;

  return period === "am" ? (hour % 12) * 60 : ((hour % 12) + 12) * 60;
}

function isAllowedBookingTime(value: string): boolean {
  const normalized = normalizeBookingTime(value);

  return ALLOWED_BOOKING_TIMES.some(
    (time) => normalizeBookingTime(time) === normalized,
  );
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

  return value >= getDhakaDateTime().date;
}

function isFutureBookingSlot(
  preferredDate: string,
  preferredTime: string,
): boolean {
  if (
    !isValidBookingDate(preferredDate) ||
    !isAllowedBookingTime(preferredTime)
  ) {
    return false;
  }

  const current = getDhakaDateTime();

  if (preferredDate > current.date) return true;
  if (preferredDate < current.date) return false;

  const requestedMinutes = getBookingTimeMinutes(preferredTime);

  return requestedMinutes !== null && requestedMinutes > current.minutes;
}

function getExpiryDate(booking: CarBooking): number {
  if (booking.expiresAt && isValidDate(booking.expiresAt)) {
    return Date.parse(booking.expiresAt);
  }

  if (!isValidDate(booking.createdAt)) {
    return Number.NaN;
  }

  return Date.parse(booking.createdAt) + BOOKING_EXPIRY_MS;
}

function isExpired(booking: CarBooking): boolean {
  const expiry = getExpiryDate(booking);

  return !Number.isFinite(expiry) || Date.now() >= expiry;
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

function getAuthenticatedCustomerId(): string | null {
  const auth = useCustomerAuthStore.getState();
  const customer = auth.currentCustomer;

  if (
    !customer ||
    useDealerAuthStore.getState().currentDealer ||
    !auth.isAuthenticated()
  ) {
    return null;
  }

  const account = auth.customers.find(
    (item) => item.id === customer.id && item.accountStatus === "active",
  );

  return account?.id ?? null;
}

function getAuthenticatedCustomer() {
  const auth = useCustomerAuthStore.getState();
  const customerId = getAuthenticatedCustomerId();

  if (!customerId) return null;

  return (
    auth.customers.find(
      (customer) =>
        customer.id === customerId && customer.accountStatus === "active",
    ) ?? null
  );
}

function isAuthenticatedCustomer(actor: BookingActor): boolean {
  return actor.role === "customer" && getAuthenticatedCustomerId() === actor.id;
}

/**
 * Only an active, approved and registration-completed dealer
 * can access seller-side booking workflows.
 */
function getAuthenticatedDealer() {
  const auth = useDealerAuthStore.getState();

  if (!auth.currentDealer || !auth.isAuthenticated()) {
    return null;
  }

  const dealer = auth.dealers.find(
    (item) => item.id === auth.currentDealer?.id,
  );

  if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
    return null;
  }

  return dealer;
}

function getExpectedDealerRole(
  dealer: NonNullable<ReturnType<typeof getAuthenticatedDealer>>,
): "dealer" | "showroom" {
  return dealer.registrationCategory === "registered-showroom"
    ? "showroom"
    : "dealer";
}

function wasBookedBy(booking: CarBooking, actor: BookingActor): boolean {
  if (booking.bookedById === actor.id && booking.bookedByRole === actor.role) {
    return true;
  }

  // Legacy customer booking compatibility.
  return Boolean(
    actor.role === "customer" &&
    !booking.bookedById &&
    (booking.bookedByRole === undefined ||
      booking.bookedByRole === "customer") &&
    booking.customerId === actor.id,
  );
}

function isSellerOfBooking(booking: CarBooking, actor: BookingActor): boolean {
  if (actor.role !== "dealer" && actor.role !== "showroom") {
    return false;
  }

  const dealer = getAuthenticatedDealer();

  if (!dealer || dealer.id !== actor.id) return false;

  const expectedRole = getExpectedDealerRole(dealer);

  if (actor.role !== expectedRole) return false;

  return booking.dealerId === dealer.id || booking.sellerId === dealer.id;
}

function canActorRequestCancellation(
  booking: CarBooking,
  actor: BookingActor,
): boolean {
  if (actor.role === "admin") return false;

  if (actor.role === "customer") {
    return isAuthenticatedCustomer(actor) && wasBookedBy(booking, actor);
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
  if (!isSameActor(request, actor)) return false;

  if (actor.role === "customer") {
    return isAuthenticatedCustomer(actor) && wasBookedBy(booking, actor);
  }

  if (actor.role === "dealer" || actor.role === "showroom") {
    return isSellerOfBooking(booking, actor);
  }

  return false;
}

function getTrustedActorName(actor: BookingActor): string | null {
  if (actor.role === "customer") {
    const customer = getAuthenticatedCustomer();

    return customer?.id === actor.id ? customer.fullName : null;
  }

  if (actor.role === "dealer" || actor.role === "showroom") {
    const dealer = getAuthenticatedDealer();

    if (
      !dealer ||
      dealer.id !== actor.id ||
      getExpectedDealerRole(dealer) !== actor.role
    ) {
      return null;
    }

    return dealer.businessName;
  }

  return actor.name.trim();
}

function isRegisteredDealerApproved(dealerId: string | undefined): boolean {
  if (!dealerId) return false;

  const dealer = useDealerAuthStore
    .getState()
    .dealers.find((item) => item.id === dealerId);

  return Boolean(dealer && isDealerEligibleForPublicListings(dealer));
}

function isActiveIndividualSeller(sellerId: string): boolean {
  const auth = useCustomerAuthStore.getState();

  return Boolean(
    auth.customers.find(
      (customer) =>
        customer.id === sellerId && customer.accountStatus === "active",
    ),
  );
}

/**
 * New-car inventory validation.
 */
function hasAvailableNewCarInventory(booking: CarBooking): boolean {
  if (
    !booking.carId?.trim() ||
    !booking.carSlug?.trim() ||
    !booking.dealerId?.trim()
  ) {
    return false;
  }

  const inventory = useNewCarStore.getState();

  const wasDeleted = inventory.deletedCars.some(
    (item) =>
      item.car.id === booking.carId || item.car.slug === booking.carSlug,
  );

  if (wasDeleted) return false;

  const registeredCar = inventory.cars.find(
    (car) => car.id === booking.carId || car.slug === booking.carSlug,
  );

  if (registeredCar) {
    if (
      registeredCar.id !== booking.carId ||
      registeredCar.slug !== booking.carSlug ||
      registeredCar.dealerId !== booking.dealerId ||
      (registeredCar.listingStatus ?? "active") !== "active" ||
      !hasAvailableStock(registeredCar.stock)
    ) {
      return false;
    }

    return isRegisteredDealerApproved(registeredCar.dealerId);
  }

  const demoCar = newCars.find(
    (car) =>
      car.id === booking.carId &&
      car.slug === booking.carSlug &&
      car.dealerId === booking.dealerId,
  );

  return Boolean(
    demoCar &&
    (demoCar.listingStatus ?? "active") === "active" &&
    hasAvailableStock(demoCar.stock) &&
    demoCar.dealerVerified === true,
  );
}

/**
 * Used-car inventory validation.
 */
function hasAvailableUsedCarInventory(booking: CarBooking): boolean {
  if (
    !booking.carId?.trim() ||
    !booking.carSlug?.trim() ||
    !booking.sellerId?.trim() ||
    !booking.sellerName?.trim() ||
    !booking.sellerType ||
    booking.dealerId !== booking.sellerId ||
    booking.dealerName !== booking.sellerName
  ) {
    return false;
  }

  const inventory = useUsedCarStore.getState();

  const wasDeleted = inventory.deletedCars.some(
    (item) =>
      item.car.id === booking.carId || item.car.slug === booking.carSlug,
  );

  if (wasDeleted) return false;

  const car = inventory.cars.find(
    (item) => item.id === booking.carId || item.slug === booking.carSlug,
  );

  if (
    !car ||
    car.id !== booking.carId ||
    car.slug !== booking.carSlug ||
    car.status !== "available" ||
    car.sellerId !== booking.sellerId ||
    car.sellerName !== booking.sellerName ||
    car.sellerType !== booking.sellerType
  ) {
    return false;
  }

  if (booking.sellerType === "individual") {
    return (
      car.sellerVerified === false && isActiveIndividualSeller(car.sellerId)
    );
  }

  if (booking.sellerType === "dealer") {
    const dealer = useDealerAuthStore
      .getState()
      .dealers.find((item) => item.id === car.sellerId);

    return Boolean(
      dealer &&
      dealer.registrationCategory === "authorized-dealer" &&
      isDealerEligibleForPublicListings(dealer) &&
      car.sellerVerified === true,
    );
  }

  return false;
}

function hasAvailableInventory(booking: CarBooking): boolean {
  const carType = booking.carType ?? "new";

  return carType === "new"
    ? hasAvailableNewCarInventory(booking)
    : hasAvailableUsedCarInventory(booking);
}

function getBookingSellerId(booking: CarBooking): string {
  return booking.carType === "used"
    ? booking.sellerId || booking.dealerId
    : booking.dealerId || booking.sellerId || "";
}

function hasBookingConflict(
  bookings: CarBooking[],
  newBooking: CarBooking,
): boolean {
  const sellerId = getBookingSellerId(newBooking);

  if (
    !sellerId ||
    !newBooking.preferredDate?.trim() ||
    !newBooking.preferredTime?.trim()
  ) {
    return true;
  }

  const requestedDate = normalizeSlotValue(newBooking.preferredDate);
  const requestedTime = normalizeBookingTime(newBooking.preferredTime);

  return bookings.some((existing) => {
    if (existing.id === newBooking.id) return false;
    if (getBookingSellerId(existing) !== sellerId) return false;

    if (
      normalizeSlotValue(existing.preferredDate) !== requestedDate ||
      normalizeBookingTime(existing.preferredTime) !== requestedTime
    ) {
      return false;
    }

    if (!SLOT_OCCUPYING_STATUSES.includes(existing.status)) {
      return false;
    }

    if (
      ACTIVE_BOOKING_STATUSES.includes(existing.status) &&
      isExpired(existing)
    ) {
      return false;
    }

    return true;
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidCancellationRequest(value: unknown): boolean {
  if (!isRecord(value)) return false;

  const request = value;

  if (
    typeof request.id !== "string" ||
    !request.id.trim() ||
    typeof request.requestedById !== "string" ||
    !request.requestedById.trim() ||
    typeof request.requestedByName !== "string" ||
    !request.requestedByName.trim() ||
    !["customer", "dealer", "showroom"].includes(
      String(request.requestedByRole),
    ) ||
    typeof request.reason !== "string" ||
    !request.reason.trim() ||
    request.reason.length > MAX_CANCELLATION_REASON_LENGTH ||
    !isValidDate(request.requestedAt) ||
    !["pending", "approved", "rejected"].includes(String(request.status))
  ) {
    return false;
  }

  if (
    request.previousBookingStatus !== undefined &&
    !["pending", "confirmed"].includes(String(request.previousBookingStatus))
  ) {
    return false;
  }

  if (request.reviewedAt !== undefined && !isValidDate(request.reviewedAt)) {
    return false;
  }

  if (
    request.reviewedById !== undefined &&
    (typeof request.reviewedById !== "string" || !request.reviewedById.trim())
  ) {
    return false;
  }

  if (
    request.reviewedByName !== undefined &&
    typeof request.reviewedByName !== "string"
  ) {
    return false;
  }

  if (
    request.reviewNote !== undefined &&
    (typeof request.reviewNote !== "string" ||
      request.reviewNote.length > MAX_REVIEW_NOTE_LENGTH)
  ) {
    return false;
  }

  if (
    request.finalCancelledAt !== undefined &&
    !isValidDate(request.finalCancelledAt)
  ) {
    return false;
  }

  return true;
}

function isValidPersistedBooking(value: unknown): value is CarBooking {
  if (!isRecord(value)) return false;

  const booking = value as unknown as CarBooking;

  const requiredStrings = [
    booking.id,
    booking.reference,
    booking.carId,
    booking.carSlug,
    booking.carTitle,
    booking.variant,
    booking.dealerId,
    booking.dealerName,
    booking.customerName,
    booking.phone,
    booking.email,
    booking.preferredDate,
    booking.preferredTime,
    booking.createdAt,
  ];

  if (
    !requiredStrings.every((item) => typeof item === "string" && item.trim())
  ) {
    return false;
  }

  if (
    !Number.isFinite(booking.price) ||
    booking.price < 0 ||
    !isValidDate(booking.createdAt)
  ) {
    return false;
  }

  if (
    !VALID_BOOKING_STATUSES.includes(
      booking.status as (typeof VALID_BOOKING_STATUSES)[number],
    )
  ) {
    return false;
  }

  if (
    booking.carType !== undefined &&
    booking.carType !== "new" &&
    booking.carType !== "used"
  ) {
    return false;
  }

  if (booking.expiresAt !== undefined && !isValidDate(booking.expiresAt)) {
    return false;
  }

  if (
    booking.cancellationRequest !== undefined &&
    !isValidCancellationRequest(booking.cancellationRequest)
  ) {
    return false;
  }

  if (
    booking.bookedById !== undefined &&
    (typeof booking.bookedById !== "string" || !booking.bookedById.trim())
  ) {
    return false;
  }

  if (
    booking.bookedByRole !== undefined &&
    !["customer", "dealer", "showroom"].includes(booking.bookedByRole)
  ) {
    return false;
  }

  return true;
}

function normalizePersistedBookings(value: unknown): CarBooking[] {
  if (!Array.isArray(value)) return [];

  const result: CarBooking[] = [];
  const ids = new Set<string>();
  const references = new Set<string>();

  for (const item of value) {
    if (!isValidPersistedBooking(item)) continue;

    const normalizedReference = item.reference.trim().toLowerCase();

    if (ids.has(item.id) || references.has(normalizedReference)) {
      continue;
    }

    ids.add(item.id);
    references.add(normalizedReference);
    result.push(item);
  }

  return result;
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      bookings: [],

      addBooking: (booking) => {
        if (!booking || typeof booking !== "object") return false;

        const customerId = getAuthenticatedCustomerId();

        if (!customerId) return false;

        if (
          booking.bookedByRole !== "customer" ||
          booking.customerId !== customerId ||
          booking.bookedById !== customerId ||
          !booking.id?.trim() ||
          !booking.reference?.trim()
        ) {
          return false;
        }

        const carType = booking.carType ?? "new";

        if (carType !== "new" && carType !== "used") return false;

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

        if (
          booking.status !== "pending" ||
          !isFutureBookingSlot(booking.preferredDate, booking.preferredTime)
        ) {
          return false;
        }

        if (!isValidDate(booking.createdAt)) return false;

        const createdAt = Date.parse(booking.createdAt);

        if (createdAt > Date.now() + MAX_FUTURE_CLOCK_SKEW_MS) {
          return false;
        }

        const expiresAt = new Date(createdAt + BOOKING_EXPIRY_MS).toISOString();

        if (Date.now() >= Date.parse(expiresAt)) return false;

        const normalizedBooking: CarBooking = {
          ...booking,
          carType,
          customerId,
          bookedById: customerId,
          bookedByRole: "customer",
          expiresAt,
        };

        if (carType === "used") {
          if (
            !booking.sellerId?.trim() ||
            !booking.sellerName?.trim() ||
            !booking.sellerType ||
            booking.dealerId !== booking.sellerId ||
            booking.dealerName !== booking.sellerName
          ) {
            return false;
          }
        }

        if (!hasAvailableInventory(normalizedBooking)) return false;

        let success = false;

        set((state) => {
          const normalizedReference = normalizedBooking.reference
            .trim()
            .toLowerCase();

          const duplicate = state.bookings.some(
            (item) =>
              item.id === normalizedBooking.id ||
              item.reference.trim().toLowerCase() === normalizedReference,
          );

          if (
            duplicate ||
            hasBookingConflict(state.bookings, normalizedBooking)
          ) {
            return state;
          }

          success = true;

          return {
            bookings: [normalizedBooking, ...state.bookings],
          };
        });

        return success;
      },

      expireBookings: () => {
        set((state) => {
          let changed = false;

          const bookings = state.bookings.map((booking) => {
            if (
              ACTIVE_BOOKING_STATUSES.includes(booking.status) &&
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
              return { ...booking, status: "expired" };
            }

            if (!hasAvailableInventory(booking)) return booking;

            success = true;

            return { ...booking, status: "confirmed" };
          }),
        }));

        return success;
      },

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
              return { ...booking, status: "expired" };
            }

            success = true;

            return { ...booking, status: "cancelled" };
          }),
        }));

        return success;
      },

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

            const reactivated: CarBooking = {
              ...booking,
              status: "pending",
              createdAt: now.toISOString(),
              expiresAt: new Date(
                now.getTime() + BOOKING_EXPIRY_MS,
              ).toISOString(),
              cancellationRequest: undefined,
            };

            if (
              !hasAvailableInventory(reactivated) ||
              hasBookingConflict(state.bookings, reactivated)
            ) {
              return booking;
            }

            success = true;

            return reactivated;
          }),
        }));

        return success;
      },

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

        const trustedActorName = getTrustedActorName(actor);

        if (!trustedActorName?.trim()) return false;

        let success = false;

        set((state) => ({
          bookings: state.bookings.map((booking) => {
            if (
              booking.id !== bookingId ||
              !ACTIVE_BOOKING_STATUSES.includes(booking.status)
            ) {
              return booking;
            }

            if (!canActorRequestCancellation(booking, actor)) {
              return booking;
            }

            if (isExpired(booking)) {
              return { ...booking, status: "expired" };
            }

            const cancellationRequest: BookingCancellationRequest = {
              id: createId(),
              requestedById: actor.id,
              requestedByName: trustedActorName.trim(),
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
            if (booking.id !== bookingId) return booking;

            const request = booking.cancellationRequest;

            if (
              booking.status !== "cancellation-requested" ||
              !request ||
              request.status !== "pending"
            ) {
              return booking;
            }

            const reviewedAt = new Date().toISOString();

            if (decision === "approved") {
              success = true;

              return {
                ...booking,
                status: "cancellation-approved",
                cancellationRequest: {
                  ...request,
                  status: "approved",
                  reviewedAt,
                  reviewedById: admin.id,
                  reviewedByName: admin.name.trim(),
                  reviewNote: reviewNote.trim(),
                },
              };
            }

            const restoredStatus = isExpired(booking)
              ? "expired"
              : (request.previousBookingStatus ?? "pending");

            success = true;

            return {
              ...booking,
              status: restoredStatus,
              cancellationRequest: {
                ...request,
                status: "rejected",
                reviewedAt,
                reviewedById: admin.id,
                reviewedByName: admin.name.trim(),
                reviewNote: reviewNote.trim(),
              },
            };
          }),
        }));

        return success;
      },

      /**
       * The original cancellation requester must finalize.
       * This supports both customer and eligible seller requests.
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

      getBookingByReference: (reference) => {
        const customerId = getAuthenticatedCustomerId();

        if (!customerId || !reference?.trim()) return undefined;

        get().expireBookings();

        return get().bookings.find(
          (booking) =>
            booking.reference === reference &&
            booking.customerId === customerId &&
            wasBookedBy(booking, {
              id: customerId,
              name: "Customer",
              role: "customer",
            }),
        );
      },

      getBookingsByCustomerId: (customerId) => {
        const authenticatedId = getAuthenticatedCustomerId();

        if (!authenticatedId || customerId !== authenticatedId) {
          return [];
        }

        get().expireBookings();

        return get().bookings.filter((booking) => {
          if (booking.bookedById) {
            return (
              booking.bookedByRole === "customer" &&
              booking.bookedById === authenticatedId &&
              booking.customerId === authenticatedId
            );
          }

          return (
            (booking.bookedByRole === undefined ||
              booking.bookedByRole === "customer") &&
            booking.customerId === authenticatedId
          );
        });
      },

      getBookingsByDealerId: (dealerId) => {
        const dealer = getAuthenticatedDealer();

        if (!dealer || dealer.id !== dealerId) return [];

        get().expireBookings();

        return get().bookings.filter(
          (booking) =>
            booking.dealerId === dealer.id || booking.sellerId === dealer.id,
        );
      },

      getBookingsByBookedById: (accountId) => {
        const customerId = getAuthenticatedCustomerId();

        if (!customerId || customerId !== accountId) return [];

        get().expireBookings();

        return get().bookings.filter(
          (booking) =>
            booking.bookedByRole === "customer" &&
            booking.bookedById === customerId &&
            booking.customerId === customerId,
        );
      },

      getBookingsByActor: (accountId, role) => {
        if (role === "customer") {
          if (getAuthenticatedCustomerId() !== accountId) return [];
        } else if (role === "dealer" || role === "showroom") {
          const dealer = getAuthenticatedDealer();

          if (!dealer || dealer.id !== accountId) return [];

          if (role !== getExpectedDealerRole(dealer)) return [];
        } else if (role !== "admin") {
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
      storage: createJSONStorage(() => localStorage),

      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<BookingState> | undefined;

        return {
          ...currentState,
          bookings: normalizePersistedBookings(persisted?.bookings),
        };
      },

      onRehydrateStorage: () => (state) => {
        state?.expireBookings();
      },
    },
  ),
);
