import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  Customer,
  CustomerLoginData,
  CustomerRegisterData,
  ContactPrivacySettings,
  CustomerContactVerification,
} from "../features/customer/types/customer";

export type CustomerAccountStatus = "active" | "inactive";

type CustomerAccount = Customer & {
  accountStatus: CustomerAccountStatus;
  mustChangePassword: boolean;
  passwordResetAt: string | null;
  passwordChangedAt: string | null;
  contactPrivacy: ContactPrivacySettings;
  contactVerification: CustomerContactVerification;
};

type LoggedInCustomer = Omit<CustomerAccount, "password">;

type PersistedCustomer = Customer & {
  accountStatus?: CustomerAccountStatus;
  mustChangePassword?: boolean;
  passwordResetAt?: string | null;
  passwordChangedAt?: string | null;
  contactPrivacy?: Partial<ContactPrivacySettings>;
  contactVerification?: Partial<CustomerContactVerification>;
};

type PersistedAuthState = {
  customers?: PersistedCustomer[];
  currentCustomer?: { id?: string } | null;
};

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
    > & {
      contactPrivacy?: Partial<ContactPrivacySettings>;
    },
  ) => {
    success: boolean;
    message: string;
  };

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

/**
 * Default contact privacy settings.
 */
export const DEFAULT_CONTACT_PRIVACY: ContactPrivacySettings = {
  showPhone: true,
  showWhatsApp: true,
};

/**
 * Default contact verification status.
 *
 * New accounts must complete actual verification
 * before these values can become true.
 */
export const DEFAULT_CONTACT_VERIFICATION: CustomerContactVerification = {
  emailVerified: false,
  emailVerifiedAt: null,
  phoneVerified: false,
  phoneVerifiedAt: null,
};

/**
 * Normalize contact privacy settings.
 */
export function normalizeContactPrivacy(
  value: unknown,
): ContactPrivacySettings {
  if (!value || typeof value !== "object") {
    return { ...DEFAULT_CONTACT_PRIVACY };
  }

  const privacy = value as Partial<ContactPrivacySettings>;

  return {
    showPhone:
      typeof privacy.showPhone === "boolean"
        ? privacy.showPhone
        : DEFAULT_CONTACT_PRIVACY.showPhone,

    showWhatsApp:
      typeof privacy.showWhatsApp === "boolean"
        ? privacy.showWhatsApp
        : DEFAULT_CONTACT_PRIVACY.showWhatsApp,
  };
}

/**
 * Normalize contact verification settings.
 */
export function normalizeContactVerification(
  value: unknown,
): CustomerContactVerification {
  if (!value || typeof value !== "object") {
    return { ...DEFAULT_CONTACT_VERIFICATION };
  }

  const verification = value as Partial<CustomerContactVerification>;

  return {
    emailVerified: verification.emailVerified === true,

    emailVerifiedAt:
      typeof verification.emailVerifiedAt === "string"
        ? verification.emailVerifiedAt
        : null,

    phoneVerified: verification.phoneVerified === true,

    phoneVerifiedAt:
      typeof verification.phoneVerifiedAt === "string"
        ? verification.phoneVerifiedAt
        : null,
  };
}

/**
 * Normalize Bangladesh mobile numbers into local format:
 * 01XXXXXXXXX
 *
 * Accepted examples:
 * 01712345678
 * +8801712345678
 * 8801712345678
 * 008801712345678
 */
export function normalizeBangladeshPhone(value: string): string | null {
  let digits = value.replace(/\D/g, "");

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.startsWith("880")) {
    digits = `0${digits.slice(3)}`;
  }

  return /^01[3-9]\d{8}$/.test(digits) ? digits : null;
}

const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const createLoggedInCustomer = (
  customer: CustomerAccount,
): LoggedInCustomer => {
  const { password, ...customerWithoutPassword } = customer;

  return customerWithoutPassword;
};

/**
 * Migrate and normalize persisted customer accounts.
 */
const createCustomerAccount = (
  customer: PersistedCustomer,
): CustomerAccount => ({
  ...customer,

  accountStatus: customer.accountStatus === "inactive" ? "inactive" : "active",

  mustChangePassword: customer.mustChangePassword ?? false,

  passwordResetAt: customer.passwordResetAt ?? null,

  passwordChangedAt: customer.passwordChangedAt ?? null,

  contactPrivacy: normalizeContactPrivacy(customer.contactPrivacy),

  contactVerification: normalizeContactVerification(
    customer.contactVerification,
  ),
});

