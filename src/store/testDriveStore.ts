import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  CarTestDrive,
  TestDriveActorRole,
  TestDriveStatus,
  TestDriveDealerResponse,
  TestDriveCancellation,
} from "../types/testDrive";

interface TestDriveActor {
  id: string;
  name: string;
  role: TestDriveActorRole;
}

interface TestDriveState {
  testDrives: CarTestDrive[];

  addTestDrive: (testDrive: CarTestDrive) => boolean;

  confirmTestDrive: (
    testDriveId: string,
    actor: TestDriveActor,
    scheduledDate: string,
    scheduledTime: string,
    message?: string,
  ) => boolean;

  rejectTestDrive: (
    testDriveId: string,
    actor: TestDriveActor,
    reason: string,
  ) => boolean;

  cancelTestDrive: (
    testDriveId: string,
    actor: TestDriveActor,
    reason?: string,
  ) => boolean;

  completeTestDrive: (testDriveId: string, actor: TestDriveActor) => boolean;

  getTestDriveById: (testDriveId: string) => CarTestDrive | undefined;

  getTestDriveByReference: (reference: string) => CarTestDrive | undefined;

  getTestDrivesByCustomerId: (customerId: string) => CarTestDrive[];

  getTestDrivesByDealerId: (dealerId: string) => CarTestDrive[];

  getTestDrivesByStatus: (status: TestDriveStatus) => CarTestDrive[];
}

const MAX_MESSAGE_LENGTH = 2000;
const MAX_REASON_LENGTH = 1000;

const DEALER_ROLES: TestDriveActorRole[] = ["dealer", "showroom"];

const ACTIVE_STATUSES: TestDriveStatus[] = ["pending", "confirmed"];

const VALID_STATUSES: TestDriveStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "rejected",
  "cancelled",
];

