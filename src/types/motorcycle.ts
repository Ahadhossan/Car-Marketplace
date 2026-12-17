/**
 * Motorcycle listing category.
 */
export type MotorcycleListingType = "new" | "used";

/**
 * Motorcycle fuel types.
 */
export type MotorcycleFuel = "Petrol" | "Electric" | "Hybrid";

/**
 * Motorcycle transmission types.
 */
export type MotorcycleTransmission =
  | "Manual"
  | "Automatic"
  | "Semi-Automatic"
  | "CVT";

/**
 * Motorcycle condition.
 */
export type MotorcycleCondition = "New" | "Excellent" | "Good" | "Fair";

/**
 * Motorcycle seller categories.
 */
export type MotorcycleSellerType = "individual" | "dealer" | "showroom";

/**
 * Public listing lifecycle.
 * Separate from availability and booking status.
 */
export type MotorcycleListingStatus =
  | "pending"
  | "active"
  | "inactive"
  | "suspended";

/**
 * Motorcycle availability.
 * Booking status must be managed separately.
 */
export type MotorcycleAvailabilityStatus =
  | "available"
  | "out-of-stock"
  | "sold";

/**
 * Seller verification status.
 */
export type MotorcycleSellerVerificationStatus =
  | "not_submitted"
  | "pending"
  | "verified"
  | "rejected"
  | "suspended";

/**
 * Bangladesh motorcycle location structure.
 */
export interface MotorcycleLocation {
  division?: string;
  district: string;
  city?: string;
  area?: string;
}

/**
 * Motorcycle document types.
 */
export type MotorcycleDocumentType =
  | "registration_certificate"
  | "tax_token"
  | "fitness_certificate"
  | "insurance"
  | "ownership_proof"
  | "purchase_invoice"
  | "other";

/**
 * Motorcycle document verification status.
 */
export type MotorcycleDocumentStatus =
  | "not_provided"
  | "pending"
  | "verified"
  | "expired"
  | "rejected";

/**
 * Motorcycle document information.
 *
 * Private document files and sensitive document numbers
 * must never be exposed publicly.
 */
export interface MotorcycleDocument {
  id?: string;
  type: MotorcycleDocumentType;
  label: string;
  status: MotorcycleDocumentStatus;
  expiryDate?: string;
  verifiedAt?: string;
  note?: string;

  /**
   * Private storage reference.
   * Never expose this reference publicly.
   */
  fileReference?: string;
}

/**
 * Motorcycle inspection status.
 */
export type MotorcycleInspectionStatus =
  | "not_inspected"
  | "scheduled"
  | "passed"
  | "passed_with_notes"
  | "failed";

/**
 * Motorcycle inspection information.
 */
export interface MotorcycleInspection {
  status: MotorcycleInspectionStatus;
  inspectedAt?: string;
  inspectorName?: string;
  inspectionProvider?: string;
  summary?: string;
}

/**
 * Motorcycle contact privacy.
 */
export interface MotorcycleContactPrivacy {
  showPhone: boolean;
  showWhatsApp: boolean;
}

/**
 * Core Motorcycle model.
 *
 * Supports:
 * - New motorcycles
 * - Used motorcycles
 * - Petrol motorcycles
 * - Electric motorcycles
 * - Hybrid motorcycles
 *
 * Currency: BDT.
 */
export interface Motorcycle {
  id: string;
  slug: string;

  // Listing category.
  listingType: MotorcycleListingType;

  // Basic motorcycle information.
  brand: string;
  model: string;
  variant: string;
  title: string;

  // Manufacturing and registration.
  manufacturingYear: number;
  registrationYear?: number;

  // Technical specifications.
  engineCC?: number;
  motorPowerKW?: number;
  batteryCapacityKWh?: number;
  rangeKm?: number;

  mileage: number;
  fuel: MotorcycleFuel;
  transmission: MotorcycleTransmission;

  // Condition and pricing.
  condition: MotorcycleCondition;
  price: number;
  negotiable: boolean;

  // Inventory.
  stock: number;

  // Description and media.
  description: string;
  features: string[];
  images: string[];

  // Legacy display fields.
  location: string;
  address?: string;

  // Structured Bangladesh location.
  locationDetails?: MotorcycleLocation;

  // Seller information.
  sellerType: MotorcycleSellerType;
  sellerId: string;
  sellerName: string;

  /**
   * Legacy compatibility field.
   * Prefer sellerVerificationStatus for new workflows.
   */
  sellerVerified: boolean;

  sellerVerificationStatus?: MotorcycleSellerVerificationStatus;
  sellerVerifiedAt?: string;

  // Contact information.
  phone?: string;
  contactPrivacy?: MotorcycleContactPrivacy;

  // Ownership information.
  ownership?: number;

  // Inspection information.
  inspection?: MotorcycleInspection;

  // Document verification.
  documents?: MotorcycleDocument[];

  // Availability — independent of listing publication.
  status: MotorcycleAvailabilityStatus;

  // Public listing lifecycle.
  listingStatus?: MotorcycleListingStatus;

  createdAt: string;
  updatedAt?: string;
}
