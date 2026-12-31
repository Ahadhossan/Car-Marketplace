import type { Service } from "../types/service.types";

type AdditionalServiceInput = Pick<
  Service,
  | "id"
  | "slug"
  | "providerId"
  | "providerName"
  | "providerSlug"
  | "title"
  | "description"
  | "category"
  | "vehicleTypes"
  | "supportedBrands"
  | "priceType"
  | "price"
  | "estimatedDuration"
  | "durationUnit"
  | "features"
  | "serviceAtProviderLocation"
  | "homeServiceAvailable"
  | "emergencyServiceAvailable"
  | "serviceAreas"
  | "createdAt"
> &
  Partial<Service>;

const createService = (service: AdditionalServiceInput): Service => ({
  subcategory: "",
  images: [],
  availability: "available",
  warrantyAvailable: false,
  active: true,
  listingStatus: "active",
  featured: false,
  averageRating: 4.7,
  totalReviews: 12,
  totalBookings: 30,
  ...service,
});

export const additionalServiceListings: Service[] = [
  // Vehicle Maintenance
  createService({
    id: "demo-service-001",
    slug: "complete-car-maintenance-dhaka",
    providerId: "demo-service-provider-001",
    providerName: "AutoCare Inspection Center",
    providerSlug: "autocare-inspection-center-dhaka",
    title: "Complete Car Maintenance",
    description:
      "Routine vehicle maintenance including engine oil, filters, fluids, brakes and general mechanical checks.",
    category: "vehicle-maintenance",
    subcategory: "Regular Maintenance",
    vehicleTypes: ["car"],
    supportedBrands: ["Toyota", "Honda", "Nissan", "Mitsubishi"],
    priceType: "starting-from",
    price: 3500,
    estimatedDuration: 3,
    durationUnit: "hours",
    features: [
      "Engine oil check",
      "Filter inspection",
      "Fluid level check",
      "Brake inspection",
      "General vehicle health check",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: false,
    emergencyServiceAvailable: false,
    serviceAreas: ["Uttara", "Gulshan", "Banani", "Mirpur"],
    createdAt: "2026-11-10T09:00:00.000Z",
  }),

  // Vehicle Repair
  createService({
    id: "demo-service-002",
    slug: "general-car-repair-sylhet",
    providerId: "demo-service-provider-002",
    providerName: "Sylhet Motor Check",
    providerSlug: "sylhet-motor-check",
    title: "General Car Repair",
    description:
      "General mechanical repair service for common vehicle problems, including engine, brake and suspension issues.",
    category: "vehicle-repair",
    subcategory: "General Repair",
    vehicleTypes: ["car"],
    supportedBrands: ["Toyota", "Honda", "Suzuki", "Nissan"],
    priceType: "quote-required",
    estimatedDuration: 1,
    durationUnit: "days",
    features: [
      "Mechanical problem diagnosis",
      "Brake repair",
      "Suspension repair",
      "Engine component inspection",
      "Repair estimate",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: false,
    emergencyServiceAvailable: false,
    serviceAreas: ["Zindabazar", "Ambarkhana", "Subidbazar"],
    createdAt: "2026-11-11T09:00:00.000Z",
  }),

  // Engine Diagnostics
  createService({
    id: "demo-service-003",
    slug: "computerized-engine-diagnostics",
    providerId: "demo-service-provider-003",
    providerName: "Chattogram Vehicle Inspection",
    providerSlug: "chattogram-vehicle-inspection",
    title: "Computerized Engine Diagnostics",
    description:
      "Computerized engine diagnostics to identify fault codes, sensor problems and engine management issues.",
    category: "engine-diagnostics",
    subcategory: "Computer Diagnostics",
    vehicleTypes: ["car"],
    supportedBrands: ["Toyota", "Honda", "Hyundai", "Kia"],
    priceType: "fixed",
    price: 1800,
    estimatedDuration: 60,
    durationUnit: "minutes",
    features: [
      "OBD scanning",
      "Engine fault code reading",
      "Sensor inspection",
      "Diagnostic report",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: false,
    emergencyServiceAvailable: false,
    serviceAreas: ["GEC Circle", "Agrabad", "Panchlaish"],
    createdAt: "2026-11-12T09:00:00.000Z",
  }),

  // Electrical Services
  createService({
    id: "demo-service-004",
    slug: "car-electrical-system-repair",
    providerId: "demo-service-provider-001",
    providerName: "AutoCare Inspection Center",
    providerSlug: "autocare-inspection-center-dhaka",
    title: "Car Electrical System Repair",
    description:
      "Inspection and repair of common automotive electrical and electronic system problems.",
    category: "electrical-services",
    subcategory: "Electrical Repair",
    vehicleTypes: ["car"],
    supportedBrands: ["Toyota", "Honda", "Nissan", "Mitsubishi"],
    priceType: "starting-from",
    price: 1200,
    estimatedDuration: 2,
    durationUnit: "hours",
    features: [
      "Wiring inspection",
      "Fuse and relay check",
      "Lighting system repair",
      "Electrical fault diagnosis",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: true,
    emergencyServiceAvailable: false,
    serviceAreas: ["Uttara", "Gulshan", "Banani", "Dhanmondi"],
    createdAt: "2026-11-13T09:00:00.000Z",
  }),

  // AC Services
  createService({
    id: "demo-service-005",
    slug: "car-ac-check-and-servicing",
    providerId: "demo-service-provider-002",
    providerName: "Sylhet Motor Check",
    providerSlug: "sylhet-motor-check",
    title: "Car AC Check & Servicing",
    description:
      "Car air-conditioning inspection, cooling performance assessment and routine AC servicing.",
    category: "ac-services",
    subcategory: "AC Servicing",
    vehicleTypes: ["car"],
    supportedBrands: ["Toyota", "Honda", "Suzuki", "Nissan"],
    priceType: "starting-from",
    price: 1500,
    estimatedDuration: 90,
    durationUnit: "minutes",
    features: [
      "AC cooling performance check",
      "AC filter inspection",
      "Vent inspection",
      "Leak inspection",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: false,
    emergencyServiceAvailable: false,
    serviceAreas: ["Zindabazar", "Ambarkhana", "Uposhohor"],
    createdAt: "2026-11-14T09:00:00.000Z",
  }),

  // Body & Paint
  createService({
    id: "demo-service-006",
    slug: "car-body-and-paint-repair",
    providerId: "demo-service-provider-003",
    providerName: "Chattogram Vehicle Inspection",
    providerSlug: "chattogram-vehicle-inspection",
    title: "Car Body & Paint Repair",
    description:
      "Vehicle body condition assessment and paint repair service for scratches and minor exterior damage.",
    category: "body-paint",
    subcategory: "Body Repair",
    vehicleTypes: ["car"],
    supportedBrands: ["Toyota", "Honda", "Hyundai", "Kia"],
    priceType: "quote-required",
    estimatedDuration: 2,
    durationUnit: "days",
    features: [
      "Body damage assessment",
      "Scratch repair",
      "Surface preparation",
      "Paint matching",
      "Finishing inspection",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: false,
    emergencyServiceAvailable: false,
    serviceAreas: ["GEC Circle", "Agrabad", "Khulshi"],
    createdAt: "2026-11-15T09:00:00.000Z",
  }),

  // Detailing
  createService({
    id: "demo-service-007",
    slug: "complete-car-interior-exterior-detailing",
    providerId: "demo-service-provider-001",
    providerName: "AutoCare Inspection Center",
    providerSlug: "autocare-inspection-center-dhaka",
    title: "Complete Car Interior & Exterior Detailing",
    description:
      "Detailed interior and exterior vehicle cleaning to improve appearance and maintain the vehicle's condition.",
    category: "detailing",
    subcategory: "Complete Detailing",
    vehicleTypes: ["car"],
    supportedBrands: ["Toyota", "Honda", "Nissan", "Mitsubishi"],
    priceType: "starting-from",
    price: 4500,
    estimatedDuration: 5,
    durationUnit: "hours",
    features: [
      "Interior deep cleaning",
      "Exterior detailing",
      "Dashboard cleaning",
      "Seat cleaning",
      "Paint surface care",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: true,
    emergencyServiceAvailable: false,
    serviceAreas: ["Uttara", "Gulshan", "Banani", "Dhanmondi"],
    createdAt: "2026-11-16T09:00:00.000Z",
  }),

  // Car Wash
  createService({
    id: "demo-service-008",
    slug: "premium-car-wash-sylhet",
    providerId: "demo-service-provider-002",
    providerName: "Sylhet Motor Check",
    providerSlug: "sylhet-motor-check",
    title: "Premium Car Wash",
    description:
      "Exterior and interior car wash service with careful cleaning of vehicle surfaces and interior areas.",
    category: "car-wash",
    subcategory: "Premium Wash",
    vehicleTypes: ["car"],
    supportedBrands: ["Toyota", "Honda", "Suzuki", "Nissan"],
    priceType: "fixed",
    price: 800,
    estimatedDuration: 60,
    durationUnit: "minutes",
    features: [
      "Exterior foam wash",
      "Wheel cleaning",
      "Interior vacuum",
      "Dashboard cleaning",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: false,
    emergencyServiceAvailable: false,
    serviceAreas: ["Zindabazar", "Ambarkhana", "Subidbazar"],
    createdAt: "2026-11-17T09:00:00.000Z",
  }),

  // Tyre & Wheel
  createService({
    id: "demo-service-009",
    slug: "tyre-wheel-check-and-balancing",
    providerId: "demo-service-provider-004",
    providerName: "Rajshahi Auto Diagnostic",
    providerSlug: "rajshahi-auto-diagnostic",
    title: "Tyre & Wheel Check and Balancing",
    description:
      "Tyre condition inspection and wheel balancing service to support stable and comfortable driving.",
    category: "tyre-wheel-services",
    subcategory: "Wheel Balancing",
    vehicleTypes: ["car"],
    supportedBrands: ["Toyota", "Honda", "Suzuki", "Mitsubishi"],
    priceType: "starting-from",
    price: 1000,
    estimatedDuration: 60,
    durationUnit: "minutes",
    features: [
      "Tyre condition inspection",
      "Wheel balancing",
      "Tyre pressure check",
      "Wheel condition assessment",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: false,
    emergencyServiceAvailable: false,
    serviceAreas: ["Shaheb Bazar", "Uposhohor", "Kazla"],
    createdAt: "2026-11-18T09:00:00.000Z",
  }),

  // Battery Services
  createService({
    id: "demo-service-010",
    slug: "car-battery-testing-and-replacement",
    providerId: "demo-service-provider-003",
    providerName: "Chattogram Vehicle Inspection",
    providerSlug: "chattogram-vehicle-inspection",
    title: "Car Battery Testing & Replacement",
    description:
      "Battery health testing and replacement assistance for common car battery problems.",
    category: "battery-services",
    subcategory: "Battery Testing",
    vehicleTypes: ["car"],
    supportedBrands: ["Toyota", "Honda", "Hyundai", "Nissan"],
    priceType: "starting-from",
    price: 500,
    estimatedDuration: 45,
    durationUnit: "minutes",
    features: [
      "Battery health test",
      "Charging system check",
      "Terminal inspection",
      "Replacement assistance",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: true,
    emergencyServiceAvailable: true,
    serviceAreas: ["GEC Circle", "Agrabad", "Panchlaish", "Khulshi"],
    createdAt: "2026-11-19T09:00:00.000Z",
  }),

  // Glass Services
  createService({
    id: "demo-service-011",
    slug: "car-glass-inspection-and-repair",
    providerId: "demo-service-provider-004",
    providerName: "Rajshahi Auto Diagnostic",
    providerSlug: "rajshahi-auto-diagnostic",
    title: "Car Glass Inspection & Repair",
    description:
      "Inspection of vehicle glass and assessment of minor cracks, chips and window-related issues.",
    category: "glass-services",
    subcategory: "Glass Repair",
    vehicleTypes: ["car"],
    supportedBrands: ["Toyota", "Honda", "Suzuki", "Mitsubishi"],
    priceType: "quote-required",
    estimatedDuration: 2,
    durationUnit: "hours",
    features: [
      "Windshield inspection",
      "Window glass inspection",
      "Chip assessment",
      "Glass replacement estimate",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: true,
    emergencyServiceAvailable: false,
    serviceAreas: ["Shaheb Bazar", "Uposhohor", "Laxmipur"],
    createdAt: "2026-11-20T09:00:00.000Z",
  }),

  // Accessories Installation
  createService({
    id: "demo-service-012",
    slug: "car-accessories-installation",
    providerId: "demo-service-provider-001",
    providerName: "AutoCare Inspection Center",
    providerSlug: "autocare-inspection-center-dhaka",
    title: "Car Accessories Installation",
    description:
      "Professional installation of selected vehicle accessories and compatible electronic equipment.",
    category: "accessories-installation",
    subcategory: "Accessories Fitting",
    vehicleTypes: ["car"],
    supportedBrands: ["Toyota", "Honda", "Nissan", "Mitsubishi"],
    priceType: "starting-from",
    price: 1000,
    estimatedDuration: 90,
    durationUnit: "minutes",
    features: [
      "Accessory compatibility check",
      "Installation assessment",
      "Fitting and setup",
      "Functionality check",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: false,
    emergencyServiceAvailable: false,
    serviceAreas: ["Uttara", "Gulshan", "Banani", "Mirpur"],
    createdAt: "2026-11-21T09:00:00.000Z",
  }),

  // Motorcycle Services
  createService({
    id: "demo-service-013",
    slug: "complete-motorcycle-servicing-sylhet",
    providerId: "demo-service-provider-002",
    providerName: "Sylhet Motor Check",
    providerSlug: "sylhet-motor-check",
    title: "Complete Motorcycle Servicing",
    description:
      "Routine motorcycle servicing covering engine oil, brakes, chain, tyres and important mechanical components.",
    category: "motorcycle-services",
    subcategory: "Regular Motorcycle Service",
    vehicleTypes: ["motorcycle"],
    supportedBrands: ["Yamaha", "Honda", "Suzuki", "Bajaj", "TVS"],
    priceType: "starting-from",
    price: 1200,
    estimatedDuration: 2,
    durationUnit: "hours",
    features: [
      "Engine oil check",
      "Brake inspection",
      "Chain adjustment",
      "Tyre inspection",
      "General mechanical check",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: false,
    emergencyServiceAvailable: false,
    serviceAreas: ["Zindabazar", "Ambarkhana", "Subidbazar"],
    createdAt: "2026-11-22T09:00:00.000Z",
  }),

  // Bicycle Services
  createService({
    id: "demo-service-014",
    slug: "complete-bicycle-servicing-dhaka",
    providerId: "demo-service-provider-005",
    providerName: "Dhaka Bicycle Inspection Hub",
    providerSlug: "dhaka-bicycle-inspection-hub",
    title: "Complete Bicycle Servicing",
    description:
      "Complete bicycle maintenance including brake adjustment, gear tuning, chain care and wheel inspection.",
    category: "bicycle-services",
    subcategory: "Complete Bicycle Service",
    vehicleTypes: ["bicycle"],
    supportedBrands: ["Giant", "Trek", "Trinx", "Phoenix", "Polygon"],
    priceType: "starting-from",
    price: 700,
    estimatedDuration: 90,
    durationUnit: "minutes",
    features: [
      "Brake adjustment",
      "Gear tuning",
      "Chain cleaning and lubrication",
      "Wheel inspection",
      "General safety check",
    ],
    serviceAtProviderLocation: true,
    homeServiceAvailable: true,
    emergencyServiceAvailable: false,
    serviceAreas: ["Dhanmondi", "Mohammadpur", "Lalmatia", "Shyamoli"],
    createdAt: "2026-11-23T09:00:00.000Z",
  }),
];

export default additionalServiceListings;
