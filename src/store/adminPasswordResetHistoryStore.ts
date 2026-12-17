import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type PasswordResetAccountType =
  | "customer"
  | "authorized-dealer"
  | "registered-showroom";

export type PasswordResetStatus = "pending" | "completed";

export interface PasswordResetHistory {
  id: string;
  accountId: string;
  accountName: string;
  accountEmail: string;
  accountType: PasswordResetAccountType;
  resetAt: string;
  passwordChangedAt: string | null;
  status: PasswordResetStatus;
}

interface AdminPasswordResetHistoryState {
  history: PasswordResetHistory[];

  recordPasswordReset: (
    data: Omit<
      PasswordResetHistory,
      "id" | "resetAt" | "passwordChangedAt" | "status"
    >,
  ) => void;

  recordPasswordChanged: (
    accountId: string,
    accountType: PasswordResetAccountType,
  ) => void;

  clearHistory: () => void;
}

const isValidAccountType = (
  value: unknown,
): value is PasswordResetAccountType =>
  value === "customer" ||
  value === "authorized-dealer" ||
  value === "registered-showroom";

const normalizeHistory = (value: unknown): PasswordResetHistory[] => {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (item): item is PasswordResetHistory =>
      typeof item === "object" &&
      item !== null &&
      typeof item.id === "string" &&
      typeof item.accountId === "string" &&
      typeof item.accountName === "string" &&
      typeof item.accountEmail === "string" &&
      isValidAccountType(item.accountType) &&
      typeof item.resetAt === "string" &&
      (item.passwordChangedAt === null ||
        typeof item.passwordChangedAt === "string") &&
      (item.status === "pending" || item.status === "completed"),
  );
};

export const useAdminPasswordResetHistoryStore =
  create<AdminPasswordResetHistoryState>()(
    persist(
      (set) => ({
        history: [],

        recordPasswordReset: (data) =>
          set((state) => ({
            history: [
              {
                ...data,
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
                resetAt: new Date().toISOString(),
                passwordChangedAt: null,
                status: "pending",
              },
              ...state.history,
            ],
          })),

        recordPasswordChanged: (accountId, accountType) =>
          set((state) => {
            const latestPendingReset = state.history.find(
              (item) =>
                item.accountId === accountId &&
                item.accountType === accountType &&
                item.status === "pending",
            );

            if (!latestPendingReset) {
              return state;
            }

            const completedAt = new Date().toISOString();

            return {
              history: state.history.map((item) =>
                item.id === latestPendingReset.id
                  ? {
                      ...item,
                      status: "completed",
                      passwordChangedAt: completedAt,
                    }
                  : item,
              ),
            };
          }),

        clearHistory: () => set({ history: [] }),
      }),
      {
        name: "autonest-admin-password-reset-history",
        storage: createJSONStorage(() => localStorage),

        merge: (persistedState, currentState) => {
          const persisted = persistedState as
            | Partial<AdminPasswordResetHistoryState>
            | undefined;

          return {
            ...currentState,
            history: normalizeHistory(persisted?.history),
          };
        },
      },
    ),
  );
