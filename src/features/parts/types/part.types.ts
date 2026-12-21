export type PartVehicleType = "car" | "motorcycle" | "bicycle" | "universal";

export type PartCondition = "new" | "used" | "refurbished";

export type PartAvailability = "available" | "out-of-stock" | "discontinued";

export type PartCategory =
  | "engine-mechanical"
  | "electrical-electronics"
  | "exterior-body-parts"
  | "interior-comfort"
  | "wheels-tyres"
  | "brakes-suspension"
  | "lubricants-care"
  | "safety-accessories"
  | "body-exterior"
  | "tyres-wheels-brakes"
  | "helmets-riding-gear"
  | "lubricants-accessories"
  | "frames-forks"
  | "chains-gears-pedals"
  | "brakes-wheels"
  | "saddles-handlebars"
  | "lights-safety"
  | "repair-tools-kits"
  | "tools-workshop-equipment";

export interface PartCompatibility {
  vehicleType: PartVehicleType;
  brands?: string[];
  models?: string[];
  yearFrom?: number;
  yearTo?: number;
  engineCapacity?: string;
  notes?: string;
}

export interface PartLocation {
  district: string;
  city?: string;
  area?: string;
}

export interface PartSeller {
  sellerId: string;
  sellerType: "shop" | "authorized-dealer" | "individual";
  businessName?: string;
  verified: boolean;
}

export interface PartProduct {
  id: string;
  slug: string;
  name: string;
  description: string;

  vehicleType: PartVehicleType;
  category: PartCategory;
  subcategory?: string;

  brand: string;
  manufacturer?: string;
  sku?: string;

  price: number;
  originalPrice?: number;
  negotiable?: boolean;

  condition: PartCondition;
  availability: PartAvailability;
  stock: number;

  images: string[];

  compatibility: PartCompatibility[];

  seller: PartSeller;
  location: PartLocation;

  warranty?: {
    available: boolean;
    duration?: string;
    description?: string;
  };

  specifications?: Record<string, string>;

  featured: boolean;
  active: boolean;

  createdAt: string;
  updatedAt: string;
}

export type PartSortOption = "latest" | "price-low" | "price-high" | "popular";

export interface PartFilters {
  search: string;
  vehicleType: PartVehicleType | "all";
  category: PartCategory | "all";
  brand: string;
  minPrice: number | null;
  maxPrice: number | null;
  condition: PartCondition | "all";
  availability: PartAvailability | "all";
  district: string;
  city: string;
  area: string;
  sort: PartSortOption;
}
