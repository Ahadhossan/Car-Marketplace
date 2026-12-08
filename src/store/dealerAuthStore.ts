import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type DealerRegistrationCategory =
  | "authorized-dealer"
  | "registered-showroom";

export type DealerRegistrationStatus = "pending" | "approved" | "rejected";

export type DealerAccountStatus = "active" | "inactive";

export interface DealerRegistrationData {
  category: DealerRegistrationCategory;
  businessName: string;
  address: string;
  phone: string;
  email: string;
  licenseNumber: string;
  contactPerson: string;
  description: string;
  specialties: string[];
  logo?: string;
  coverImage?: string;
  showroomPhotos?: string[];
  businessDocuments?: string[];
  authorizationDocuments?: string[];
}

export interface Dealer {
  id: string;
  businessName: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  createdAt: string;

  accountStatus?: DealerAccountStatus;

  mustChangePassword?: boolean;
  passwordResetAt?: string | null;
  passwordChangedAt?: string | null;

  registrationCategory?: DealerRegistrationCategory;
  registrationStatus?: DealerRegistrationStatus;
  registrationCompletedAt?: string;
  rejectionReason?: string;

  licenseNumber?: string;
  contactPerson?: string;
  description?: string;
  specialties?: string[];

  logo?: string;
  coverImage?: string;

  showroomPhotos?: string[];
  businessDocuments?: string[];
  authorizationDocuments?: string[];
}

export type LoggedInDealer = Omit<Dealer, "password">;

export interface DealerRegisterData {
  businessName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  address: string;
}

export interface DealerLoginData {
  email: string;
  password: string;
}

interface DealerActionResponse {
  success: boolean;
  message: string;
}

interface DealerAuthState {
  dealers: Dealer[];
  currentDealer: LoggedInDealer | null;

  registerDealer: (data: DealerRegisterData) => DealerActionResponse;

  loginDealer: (data: DealerLoginData) => DealerActionResponse;

  completeDealerRegistration: (
    data: DealerRegistrationData,
  ) => DealerActionResponse;

  approveDealer: (dealerId: string) => DealerActionResponse;

  rejectDealer: (dealerId: string, reason?: string) => DealerActionResponse;

  setDealerAccountStatus: (
    dealerId: string,
    status: DealerAccountStatus,
  ) => DealerActionResponse;

  resetDealerPasswordByAdmin: (
    dealerId: string,
    temporaryPassword: string,
  ) => DealerActionResponse;

