import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  CarOffer,
  CreateOfferData,
  OfferListingType,
} from "../types/offer";

import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useNewCarStore } from "../../../store/newCarStore";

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

interface PersistedOfferState {
  offers?: unknown[];
}

const OFFER_EXPIRY_DAYS = 7;
const MESSAGE_MAX_LENGTH = 1000;

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const createReference = () => {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `ANO-${Date.now()}-${random}`;
};

const isValidPrice = (price: number) =>
  typeof price === "number" && Number.isSafeInteger(price) && price > 0;

const normalizeMessage = (message?: string) => {
  if (typeof message !== "string") return undefined;

  const normalized = message.trim();

  return normalized ? normalized.slice(0, MESSAGE_MAX_LENGTH) : undefined;
};

const sortNewestFirst = (offers: CarOffer[]) =>
  [...offers].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

const createExpiryDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + OFFER_EXPIRY_DAYS);
  return date.toISOString();
};

const isExpiredAt = (date?: string) => {
  if (!date) return true;

  const timestamp = new Date(date).getTime();

  return !Number.isFinite(timestamp) || timestamp <= Date.now();
};

const isOfferExpired = (offer: CarOffer) => {
  if (offer.status === "countered") {
    return isExpiredAt(offer.counterOfferExpiresAt);
  }

  return isExpiredAt(offer.expiresAt);
};

const isValidListingType = (value: unknown): value is OfferListingType =>
  value === "new" || value === "used";

// --------------------------------------------------
// ACTIVE CUSTOMER
// --------------------------------------------------

const getActiveCustomer = () => {
  const dealerAuth = useDealerAuthStore.getState();

  if (dealerAuth.currentDealer) {
    return null;
  }

  const auth = useCustomerAuthStore.getState();

  if (!auth.isAuthenticated() || !auth.currentCustomer) {
    return null;
  }

  const customer = auth.customers.find(
    (item) => item.id === auth.currentCustomer?.id,
  );

  if (!customer || customer.accountStatus !== "active") {
    return null;
  }

  return customer;
};

// --------------------------------------------------
// ACTIVE SELLER
// --------------------------------------------------

const getActiveSeller = () => {
  const dealerAuth = useDealerAuthStore.getState();

  if (dealerAuth.currentDealer?.id) {
    const dealer = dealerAuth.dealers.find(
      (item) => item.id === dealerAuth.currentDealer?.id,
    );

    if (
      !dealer ||
      dealer.registrationCategory !== "authorized-dealer" ||
      !isDealerEligibleForPublicListings(dealer)
    ) {
      return null;
    }

    return {
      id: dealer.id,
      type: "dealer" as const,
    };
  }

  const customer = getActiveCustomer();

  if (!customer) return null;

  return {
    id: customer.id,
    type: "individual" as const,
  };
};

// --------------------------------------------------
// OWNERSHIP
// --------------------------------------------------

type ActiveSeller = NonNullable<ReturnType<typeof getActiveSeller>>;

const canAccessOfferAsSeller = (offer: CarOffer, seller: ActiveSeller) =>
  offer.sellerId === seller.id && offer.sellerType === seller.type;

const canAccessOfferAsCustomer = (offer: CarOffer, customerId: string) =>
  offer.customerId === customerId;

// --------------------------------------------------
// LIVE LISTING VALIDATION
// --------------------------------------------------

/**
 * New Car:
 * Authorized Dealer listing only.
 *
 * Used Car:
 * Authorized Dealer or active Individual Seller.
 */
