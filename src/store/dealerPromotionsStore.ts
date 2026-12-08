import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type PromotionType =
  | "cash-discount"
  | "special-price"
  | "emi"
  | "free-registration"
  | "free-accessories"
  | "exchange-offer"
  | "limited-time-deal";

export type PromotionStatus = "pending" | "approved" | "rejected";

export interface DealerPromotion {
  id: string;
  dealerId: string;
  dealerName: string;

  title: string;
  description: string;
  type: PromotionType;

  discountAmount?: number;
  discountPercentage?: number;
  originalPrice?: number;
  offerPrice?: number;

  carId?: string;
  carName?: string;
  image?: string;

  startDate: string;
  endDate: string;

  status: PromotionStatus;
  rejectionReason?: string;

  createdAt: string;
  updatedAt: string;
}

export type CreatePromotionData = Omit<
  DealerPromotion,
  | "id"
  | "dealerId"
  | "dealerName"
  | "status"
  | "rejectionReason"
  | "createdAt"
  | "updatedAt"
>;

export type UpdatePromotionData = Partial<CreatePromotionData>;

interface PromotionResponse {
  success: boolean;
  message: string;
}

interface DealerPromotionsState {
  promotions: DealerPromotion[];

  addPromotion: (
    dealerId: string,
    dealerName: string,
    data: CreatePromotionData,
  ) => PromotionResponse;

  updatePromotion: (
    promotionId: string,
    dealerId: string,
    data: UpdatePromotionData,
  ) => PromotionResponse;

  deletePromotion: (promotionId: string, dealerId: string) => PromotionResponse;

  approvePromotion: (promotionId: string) => PromotionResponse;

  rejectPromotion: (promotionId: string, reason?: string) => PromotionResponse;

  getPromotionsByDealer: (dealerId: string) => DealerPromotion[];

  getApprovedPromotions: () => DealerPromotion[];

  getActivePromotions: () => DealerPromotion[];

  getHomepagePromotions: () => DealerPromotion[];
}

const isValidPromotion = (data: CreatePromotionData) => {
  if (
    !data.title.trim() ||
    !data.description.trim() ||
    !data.startDate ||
    !data.endDate
  ) {
    return false;
  }

  if (new Date(data.endDate) < new Date(data.startDate)) {
    return false;
  }

  if (
    data.originalPrice !== undefined &&
    data.offerPrice !== undefined &&
    (data.originalPrice <= 0 ||
      data.offerPrice <= 0 ||
      data.offerPrice >= data.originalPrice)
  ) {
    return false;
  }

  if (
    data.discountPercentage !== undefined &&
    (data.discountPercentage <= 0 || data.discountPercentage > 100)
  ) {
    return false;
  }

  if (data.discountAmount !== undefined && data.discountAmount <= 0) {
    return false;
  }

  return true;
};

const isActivePromotion = (promotion: DealerPromotion) => {
  const now = new Date();
  const start = new Date(promotion.startDate);
  const end = new Date(promotion.endDate);

  end.setHours(23, 59, 59, 999);

  return (
    promotion.status === "approved" &&
    !Number.isNaN(start.getTime()) &&
    !Number.isNaN(end.getTime()) &&
    now >= start &&
    now <= end
  );
};

