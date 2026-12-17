export type ComparisonCarType = "new" | "used";

export type ComparisonMotorcycleType = "new-motorcycle" | "used-motorcycle";

export type ComparisonCategory = "car" | "motorcycle";

export type ComparisonItemType = ComparisonCarType | ComparisonMotorcycleType;

export interface ComparisonItem {
  // Category and listing type
  category?: ComparisonCategory;
  type: ComparisonItemType;

  // Car information (legacy-compatible)
  carId?: string;
  carSlug?: string;
  carTitle?: string;
  bodyType?: string;

  // Motorcycle information
  motorcycleId?: string;
  motorcycleSlug?: string;
  motorcycleTitle?: string;

  // Shared information
  carImage: string;
  brand: string;
  model: string;
  variant: string;
  price: number;
  manufacturingYear: number;
  fuel: string;
  transmission: string;
  location: string;

  // Car specifications
  engineCC?: number;

  // Motorcycle specifications
  registrationYear?: number;
  motorPowerKW?: number;
  batteryCapacityKWh?: number;
  rangeKm?: number;

  // Optional vehicle information
  mileage?: number;
  condition?: string;
  negotiable?: boolean;

  // Customer-specific comparison ownership.
  // Optional for backward compatibility with existing saved items.
  customerId?: string | null;
}
