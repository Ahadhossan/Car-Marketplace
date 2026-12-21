/**
 * Bicycle listing category.
 */
export type BicycleListingType = "new" | "used";

/**
 * Bicycle categories.
 */
export type BicycleType =
  | "Mountain"
  | "Road"
  | "Hybrid"
  | "City"
  | "BMX"
  | "Folding"
  | "Electric"
  | "Gravel"
  | "Touring"
  | "Kids"
  | "Other";

/**
 * Bicycle frame materials.
 */
export type BicycleFrameMaterial =
  | "Aluminium"
  | "Carbon Fiber"
  | "Steel"
  | "Chromoly"
  | "Titanium"
  | "Alloy"
  | "Other";

/**
 * Bicycle brake types.
 */
export type BicycleBrakeType =
  | "Disc"
  | "Hydraulic Disc"
  | "Mechanical Disc"
  | "V-Brake"
  | "Caliper"
  | "Coaster"
  | "Drum"
  | "Other";

/**
 * Bicycle suspension types.
 */
export type BicycleSuspension = "None" | "Front" | "Rear" | "Full";

/**
 * Bicycle condition.
 */
export type BicycleCondition = "New" | "Excellent" | "Good" | "Fair";

/**
 * Bicycle seller categories.
 */
export type BicycleSellerType = "individual" | "dealer" | "shop" | "showroom";

/**
 * Public listing lifecycle.
 */
export type BicycleListingStatus =
  | "pending"
  | "active"
  | "inactive"
  | "suspended";

/**
 * Bicycle availability.
 */
export type BicycleAvailabilityStatus = "available" | "out-of-stock" | "sold";

/**
 * Seller verification status.
 */
export type BicycleSellerVerificationStatus =
  | "not_submitted"
  | "pending"
  | "verified"
  | "rejected"
  | "suspended";

/**
 * Bangladesh bicycle location structure.
 */
export interface BicycleLocation {
  division?: string;
  district: string;
  city?: string;
  area?: string;
}

/**
 * Bicycle document types.
 */
export type BicycleDocumentType =
  | "purchase_invoice"
  | "ownership_proof"
  | "warranty_certificate"
  | "other";

/**
 * Bicycle document verification status.
 */
export type BicycleDocumentStatus =
  | "not_provided"
  | "pending"
  | "verified"
  | "expired"
  | "rejected";

/**
 * Bicycle document information.
 *
 * Private document files must never be exposed publicly.
 */
export interface BicycleDocument {
  id?: string;
  type: BicycleDocumentType;
  label: string;
  status: BicycleDocumentStatus;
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
 * Bicycle inspection status.
 */
export type BicycleInspectionStatus =
  | "not_inspected"
  | "scheduled"
  | "passed"
  | "passed_with_notes"
  | "failed";

/**
 * Bicycle inspection information.
 */
export interface BicycleInspection {
  status: BicycleInspectionStatus;
  inspectedAt?: string;
  inspectorName?: string;
  inspectionProvider?: string;
  summary?: string;
}

/**
 * Bicycle contact privacy.
 */
export interface BicycleContactPrivacy {
  showPhone: boolean;
  showWhatsApp: boolean;
}

/**
 * Core Bicycle model.
 *
 * Supports:
 * - New bicycles
 * - Used bicycles
 * - Mountain, road, hybrid and city bicycles
 * - Folding, BMX and kids bicycles
 * - Electric bicycles
 *
 * Currency: BDT.
 */
export interface Bicycle {
  id: string;
  slug: string;

  // Listing category.
  listingType: BicycleListingType;

  // Basic bicycle information.
  brand: string;
  model: string;
  variant?: string;
  title: string;
  bicycleType: BicycleType;

  // Manufacturing information.
  manufacturingYear?: number;

  // Frame specifications.
  frameSize?: string;
  frameMaterial?: BicycleFrameMaterial;

  // Wheel and drivetrain specifications.
  wheelSize?: number;
  gearCount?: number;
  brakeType?: BicycleBrakeType;
  suspension?: BicycleSuspension;

  // Electric bicycle specifications.
  isElectric?: boolean;
  motorPowerKW?: number;
  batteryCapacityWh?: number;
  rangeKm?: number;

  // Condition and pricing.
  condition: BicycleCondition;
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
  locationDetails?: BicycleLocation;

  // Seller information.
  sellerType: BicycleSellerType;
  sellerId: string;
  sellerName: string;

  /**
   * Legacy compatibility field.
   * Prefer sellerVerificationStatus for new workflows.
   */
  sellerVerified: boolean;

  sellerVerificationStatus?: BicycleSellerVerificationStatus;
  sellerVerifiedAt?: string;

  // Contact information.
  phone?: string;
  contactPrivacy?: BicycleContactPrivacy;

  // Ownership information.
  ownership?: number;

  // Inspection information.
  inspection?: BicycleInspection;

  // Document verification.
  documents?: BicycleDocument[];

  // Availability — independent of listing publication.
  status: BicycleAvailabilityStatus;

  // Public listing lifecycle.
  listingStatus?: BicycleListingStatus;

  createdAt: string;
  updatedAt?: string;
}
