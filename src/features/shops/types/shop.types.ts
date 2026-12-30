export type ShopCategory =
  | "car-showroom"
  | "authorized-dealer"
  | "motorcycle-showroom"
  | "bicycle-shop"
  | "parts-shop"
  | "multi-category";

export type ShopStatus = "active" | "inactive" | "suspended";

export interface ShopLocation {
  division?: string;
  district: string;
  city?: string;
  area?: string;
  address?: string;
}

export interface ShopContact {
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  showPhone: boolean;
  showWhatsApp: boolean;
  showEmail: boolean;
}

export interface ShopSocialLinks {
  facebook?: string;
  instagram?: string;
  youtube?: string;
  tiktok?: string;
}

export interface ShopBusinessHours {
  day: string;
  open: string;
  close: string;
  closed?: boolean;
}

export interface ShopProfile {
  id: string;
  slug: string;
  businessName: string;
  description: string;
  logo?: string;
  coverImage?: string;
  gallery: string[];

  categories: ShopCategory[];
  brands: string[];
  specialties: string[];

  location: ShopLocation;
  contact: ShopContact;
  socialLinks?: ShopSocialLinks;
  businessHours?: ShopBusinessHours[];

  verified: boolean;
  status: ShopStatus;

  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShopInventoryReference {
  id: string;
  shopId: string;
  category: ShopCategory;
  itemId: string;
  itemSlug: string;
  itemType: "vehicle" | "motorcycle" | "bicycle" | "part";
  createdAt: string;
}
