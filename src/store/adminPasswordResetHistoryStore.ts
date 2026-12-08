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
            const latestPendingIndex = state.history.findIndex(
              (item) =>
                item.accountId === accountId &&
                item.accountType === accountType &&
                item.status === "pending",
            );

            if (latestPendingIndex === -1) {
              return state;
            }

            return {
              history: state.history.map((item, index) =>
                index === latestPendingIndex
                  ? {
                      ...item,
                      status: "completed",
                      passwordChangedAt: new Date().toISOString(),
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
      },
    ),
  );
