export type FuelType = "Petrol" | "Diesel" | "Hybrid" | "Electric" | "CNG";

export type CarTransmission = "Automatic" | "Manual";

/**
 * Controls whether a new car listing is publicly visible.
 * Separate from stock availability.
 */
export type NewCarListingStatus =
  | "pending"
  | "active"
  | "inactive"
  | "suspended";

/**
 * Bangladesh vehicle location structure.
 * Optional to maintain compatibility with existing listings.
 */
export interface NewCarLocation {
  division?: string;
  district: string;
  city?: string;
  area?: string;
}

/**
 * New car inspection information.
 */
export type NewCarInspectionStatus =
  | "not-inspected"
  | "scheduled"
  | "inspected"
  | "failed";

export interface NewCarInspection {
  status: NewCarInspectionStatus;
  inspectedAt?: string;
  inspectorName?: string;
  note?: string;
}

/**
 * New car document availability.
 */
export type NewCarDocumentStatus =
  | "available"
  | "not-available"
  | "pending"
  | "not-applicable";

export interface NewCarDocuments {
  invoice?: NewCarDocumentStatus;
  warrantyCertificate?: NewCarDocumentStatus;
  registrationAssistance?: NewCarDocumentStatus;
  insurance?: NewCarDocumentStatus;
  otherDocuments?: string[];
}

export interface NewCar {
  id: string;
  slug: string;

  brand: string;
  model: string;
  variant: string;
  title: string;

  manufacturingYear: number;
  modelYear: number;

  price: number;
  fuel: FuelType;
  transmission: CarTransmission;
  engineCC: number;
  bodyType: string;

  exteriorColor: string;
  interiorColor: string;

  stock: number;

  // Whether the dealer accepts price offers.
  // Optional for backward compatibility with existing persisted records
  // and demo data; only an explicit true enables offers.
  negotiable?: boolean;

  warranty: string;
  description: string;
  features: string[];

  images: string[];

  // Legacy display field — kept for backward compatibility.
  location: string;

  // Structured Bangladesh location.
  locationDetails?: NewCarLocation;

  dealerId: string;
  dealerName: string;
  dealerVerified: boolean;

  // Stock availability — derived from stock.
  status: "available" | "out-of-stock";

  // Public listing lifecycle — separate from stock availability.
  // Optional for backward compatibility with existing persisted records.
  listingStatus?: NewCarListingStatus;

  // Optional inspection information.
  inspection?: NewCarInspection;

  // Optional document availability information.
  documents?: NewCarDocuments;

  createdAt: string;
}
