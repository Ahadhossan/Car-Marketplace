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

export interface CarInquiry {
  id: string;
  referenceNumber: string;

  // Vehicle reference and snapshot
  carId: string;
  carSlug: string;
  carTitle: string;
  carImage?: string;
  carPrice: number;

  // Customer information
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;

  // Dealer information
  dealerId: string;
  dealerName: string;

  // Inquiry details
  subject?: string;
  message: string;

  // Workflow
  status: InquiryStatus;
  dealerResponse?: InquiryDealerResponse;

  // Timestamps
  createdAt: string;
  updatedAt: string;
  respondedAt?: string;
  closedAt?: string;
}
