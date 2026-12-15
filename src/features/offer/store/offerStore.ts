import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { CarOffer, CreateOfferData, OfferStatus } from "../types/offer";

import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useDealerAuthStore } from "../../../store/dealerAuthStore";

interface OfferState {
  offers: CarOffer[];

  createOffer: (data: CreateOfferData) => CarOffer;

  getCustomerOffers: (customerId?: string) => CarOffer[];
  getSellerOffers: (sellerId?: string) => CarOffer[];

  acceptOffer: (offerId: string, sellerMessage?: string) => boolean;
  rejectOffer: (offerId: string, sellerMessage?: string) => boolean;

  counterOffer: (
    offerId: string,
    counterOfferPrice: number,
    sellerMessage?: string,
  ) => boolean;

  acceptCounterOffer: (offerId: string) => boolean;
  rejectCounterOffer: (offerId: string) => boolean;

  withdrawOffer: (offerId: string) => boolean;

  updateExpiredOffers: () => void;
  getOfferById: (offerId: string) => CarOffer | undefined;
}

const OFFER_EXPIRY_DAYS = 7;

const createReference = () => {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `ANO-${Date.now()}-${random}`;
};

const isValidPrice = (price: number) =>
  Number.isSafeInteger(price) && price > 0;

const isOfferExpired = (offer: CarOffer) =>
  new Date(offer.expiresAt).getTime() <= Date.now();

const getActiveCustomer = () => {
  const auth = useCustomerAuthStore.getState();

  if (!auth.isAuthenticated() || !auth.currentCustomer) {
    return null;
  }

  return auth.currentCustomer;
};

const getActiveSeller = () => {
  const dealerAuth = useDealerAuthStore.getState();

  if (dealerAuth.currentDealer) {
    return {
      id: dealerAuth.currentDealer.id,
      type: "dealer" as const,
    };
  }

  const customer = getActiveCustomer();

  if (customer) {
    return {
      id: customer.id,
      type: "individual" as const,
    };
  }

  return null;
};

const updateOfferStatus = (
  offers: CarOffer[],
  offerId: string,
  status: OfferStatus,
  sellerMessage?: string,
) => {
  let updated = false;

  const now = new Date().toISOString();

  const nextOffers = offers.map((offer) => {
    if (offer.id !== offerId) return offer;

    if (offer.status !== "pending" || isOfferExpired(offer)) {
      return offer;
    }

    updated = true;

    return {
      ...offer,
      status,
      sellerMessage: sellerMessage?.trim() || undefined,
      respondedAt: now,
      updatedAt: now,
    };
  });

  return { nextOffers, updated };
};

