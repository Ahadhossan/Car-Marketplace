export type OfferStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "countered"
  | "withdrawn"
  | "expired";

export type OfferListingType = "new" | "used";

export type OfferActorRole = "customer" | "individual" | "dealer";

export interface CarOffer {
  id: string;
  reference: string;

  listingType: OfferListingType;

  carId: string;
  carSlug: string;
  carTitle: string;
  carImage: string;

  askingPrice: number;
  offeredPrice: number;

  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;

  sellerId: string;
  sellerType: "individual" | "dealer";
  sellerName: string;

  message?: string;
  sellerMessage?: string;

  counterOfferPrice?: number;
  counteredAt?: string;
  counterOfferExpiresAt?: string;

  status: OfferStatus;

  expiresAt: string;
  createdAt: string;
  updatedAt: string;

  respondedAt?: string;
  withdrawnAt?: string;
}

export interface CreateOfferData {
  listingType: OfferListingType;

  carId: string;
  carSlug: string;
  carTitle: string;
  carImage: string;

  askingPrice: number;
  offeredPrice: number;

  sellerId: string;
  sellerType: "individual" | "dealer";
  sellerName: string;

  message?: string;
}

export interface OfferResponseData {
  offerId: string;
  sellerMessage?: string;
}

export interface CounterOfferData extends OfferResponseData {
  counterOfferPrice: number;
}
