import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface Dealer {
  id: string;
  businessName: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  createdAt: string;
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

interface DealerAuthState {
  dealers: Dealer[];
  currentDealer: LoggedInDealer | null;

  registerDealer: (data: DealerRegisterData) => {
    success: boolean;
    message: string;
  };

  loginDealer: (data: DealerLoginData) => { success: boolean; message: string };

  logoutDealer: () => void;
}

export const useDealerAuthStore = create<DealerAuthState>()(
  persist(
    (set, get) => ({
      dealers: [],
      currentDealer: null,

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
        };

        set((state) => ({
          dealers: [...state.dealers, newDealer],
        }));

        return {
          success: true,
          message: "Dealer account created successfully.",
        };
      },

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

        const { password: _password, ...dealerWithoutPassword } = dealer;

        set({
          currentDealer: dealerWithoutPassword,
        });

        return {
          success: true,
          message: "Dealer login successful.",
        };
      },

      logoutDealer: () => {
        set({ currentDealer: null });
      },
    }),
    {
      name: "autonest-dealer-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        dealers: state.dealers,
        currentDealer: state.currentDealer,
      }),
    },
  ),
);
