export type BookingStatus = "pending" | "confirmed" | "cancelled";

export interface CarBooking {
  id: string;
  reference: string;

  // Customer Account Reference
  customerId: string;

  carId: string;
  carSlug: string;
  carTitle: string;
  variant: string;
  price: number;

  dealerId: string;
  dealerName: string;

  customerName: string;
  phone: string;
  email: string;

  preferredDate: string;
  preferredTime: string;
  message?: string;

  status: BookingStatus;
  createdAt: string;
}
