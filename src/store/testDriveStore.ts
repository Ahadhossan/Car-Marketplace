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

const ALLOWED_TIME_SLOTS = [
  "10:00",
  "11:00",
  "12:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];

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

function getDhakaToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function isTodayOrFuture(value: string): boolean {
  return isValidDate(value) && value >= getDhakaToday();
}

function isValidActor(actor: TestDriveActor): boolean {
  return Boolean(
    actor &&
    actor.id?.trim() &&
    actor.name?.trim() &&
    ["customer", "dealer", "showroom", "admin"].includes(actor.role),
  );
}

function isDealerActor(actor: TestDriveActor): boolean {
  return DEALER_ROLES.includes(actor.role);
}

function isOwningDealer(
  testDrive: CarTestDrive,
  actor: TestDriveActor,
): boolean {
  return isDealerActor(actor) && testDrive.dealerId === actor.id;
}

function isOwningCustomer(
  testDrive: CarTestDrive,
  actor: TestDriveActor,
): boolean {
  return actor.role === "customer" && testDrive.customerId === actor.id;
}

function createDealerResponse(
  actor: TestDriveActor,
  message: string,
  respondedAt: string,
): TestDriveDealerResponse {
  return {
    message: message.trim(),
    respondedById: actor.id,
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

export const useTestDriveStore = create<TestDriveState>()(
  persist(
    (set, get) => ({
      testDrives: [],

      // Only customer accounts can create test drive requests.
      addTestDrive: (testDrive) => {
        if (
          !testDrive ||
          !testDrive.id?.trim() ||
          !testDrive.referenceNumber?.trim() ||
          !testDrive.carId?.trim() ||
          !testDrive.carSlug?.trim() ||
          !testDrive.carTitle?.trim() ||
          !testDrive.customerId?.trim() ||
          !testDrive.customerName?.trim() ||
          !testDrive.customerEmail?.trim() ||
          !testDrive.customerPhone?.trim() ||
          !testDrive.dealerId?.trim() ||
          !testDrive.dealerName?.trim() ||
          !testDrive.preferredDate?.trim() ||
          !testDrive.preferredTime?.trim()
        ) {
          return false;
        }

        if (
          !isTodayOrFuture(testDrive.preferredDate) ||
          !isAllowedTime(testDrive.preferredTime)
        ) {
          return false;
        }

        if (!Number.isFinite(testDrive.carPrice) || testDrive.carPrice < 0) {
          return false;
        }

        if (
          testDrive.message &&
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

        if (Number.isNaN(new Date(createdAt).getTime())) {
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

      // Only the owning dealer/showroom can confirm a request.
      confirmTestDrive: (
        testDriveId,
        actor,
        scheduledDate,
        scheduledTime,
        message,
      ) => {
        const trimmedMessage =
          message?.trim() || "Your test drive request has been confirmed.";

        if (
          !isValidActor(actor) ||
          !isDealerActor(actor) ||
          !testDriveId?.trim() ||
          !scheduledDate?.trim() ||
          !scheduledTime?.trim() ||
          !isTodayOrFuture(scheduledDate) ||
          !isAllowedTime(scheduledTime) ||
          trimmedMessage.length > MAX_MESSAGE_LENGTH
        ) {
          return false;
        }

        let success = false;

        set((state) => {
          const target = state.testDrives.find(
            (testDrive) => testDrive.id === testDriveId,
          );

          if (
            !target ||
            !isOwningDealer(target, actor) ||
            target.status !== "pending"
          ) {
            return state;
          }

          const conflict = hasDealerSlotConflict(
            state.testDrives,
            target.dealerId,
            scheduledDate,
            scheduledTime,
            target.id,
          );

          if (conflict) {
            return state;
          }

          const now = new Date().toISOString();

          success = true;

          return {
            testDrives: state.testDrives.map((testDrive) =>
              testDrive.id === testDriveId
                ? {
                    ...testDrive,
                    status: "confirmed",
                    scheduledDate: scheduledDate.trim(),
                    scheduledTime: scheduledTime.trim(),
                    dealerResponse: createDealerResponse(
                      actor,
                      trimmedMessage,
                      now,
                    ),
                    confirmedAt: now,
                    updatedAt: now,
                    rejectedAt: undefined,
                    completedAt: undefined,
                  }
                : testDrive,
            ),
          };
        });

        return success;
      },

      // Only the owning dealer/showroom can reject a pending request.
      rejectTestDrive: (testDriveId, actor, reason) => {
        const trimmedReason = reason.trim();

        if (
          !isValidActor(actor) ||
          !isDealerActor(actor) ||
          !testDriveId?.trim() ||
          !trimmedReason ||
          trimmedReason.length > MAX_REASON_LENGTH
        ) {
          return false;
        }

        let success = false;

        set((state) => {
          const target = state.testDrives.find(
            (testDrive) => testDrive.id === testDriveId,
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
            testDrives: state.testDrives.map((testDrive) =>
              testDrive.id === testDriveId
                ? {
                    ...testDrive,
                    status: "rejected",
                    dealerResponse: createDealerResponse(
                      actor,
                      trimmedReason,
                      now,
                    ),
                    rejectedAt: now,
                    updatedAt: now,
                    confirmedAt: undefined,
                    scheduledDate: undefined,
                    scheduledTime: undefined,
                  }
                : testDrive,
            ),
          };
        });

        return success;
      },

      // Customer can cancel their own pending/confirmed request.
      // The owning dealer/showroom can also cancel their request.
      cancelTestDrive: (testDriveId, actor, reason) => {
        const trimmedReason = reason?.trim() || undefined;

        if (
          !isValidActor(actor) ||
          actor.role === "admin" ||
          !testDriveId?.trim() ||
          (trimmedReason && trimmedReason.length > MAX_REASON_LENGTH)
        ) {
          return false;
        }

        let success = false;

        set((state) => {
          const target = state.testDrives.find(
            (testDrive) => testDrive.id === testDriveId,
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
            cancelledById: actor.id,
            cancelledByName: actor.name.trim(),
            cancelledByRole: actor.role,
            reason: trimmedReason,
            cancelledAt: now,
          };

          success = true;

          return {
            testDrives: state.testDrives.map((testDrive) =>
              testDrive.id === testDriveId
                ? {
                    ...testDrive,
                    status: "cancelled",
                    cancellation,
                    updatedAt: now,
                  }
                : testDrive,
            ),
          };
        });

        return success;
      },

      // Only the owning dealer/showroom can mark a confirmed test drive complete.
      completeTestDrive: (testDriveId, actor) => {
        if (
          !isValidActor(actor) ||
          !isDealerActor(actor) ||
          !testDriveId?.trim()
        ) {
          return false;
        }

        let success = false;

        set((state) => {
          const target = state.testDrives.find(
            (testDrive) => testDrive.id === testDriveId,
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
            testDrives: state.testDrives.map((testDrive) =>
              testDrive.id === testDriveId
                ? {
                    ...testDrive,
                    status: "completed",
                    completedAt: now,
                    updatedAt: now,
                  }
                : testDrive,
            ),
          };
        });

        return success;
      },

      getTestDriveById: (testDriveId) =>
        get().testDrives.find((testDrive) => testDrive.id === testDriveId),

      getTestDriveByReference: (reference) =>
        get().testDrives.find(
          (testDrive) => testDrive.referenceNumber === reference,
        ),

      getTestDrivesByCustomerId: (customerId) =>
        get().testDrives.filter(
          (testDrive) => testDrive.customerId === customerId,
        ),

      getTestDrivesByDealerId: (dealerId) =>
        get().testDrives.filter((testDrive) => testDrive.dealerId === dealerId),

      getTestDrivesByStatus: (status) =>
        get().testDrives.filter((testDrive) => testDrive.status === status),
    }),
    {
      name: "autonest-test-drives",
    },
  ),
);