export const useDealerPromotionsStore = create<DealerPromotionsState>()(
  persist(
    (set, get) => ({
      promotions: [],

      // Dealer: Create Promotion
      addPromotion: (dealerId, dealerName, data) => {
        if (!dealerId || !dealerName.trim()) {
          return {
            success: false,
            message: "Dealer information is missing.",
          };
        }

        if (!isValidPromotion(data)) {
          return {
            success: false,
            message: "Please provide valid promotion information.",
          };
        }

        const now = new Date().toISOString();

        const newPromotion: DealerPromotion = {
          ...data,
          id: `promotion-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`,
          dealerId,
          dealerName,
          status: "pending",
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          promotions: [newPromotion, ...state.promotions],
        }));

        return {
          success: true,
          message: "Promotion submitted for admin approval.",
        };
      },

      // Dealer: Update Own Promotion
      updatePromotion: (promotionId, dealerId, data) => {
        const promotion = get().promotions.find(
          (item) => item.id === promotionId,
        );

        if (!promotion || promotion.dealerId !== dealerId) {
          return {
            success: false,
            message: "Promotion not found or access denied.",
          };
        }

        if (promotion.status === "approved") {
          return {
            success: false,
            message:
              "Approved promotions cannot be edited. Please contact admin.",
          };
        }

        const updatedData = {
          ...promotion,
          ...data,
        };

        const validationData: CreatePromotionData = {
          title: updatedData.title,
          description: updatedData.description,
          type: updatedData.type,
          discountAmount: updatedData.discountAmount,
          discountPercentage: updatedData.discountPercentage,
          originalPrice: updatedData.originalPrice,
          offerPrice: updatedData.offerPrice,
          carId: updatedData.carId,
          carName: updatedData.carName,
          image: updatedData.image,
          startDate: updatedData.startDate,
          endDate: updatedData.endDate,
        };

        if (!isValidPromotion(validationData)) {
          return {
            success: false,
            message: "Please provide valid promotion information.",
          };
        }

        set((state) => ({
          promotions: state.promotions.map((item) =>
            item.id === promotionId
              ? {
                  ...updatedData,
                  status: "pending",
                  rejectionReason: undefined,
                  updatedAt: new Date().toISOString(),
                }
              : item,
          ),
        }));

        return {
          success: true,
          message: "Promotion updated and submitted for approval.",
        };
      },

      // Dealer: Delete Own Promotion
      deletePromotion: (promotionId, dealerId) => {
        const promotion = get().promotions.find(
          (item) => item.id === promotionId,
        );

        if (!promotion || promotion.dealerId !== dealerId) {
          return {
            success: false,
            message: "Promotion not found or access denied.",
          };
        }

        if (promotion.status === "approved") {
          return {
            success: false,
            message:
              "Approved promotions cannot be deleted. Please contact admin.",
          };
        }

        set((state) => ({
          promotions: state.promotions.filter(
            (item) => item.id !== promotionId,
          ),
        }));

        return {
          success: true,
          message: "Promotion deleted successfully.",
        };
      },

      // Admin: Approve Promotion
      approvePromotion: (promotionId) => {
        const promotion = get().promotions.find(
          (item) => item.id === promotionId,
        );

        if (!promotion) {
          return {
            success: false,
            message: "Promotion not found.",
          };
        }

        if (promotion.status === "approved") {
          return {
            success: false,
            message: "This promotion is already approved.",
          };
        }

        set((state) => ({
          promotions: state.promotions.map((item) =>
            item.id === promotionId
              ? {
                  ...item,
                  status: "approved",
                  rejectionReason: undefined,
                  updatedAt: new Date().toISOString(),
                }
              : item,
          ),
        }));

        return {
          success: true,
          message: "Promotion approved successfully.",
        };
      },

      // Admin: Reject Promotion
      rejectPromotion: (promotionId, reason) => {
        const promotion = get().promotions.find(
          (item) => item.id === promotionId,
        );

        if (!promotion) {
          return {
            success: false,
            message: "Promotion not found.",
          };
        }

        if (promotion.status === "rejected") {
          return {
            success: false,
            message: "This promotion is already rejected.",
          };
        }

        set((state) => ({
          promotions: state.promotions.map((item) =>
            item.id === promotionId
              ? {
                  ...item,
                  status: "rejected",
                  rejectionReason:
                    reason?.trim() || "Please contact AutoNest admin.",
                  updatedAt: new Date().toISOString(),
                }
              : item,
          ),
        }));

        return {
          success: true,
          message: "Promotion rejected successfully.",
        };
      },

      // Dealer: Get Own Promotions
      getPromotionsByDealer: (dealerId) => {
        return get().promotions.filter((item) => item.dealerId === dealerId);
      },

      // Admin: Get Approved Promotions
      getApprovedPromotions: () => {
        return get().promotions.filter((item) => item.status === "approved");
      },

      // Get Currently Active Promotions
      getActivePromotions: () => {
        return get().promotions.filter(isActivePromotion);
      },

      // Homepage: Approved + Active Promotions Only
      getHomepagePromotions: () => {
        return get().promotions.filter(isActivePromotion);
      },
    }),
    {
      name: "autonest-dealer-promotions",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
