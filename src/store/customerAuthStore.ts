import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  Customer,
  CustomerLoginData,
  CustomerRegisterData,
} from "../features/customer/types/customer";

export type CustomerAccountStatus = "active" | "inactive";

type CustomerAccount = Customer & {
  accountStatus: CustomerAccountStatus;
  mustChangePassword: boolean;
  passwordResetAt: string | null;
  passwordChangedAt: string | null;
};

type LoggedInCustomer = Omit<CustomerAccount, "password">;

interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface CustomerAuthState {
  customers: CustomerAccount[];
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

  resetCustomerPasswordByAdmin: (
    customerId: string,
    temporaryPassword: string,
  ) => {
    success: boolean;
    message: string;
  };

  setCustomerAccountStatus: (
    customerId: string,
    status: CustomerAccountStatus,
  ) => boolean;

  isAuthenticated: () => boolean;
}

const createLoggedInCustomer = (
  customer: CustomerAccount,
): LoggedInCustomer => {
  const { password, ...customerWithoutPassword } = customer;
  return customerWithoutPassword;
};

export const useCustomerAuthStore = create<CustomerAuthState>()(
  persist(
    (set, get) => ({
      customers: [],
      currentCustomer: null,

      // Register Customer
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

        const newCustomer: CustomerAccount = {
          id: crypto.randomUUID(),
          fullName: data.fullName.trim(),
          email: normalizedEmail,
          phone: data.phone.trim(),
          password: data.password,
          createdAt: new Date().toISOString(),
          accountStatus: "active",
          mustChangePassword: false,
          passwordResetAt: null,
          passwordChangedAt: null,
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

      // Login Customer
      loginCustomer: (data) => {
        const normalizedEmail = data.email.trim().toLowerCase();

        const customer = get().customers.find(
          (item) =>
            item.email.trim().toLowerCase() === normalizedEmail &&
            item.password === data.password,
        );

        if (!customer) {
          return {
            success: false,
            message: "Invalid email or password.",
          };
        }

        if (customer.accountStatus === "inactive") {
          return {
            success: false,
            message:
              "Your account is inactive. Please contact AutoNest support.",
          };
        }

        // Always use the latest customer record from the customers array.
        const loggedInCustomer = createLoggedInCustomer(customer);

        set({
          currentCustomer: loggedInCustomer,
        });

        return {
          success: true,
          message: customer.mustChangePassword
            ? "Login successful. Please change your temporary password."
            : "Login successful. Welcome back!",
        };
      },

      // Logout Customer
      logoutCustomer: () => {
        set({ currentCustomer: null });
      },

      // Update Customer Profile
      updateCustomerProfile: (data) => {
        const currentCustomer = get().currentCustomer;

        if (!currentCustomer) return;

        set((state) => {
          const updatedCustomers = state.customers.map((customer) =>
            customer.id === currentCustomer.id
              ? { ...customer, ...data }
              : customer,
          );

          const updatedCustomer = updatedCustomers.find(
            (customer) => customer.id === currentCustomer.id,
          );

          return {
            customers: updatedCustomers,
            currentCustomer: updatedCustomer
              ? createLoggedInCustomer(updatedCustomer)
              : null,
          };
        });
      },

      // Change Customer Password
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

        if (!customer) {
          return {
            success: false,
            message: "Customer account not found.",
          };
        }

        if (customer.accountStatus === "inactive") {
          set({ currentCustomer: null });

          return {
            success: false,
            message: "Your account is inactive.",
          };
        }

        if (
          !customer.mustChangePassword &&
          customer.password !== data.currentPassword
        ) {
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

        if (customer.password === data.newPassword) {
          return {
            success: false,
            message: "New password must be different from current password.",
          };
        }

        const now = new Date().toISOString();

        const updatedCustomer: CustomerAccount = {
          ...customer,
          password: data.newPassword,
          mustChangePassword: false,
          passwordChangedAt: now,
          passwordResetAt: null,
        };

        set((state) => ({
          customers: state.customers.map((item) =>
            item.id === customer.id ? updatedCustomer : item,
          ),
          currentCustomer: createLoggedInCustomer(updatedCustomer),
        }));

        return {
          success: true,
          message: "Your password has been changed successfully.",
        };
      },

      // Admin Password Reset
      resetCustomerPasswordByAdmin: (customerId, temporaryPassword) => {
        const customer = get().customers.find((item) => item.id === customerId);

        if (!customer) {
          return {
            success: false,
            message: "Customer account not found.",
          };
        }

        const normalizedTemporaryPassword = temporaryPassword.trim();

        if (normalizedTemporaryPassword.length < 8) {
          return {
            success: false,
            message: "Temporary password must be at least 8 characters.",
          };
        }

        if (customer.accountStatus === "inactive") {
          return {
            success: false,
            message: "Cannot reset password for an inactive account.",
          };
        }

        const now = new Date().toISOString();

        const updatedCustomer: CustomerAccount = {
          ...customer,
          password: normalizedTemporaryPassword,
          mustChangePassword: true,
          passwordResetAt: now,
        };

        set((state) => ({
          customers: state.customers.map((item) =>
            item.id === customerId ? updatedCustomer : item,
          ),

          // Synchronize the logged-in session with the updated account.
          currentCustomer:
            state.currentCustomer?.id === customerId
              ? createLoggedInCustomer(updatedCustomer)
              : state.currentCustomer,
        }));

        return {
          success: true,
          message:
            "Temporary password has been set. Customer must change it after login.",
        };
      },

      // Activate / Deactivate Customer
      setCustomerAccountStatus: (customerId, status) => {
        const customer = get().customers.find((item) => item.id === customerId);

        if (!customer || customer.accountStatus === status) {
          return false;
        }

        set((state) => ({
          customers: state.customers.map((item) =>
            item.id === customerId ? { ...item, accountStatus: status } : item,
          ),

          currentCustomer:
            status === "inactive" && state.currentCustomer?.id === customerId
              ? null
              : state.currentCustomer,
        }));

        return true;
      },

      // Authentication Check
      isAuthenticated: () => {
        const currentCustomer = get().currentCustomer;

        if (!currentCustomer) return false;

        const customer = get().customers.find(
          (item) => item.id === currentCustomer.id,
        );

        return Boolean(customer && customer.accountStatus === "active");
      },
    }),

    {
      name: "autonest-customer-auth",
      storage: createJSONStorage(() => localStorage),

      // Migrate older persisted accounts.
      merge: (persistedState, currentState) => {
        const persisted = persistedState as
          | Partial<CustomerAuthState>
          | undefined;

        const customers: CustomerAccount[] = (persisted?.customers ?? []).map(
          (customer) => ({
            ...customer,
            accountStatus: customer.accountStatus ?? "active",
            mustChangePassword: customer.mustChangePassword ?? false,
            passwordResetAt: customer.passwordResetAt ?? null,
            passwordChangedAt: customer.passwordChangedAt ?? null,
          }),
        );

        // Use the customer array as the single source of truth.
        const persistedCustomerId = persisted?.currentCustomer?.id;

        const latestCustomer = persistedCustomerId
          ? customers.find(
              (customer) =>
                customer.id === persistedCustomerId &&
                customer.accountStatus === "active",
            )
          : undefined;

        return {
          ...currentState,
          ...persisted,
          customers,
          currentCustomer: latestCustomer
            ? createLoggedInCustomer(latestCustomer)
            : null,
        };
      },
    },
  ),
);
