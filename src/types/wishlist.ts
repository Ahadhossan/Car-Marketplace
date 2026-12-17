export type WishlistCarType = "new" | "used";

export type WishlistMotorcycleType = "new-motorcycle" | "used-motorcycle";

export type WishlistCategory = "car" | "motorcycle";

export type WishlistItemType = WishlistCarType | WishlistMotorcycleType;

export interface WishlistItem {
  // Category and listing type
  category?: WishlistCategory;
  type: WishlistItemType;

  // Car information (legacy-compatible)
  carId?: string;
  carSlug?: string;
  carTitle?: string;

  // Motorcycle information
  motorcycleId?: string;
  motorcycleSlug?: string;
  motorcycleTitle?: string;

  // Shared information
  carImage: string;
  price: number;
  brand: string;
  model: string;
  location: string;
  addedAt: string;

  // Customer-specific wishlist ownership.
  // Optional for backward compatibility with existing saved items.
  customerId?: string | null;
}
