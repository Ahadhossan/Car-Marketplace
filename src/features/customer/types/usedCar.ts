export type CarCondition = "excellent" | "good" | "fair";

export type SellerType = "individual" | "dealer";

export type ListingStatus = "pending" | "approved" | "rejected" | "sold";

export interface UsedCar {
  id: string;
  slug: string;

  // Basic Information
  brand: string;
  model: string;
  variant: string;
  title: string;

  // Year & Price
  manufacturingYear: number;
  registrationYear: number;
  price: number;
  negotiable: boolean;

  // Vehicle Specifications
  mileage: number;
  condition: CarCondition;
  fuel: string;
  transmission: string;
  engineCC: number;
  bodyType: string;
  exteriorColor: string;
  interiorColor: string;

  // Description & Images
  description: string;
  features: string[];
  images: string[];

  // Location
  location: string;
  address: string;

  // Seller Information
  sellerType: SellerType;
  sellerId: string;
  sellerName: string;
  sellerVerified: boolean;
  phone: string;

  // Vehicle History
  ownership: number;
  accidentHistory: boolean;
  registrationStatus: string;

  // Listing Information
  status: ListingStatus;
  createdAt: string;
}
