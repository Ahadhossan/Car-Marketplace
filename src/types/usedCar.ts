export type UsedCarCondition = "Excellent" | "Good" | "Fair";

export type UsedCarFuel = "Petrol" | "Diesel" | "Hybrid" | "Electric" | "CNG";

export type UsedCarTransmission = "Automatic" | "Manual";

export type SellerType = "individual" | "dealer";

/**
 * Controls whether a used car listing is publicly visible.
 * Separate from vehicle availability (`status`).
 */
export type UsedCarListingStatus =
  | "pending"
  | "active"
  | "inactive"
  | "suspended";

export type UsedCarInspectionStatus =
  | "not_inspected"
  | "scheduled"
  | "passed"
  | "passed_with_notes"
  | "failed";

export type UsedCarDocumentStatus =
  | "not_provided"
  | "pending"
  | "verified"
  | "expired"
  | "rejected";

export type UsedCarDocumentType =
  | "registration_certificate"
  | "tax_token"
  | "fitness_certificate"
  | "insurance"
  | "ownership_proof"
  | "other";

/**
 * Bangladesh vehicle location structure.
 * Optional fields maintain compatibility with existing listings.
 */
export interface UsedCarLocation {
  division?: string;
  district: string;
  city?: string;
  area?: string;
}

/**
 * Vehicle inspection information.
 * Optional to maintain compatibility with existing listings.
 */
export interface UsedCarInspection {
  status: UsedCarInspectionStatus;
  inspectedAt?: string;
  inspectorName?: string;
  inspectionProvider?: string;
  summary?: string;
}

/**
 * Vehicle document verification information.
 * Never expose private document files or sensitive document numbers publicly.
 */
export interface UsedCarDocument {
  type: UsedCarDocumentType;
  label: string;
  status: UsedCarDocumentStatus;
  expiryDate?: string;
  verifiedAt?: string;
  note?: string;
}

export interface UsedCar {
  id: string;
  slug: string;

  brand: string;
  model: string;
  variant: string;
  title: string;

  manufacturingYear: number;
  registrationYear: number;

  price: number;
  negotiable: boolean;

  mileage: number;
  condition: UsedCarCondition;

  fuel: UsedCarFuel;
  transmission: UsedCarTransmission;
  engineCC: number;
  bodyType: string;

  exteriorColor: string;
  interiorColor: string;

  description: string;
  features: string[];
  images: string[];

  // Legacy display fields — kept for backward compatibility.
  location: string;
  address: string;

  // Structured Bangladesh location.
  locationDetails?: UsedCarLocation;

  sellerType: SellerType;
  sellerId: string;
  sellerName: string;
  sellerVerified: boolean;
  phone: string;

  ownership: number;
  accidentHistory: boolean;
  registrationStatus: string;

  // Inspection information.
  inspection?: UsedCarInspection;

  // Document verification information.
  documents?: UsedCarDocument[];

  status: "available" | "sold" | "pending";

  // Public listing lifecycle — separate from availability (`status`).
  // Optional for backward compatibility with existing persisted records.
  listingStatus?: UsedCarListingStatus;

  createdAt: string;
}
