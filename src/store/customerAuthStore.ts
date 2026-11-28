import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  Customer,
  CustomerLoginData,
  CustomerRegisterData,
} from "../features/customer/types/customer";

type LoggedInCustomer = Omit<Customer, "password">;

interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface CustomerAuthState {
  customers: Customer[];
  currentCustomer: LoggedInCustomer | null;

  registerCustomer: (data: CustomerRegisterData) => {
    success: boolean;
    message: string;
  };

  loginCustomer: (data: CustomerLoginData) => {
    success: boolean;
    message: string;
  };

  logoutCustomer: () => void;

  updateCustomerProfile: (
    data: Partial<
      Pick<Customer, "fullName" | "phone" | "address" | "profileImage">
    >,
  ) => void;

  changeCustomerPassword: (data: ChangePasswordData) => {
    success: boolean;
    message: string;
  };

  isAuthenticated: () => boolean;
}

export const useCustomerAuthStore = create<CustomerAuthState>()(
  persist(
    (set, get) => ({
      customers: [],
      currentCustomer: null,

      registerCustomer: (data) => {
        const normalizedEmail = data.email.trim().toLowerCase();

        const existingCustomer = get().customers.some(
          (customer) => customer.email.toLowerCase() === normalizedEmail,
        );

        if (existingCustomer) {
          return {
            success: false,
            message: "An account with this email already exists.",
          };
        }

        const newCustomer: Customer = {
          id: crypto.randomUUID(),
          fullName: data.fullName.trim(),
          email: normalizedEmail,
          phone: data.phone.trim(),
          password: data.password,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          customers: [...state.customers, newCustomer],
          currentCustomer: null,
        }));

        return {
          success: true,
          message: "Your account has been created successfully. Please log in.",
        };
      },

      loginCustomer: (data) => {
        const normalizedEmail = data.email.trim().toLowerCase();

        const customer = get().customers.find(
          (item) =>
            item.email.toLowerCase() === normalizedEmail &&
            item.password === data.password,
        );

        if (!customer) {
          return {
            success: false,
            message: "Invalid email or password.",
          };
        }

        const { password, ...customerWithoutPassword } = customer;

        set({ currentCustomer: customerWithoutPassword });

        return {
          success: true,
          message: "Login successful. Welcome back!",
        };
      },

      logoutCustomer: () => {
        set({ currentCustomer: null });
      },

      updateCustomerProfile: (data) => {
        const currentCustomer = get().currentCustomer;

        if (!currentCustomer) return;

        const updatedCustomer = {
          ...currentCustomer,
          ...data,
        };

        set((state) => ({
          currentCustomer: updatedCustomer,
          customers: state.customers.map((customer) =>
            customer.id === currentCustomer.id
              ? { ...customer, ...data }
              : customer,
          ),
        }));
      },

      changeCustomerPassword: (data) => {
        const currentCustomer = get().currentCustomer;

        if (!currentCustomer) {
          return {
            success: false,
            message: "Please log in to change your password.",
          };
        }

        const customer = get().customers.find(
          (item) => item.id === currentCustomer.id,
        );

        if (!customer || customer.password !== data.currentPassword) {
          return {
            success: false,
            message: "Your current password is incorrect.",
          };
        }

        if (data.newPassword.length < 8) {
          return {
            success: false,
            message: "New password must be at least 8 characters.",
          };
        }

        if (data.newPassword !== data.confirmPassword) {
          return {
            success: false,
            message: "New password and confirm password do not match.",
          };
        }

        if (data.currentPassword === data.newPassword) {
          return {
            success: false,
            message: "New password must be different from current password.",
          };
        }

        set((state) => ({
          customers: state.customers.map((item) =>
            item.id === currentCustomer.id
              ? { ...item, password: data.newPassword }
              : item,
          ),
        }));

        return {
          success: true,
          message: "Your password has been changed successfully.",
        };
      },

      isAuthenticated: () => {
        return get().currentCustomer !== null;
      },
    }),
    {
      name: "autonest-customer-auth",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
