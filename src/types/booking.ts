export type BookingStatus =
  | "pending"
  | "confirmed"
  | "expired"
  | "cancellation-requested"
  | "cancellation-approved"
  | "cancelled";

export type BookingActorRole = "customer" | "dealer" | "showroom" | "admin";

export type CancellationRequestStatus = "pending" | "approved" | "rejected";

export type BookingCarType = "new" | "used";

export type BookingSellerType = "individual" | "dealer";

export interface BookingCancellationRequest {
  id: string;

  // Person requesting cancellation
  requestedById: string;
  requestedByName: string;
  requestedByRole: BookingActorRole;

  // Cancellation reason
  reason: string;
  requestedAt: string;

  // Admin review
  status: CancellationRequestStatus;
  reviewedAt?: string;
  reviewedById?: string;
  reviewedByName?: string;
  reviewNote?: string;

  // Restore previous status if admin rejects
  previousBookingStatus?: "pending" | "confirmed";

  // Final cancellation
  finalCancelledAt?: string;
}

export interface CarBooking {
  id: string;
  reference: string;

  // Customer Account Reference
  // Optional because Dealer and Showroom can also book cars.
  customerId?: string;

  // Account that created the booking
  bookedById?: string;
  bookedByName?: string;
  bookedByRole?: BookingActorRole;

  // Car Information
  carId: string;
  carSlug: string;
  carTitle: string;
  variant: string;
  price: number;

  // Dealer Information (Car Seller)
  dealerId: string;
  dealerName: string;

  // Booking Contact Information
  customerName: string;
  phone: string;
  email: string;

  // Booking Schedule
  preferredDate: string;
  preferredTime: string;
  message?: string;

  // Booking Status
  status: BookingStatus;
  createdAt: string;

  // 24-hour booking expiry
  expiresAt?: string;

  // New or Used Car
  carType?: BookingCarType;

  // Used Car Seller Information
  sellerId?: string;
  sellerName?: string;
  sellerType?: BookingSellerType;

  // Cancellation Management
  cancellationRequest?: BookingCancellationRequest;
}
