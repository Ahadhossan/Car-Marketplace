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

type PersistedCustomer = Partial<Customer> & {
  id?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  createdAt?: string;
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

export const DEFAULT_CONTACT_PRIVACY: ContactPrivacySettings = {
  showPhone: true,
  showWhatsApp: true,
};

export const DEFAULT_CONTACT_VERIFICATION: CustomerContactVerification = {
  emailVerified: false,
  emailVerifiedAt: null,
  phoneVerified: false,
  phoneVerifiedAt: null,
};

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const normalizeEmail = (email: unknown): string =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

const isValidEmail = (email: string): boolean =>
  email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidPassword = (password: unknown): password is string =>
  typeof password === "string" &&
  password.length >= 8 &&
  password.length <= 128;

const createLoggedInCustomer = (
  customer: CustomerAccount,
): LoggedInCustomer => {
  const { password: _password, ...customerWithoutPassword } = customer;
  return customerWithoutPassword;
};

/**
 * Normalize contact privacy settings.
 */
export function normalizeContactPrivacy(
  value: unknown,
): ContactPrivacySettings {
  if (!isPlainObject(value)) {
    return { ...DEFAULT_CONTACT_PRIVACY };
  }

  return {
    showPhone:
      typeof value.showPhone === "boolean"
        ? value.showPhone
        : DEFAULT_CONTACT_PRIVACY.showPhone,

    showWhatsApp:
      typeof value.showWhatsApp === "boolean"
        ? value.showWhatsApp
        : DEFAULT_CONTACT_PRIVACY.showWhatsApp,
  };
}

/**
 * Normalize contact verification settings.
 */
export function normalizeContactVerification(
  value: unknown,
): CustomerContactVerification {
  if (!isPlainObject(value)) {
    return { ...DEFAULT_CONTACT_VERIFICATION };
  }

  return {
    emailVerified: value.emailVerified === true,

    emailVerifiedAt:
      typeof value.emailVerifiedAt === "string" ? value.emailVerifiedAt : null,

    phoneVerified: value.phoneVerified === true,

    phoneVerifiedAt:
      typeof value.phoneVerifiedAt === "string" ? value.phoneVerifiedAt : null,
  };
}

/**
 * Normalize Bangladesh mobile numbers.
 * Returns: 01XXXXXXXXX
 */
export function normalizeBangladeshPhone(value: string): string | null {
  if (typeof value !== "string") {
    return null;
  }

  let digits = value.replace(/\D/g, "");

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.startsWith("880")) {
    digits = `0${digits.slice(3)}`;
  }

  return /^01[3-9]\d{8}$/.test(digits) ? digits : null;
}

/**
 * Normalize persisted customer account.
 */
const createCustomerAccount = (
  customer: PersistedCustomer,
): CustomerAccount => {
  const normalizedPhone = normalizeBangladeshPhone(
    typeof customer.phone === "string" ? customer.phone : "",
  );

  return {
    id: customer.id!,
    fullName: customer.fullName!.trim(),
    email: normalizeEmail(customer.email),
    phone: normalizedPhone ?? customer.phone!,
    password: customer.password!,
    createdAt: customer.createdAt!,

    ...(typeof customer.profileImage === "string"
      ? { profileImage: customer.profileImage }
      : {}),

    ...(typeof customer.address === "string"
      ? { address: customer.address }
      : {}),

    accountStatus:
      customer.accountStatus === "inactive" ? "inactive" : "active",

    mustChangePassword: customer.mustChangePassword === true,

    passwordResetAt:
      typeof customer.passwordResetAt === "string"
        ? customer.passwordResetAt
        : null,

    passwordChangedAt:
      typeof customer.passwordChangedAt === "string"
        ? customer.passwordChangedAt
        : null,

    contactPrivacy: normalizeContactPrivacy(customer.contactPrivacy),

    contactVerification: normalizeContactVerification(
      customer.contactVerification,
    ),
  };
};

/**
 * Validate persisted customer before migration.
 */
const isValidPersistedCustomer = (
  customer: unknown,
): customer is PersistedCustomer => {
  if (!isPlainObject(customer)) {
    return false;
  }

  return (
    typeof customer.id === "string" &&
    customer.id.trim().length > 0 &&
    typeof customer.fullName === "string" &&
    customer.fullName.trim().length >= 3 &&
    customer.fullName.trim().length <= 100 &&
    typeof customer.email === "string" &&
    isValidEmail(normalizeEmail(customer.email)) &&
    typeof customer.phone === "string" &&
    typeof customer.password === "string" &&
    customer.password.length > 0 &&
    typeof customer.createdAt === "string" &&
    customer.createdAt.length > 0
  );
};

