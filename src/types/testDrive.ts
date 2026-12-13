export type TestDriveStatus =
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "completed";

export type TestDriveActorRole = "customer" | "dealer" | "showroom" | "admin";

export interface TestDriveDealerResponse {
  message: string;
  respondedById: string;
  respondedByName: string;
  respondedByRole: TestDriveActorRole;
  respondedAt: string;
}

export interface TestDriveCancellation {
  cancelledById: string;
  cancelledByName: string;
  cancelledByRole: TestDriveActorRole;
  reason?: string;
  cancelledAt: string;
}

export interface CarTestDrive {
  id: string;
  referenceNumber: string;

  // Vehicle reference and snapshot
  carId: string;
  carSlug: string;
  carTitle: string;
  carImage?: string;
  carPrice: number;

  // Customer account and contact information
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;

  // Dealer / showroom information
  dealerId: string;
  dealerName: string;

  // Customer preferred schedule
  preferredDate: string;
  preferredTime: string;

  // Dealer-confirmed schedule
  scheduledDate?: string;
  scheduledTime?: string;

  // Additional customer message
  message?: string;

  // Workflow
  status: TestDriveStatus;
  dealerResponse?: TestDriveDealerResponse;
  cancellation?: TestDriveCancellation;

  // Timestamps
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
  rejectedAt?: string;
  completedAt?: string;
}
