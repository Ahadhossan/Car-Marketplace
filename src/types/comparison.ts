export type ComparisonCarType = "new" | "used";

export type ComparisonMotorcycleType = "new-motorcycle" | "used-motorcycle";

export type ComparisonBicycleType = "new-bicycle" | "used-bicycle";

export type ComparisonCategory =
  | "car"
  | "motorcycle"
  | "bicycle"
  | "part"
  | "service";

export type ComparisonItemType =
  | ComparisonCarType
  | ComparisonMotorcycleType
  | ComparisonBicycleType
  | "part"
  | "service";

export interface ComparisonItem {
  // Unified identity
  category?: ComparisonCategory;
  type: ComparisonItemType;

  itemId?: string;
  itemSlug?: string;
  itemTitle?: string;

  // Shared information
  image?: string;
  description?: string;

  brand?: string;
  model?: string;
  variant?: string;

  price?: number;
  currency?: "BDT";

  location?: string;
  district?: string;
  city?: string;
  area?: string;

  condition?: string;
  negotiable?: boolean;

  // Legacy Car information
  carId?: string;
  carSlug?: string;
  carTitle?: string;
  carImage?: string;

  bodyType?: string;

  // Legacy Motorcycle information
  motorcycleId?: string;
  motorcycleSlug?: string;
  motorcycleTitle?: string;

  // Bicycle information
  bicycleId?: string;
  bicycleSlug?: string;
  bicycleTitle?: string;

  bicycleType?: string;
  frameSize?: string;
  frameMaterial?: string;
  wheelSize?: string;
  gearCount?: number;
  brakeType?: string;
  suspension?: string;

  isElectric?: boolean;
  motorPowerKW?: number;
  batteryCapacityWh?: number;

  // Parts & Accessories information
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

  // Automotive Services information
  serviceId?: string;
  serviceSlug?: string;
  serviceTitle?: string;

  serviceCategory?: string;
  serviceType?: string;

  providerId?: string;
  providerName?: string;

  estimatedPrice?: number;
  serviceAvailability?: string;

  // Car specifications
  manufacturingYear?: number;
  engineCC?: number;
  fuel?: string;
  transmission?: string;

  // Motorcycle specifications
  registrationYear?: number;
  batteryCapacityKWh?: number;
  rangeKm?: number;

  // Shared vehicle specifications
  mileage?: number;

  // Customer ownership
  customerId?: string | null;
}
