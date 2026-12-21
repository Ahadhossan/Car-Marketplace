import type { MotorcycleSellerType } from "./motorcycle";
import type { BicycleSellerType } from "./bicycle";

export type InquiryStatus =
  | "new"
  | "contacted"
  | "follow-up"
  | "resolved"
  | "closed";

export interface InquiryDealerResponse {
  message: string;
  respondedById: string;
  respondedByName: string;
  respondedAt: string;
}

export interface InquiryCustomerSnapshot {
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export interface InquiryWorkflow {
  id: string;
  referenceNumber: string;

  subject?: string;
  message: string;

  status: InquiryStatus;
  dealerResponse?: InquiryDealerResponse;

  createdAt: string;
  updatedAt: string;
  respondedAt?: string;
  closedAt?: string;
}

/**
 * Existing Car inquiry.
 * Existing fields are preserved for compatibility.
 */
export interface CarInquiry extends InquiryWorkflow, InquiryCustomerSnapshot {
  carId: string;
  carSlug: string;
  carTitle: string;
  carImage?: string;
  carPrice: number;

  dealerId: string;
  dealerName: string;
}

/**
 * Motorcycle marketplace inquiry.
 */
export interface MotorcycleInquiry
  extends InquiryWorkflow, InquiryCustomerSnapshot {
  category: "motorcycle";

  motorcycleId: string;
  motorcycleSlug: string;
  motorcycleTitle: string;
  motorcycleImage?: string;
  motorcyclePrice: number;

  sellerId: string;
  sellerName: string;
  sellerType: MotorcycleSellerType;
}

/**
 * Bicycle marketplace inquiry.
 */
export interface BicycleInquiry
  extends InquiryWorkflow, InquiryCustomerSnapshot {
  category: "bicycle";

  bicycleId: string;
  bicycleSlug: string;
  bicycleTitle: string;
  bicycleImage?: string;
  bicyclePrice: number;

  sellerId: string;
  sellerName: string;
  sellerType: BicycleSellerType;
}

/**
 * Unified marketplace inquiry type.
 */
export type MarketplaceInquiry =
  | CarInquiry
  | MotorcycleInquiry
  | BicycleInquiry;
