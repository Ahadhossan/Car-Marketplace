export type FuelType = "Petrol" | "Diesel" | "Hybrid" | "Electric" | "CNG";

export type CarTransmission = "Automatic" | "Manual";

/**
 * Bangladesh vehicle location structure.
 * Optional to maintain compatibility with existing listings.
 */
export interface NewCarLocation {
  division?: string;
  district: string;
  city?: string;
  area?: string;
}

export interface NewCar {
  id: string;
  slug: string;

  brand: string;
  model: string;
  variant: string;
  title: string;

  manufacturingYear: number;
  modelYear: number;

  price: number;
  fuel: FuelType;
  transmission: CarTransmission;
  engineCC: number;
  bodyType: string;

  exteriorColor: string;
  interiorColor: string;

  stock: number;
  warranty: string;
  description: string;
  features: string[];

  images: string[];

  // Legacy display field — kept for backward compatibility.
  location: string;

  // Structured Bangladesh location.
  locationDetails?: NewCarLocation;

  dealerId: string;
  dealerName: string;
  dealerVerified: boolean;

  status: "available" | "out-of-stock";
  createdAt: string;
}