const getValidListingForOffer = (offer: CarOffer) => {
  if (offer.listingType === "new") {
    const car = useNewCarStore.getState().getCarById(offer.carId);

    if (
      !car ||
      car.listingStatus !== "active" ||
      car.stock <= 0 ||
      car.status !== "available" ||
      car.slug !== offer.carSlug ||
      car.dealerId !== offer.sellerId ||
      car.dealerName !== offer.sellerName ||
      offer.sellerType !== "dealer" ||
      !isValidPrice(car.price) ||
      car.price !== offer.askingPrice
    ) {
      return null;
    }

    const dealerAuth = useDealerAuthStore.getState();

    const dealer = dealerAuth.dealers.find((item) => item.id === car.dealerId);

    if (
      !dealer ||
      dealer.registrationCategory !== "authorized-dealer" ||
      !isDealerEligibleForPublicListings(dealer)
    ) {
      return null;
    }

    return car;
  }

  if (offer.listingType === "used") {
    const car = useUsedCarStore.getState().getCarById(offer.carId);

    if (
      !car ||
      car.status !== "available" ||
      car.slug !== offer.carSlug ||
      car.sellerId !== offer.sellerId ||
      car.sellerType !== offer.sellerType ||
      car.sellerName !== offer.sellerName ||
      !isValidPrice(car.price) ||
      car.price !== offer.askingPrice
    ) {
      return null;
    }

    if (car.sellerType === "dealer") {
      const dealerAuth = useDealerAuthStore.getState();

      const dealer = dealerAuth.dealers.find(
        (item) => item.id === car.sellerId,
      );

      if (
        !dealer ||
        dealer.registrationCategory !== "authorized-dealer" ||
        !isDealerEligibleForPublicListings(dealer)
      ) {
        return null;
      }
    } else {
      const customerAuth = useCustomerAuthStore.getState();

      const seller = customerAuth.customers.find(
        (item) => item.id === car.sellerId,
      );

      if (!seller || seller.accountStatus !== "active") {
        return null;
      }
    }

    return car;
  }

  return null;
};

// --------------------------------------------------
// OFFER VALIDATION
// --------------------------------------------------

const canRespondToOffer = (offer: CarOffer) =>
  ["pending", "countered"].includes(offer.status) &&
  !isOfferExpired(offer) &&
  Boolean(getValidListingForOffer(offer));

const normalizePersistedOffers = (
  persistedState: unknown,
  currentState: OfferState,
): OfferState => {
  const persisted = persistedState as PersistedOfferState | null;

  if (!persisted || !Array.isArray(persisted.offers)) {
    return currentState;
  }

  const offers = persisted.offers
    .filter((offer): offer is CarOffer =>
      Boolean(
        offer &&
        typeof offer === "object" &&
        typeof (offer as CarOffer).id === "string" &&
        typeof (offer as CarOffer).customerId === "string" &&
        typeof (offer as CarOffer).sellerId === "string" &&
        typeof (offer as CarOffer).carId === "string" &&
        typeof (offer as CarOffer).carSlug === "string" &&
        typeof (offer as CarOffer).askingPrice === "number" &&
        typeof (offer as CarOffer).offeredPrice === "number",
      ),
    )
    .map((offer) => ({
      ...offer,

      // All existing offers were created by the old
      // Used Car-only Offer Store.
      listingType: isValidListingType(offer.listingType)
        ? offer.listingType
        : "used",

      status: [
        "pending",
        "accepted",
        "rejected",
        "countered",
        "withdrawn",
        "expired",
      ].includes(offer.status)
        ? offer.status
        : "expired",
    }));

  return {
    ...currentState,
    offers,
  };
};

// --------------------------------------------------
// STORE
// --------------------------------------------------

