export type ServiceCategory =
  | "vehicle-maintenance"
  | "vehicle-repair"
  | "engine-diagnostics"
  | "electrical-services"
  | "ac-services"
  | "body-paint"
  | "detailing"
  | "car-wash"
  | "tyre-wheel-services"
  | "battery-services"
  | "glass-services"
  | "roadside-assistance"
  | "vehicle-inspection"
  | "accessories-installation"
  | "motorcycle-services"
  | "bicycle-services"
  | "other";

export type ServiceVehicleType = "car" | "motorcycle" | "bicycle" | "all";

export type ServiceProviderType =
  | "service-center"
  | "workshop"
  | "authorized-center"
  | "individual-technician"
  | "mobile-service-provider";

export type ServiceProviderStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export type ServiceListingStatus = "active" | "inactive" | "suspended";

export type ServicePriceType =
  | "fixed"
  | "starting-from"
  | "negotiable"
  | "quote-required";

export type ServiceAvailability =
  | "available"
  | "busy"
  | "temporarily-unavailable";

export type ServiceBookingStatus =
  | "pending"
  | "confirmed"
  | "accepted"
  | "in-progress"
  | "completed"
  | "cancelled"
  | "rejected";

export type ServicePaymentStatus =
  | "unpaid"
  | "partially-paid"
  | "paid"
  | "refunded";

export interface ServiceLocation {
  division?: string;
  district: string;
  city?: string;
  area?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
}

export interface ServiceContactPrivacy {
  showPhone: boolean;
  showWhatsApp: boolean;
  showEmail: boolean;
}

export interface ServiceSocialLinks {
  facebook?: string;
  instagram?: string;
  youtube?: string;
  website?: string;
}

export interface ServiceBusinessHour {
  day:
    | "Saturday"
    | "Sunday"
    | "Monday"
    | "Tuesday"
    | "Wednesday"
    | "Thursday"
    | "Friday";
  open: string;
  close: string;
  closed?: boolean;
}

export interface ServiceProvider {
  id: string;
  slug: string;

  businessName: string;
  providerType: ServiceProviderType;

  ownerId: string;

  description: string;
  logo?: string;
  coverImage?: string;
  gallery: string[];

  phone: string;
  whatsapp?: string;
  email?: string;

  contactPrivacy: ServiceContactPrivacy;

  location: ServiceLocation;

  businessHours?: ServiceBusinessHour[];
  socialLinks?: ServiceSocialLinks;

  specialties: string[];
  supportedVehicleTypes: ServiceVehicleType[];
  supportedBrands: string[];

  verified: boolean;
  verificationStatus: ServiceProviderStatus;
  status: ServiceListingStatus;

  averageRating?: number;
  totalReviews?: number;
  totalCompletedServices?: number;

  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  slug: string;

  providerId: string;
  providerName: string;
  providerSlug: string;

  title: string;
  description: string;

  category: ServiceCategory;
  subcategory?: string;

  vehicleTypes: ServiceVehicleType[];
  supportedBrands: string[];
  supportedModels?: string[];

  priceType: ServicePriceType;
  price?: number;
  originalPrice?: number;
  negotiable?: boolean;

  estimatedDuration?: number;
  durationUnit?: "minutes" | "hours" | "days";

  images: string[];
  features: string[];
  includedItems?: string[];
  excludedItems?: string[];

  availability: ServiceAvailability;

  serviceAtProviderLocation: boolean;
  homeServiceAvailable: boolean;
  emergencyServiceAvailable: boolean;

  serviceLocation?: ServiceLocation;
  serviceAreas?: string[];

  warrantyAvailable?: boolean;
  warrantyDuration?: string;
  warrantyDescription?: string;

  active: boolean;
  listingStatus: ServiceListingStatus;

  featured: boolean;

  averageRating?: number;
  totalReviews?: number;
  totalBookings?: number;

  createdAt: string;
  updatedAt?: string;
}

export interface ServiceFilters {
  search: string;

  category: ServiceCategory | "all";
  vehicleType: ServiceVehicleType | "all";

  brand: string;

  minPrice: number | null;
  maxPrice: number | null;

  district: string;
  city: string;
  area: string;

  providerType: ServiceProviderType | "all";

  verifiedOnly: boolean;
  homeServiceOnly: boolean;
  emergencyServiceOnly: boolean;

  availability: ServiceAvailability | "all";

  sort: "latest" | "price-low" | "price-high" | "rating" | "popular";
}

export interface ServiceBooking {
  id: string;
  reference: string;

  serviceId: string;
  serviceTitle: string;

  providerId: string;
  providerName: string;

  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;

  vehicleType: ServiceVehicleType;
  vehicleBrand?: string;
  vehicleModel?: string;
  vehicleYear?: number;
  vehicleRegistrationNumber?: string;

  bookingDate: string;
  preferredTime: string;

  serviceLocationType: "provider-location" | "home-service";
  serviceLocation: ServiceLocation;

  customerNote?: string;
  providerNote?: string;

  estimatedPrice?: number;
  finalPrice?: number;

  status: ServiceBookingStatus;
  paymentStatus: ServicePaymentStatus;

  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  cancelledAt?: string;
}

export interface ServiceReview {
  id: string;

  serviceId: string;
  providerId: string;

  customerId: string;
  customerName: string;

  rating: number;
  comment?: string;

  images?: string[];

  verifiedBooking: boolean;

  createdAt: string;
  updatedAt?: string;
}

export interface ServiceSortOption {
  value: "latest" | "price-low" | "price-high" | "rating" | "popular";
  label: string;
}