export const useOfferStore = create<OfferState>()(
  persist(
    (set, get) => ({
      offers: [],

      // Create a new customer offer
      createOffer: (data) => {
        const customer = getActiveCustomer();

        if (!customer) {
          throw new Error("Please login with an active customer account.");
        }

        const dealerAuth = useDealerAuthStore.getState();

        if (dealerAuth.currentDealer) {
          throw new Error("Dealers cannot submit customer offers.");
        }

        if (
          !data.carId.trim() ||
          !data.carSlug.trim() ||
          !data.sellerId.trim() ||
          !data.sellerName.trim() ||
          !data.carTitle.trim()
        ) {
          throw new Error("Required offer information is missing.");
        }

        if (
          !isValidPrice(data.askingPrice) ||
          !isValidPrice(data.offeredPrice) ||
          data.offeredPrice >= data.askingPrice
        ) {
          throw new Error("Offer must be lower than the asking price.");
        }

        if (data.sellerId === customer.id) {
          throw new Error("You cannot make an offer on your own listing.");
        }

        const existingOffers = get().offers;

        const duplicate = existingOffers.some(
          (offer) =>
            offer.customerId === customer.id &&
            offer.carId === data.carId &&
            offer.status === "pending" &&
            !isOfferExpired(offer),
        );

        if (duplicate) {
          throw new Error("You already have a pending offer for this car.");
        }

        const now = new Date();
        const expiresAt = new Date(now);

        expiresAt.setDate(expiresAt.getDate() + OFFER_EXPIRY_DAYS);

        const offer: CarOffer = {
          id: `OFFER-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,

          reference: createReference(),

          carId: data.carId,
          carSlug: data.carSlug,
          carTitle: data.carTitle,
          carImage: data.carImage,

          askingPrice: data.askingPrice,
          offeredPrice: data.offeredPrice,

          customerId: customer.id,
          customerName: customer.fullName,
          customerEmail: customer.email,
          customerPhone: customer.phone,

          sellerId: data.sellerId,
          sellerType: data.sellerType,
          sellerName: data.sellerName,

          message: data.message?.trim() || undefined,

          status: "pending",

          expiresAt: expiresAt.toISOString(),
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
        };

        set((state) => ({
          offers: [offer, ...state.offers],
        }));

        return offer;
      },

      // Get offers belonging to the active customer
      getCustomerOffers: (customerId) => {
        const customer = getActiveCustomer();

        if (!customer) return [];

        if (customerId && customerId !== customer.id) {
          return [];
        }

        return get()
          .offers.filter((offer) => offer.customerId === customer.id)
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );
      },

      // Get offers belonging to the active seller
      getSellerOffers: (sellerId) => {
        const seller = getActiveSeller();

        if (!seller) return [];

        if (sellerId && sellerId !== seller.id) {
          return [];
        }

        return get()
          .offers.filter(
            (offer) =>
              offer.sellerId === seller.id && offer.sellerType === seller.type,
          )
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );
      },

      // Seller accepts the original offer
      acceptOffer: (offerId, sellerMessage) => {
        const seller = getActiveSeller();

        const offer = get().offers.find((item) => item.id === offerId);

        if (
          !seller ||
          !offer ||
          offer.sellerId !== seller.id ||
          offer.sellerType !== seller.type
        ) {
          return false;
        }

        const result = updateOfferStatus(
          get().offers,
          offerId,
          "accepted",
          sellerMessage,
        );

        if (result.updated) {
          set({ offers: result.nextOffers });
        }

        return result.updated;
      },

      // Seller rejects the original offer
      rejectOffer: (offerId, sellerMessage) => {
        const seller = getActiveSeller();

        const offer = get().offers.find((item) => item.id === offerId);

        if (
          !seller ||
          !offer ||
          offer.sellerId !== seller.id ||
          offer.sellerType !== seller.type
        ) {
          return false;
        }

        const result = updateOfferStatus(
          get().offers,
          offerId,
          "rejected",
          sellerMessage,
        );

        if (result.updated) {
          set({ offers: result.nextOffers });
        }

        return result.updated;
      },

      // Seller sends a counter offer
      counterOffer: (offerId, counterOfferPrice, sellerMessage) => {
        const seller = getActiveSeller();

        const offer = get().offers.find((item) => item.id === offerId);

        if (
          !seller ||
          !offer ||
          offer.sellerId !== seller.id ||
          offer.sellerType !== seller.type ||
          offer.status !== "pending" ||
          isOfferExpired(offer) ||
          !isValidPrice(counterOfferPrice) ||
          counterOfferPrice <= offer.offeredPrice ||
          counterOfferPrice > offer.askingPrice
        ) {
          return false;
        }

        const now = new Date().toISOString();

        set((state) => ({
          offers: state.offers.map((item) =>
            item.id === offerId
              ? {
                  ...item,
                  status: "countered",
                  counterOfferPrice,
                  sellerMessage: sellerMessage?.trim() || undefined,
                  respondedAt: now,
                  updatedAt: now,
                }
              : item,
          ),
        }));

        return true;
      },

      // Customer accepts the seller's counter offer
      acceptCounterOffer: (offerId) => {
        const customer = getActiveCustomer();

        if (!customer) return false;

        const offer = get().offers.find((item) => item.id === offerId);

        if (
          !offer ||
          offer.customerId !== customer.id ||
          offer.status !== "countered" ||
          isOfferExpired(offer) ||
          !offer.counterOfferPrice ||
          !isValidPrice(offer.counterOfferPrice)
        ) {
          return false;
        }

        const now = new Date().toISOString();

        set((state) => ({
          offers: state.offers.map((item) =>
            item.id === offerId
              ? {
                  ...item,
                  status: "accepted",
                  respondedAt: now,
                  updatedAt: now,
                }
              : item,
          ),
        }));

        return true;
      },

      // Customer rejects the seller's counter offer
      rejectCounterOffer: (offerId) => {
        const customer = getActiveCustomer();

        if (!customer) return false;

        const offer = get().offers.find((item) => item.id === offerId);

        if (
          !offer ||
          offer.customerId !== customer.id ||
          offer.status !== "countered" ||
          isOfferExpired(offer)
        ) {
          return false;
        }

        const now = new Date().toISOString();

        set((state) => ({
          offers: state.offers.map((item) =>
            item.id === offerId
              ? {
                  ...item,
                  status: "rejected",
                  respondedAt: now,
                  updatedAt: now,
                }
              : item,
          ),
        }));

        return true;
      },

      // Customer withdraws their offer
      withdrawOffer: (offerId) => {
        const customer = getActiveCustomer();

        if (!customer) return false;

        const offer = get().offers.find((item) => item.id === offerId);

        if (
          !offer ||
          offer.customerId !== customer.id ||
          !["pending", "countered"].includes(offer.status) ||
          isOfferExpired(offer)
        ) {
          return false;
        }

        const now = new Date().toISOString();

        set((state) => ({
          offers: state.offers.map((item) =>
            item.id === offerId
              ? {
                  ...item,
                  status: "withdrawn",
                  withdrawnAt: now,
                  updatedAt: now,
                }
              : item,
          ),
        }));

        return true;
      },

      // Automatically expire pending and countered offers
      updateExpiredOffers: () => {
        const now = new Date();

        set((state) => ({
          offers: state.offers.map((offer) => {
            if (
              ["pending", "countered"].includes(offer.status) &&
              new Date(offer.expiresAt).getTime() <= now.getTime()
            ) {
              return {
                ...offer,
                status: "expired",
                updatedAt: now.toISOString(),
              };
            }

            return offer;
          }),
        }));
      },

      // Get an offer only if the active customer or seller owns it
      getOfferById: (offerId) => {
        const customer = getActiveCustomer();
        const seller = getActiveSeller();

        if (!customer && !seller) return undefined;

        return get().offers.find(
          (offer) =>
            offer.id === offerId &&
            (offer.customerId === customer?.id ||
              (offer.sellerId === seller?.id &&
                offer.sellerType === seller?.type)),
        );
      },
    }),
    {
      name: "autonest-offers",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