const getSafeRedirectMessage = (message: string) => ({
  success: false,
  message,
});

export const useCustomerAuthStore = create<CustomerAuthState>()(
  persist(
    (set, get) => ({
      customers: [],
      currentCustomer: null,

      /**
       * Register Customer
       */
      registerCustomer: (data) => {
        if (!isPlainObject(data)) {
          return getSafeRedirectMessage("Invalid registration information.");
        }

        const fullName =
          typeof data.fullName === "string" ? data.fullName.trim() : "";

        const normalizedEmail = normalizeEmail(data.email);

        const normalizedPhone = normalizeBangladeshPhone(
          typeof data.phone === "string" ? data.phone : "",
        );

        if (fullName.length < 3 || fullName.length > 100) {
          return getSafeRedirectMessage(
            "Full name must be between 3 and 100 characters.",
          );
        }

        if (!isValidEmail(normalizedEmail)) {
          return getSafeRedirectMessage("Please enter a valid email address.");
        }

        if (!normalizedPhone) {
          return getSafeRedirectMessage(
            "Please enter a valid Bangladesh mobile number.",
          );
        }

        if (!isValidPassword(data.password)) {
          return getSafeRedirectMessage(
            "Password must be between 8 and 128 characters.",
          );
        }

        if (
          typeof data.confirmPassword !== "string" ||
          data.password !== data.confirmPassword
        ) {
          return getSafeRedirectMessage(
            "Password and confirm password do not match.",
          );
        }

        const existingCustomers = get().customers;

        if (
          existingCustomers.some(
            (customer) => normalizeEmail(customer.email) === normalizedEmail,
          )
        ) {
          return getSafeRedirectMessage(
            "An account with this email already exists.",
          );
        }

        if (
          existingCustomers.some(
            (customer) =>
              normalizeBangladeshPhone(customer.phone) === normalizedPhone,
          )
        ) {
          return getSafeRedirectMessage(
            "An account with this mobile number already exists.",
          );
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
          contactVerification: { ...DEFAULT_CONTACT_VERIFICATION },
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

      /**
       * Login Customer
       */
      loginCustomer: (data) => {
        const normalizedEmail = normalizeEmail(data?.email);

        if (
          !normalizedEmail ||
          typeof data?.password !== "string" ||
          !data.password
        ) {
          return getSafeRedirectMessage(
            "Please enter your email and password.",
          );
        }

        const customer = get().customers.find(
          (item) =>
            normalizeEmail(item.email) === normalizedEmail &&
            item.password === data.password,
        );

        if (!customer) {
          return getSafeRedirectMessage("Invalid email or password.");
        }

        if (customer.accountStatus !== "active") {
          set({ currentCustomer: null });

          return getSafeRedirectMessage(
            "Your account is inactive. Please contact AutoNest support.",
          );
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

      /**
       * Logout Customer
       */
      logoutCustomer: () => {
        set({ currentCustomer: null });
      },

      /**
       * Update Customer Profile and Contact Privacy
       */
      updateCustomerProfile: (data) => {
        const currentCustomer = get().currentCustomer;

        if (!currentCustomer) {
          return getSafeRedirectMessage(
            "Please log in to update your profile.",
          );
        }

        const existingAccount = get().customers.find(
          (customer) => customer.id === currentCustomer.id,
        );

        if (!existingAccount || existingAccount.accountStatus !== "active") {
          set({ currentCustomer: null });

          return getSafeRedirectMessage(
            "Your account is unavailable. Please log in again.",
          );
        }

        if (
          data.fullName !== undefined &&
          (typeof data.fullName !== "string" ||
            data.fullName.trim().length < 3 ||
            data.fullName.trim().length > 100)
        ) {
          return getSafeRedirectMessage(
            "Full name must be between 3 and 100 characters.",
          );
        }

        if (
          data.address !== undefined &&
          (typeof data.address !== "string" || data.address.length > 300)
        ) {
          return getSafeRedirectMessage(
            "Address cannot exceed 300 characters.",
          );
        }

        if (
          data.profileImage !== undefined &&
          typeof data.profileImage !== "string"
        ) {
          return getSafeRedirectMessage("Invalid profile image.");
        }

        let normalizedPhone: string | undefined;

        if (data.phone !== undefined) {
          normalizedPhone = normalizeBangladeshPhone(data.phone);

          if (!normalizedPhone) {
            return getSafeRedirectMessage(
              "Please enter a valid Bangladesh mobile number.",
            );
          }

          const phoneAlreadyUsed = get().customers.some(
            (customer) =>
              customer.id !== currentCustomer.id &&
              normalizeBangladeshPhone(customer.phone) === normalizedPhone,
          );

          if (phoneAlreadyUsed) {
            return getSafeRedirectMessage(
              "This mobile number is already used by another account.",
            );
          }
        }

        if (data.contactPrivacy !== undefined) {
          const privacy = data.contactPrivacy;

          if (
            !isPlainObject(privacy) ||
            (privacy.showPhone !== undefined &&
              typeof privacy.showPhone !== "boolean") ||
            (privacy.showWhatsApp !== undefined &&
              typeof privacy.showWhatsApp !== "boolean")
          ) {
            return getSafeRedirectMessage("Invalid contact privacy settings.");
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

              ...(data.fullName !== undefined
                ? { fullName: data.fullName.trim() }
                : {}),

              ...(data.address !== undefined
                ? { address: data.address.trim() }
                : {}),

              ...(data.profileImage !== undefined
                ? { profileImage: data.profileImage }
                : {}),

              ...(normalizedPhone !== undefined
                ? { phone: normalizedPhone }
                : {}),

              contactPrivacy: {
                ...normalizeContactPrivacy(customer.contactPrivacy),
                ...(data.contactPrivacy ?? {}),
              },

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

      /**
       * Change Customer Password
       */
      changeCustomerPassword: (data) => {
        const currentCustomer = get().currentCustomer;

        if (!currentCustomer) {
          return getSafeRedirectMessage(
            "Please log in to change your password.",
          );
        }

        const customer = get().customers.find(
          (item) => item.id === currentCustomer.id,
        );

        if (!customer) {
          set({ currentCustomer: null });
          return getSafeRedirectMessage("Customer account not found.");
        }

        if (customer.accountStatus !== "active") {
          set({ currentCustomer: null });
          return getSafeRedirectMessage("Your account is inactive.");
        }

        if (
          !customer.mustChangePassword &&
          customer.password !== data.currentPassword
        ) {
          return getSafeRedirectMessage("Your current password is incorrect.");
        }

        if (!isValidPassword(data.newPassword)) {
          return getSafeRedirectMessage(
            "New password must be between 8 and 128 characters.",
          );
        }

        if (
          typeof data.confirmPassword !== "string" ||
          data.newPassword !== data.confirmPassword
        ) {
          return getSafeRedirectMessage(
            "New password and confirm password do not match.",
          );
        }

        if (customer.password === data.newPassword) {
          return getSafeRedirectMessage(
            "New password must be different from current password.",
          );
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

      /**
       * Admin Password Reset
       * Demo/local frontend only.
       * Production must enforce admin authorization on the backend.
       */
      resetCustomerPasswordByAdmin: (customerId, temporaryPassword) => {
        if (
          typeof customerId !== "string" ||
          !customerId.trim() ||
          !isValidPassword(temporaryPassword)
        ) {
          return getSafeRedirectMessage(
            "Temporary password must be between 8 and 128 characters.",
          );
        }

        const customer = get().customers.find((item) => item.id === customerId);

        if (!customer) {
          return getSafeRedirectMessage("Customer account not found.");
        }

        if (customer.accountStatus !== "active") {
          return getSafeRedirectMessage(
            "Cannot reset password for an inactive account.",
          );
        }

        const now = new Date().toISOString();

        const updatedCustomer: CustomerAccount = {
          ...customer,
          password: temporaryPassword,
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

      /**
       * Activate / Deactivate Customer
       */
      setCustomerAccountStatus: (customerId, status) => {
        if (
          typeof customerId !== "string" ||
          (status !== "active" && status !== "inactive")
        ) {
          return false;
        }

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

      /**
       * Authentication Check
       *
       * Read-only: never call set() here.
       * This prevents authentication checks from triggering
       * unnecessary Zustand updates and rerender loops.
       */
      isAuthenticated: () => {
        const state = get();
        const currentCustomer = state.currentCustomer;

        if (!currentCustomer?.id) {
          return false;
        }

        const customer = state.customers.find(
          (item) => item.id === currentCustomer.id,
        );

        return Boolean(customer && customer.accountStatus === "active");
      },
    }),

    {
      name: "autonest-customer-auth",
      storage: createJSONStorage(() => localStorage),

      /**
       * Migrate and normalize older persisted accounts.
       */
      merge: (persistedState, currentState) => {
        const persisted = isPlainObject(persistedState)
          ? (persistedState as PersistedAuthState)
          : undefined;

        const persistedCustomers = Array.isArray(persisted?.customers)
          ? persisted.customers
          : [];

        const customers: CustomerAccount[] = persistedCustomers
          .filter(isValidPersistedCustomer)
          .map(createCustomerAccount);

        const persistedCustomerId =
          typeof persisted?.currentCustomer?.id === "string"
            ? persisted.currentCustomer.id
            : null;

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