export const useOfferStore = create<OfferState>()(
  persist(
    (set, get) => ({
      offers: [],

      // ----------------------------------------------
      // CREATE OFFER
      // ----------------------------------------------

      createOffer: (data) => {
        const customer = getActiveCustomer();

        if (!customer) {
          throw new Error("Please login with an active customer account.");
        }

        if (
          !isValidListingType(data.listingType) ||
          !data.carId?.trim() ||
          !data.carSlug?.trim() ||
          !isValidPrice(data.offeredPrice)
        ) {
          throw new Error("Invalid offer information.");
        }

        let car:
          | ReturnType<typeof useUsedCarStore.getState>["cars"][number]
          | ReturnType<typeof useNewCarStore.getState>["cars"][number]
          | undefined;

        let sellerId = "";
        let sellerName = "";
        let sellerType: "individual" | "dealer" = "dealer";
        let askingPrice = 0;
        let carTitle = "";
        let carImage = "";

        if (data.listingType === "new") {
          const newCar = useNewCarStore.getState().getCarById(data.carId);

          if (
            !newCar ||
            newCar.listingStatus !== "active" ||
            newCar.status !== "available" ||
            newCar.stock <= 0
          ) {
            throw new Error("This new car listing is unavailable.");
          }

          const dealerAuth = useDealerAuthStore.getState();

          const dealer = dealerAuth.dealers.find(
            (item) => item.id === newCar.dealerId,
          );

          if (
            !dealer ||
            dealer.registrationCategory !== "authorized-dealer" ||
            !isDealerEligibleForPublicListings(dealer)
          ) {
            throw new Error("This dealer is not eligible to receive offers.");
          }

          sellerId = newCar.dealerId;
          sellerName = newCar.dealerName;
          sellerType = "dealer";
          askingPrice = newCar.price;
          carTitle = newCar.title;
          carImage = newCar.images?.[0] ?? "";

          if (newCar.slug !== data.carSlug) {
            throw new Error("Car listing information does not match.");
          }
        } else {
          const usedCar = useUsedCarStore.getState().getCarById(data.carId);

          if (!usedCar || usedCar.status !== "available") {
            throw new Error("This used car listing is unavailable.");
          }

          if (usedCar.slug !== data.carSlug) {
            throw new Error("Car listing information does not match.");
          }

          if (
            usedCar.sellerType === "dealer" &&
            !getValidListingForOffer({
              listingType: "used",
              carId: usedCar.id,
              carSlug: usedCar.slug,
              sellerId: usedCar.sellerId,
              sellerType: usedCar.sellerType,
              sellerName: usedCar.sellerName,
              askingPrice: usedCar.price,
            } as CarOffer)
          ) {
            throw new Error("This dealer is not eligible to receive offers.");
          }

          if (usedCar.sellerType === "individual") {
            const seller = useCustomerAuthStore
              .getState()
              .customers.find((item) => item.id === usedCar.sellerId);

            if (!seller || seller.accountStatus !== "active") {
              throw new Error("This seller is not currently eligible.");
            }
          }

          sellerId = usedCar.sellerId;
          sellerName = usedCar.sellerName;
          sellerType = usedCar.sellerType;
          askingPrice = usedCar.price;
          carTitle = usedCar.title;
          carImage = usedCar.images?.[0] ?? "";
        }

        if (!sellerId || !sellerName.trim() || !isValidPrice(askingPrice)) {
          throw new Error("Seller or listing information is invalid.");
        }

        if (sellerId === customer.id) {
          throw new Error("You cannot make an offer on your own listing.");
        }

        if (data.offeredPrice >= askingPrice) {
          throw new Error("Offer must be lower than the current asking price.");
        }

        const duplicate = get().offers.some(
          (offer) =>
            offer.customerId === customer.id &&
            offer.carId === data.carId &&
            offer.listingType === data.listingType &&
            offer.status === "pending" &&
            !isOfferExpired(offer),
        );

        if (duplicate) {
          throw new Error("You already have a pending offer for this car.");
        }

        const now = new Date();

        const offer: CarOffer = {
          id: `OFFER-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,

          reference: createReference(),

          listingType: data.listingType,

          carId: data.carId,
          carSlug: data.carSlug,
          carTitle,
          carImage,

          askingPrice,
          offeredPrice: data.offeredPrice,

          customerId: customer.id,
          customerName: customer.fullName,
          customerEmail: customer.email,
          customerPhone: customer.phone,

          sellerId,
          sellerType,
          sellerName,

          message: normalizeMessage(data.message),

          status: "pending",

          expiresAt: createExpiryDate(),
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
        };

        set((state) => ({
          offers: [offer, ...state.offers],
        }));

        return offer;
      },

      // ----------------------------------------------
      // CUSTOMER OFFERS
      // ----------------------------------------------

      getCustomerOffers: (customerId) => {
        const customer = getActiveCustomer();

        if (!customer) return [];

        if (customerId && customerId !== customer.id) {
          return [];
        }

        return sortNewestFirst(
          get().offers.filter((offer) => offer.customerId === customer.id),
        );
      },

      // ----------------------------------------------
      // SELLER OFFERS
      // ----------------------------------------------

      getSellerOffers: (sellerId) => {
        const seller = getActiveSeller();

        if (!seller) return [];

        if (sellerId && sellerId !== seller.id) {
          return [];
        }

        return sortNewestFirst(
          get().offers.filter((offer) => canAccessOfferAsSeller(offer, seller)),
        );
      },

      // ----------------------------------------------
      // SELLER ACCEPTS CUSTOMER OFFER
      // ----------------------------------------------

      acceptOffer: (offerId, sellerMessage) => {
        const seller = getActiveSeller();

        if (!seller) return false;

        const offer = get().offers.find((item) => item.id === offerId);

        if (
          !offer ||
          !canAccessOfferAsSeller(offer, seller) ||
          offer.status !== "pending" ||
          !canRespondToOffer(offer)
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
                  sellerMessage: normalizeMessage(sellerMessage),
                  respondedAt: now,
                  updatedAt: now,
                }
              : item,
          ),
        }));

        return true;
      },

      // ----------------------------------------------
      // SELLER REJECTS CUSTOMER OFFER
      // ----------------------------------------------

      rejectOffer: (offerId, sellerMessage) => {
        const seller = getActiveSeller();

        if (!seller) return false;

        const offer = get().offers.find((item) => item.id === offerId);

        if (
          !offer ||
          !canAccessOfferAsSeller(offer, seller) ||
          offer.status !== "pending" ||
          !canRespondToOffer(offer)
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
                  sellerMessage: normalizeMessage(sellerMessage),
                  respondedAt: now,
                  updatedAt: now,
                }
              : item,
          ),
        }));

        return true;
      },

      // ----------------------------------------------
      // SELLER COUNTER OFFER
      // ----------------------------------------------

      counterOffer: (offerId, counterOfferPrice, sellerMessage) => {
        const seller = getActiveSeller();

        if (!seller || !isValidPrice(counterOfferPrice)) {
          return false;
        }

        const offer = get().offers.find((item) => item.id === offerId);

        if (
          !offer ||
          !canAccessOfferAsSeller(offer, seller) ||
          offer.status !== "pending" ||
          !canRespondToOffer(offer) ||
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
                  counteredAt: now,
                  counterOfferExpiresAt: createExpiryDate(),
                  sellerMessage: normalizeMessage(sellerMessage),
                  respondedAt: now,
                  updatedAt: now,
                }
              : item,
          ),
        }));

        return true;
      },

      // ----------------------------------------------
      // CUSTOMER ACCEPTS COUNTER OFFER
      // ----------------------------------------------

      acceptCounterOffer: (offerId) => {
        const customer = getActiveCustomer();

        if (!customer) return false;

        const offer = get().offers.find((item) => item.id === offerId);

        if (
          !offer ||
          !canAccessOfferAsCustomer(offer, customer.id) ||
          offer.status !== "countered" ||
          !canRespondToOffer(offer) ||
          !isValidPrice(offer.counterOfferPrice ?? 0)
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
                  offeredPrice: item.counterOfferPrice!,
                  respondedAt: now,
                  updatedAt: now,
                }
              : item,
          ),
        }));

        return true;
      },

      // ----------------------------------------------
      // CUSTOMER REJECTS COUNTER OFFER
      // ----------------------------------------------

      rejectCounterOffer: (offerId) => {
        const customer = getActiveCustomer();

        if (!customer) return false;

        const offer = get().offers.find((item) => item.id === offerId);

        if (
          !offer ||
          !canAccessOfferAsCustomer(offer, customer.id) ||
          offer.status !== "countered" ||
          !canRespondToOffer(offer)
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

      // ----------------------------------------------
      // CUSTOMER WITHDRAWS OFFER
      // ----------------------------------------------

      withdrawOffer: (offerId) => {
        const customer = getActiveCustomer();

        if (!customer) return false;

        const offer = get().offers.find((item) => item.id === offerId);

        if (
          !offer ||
          !canAccessOfferAsCustomer(offer, customer.id) ||
          !["pending", "countered"].includes(offer.status)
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

      // ----------------------------------------------
      // EXPIRE OUTDATED OFFERS
      // ----------------------------------------------

      updateExpiredOffers: () => {
        const now = new Date().toISOString();

        set((state) => ({
          offers: state.offers.map((offer) => {
            if (
              ["pending", "countered"].includes(offer.status) &&
              isOfferExpired(offer)
            ) {
              return {
                ...offer,
                status: "expired",
                updatedAt: now,
              };
            }

            return offer;
          }),
        }));
      },

      // ----------------------------------------------
      // GET OFFER BY ID
      // ----------------------------------------------

      getOfferById: (offerId) => {
        const dealerAuth = useDealerAuthStore.getState();

        if (dealerAuth.currentDealer) {
          const seller = getActiveSeller();

          if (!seller) return undefined;

          return get().offers.find(
            (offer) =>
              offer.id === offerId && canAccessOfferAsSeller(offer, seller),
          );
        }

        const customer = getActiveCustomer();

        if (!customer) return undefined;

        return get().offers.find(
          (offer) =>
            offer.id === offerId &&
            canAccessOfferAsCustomer(offer, customer.id),
        );
      },
    }),
    {
      name: "autonest-offers",
      storage: createJSONStorage(() => localStorage),

      merge: (persistedState, currentState) =>
        normalizePersistedOffers(persistedState, currentState),
    },
  ),
);
