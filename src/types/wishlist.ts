export type WishlistCarType = "new" | "used";

export interface WishlistItem {
  carId: string;
  carSlug: string;
  carTitle: string;
  carImage: string;
  price: number;
  brand: string;
  model: string;
  location: string;
  type: WishlistCarType;
  addedAt: string;
}
