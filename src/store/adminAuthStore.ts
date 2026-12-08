import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface Admin {
  id: string;
  name: string;
  email: string;
}

interface AdminAuthState {
  currentAdmin: Admin | null;
  isAuthenticated: boolean;
  adminPassword: string;

  loginAdmin: (email: string, password: string) => boolean;
  logoutAdmin: () => void;

  updateAdminProfile: (name: string, email: string) => boolean;
  changeAdminPassword: (
    currentPassword: string,
    newPassword: string,
  ) => boolean;
}

const DEMO_ADMIN = {
  id: "admin-001",
  name: "AutoNest Admin",
  email: "admin@autonest.com",
  password: "Admin@123",
};

export const useAdminAuthStore = create<AdminAuthState>()(
  persist(
    (set, get) => ({
      currentAdmin: null,
      isAuthenticated: false,
      adminPassword: DEMO_ADMIN.password,

      loginAdmin: (email, password) => {
        const normalizedEmail = email.trim().toLowerCase();
        const adminPassword = get().adminPassword;

        if (
          normalizedEmail !==
            (get().currentAdmin?.email ?? DEMO_ADMIN.email).toLowerCase() ||
          password !== adminPassword
        ) {
          return false;
        }

        set({
          currentAdmin: get().currentAdmin ?? {
            id: DEMO_ADMIN.id,
            name: DEMO_ADMIN.name,
            email: DEMO_ADMIN.email,
          },
          isAuthenticated: true,
        });

        return true;
      },

      logoutAdmin: () => {
        set({
          currentAdmin: null,
          isAuthenticated: false,
        });
      },

      updateAdminProfile: (name, email) => {
        const currentAdmin = get().currentAdmin;
        const trimmedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (
          !currentAdmin ||
          !trimmedName ||
          !normalizedEmail ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
        ) {
          return false;
        }

        set({
          currentAdmin: {
            ...currentAdmin,
            name: trimmedName,
            email: normalizedEmail,
          },
        });

        return true;
      },

      changeAdminPassword: (currentPassword, newPassword) => {
        if (
          currentPassword !== get().adminPassword ||
          newPassword.length < 8 ||
          newPassword === currentPassword
        ) {
          return false;
        }

        set({
          adminPassword: newPassword,
        });

        return true;
      },
    }),
    {
      name: "autonest-admin-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentAdmin: state.currentAdmin,
        isAuthenticated: state.isAuthenticated,
        adminPassword: state.adminPassword,
      }),
    },
  ),
);