  changeDealerPassword: (data: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => DealerActionResponse;

  logoutDealer: () => void;
}

export const useDealerAuthStore = create<DealerAuthState>()(
  persist(
    (set, get) => ({
      dealers: [],
      currentDealer: null,

      // Dealer Account Registration
      registerDealer: (data) => {
        const email = data.email.trim().toLowerCase();

        const existingDealer = get().dealers.find(
          (dealer) => dealer.email.toLowerCase() === email,
        );

        if (existingDealer) {
          return {
            success: false,
            message: "An account with this email already exists.",
          };
        }

        if (data.password !== data.confirmPassword) {
          return {
            success: false,
            message: "Passwords do not match.",
          };
        }

        if (data.password.length < 8) {
          return {
            success: false,
            message: "Password must be at least 8 characters.",
          };
        }

        const newDealer: Dealer = {
          id: `dealer-${Date.now()}`,
          businessName: data.businessName.trim(),
          email,
          phone: data.phone.trim(),
          password: data.password,
          address: data.address.trim(),
          createdAt: new Date().toISOString(),
          accountStatus: "active",
          mustChangePassword: false,
          passwordResetAt: null,
          passwordChangedAt: null,
        };

        set((state) => ({
          dealers: [...state.dealers, newDealer],
        }));

        return {
          success: true,
          message: "Dealer account created successfully.",
        };
      },

      // Dealer Login
      loginDealer: (data) => {
        const email = data.email.trim().toLowerCase();

        const dealer = get().dealers.find(
          (item) =>
            item.email.toLowerCase() === email &&
            item.password === data.password,
        );

        if (!dealer) {
          return {
            success: false,
            message: "Invalid dealer email or password.",
          };
        }

        if (dealer.accountStatus === "inactive") {
          return {
            success: false,
            message:
              "Your dealer account is inactive. Please contact AutoNest administration.",
          };
        }

        const { password: _password, ...dealerWithoutPassword } = dealer;

        set({
          currentDealer: dealerWithoutPassword,
        });

        return {
          success: true,
          message: dealer.mustChangePassword
            ? "Login successful. Please change your temporary password."
            : "Dealer login successful.",
        };
      },

      // Complete Dealer Registration
      completeDealerRegistration: (data) => {
        const currentDealer = get().currentDealer;

        if (!currentDealer) {
          return {
            success: false,
            message: "Please login to complete dealer registration.",
          };
        }

        const existingDealer = get().dealers.find(
          (dealer) => dealer.id === currentDealer.id,
        );

        if (!existingDealer) {
          return {
            success: false,
            message: "Dealer account could not be found.",
          };
        }

        const updatedDealer: Dealer = {
          ...existingDealer,
          businessName: data.businessName.trim(),
          address: data.address.trim(),
          phone: data.phone.trim(),
          email: data.email.trim().toLowerCase(),
          registrationCategory: data.category,
          registrationStatus: "pending",
          registrationCompletedAt: new Date().toISOString(),
          rejectionReason: undefined,
          licenseNumber: data.licenseNumber.trim(),
          contactPerson: data.contactPerson.trim(),
          description: data.description.trim(),
          specialties: data.specialties,
          logo: data.logo,
          coverImage: data.coverImage,
          showroomPhotos: data.showroomPhotos ?? [],
          businessDocuments: data.businessDocuments ?? [],
          authorizationDocuments: data.authorizationDocuments ?? [],
        };

        const { password: _password, ...dealerWithoutPassword } = updatedDealer;

        set((state) => ({
          dealers: state.dealers.map((dealer) =>
            dealer.id === currentDealer.id ? updatedDealer : dealer,
          ),
          currentDealer: dealerWithoutPassword,
        }));

        return {
          success: true,
          message: "Dealer registration submitted successfully.",
        };
      },

      // Admin: Approve Dealer
      approveDealer: (dealerId) => {
        const dealer = get().dealers.find((item) => item.id === dealerId);

        if (!dealer) {
          return {
            success: false,
            message: "Dealer application not found.",
          };
        }

        if (!dealer.registrationCategory) {
          return {
            success: false,
            message: "Dealer has not completed registration.",
          };
        }

        if (dealer.registrationStatus === "approved") {
          return {
            success: false,
            message: "This dealer is already approved.",
          };
        }

        const updatedDealer: Dealer = {
          ...dealer,
          registrationStatus: "approved",
        };

        const { password: _password, ...dealerWithoutPassword } = updatedDealer;

        set((state) => ({
          dealers: state.dealers.map((item) =>
            item.id === dealerId ? updatedDealer : item,
          ),
          currentDealer:
            state.currentDealer?.id === dealerId
              ? dealerWithoutPassword
              : state.currentDealer,
        }));

        return {
          success: true,
          message: "Dealer approved successfully.",
        };
      },

      // Admin: Reject Dealer
      rejectDealer: (dealerId, reason) => {
        const dealer = get().dealers.find((item) => item.id === dealerId);

        if (!dealer) {
          return {
            success: false,
            message: "Dealer application not found.",
          };
        }

        if (!dealer.registrationCategory) {
          return {
            success: false,
            message: "Dealer has not completed registration.",
          };
        }

        if (dealer.registrationStatus === "rejected") {
          return {
            success: false,
            message: "This dealer is already rejected.",
          };
        }

        const updatedDealer: Dealer = {
          ...dealer,
          registrationStatus: "rejected",
          rejectionReason:
            reason?.trim() || "Please contact AutoNest administration.",
        };

        const { password: _password, ...dealerWithoutPassword } = updatedDealer;

        set((state) => ({
          dealers: state.dealers.map((item) =>
            item.id === dealerId ? updatedDealer : item,
          ),
          currentDealer:
            state.currentDealer?.id === dealerId
              ? dealerWithoutPassword
              : state.currentDealer,
        }));

        return {
          success: true,
          message: "Dealer application rejected successfully.",
        };
      },

      // Admin: Activate / Deactivate Dealer Account
      setDealerAccountStatus: (dealerId, status) => {
        const dealer = get().dealers.find((item) => item.id === dealerId);

        if (!dealer) {
          return {
            success: false,
            message: "Dealer account not found.",
          };
        }

        if (dealer.registrationStatus !== "approved") {
          return {
            success: false,
            message: "Only approved dealers can be activated or deactivated.",
          };
        }

        if ((dealer.accountStatus ?? "active") === status) {
          return {
            success: false,
            message:
              status === "active"
                ? "This dealer account is already active."
                : "This dealer account is already inactive.",
          };
        }

        const updatedDealer: Dealer = {
          ...dealer,
          accountStatus: status,
        };

        const { password: _password, ...dealerWithoutPassword } = updatedDealer;

        set((state) => ({
          dealers: state.dealers.map((item) =>
            item.id === dealerId ? updatedDealer : item,
          ),
          currentDealer:
            state.currentDealer?.id === dealerId
              ? status === "inactive"
                ? null
                : dealerWithoutPassword
              : state.currentDealer,
        }));

        return {
          success: true,
          message:
            status === "active"
              ? "Dealer account activated successfully."
              : "Dealer account deactivated successfully.",
        };
      },

      // Admin: Reset Dealer / Showroom Password
      resetDealerPasswordByAdmin: (dealerId, temporaryPassword) => {
        const dealer = get().dealers.find((item) => item.id === dealerId);

        if (!dealer) {
          return {
            success: false,
            message: "Dealer account not found.",
          };
        }

        if (!temporaryPassword.trim() || temporaryPassword.length < 8) {
          return {
            success: false,
            message: "Temporary password must be at least 8 characters.",
          };
        }

        const now = new Date().toISOString();

        const updatedDealer: Dealer = {
          ...dealer,
          password: temporaryPassword,
          mustChangePassword: true,
          passwordResetAt: now,
        };

        const { password: _password, ...dealerWithoutPassword } = updatedDealer;

        set((state) => ({
          dealers: state.dealers.map((item) =>
            item.id === dealerId ? updatedDealer : item,
          ),
          currentDealer:
            state.currentDealer?.id === dealerId
              ? {
                  ...dealerWithoutPassword,
                  mustChangePassword: true,
                  passwordResetAt: now,
                }
              : state.currentDealer,
        }));

        return {
          success: true,
          message:
            "Temporary password set successfully. Password change is required at next login.",
        };
      },

      // Dealer: Change Password
      changeDealerPassword: (data) => {
        const currentDealer = get().currentDealer;

        if (!currentDealer) {
          return {
            success: false,
            message: "Please login to change your password.",
          };
        }

        const dealer = get().dealers.find(
          (item) => item.id === currentDealer.id,
        );

        if (!dealer) {
          return {
            success: false,
            message: "Dealer account not found.",
          };
        }

        if (
          !dealer.mustChangePassword &&
          dealer.password !== data.currentPassword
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

        if (dealer.password === data.newPassword) {
          return {
            success: false,
            message: "New password must be different from current password.",
          };
        }

        const now = new Date().toISOString();

        const updatedDealer: Dealer = {
          ...dealer,
          password: data.newPassword,
          mustChangePassword: false,
          passwordChangedAt: now,
          passwordResetAt: null,
        };

        const { password: _password, ...dealerWithoutPassword } = updatedDealer;

        set((state) => ({
          dealers: state.dealers.map((item) =>
            item.id === dealer.id ? updatedDealer : item,
          ),
          currentDealer: dealerWithoutPassword,
        }));

        return {
          success: true,
          message: "Your password has been changed successfully.",
        };
      },

      // Dealer Logout
      logoutDealer: () => {
        set({
          currentDealer: null,
        });
      },
    }),
    {
      name: "autonest-dealer-auth",
      storage: createJSONStorage(() => localStorage),

      partialize: (state) => ({
        dealers: state.dealers,
        currentDealer: state.currentDealer,
      }),

      // Migrate existing dealer records
      merge: (persistedState, currentState) => {
        const persisted = persistedState as
          | Partial<DealerAuthState>
          | undefined;

        const dealers = (persisted?.dealers ?? []).map((dealer) => ({
          ...dealer,
          accountStatus: dealer.accountStatus ?? "active",
          mustChangePassword: dealer.mustChangePassword ?? false,
          passwordResetAt: dealer.passwordResetAt ?? null,
          passwordChangedAt: dealer.passwordChangedAt ?? null,
        }));

        const currentDealer = persisted?.currentDealer
          ? {
              ...persisted.currentDealer,
              accountStatus: persisted.currentDealer.accountStatus ?? "active",
              mustChangePassword:
                persisted.currentDealer.mustChangePassword ?? false,
              passwordResetAt: persisted.currentDealer.passwordResetAt ?? null,
              passwordChangedAt:
                persisted.currentDealer.passwordChangedAt ?? null,
            }
          : null;

        return {
          ...currentState,
          ...persisted,
          dealers,
          currentDealer:
            currentDealer &&
            dealers.some(
              (dealer) =>
                dealer.id === currentDealer.id &&
                dealer.accountStatus === "active",
            )
              ? currentDealer
              : null,
        };
      },
    },
  ),
);