export const useCustomerAuthStore = create<CustomerAuthState>()(
  persist(
    (set, get) => ({
      customers: [],
      currentCustomer: null,

      // Register Customer
      registerCustomer: (data) => {
        const fullName = data.fullName.trim();
        const normalizedEmail = data.email.trim().toLowerCase();
        const normalizedPhone = normalizeBangladeshPhone(data.phone);

        if (!fullName) {
          return {
            success: false,
            message: "Please enter your full name.",
          };
        }

        if (!isValidEmail(normalizedEmail)) {
          return {
            success: false,
            message: "Please enter a valid email address.",
          };
        }

        if (!normalizedPhone) {
          return {
            success: false,
            message: "Please enter a valid Bangladesh mobile number.",
          };
        }

        if (data.password.length < 8) {
          return {
            success: false,
            message: "Password must be at least 8 characters.",
          };
        }

        if (data.password !== data.confirmPassword) {
          return {
            success: false,
            message: "Password and confirm password do not match.",
          };
        }

        const existingCustomers = get().customers;

        const existingEmail = existingCustomers.some(
          (customer) => customer.email.trim().toLowerCase() === normalizedEmail,
        );

        if (existingEmail) {
          return {
            success: false,
            message: "An account with this email already exists.",
          };
        }

        const existingPhone = existingCustomers.some(
          (customer) => customer.phone === normalizedPhone,
        );

        if (existingPhone) {
          return {
            success: false,
            message: "An account with this mobile number already exists.",
          };
        }

        const newCustomer: CustomerAccount = {
          id: crypto.randomUUID(),
          fullName,
          email: normalizedEmail,
          phone: normalizedPhone,
          password: data.password,
          createdAt: new Date().toISOString(),

          accountStatus: "active",
          mustChangePassword: false,
          passwordResetAt: null,
          passwordChangedAt: null,

          contactPrivacy: { ...DEFAULT_CONTACT_PRIVACY },

          contactVerification: {
            ...DEFAULT_CONTACT_VERIFICATION,
          },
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
          set({ currentCustomer: null });

          return {
            success: false,
            message:
              "Your account is inactive. Please contact AutoNest support.",
          };
        }

        set({
          currentCustomer: createLoggedInCustomer(customer),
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

      // Update Customer Profile and Contact Privacy
      updateCustomerProfile: (data) => {
        const currentCustomer = get().currentCustomer;

        if (!currentCustomer) {
          return {
            success: false,
            message: "Please log in to update your profile.",
          };
        }

        const existingAccount = get().customers.find(
          (customer) => customer.id === currentCustomer.id,
        );

        if (!existingAccount || existingAccount.accountStatus !== "active") {
          set({ currentCustomer: null });

          return {
            success: false,
            message: "Your account is unavailable. Please log in again.",
          };
        }

        if (data.fullName !== undefined && !data.fullName.trim()) {
          return {
            success: false,
            message: "Full name cannot be empty.",
          };
        }

        let normalizedPhone: string | undefined;

        if (data.phone !== undefined) {
          const result = normalizeBangladeshPhone(data.phone);

          if (!result) {
            return {
              success: false,
              message: "Please enter a valid Bangladesh mobile number.",
            };
          }

          normalizedPhone = result;

          const phoneAlreadyUsed = get().customers.some(
            (customer) =>
              customer.id !== currentCustomer.id &&
              customer.phone === normalizedPhone,
          );

          if (phoneAlreadyUsed) {
            return {
              success: false,
              message: "This mobile number is already used by another account.",
            };
          }
        }

        if (data.contactPrivacy !== undefined) {
          const privacy = data.contactPrivacy;

          if (
            typeof privacy !== "object" ||
            privacy === null ||
            (privacy.showPhone !== undefined &&
              typeof privacy.showPhone !== "boolean") ||
            (privacy.showWhatsApp !== undefined &&
              typeof privacy.showWhatsApp !== "boolean")
          ) {
            return {
              success: false,
              message: "Invalid contact privacy settings.",
            };
          }
        }

        set((state) => {
          const updatedCustomers = state.customers.map((customer) => {
            if (customer.id !== currentCustomer.id) {
              return customer;
            }

            const phoneChanged =
              normalizedPhone !== undefined &&
              normalizedPhone !== customer.phone;

            return {
              ...customer,
              ...data,

              ...(data.fullName !== undefined
                ? { fullName: data.fullName.trim() }
                : {}),

              ...(normalizedPhone !== undefined
                ? { phone: normalizedPhone }
                : {}),

              contactPrivacy: {
                ...normalizeContactPrivacy(customer.contactPrivacy),
                ...(data.contactPrivacy ?? {}),
              },

              // A changed phone number must be verified again.
              contactVerification: phoneChanged
                ? {
                    ...normalizeContactVerification(
                      customer.contactVerification,
                    ),
                    phoneVerified: false,
                    phoneVerifiedAt: null,
                  }
                : normalizeContactVerification(customer.contactVerification),
            };
          });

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

        return {
          success: true,
          message: "Your profile has been updated successfully.",
        };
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
          set({ currentCustomer: null });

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

        if (!currentCustomer) {
          return false;
        }

        const customer = get().customers.find(
          (item) => item.id === currentCustomer.id,
        );

        if (!customer || customer.accountStatus !== "active") {
          set({ currentCustomer: null });
          return false;
        }

        return true;
      },
    }),

    {
      name: "autonest-customer-auth",
      storage: createJSONStorage(() => localStorage),

      // Migrate older persisted accounts.
      merge: (persistedState, currentState) => {
        const persisted = persistedState as PersistedAuthState | undefined;

        const persistedCustomers = Array.isArray(persisted?.customers)
          ? persisted.customers
          : [];

        const customers: CustomerAccount[] = persistedCustomers
          .filter(
            (customer) =>
              customer &&
              typeof customer.id === "string" &&
              typeof customer.email === "string" &&
              typeof customer.password === "string" &&
              typeof customer.phone === "string",
          )
          .map(createCustomerAccount);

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
          customers,
          currentCustomer: latestCustomer
            ? createLoggedInCustomer(latestCustomer)
            : null,
        };
      },
    },
  ),
);
