import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type PromotionType =
  | "discount"
  | "special-price"
  | "emi"
  | "free-accessories"
  | "exchange"
  | "other";

export type PromotionStatus = "pending" | "active" | "inactive" | "rejected";

export type DiscountType = "percentage" | "amount";

export type PromotionCategory = "car-specific" | "general";

export type PromotionCarType = "new" | "used";

export interface Promotion {
  id: string;

  category?: PromotionCategory;

  dealerId: string;
  dealerName: string;

  title: string;
  description: string;
  type: PromotionType;
  status: PromotionStatus;

  discountType?: DiscountType;
  discountValue?: number;
  discountPercentage?: number;

  originalPrice?: number;
  offerPrice?: number;

  carType?: PromotionCarType;
  carId?: string;
  carName?: string;
  carSlug?: string;
  carPrice?: number;
  imageUrl?: string;

  startDate: string;
  endDate: string;

  createdAt: string;
  updatedAt: string;

  reviewedAt?: string;
  rejectionReason?: string;
}

export interface CreatePromotionData {
  category: PromotionCategory;

  dealerId: string;
  dealerName: string;

  title: string;
  description: string;
  type: PromotionType;
  status?: PromotionStatus;

  discountType?: DiscountType;
  discountValue?: number;
  discountPercentage?: number;

  originalPrice?: number;
  offerPrice?: number;

  carType?: PromotionCarType;
  carId?: string;
  carName?: string;
  carSlug?: string;
  carPrice?: number;
  imageUrl?: string;

  startDate: string;
  endDate: string;
}

type UpdatePromotionData = Partial<
  Omit<Promotion, "id" | "dealerId" | "createdAt" | "status" | "reviewedAt">
>;

interface PromotionStore {
  promotions: Promotion[];

  addPromotion: (data: CreatePromotionData) => void;

  updatePromotion: (id: string, data: UpdatePromotionData) => void;

  deletePromotion: (id: string) => void;

  togglePromotionStatus: (id: string) => void;

  approvePromotion: (id: string) => void;

  rejectPromotion: (id: string, reason?: string) => void;

  getPromotionsByDealerId: (dealerId: string) => Promotion[];

  getActivePromotions: () => Promotion[];

  getPendingPromotions: () => Promotion[];
}

const generatePromotionId = () =>
  `promo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const getTodayDate = (): string => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const isWithinOfferDate = (promotion: Promotion): boolean => {
  const today = getTodayDate();

  return promotion.startDate <= today && promotion.endDate >= today;
};

export const usePromotionStore = create<PromotionStore>()(
  persist(
    (set, get) => ({
      promotions: [],

      // New promotions always require Admin approval.
      addPromotion: (data) => {
        const now = new Date().toISOString();

        const newPromotion: Promotion = {
          ...data,
          id: generatePromotionId(),
          status: "pending",
          createdAt: now,
          updatedAt: now,
          reviewedAt: undefined,
          rejectionReason: undefined,
        };

        set((state) => ({
          promotions: [newPromotion, ...state.promotions],
        }));
      },

      // Update promotion details without changing approval status.
      updatePromotion: (id, data) => {
        set((state) => ({
          promotions: state.promotions.map((promotion) =>
            promotion.id === id &&
            (promotion.status === "pending" ||
              promotion.status === "active" ||
              promotion.status === "inactive")
              ? {
                  ...promotion,
                  ...data,
                  updatedAt: new Date().toISOString(),
                }
              : promotion,
          ),
        }));
      },

      deletePromotion: (id) => {
        set((state) => ({
          promotions: state.promotions.filter(
            (promotion) => promotion.id !== id,
          ),
        }));
      },

      // Dealer can activate/deactivate only an approved promotion.
      togglePromotionStatus: (id) => {
        set((state) => ({
          promotions: state.promotions.map((promotion) =>
            promotion.id === id &&
            (promotion.status === "active" || promotion.status === "inactive")
              ? {
                  ...promotion,
                  status: promotion.status === "active" ? "inactive" : "active",
                  updatedAt: new Date().toISOString(),
                }
              : promotion,
          ),
        }));
      },

      // Admin approves a pending promotion.
      approvePromotion: (id) => {
        const now = new Date().toISOString();

        set((state) => ({
          promotions: state.promotions.map((promotion) =>
            promotion.id === id && promotion.status === "pending"
              ? {
                  ...promotion,
                  status: "active",
                  reviewedAt: now,
                  rejectionReason: undefined,
                  updatedAt: now,
                }
              : promotion,
          ),
        }));
      },

      // Admin rejects a pending promotion.
      rejectPromotion: (id, reason) => {
        const now = new Date().toISOString();

        set((state) => ({
          promotions: state.promotions.map((promotion) =>
            promotion.id === id && promotion.status === "pending"
              ? {
                  ...promotion,
                  status: "rejected",
                  rejectionReason: reason?.trim() || undefined,
                  reviewedAt: now,
                  updatedAt: now,
                }
              : promotion,
          ),
        }));
      },

      getPromotionsByDealerId: (dealerId) => {
        return get().promotions.filter(
          (promotion) => promotion.dealerId === dealerId,
        );
      },

      // Only approved, active and date-valid promotions.
      getActivePromotions: () => {
        return get().promotions.filter(
          (promotion) =>
            promotion.status === "active" && isWithinOfferDate(promotion),
        );
      },

      // Admin approval queue.
      getPendingPromotions: () => {
        return get().promotions.filter(
          (promotion) => promotion.status === "pending",
        );
      },
    }),
    {
      name: "autonest-promotions",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
