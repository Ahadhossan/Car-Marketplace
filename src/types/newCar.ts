export type FuelType = "Petrol" | "Diesel" | "Hybrid" | "Electric" | "CNG";

export type CarTransmission = "Automatic" | "Manual";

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
  location: string;

  dealerId: string;
  dealerName: string;
  dealerVerified: boolean;

  status: "available" | "out-of-stock";
  createdAt: string;
}