const ALLOWED_TIME_SLOTS = [
  "10:00",
  "11:00",
  "12:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];

const VALID_ACTOR_ROLES: TestDriveActorRole[] = [
  "customer",
  "dealer",
  "showroom",
  "admin",
];

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isAllowedTime(value: string): boolean {
  return ALLOWED_TIME_SLOTS.includes(value);
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function getDhakaDateTime(): {
  date: string;
  time: string;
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

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${values.hour}:${values.minute}`,
  };
}

function isTodayOrFuture(value: string): boolean {
  if (!isValidDate(value)) {
    return false;
  }

  return value >= getDhakaDateTime().date;
}

function isFutureDhakaSlot(date: string, time: string): boolean {
  if (!isValidDate(date) || !isAllowedTime(time)) {
    return false;
  }

  const current = getDhakaDateTime();

  if (date < current.date) {
    return false;
  }

  if (date > current.date) {
    return true;
  }

  return time > current.time;
}

function isValidActor(actor: TestDriveActor): boolean {
  return Boolean(
    actor &&
    isNonEmptyString(actor.id) &&
    isNonEmptyString(actor.name) &&
    VALID_ACTOR_ROLES.includes(actor.role),
  );
}

function isDealerActor(actor: TestDriveActor): boolean {
  return DEALER_ROLES.includes(actor.role);
}

function isOwningDealer(
  testDrive: CarTestDrive,
  actor: TestDriveActor,
): boolean {
  return isDealerActor(actor) && testDrive.dealerId === actor.id.trim();
}

function isOwningCustomer(
  testDrive: CarTestDrive,
  actor: TestDriveActor,
): boolean {
  return actor.role === "customer" && testDrive.customerId === actor.id.trim();
}

function createDealerResponse(
  actor: TestDriveActor,
  message: string,
  respondedAt: string,
): TestDriveDealerResponse {
  return {
    message: message.trim(),
    respondedById: actor.id.trim(),
    respondedByName: actor.name.trim(),
    respondedByRole: actor.role,
    respondedAt,
  };
}

function hasDealerSlotConflict(
  testDrives: CarTestDrive[],
  dealerId: string,
  scheduledDate: string,
  scheduledTime: string,
  excludedTestDriveId?: string,
): boolean {
  return testDrives.some(
    (testDrive) =>
      testDrive.id !== excludedTestDriveId &&
      testDrive.dealerId === dealerId &&
      testDrive.status === "confirmed" &&
      testDrive.scheduledDate === scheduledDate &&
      testDrive.scheduledTime === scheduledTime,
  );
}

function isValidTimestamp(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    !Number.isNaN(new Date(value).getTime())
  );
}

function normalizePersistedTestDrive(value: unknown): CarTestDrive | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const item = value as Partial<CarTestDrive>;

  const requiredFields = [
    item.id,
    item.referenceNumber,
    item.carId,
    item.carSlug,
    item.carTitle,
    item.customerId,
    item.customerName,
    item.customerEmail,
    item.customerPhone,
    item.dealerId,
    item.dealerName,
    item.preferredDate,
    item.preferredTime,
  ];

  if (!requiredFields.every(isNonEmptyString)) {
    return null;
  }

  if (
    !VALID_STATUSES.includes(item.status as TestDriveStatus) ||
    !isValidDate(item.preferredDate!) ||
    !isAllowedTime(item.preferredTime!) ||
    !Number.isFinite(item.carPrice) ||
    (item.carPrice as number) < 0
  ) {
    return null;
  }

  const createdAt = isValidTimestamp(item.createdAt)
    ? item.createdAt
    : new Date().toISOString();

  const updatedAt = isValidTimestamp(item.updatedAt)
    ? item.updatedAt
    : createdAt;

  return {
    ...(item as CarTestDrive),
    id: item.id!.trim(),
    referenceNumber: item.referenceNumber!.trim(),
    carId: item.carId!.trim(),
    carSlug: item.carSlug!.trim(),
    carTitle: item.carTitle!.trim(),
    customerId: item.customerId!.trim(),
    customerName: item.customerName!.trim(),
    customerEmail: item.customerEmail!.trim().toLowerCase(),
    customerPhone: item.customerPhone!.trim(),
    dealerId: item.dealerId!.trim(),
    dealerName: item.dealerName!.trim(),
    preferredDate: item.preferredDate!.trim(),
    preferredTime: item.preferredTime!.trim(),
    message:
      typeof item.message === "string"
        ? item.message.trim().slice(0, MAX_MESSAGE_LENGTH) || undefined
        : undefined,
    createdAt,
    updatedAt,
  };
}

function normalizePersistedList(value: unknown): CarTestDrive[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const normalized: CarTestDrive[] = [];
  const usedIds = new Set<string>();
  const usedReferences = new Set<string>();

  for (const item of value) {
    const record = normalizePersistedTestDrive(item);

    if (!record) {
      continue;
    }

    if (usedIds.has(record.id) || usedReferences.has(record.referenceNumber)) {
      continue;
    }

    usedIds.add(record.id);
    usedReferences.add(record.referenceNumber);

    normalized.push(record);
  }

  return normalized;
}

export const useTestDriveStore = create<TestDriveState>()(
  persist(
    (set, get) => ({
      testDrives: [],

      // Only customer accounts should create test drive requests.
      addTestDrive: (testDrive) => {
        if (
          !testDrive ||
          !isNonEmptyString(testDrive.id) ||
          !isNonEmptyString(testDrive.referenceNumber) ||
          !isNonEmptyString(testDrive.carId) ||
          !isNonEmptyString(testDrive.carSlug) ||
          !isNonEmptyString(testDrive.carTitle) ||
          !isNonEmptyString(testDrive.customerId) ||
          !isNonEmptyString(testDrive.customerName) ||
          !isNonEmptyString(testDrive.customerEmail) ||
          !isNonEmptyString(testDrive.customerPhone) ||
          !isNonEmptyString(testDrive.dealerId) ||
          !isNonEmptyString(testDrive.dealerName) ||
          !isNonEmptyString(testDrive.preferredDate) ||
          !isNonEmptyString(testDrive.preferredTime)
        ) {
          return false;
        }

        if (
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testDrive.customerEmail.trim()) ||
          !isFutureDhakaSlot(
            testDrive.preferredDate.trim(),
            testDrive.preferredTime.trim(),
          )
        ) {
          return false;
        }

        if (!Number.isFinite(testDrive.carPrice) || testDrive.carPrice < 0) {
          return false;
        }

        if (
          typeof testDrive.message === "string" &&
          testDrive.message.trim().length > MAX_MESSAGE_LENGTH
        ) {
          return false;
        }

        if (
          testDrive.status !== "pending" ||
          testDrive.dealerResponse ||
          testDrive.cancellation ||
          testDrive.scheduledDate ||
          testDrive.scheduledTime
        ) {
          return false;
        }

        const createdAt = testDrive.createdAt || new Date().toISOString();

        if (!isValidTimestamp(createdAt)) {
          return false;
        }

        const now = new Date().toISOString();

        const newTestDrive: CarTestDrive = {
          ...testDrive,
          id: testDrive.id.trim(),
          referenceNumber: testDrive.referenceNumber.trim(),
          carId: testDrive.carId.trim(),
          carSlug: testDrive.carSlug.trim(),
          carTitle: testDrive.carTitle.trim(),
          customerId: testDrive.customerId.trim(),
          customerName: testDrive.customerName.trim(),
          customerEmail: testDrive.customerEmail.trim().toLowerCase(),
          customerPhone: testDrive.customerPhone.trim(),
          dealerId: testDrive.dealerId.trim(),
          dealerName: testDrive.dealerName.trim(),
          preferredDate: testDrive.preferredDate.trim(),
          preferredTime: testDrive.preferredTime.trim(),
          message: testDrive.message?.trim() || undefined,
          status: "pending",
          createdAt,
          updatedAt: now,
          confirmedAt: undefined,
          rejectedAt: undefined,
          completedAt: undefined,
          dealerResponse: undefined,
          cancellation: undefined,
        };

        let success = false;

        set((state) => {
          const duplicateExists = state.testDrives.some(
            (existing) =>
              existing.id === newTestDrive.id ||
              existing.referenceNumber === newTestDrive.referenceNumber ||
              (existing.customerId === newTestDrive.customerId &&
                existing.carId === newTestDrive.carId &&
                ACTIVE_STATUSES.includes(existing.status)),
          );

          if (duplicateExists) {
            return state;
          }

          success = true;

          return {
            testDrives: [newTestDrive, ...state.testDrives],
          };
        });

        return success;
      },

      // Only the owning dealer/showroom can confirm a pending request.
      confirmTestDrive: (
        testDriveId,
        actor,
        scheduledDate,
        scheduledTime,
        message,
      ) => {
        const trimmedMessage =
          typeof message === "string" && message.trim()
            ? message.trim()
            : "Your test drive request has been confirmed.";

        if (
          !isValidActor(actor) ||
          !isDealerActor(actor) ||
          !isNonEmptyString(testDriveId) ||
          !isNonEmptyString(scheduledDate) ||
          !isNonEmptyString(scheduledTime) ||
          !isFutureDhakaSlot(scheduledDate.trim(), scheduledTime.trim()) ||
          trimmedMessage.length > MAX_MESSAGE_LENGTH
        ) {
          return false;
        }

        let success = false;

        set((state) => {
          const target = state.testDrives.find(
            (item) => item.id === testDriveId.trim(),
          );

          if (
            !target ||
            !isOwningDealer(target, actor) ||
            target.status !== "pending"
          ) {
            return state;
          }

          const normalizedDate = scheduledDate.trim();
          const normalizedTime = scheduledTime.trim();

          const conflict = hasDealerSlotConflict(
            state.testDrives,
            target.dealerId,
            normalizedDate,
            normalizedTime,
            target.id,
          );

          if (conflict) {
            return state;
          }

          const now = new Date().toISOString();

          success = true;

          return {
            testDrives: state.testDrives.map((item) =>
              item.id === target.id
                ? {
                    ...item,
                    status: "confirmed",
                    scheduledDate: normalizedDate,
                    scheduledTime: normalizedTime,
                    dealerResponse: createDealerResponse(
                      actor,
                      trimmedMessage,
                      now,
                    ),
                    confirmedAt: now,
                    rejectedAt: undefined,
                    completedAt: undefined,
                    cancellation: undefined,
                    updatedAt: now,
                  }
                : item,
            ),
          };
        });

        return success;
      },

      // Only the owning dealer/showroom can reject a pending request.
      rejectTestDrive: (testDriveId, actor, reason) => {
        const trimmedReason = typeof reason === "string" ? reason.trim() : "";

        if (
          !isValidActor(actor) ||
          !isDealerActor(actor) ||
          !isNonEmptyString(testDriveId) ||
          !trimmedReason ||
          trimmedReason.length > MAX_REASON_LENGTH
        ) {
          return false;
        }

        let success = false;

        set((state) => {
          const target = state.testDrives.find(
            (item) => item.id === testDriveId.trim(),
          );

          if (
            !target ||
            !isOwningDealer(target, actor) ||
            target.status !== "pending"
          ) {
            return state;
          }

          const now = new Date().toISOString();

          success = true;

          return {
            testDrives: state.testDrives.map((item) =>
              item.id === target.id
                ? {
                    ...item,
                    status: "rejected",
                    dealerResponse: createDealerResponse(
                      actor,
                      trimmedReason,
                      now,
                    ),
                    rejectedAt: now,
                    confirmedAt: undefined,
                    completedAt: undefined,
                    cancellation: undefined,
                    scheduledDate: undefined,
                    scheduledTime: undefined,
                    updatedAt: now,
                  }
                : item,
            ),
          };
        });

        return success;
      },

      // Customer can cancel their own pending/confirmed request.
      // The owning dealer/showroom can also cancel their request.
      cancelTestDrive: (testDriveId, actor, reason) => {
        const trimmedReason =
          typeof reason === "string" ? reason.trim() || undefined : undefined;

        if (
          !isValidActor(actor) ||
          actor.role === "admin" ||
          !isNonEmptyString(testDriveId) ||
          (trimmedReason && trimmedReason.length > MAX_REASON_LENGTH)
        ) {
          return false;
        }

        let success = false;

        set((state) => {
          const target = state.testDrives.find(
            (item) => item.id === testDriveId.trim(),
          );

          const hasAccess =
            target &&
            (isOwningCustomer(target, actor) || isOwningDealer(target, actor));

          if (
            !target ||
            !hasAccess ||
            !ACTIVE_STATUSES.includes(target.status)
          ) {
            return state;
          }

          const now = new Date().toISOString();

          const cancellation: TestDriveCancellation = {
            cancelledById: actor.id.trim(),
            cancelledByName: actor.name.trim(),
            cancelledByRole: actor.role,
            reason: trimmedReason,
            cancelledAt: now,
          };

          success = true;

          return {
            testDrives: state.testDrives.map((item) =>
              item.id === target.id
                ? {
                    ...item,
                    status: "cancelled",
                    cancellation,
                    updatedAt: now,
                  }
                : item,
            ),
          };
        });

        return success;
      },

      // Only the owning dealer/showroom can complete a confirmed test drive.
      completeTestDrive: (testDriveId, actor) => {
        if (
          !isValidActor(actor) ||
          !isDealerActor(actor) ||
          !isNonEmptyString(testDriveId)
        ) {
          return false;
        }

        let success = false;

        set((state) => {
          const target = state.testDrives.find(
            (item) => item.id === testDriveId.trim(),
          );

          if (
            !target ||
            !isOwningDealer(target, actor) ||
            target.status !== "confirmed"
          ) {
            return state;
          }

          const now = new Date().toISOString();

          success = true;

          return {
            testDrives: state.testDrives.map((item) =>
              item.id === target.id
                ? {
                    ...item,
                    status: "completed",
                    completedAt: now,
                    updatedAt: now,
                  }
                : item,
            ),
          };
        });

        return success;
      },

      getTestDriveById: (testDriveId) =>
        get().testDrives.find((item) => item.id === testDriveId),

      getTestDriveByReference: (reference) =>
        get().testDrives.find((item) => item.referenceNumber === reference),

      getTestDrivesByCustomerId: (customerId) =>
        get().testDrives.filter((item) => item.customerId === customerId),

      getTestDrivesByDealerId: (dealerId) =>
        get().testDrives.filter((item) => item.dealerId === dealerId),

      getTestDrivesByStatus: (status) =>
        get().testDrives.filter((item) => item.status === status),
    }),
    {
      name: "autonest-test-drives",
      version: 2,

      migrate: (persistedState) => {
        const persisted = persistedState as Partial<TestDriveState> | undefined;

        return {
          testDrives: normalizePersistedList(persisted?.testDrives),
        };
      },

      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<TestDriveState> | undefined;

        return {
          ...currentState,
          testDrives: normalizePersistedList(persisted?.testDrives),
        };
      },
    },
  ),
);
