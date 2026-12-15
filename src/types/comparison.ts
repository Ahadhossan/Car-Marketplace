export type ComparisonCarType = "new" | "used";

export interface ComparisonItem {
  carId: string;
  carSlug: string;
  carTitle: string;
  carImage: string;
  brand: string;
  model: string;
  variant: string;
  price: number;
  manufacturingYear: number;
  fuel: string;
  transmission: string;
  engineCC: number;
  bodyType: string;
  location: string;
  type: ComparisonCarType;

  mileage?: number;
  condition?: string;
  negotiable?: boolean;

  // Customer-specific comparison ownership.
  // Optional for backward compatibility with existing saved items.
  customerId?: string | null;
}
