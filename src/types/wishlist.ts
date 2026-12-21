export type WishlistCarType = "new" | "used";

export type WishlistMotorcycleType = "new-motorcycle" | "used-motorcycle";

export type WishlistBicycleType = "new-bicycle" | "used-bicycle";

export type WishlistCategory =
  | "car"
  | "motorcycle"
  | "bicycle"
  | "parts"
  | "service";

export type WishlistItemType =
  | WishlistCarType
  | WishlistMotorcycleType
  | WishlistBicycleType
  | "part"
  | "service";

export type WishlistVehicleCondition = "new" | "excellent" | "good" | "fair";

export interface WishlistItem {
  // --------------------------------------------------
  // Unified identity
  // --------------------------------------------------

  /**
   * Category of the saved item.
   * Optional only for backward compatibility with old records.
   */
  category?: WishlistCategory;

  /**
   * Listing type:
   * new / used
   * new-motorcycle / used-motorcycle
   * new-bicycle / used-bicycle
   * part
   * service
   */
  type: WishlistItemType;

  /**
   * Canonical identity for all marketplace categories.
   * Legacy records can resolve this from their category-specific ID.
   */
  itemId?: string;
  itemSlug?: string;
  itemTitle?: string;

  // --------------------------------------------------
  // Shared display information
  // --------------------------------------------------

  image?: string;
  description?: string;

  price?: number;
  currency?: "BDT";

  brand?: string;
  model?: string;
  variant?: string;

  location?: string;
  district?: string;
  city?: string;
  area?: string;

  condition?: WishlistVehicleCondition | string;
  negotiable?: boolean;

  // --------------------------------------------------
  // Legacy Car information
  // Keep these fields for existing saved records.
  // --------------------------------------------------

  carId?: string;
  carSlug?: string;
  carTitle?: string;
  carImage?: string;

  // --------------------------------------------------
  // Legacy Motorcycle information
  // --------------------------------------------------

  motorcycleId?: string;
  motorcycleSlug?: string;
  motorcycleTitle?: string;

  // --------------------------------------------------
  // Bicycle information
  // --------------------------------------------------

  bicycleId?: string;
  bicycleSlug?: string;
  bicycleTitle?: string;

  // --------------------------------------------------
  // Parts & Accessories information
  // --------------------------------------------------

  partId?: string;
  partSlug?: string;
  partTitle?: string;

  partCategory?: string;
  partNumber?: string;
  compatibleVehicleTypes?: Array<"car" | "motorcycle" | "bicycle">;

  compatibleBrands?: string[];
  compatibleModels?: string[];

  stock?: number;
  warranty?: string;

  // --------------------------------------------------
  // Automotive Services information
  // --------------------------------------------------

  serviceId?: string;
  serviceSlug?: string;
  serviceTitle?: string;

  serviceCategory?: string;
  serviceType?: string;

  providerId?: string;
  providerName?: string;

  estimatedPrice?: number;
  serviceAvailability?: string;

  // --------------------------------------------------
  // Seller / provider information
  // --------------------------------------------------

  sellerId?: string;
  sellerName?: string;
  sellerType?: string;

  // --------------------------------------------------
  // Customer ownership and timestamps
  // --------------------------------------------------

  /**
   * Optional for backward compatibility.
   * New records should always contain the authenticated customer ID.
   */
  customerId?: string | null;

  addedAt: string;
}
