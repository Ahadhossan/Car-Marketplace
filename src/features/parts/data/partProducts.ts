import type {
  PartCategory,
  PartProduct,
  PartVehicleType,
} from "../types/part.types";

interface DemoPartInput {
  slug: string;
  name: string;
  description: string;
  vehicleType: PartVehicleType;
  category: PartCategory;
  subcategory: string;
  brand: string;
  price: number;
  originalPrice?: number;
  condition?: "new" | "used" | "refurbished";
  stock?: number;
  district?: string;
  area?: string;
  sellerName: string;
  sellerId: string;
  verified?: boolean;
  compatibilityNote?: string;
  featured?: boolean;
  warranty?: string;
  specifications: Record<string, string>;
}

const createDemoPart = (item: DemoPartInput, index: number): PartProduct => {
  const createdAt = new Date(
    Date.UTC(2026, 11, 20 - (index % 15), 10 + (index % 10)),
  ).toISOString();

  return {
    id: `demo-part-${String(index + 1).padStart(3, "0")}`,
    slug: item.slug,
    name: item.name,
    description: item.description,
    vehicleType: item.vehicleType,
    category: item.category,
    subcategory: item.subcategory,
    brand: item.brand,
    manufacturer: item.brand,
    sku: `AN-PART-${String(index + 1).padStart(4, "0")}`,
    price: item.price,
    originalPrice: item.originalPrice,
    negotiable: false,
    condition: item.condition ?? "new",
    availability: "available",
    stock: item.stock ?? 10,
    images: [],
    compatibility: [
      {
        vehicleType: item.vehicleType,
        notes:
          item.compatibilityNote ??
          "Please confirm model and fitment before purchase.",
      },
    ],
    seller: {
      sellerId: item.sellerId,
      sellerType: "shop",
      businessName: item.sellerName,
      verified: item.verified ?? true,
    },
    location: {
      district: item.district ?? "Dhaka",
      city: item.district ?? "Dhaka",
      area: item.area ?? "Tejgaon",
    },
    warranty: item.warranty
      ? {
          available: true,
          duration: item.warranty,
          description: "Demo warranty information. Confirm with seller.",
        }
      : { available: false },
    specifications: item.specifications,
    featured: item.featured ?? false,
    active: true,
    createdAt,
    updatedAt: createdAt,
  };
};

// --------------------------------------------------
// EXISTING CAR PRODUCTS
// --------------------------------------------------

const existingCarPartProducts: PartProduct[] = [
  {
    id: "car-part-001",
    slug: "toyota-corolla-oil-filter",
    name: "Toyota Corolla Engine Oil Filter",
    description:
      "Engine oil filtration component designed for compatible Toyota Corolla models. Suitable for routine engine maintenance.",
    vehicleType: "car",
    category: "engine-mechanical",
    subcategory: "Oil Filters",
    brand: "Toyota",
    manufacturer: "Toyota",
    sku: "TYT-OIL-001",
    price: 850,
    originalPrice: 1000,
    negotiable: false,
    condition: "new",
    availability: "available",
    stock: 25,
    images: ["/images/parts/car/oil-filter.webp"],
    compatibility: [
      {
        vehicleType: "car",
        brands: ["Toyota"],
        models: ["Corolla", "Axio", "Allion"],
        yearFrom: 2010,
        yearTo: 2024,
      },
    ],
    seller: {
      sellerId: "shop-demo-001",
      sellerType: "shop",
      businessName: "Auto Parts Center",
      verified: true,
    },
    location: {
      district: "Dhaka",
      city: "Dhaka",
      area: "Tejgaon",
    },
    warranty: {
      available: true,
      duration: "7 Days",
      description: "Replacement warranty for manufacturing defects.",
    },
    specifications: {
      type: "Engine Oil Filter",
      material: "Metal and Filter Paper",
      condition: "Brand New",
    },
    featured: true,
    active: true,
    createdAt: "2026-12-18T10:00:00.000Z",
    updatedAt: "2026-12-18T10:00:00.000Z",
  },
  {
    id: "car-part-002",
    slug: "car-led-headlight-pair",
    name: "Universal LED Headlight Pair",
    description:
      "LED headlight pair for compatible vehicles. Check connector type and fitting before purchase.",
    vehicleType: "universal",
    category: "electrical-electronics",
    subcategory: "Headlights",
    brand: "Philips",
    manufacturer: "Philips",
    sku: "LED-HL-002",
    price: 3200,
    originalPrice: 3800,
    negotiable: false,
    condition: "new",
    availability: "available",
    stock: 12,
    images: ["/images/parts/car/led-headlight.webp"],
    compatibility: [
      {
        vehicleType: "car",
        notes:
          "Universal fitment is not guaranteed. Verify bulb and connector type.",
      },
    ],
    seller: {
      sellerId: "shop-demo-002",
      sellerType: "shop",
      businessName: "Dhaka Auto Lighting",
      verified: true,
    },
    location: {
      district: "Dhaka",
      city: "Dhaka",
      area: "Nawabpur",
    },
    warranty: {
      available: true,
      duration: "6 Months",
    },
    specifications: {
      technology: "LED",
      quantity: "2 Pieces",
      color: "White",
    },
    featured: true,
    active: true,
    createdAt: "2026-12-17T09:30:00.000Z",
    updatedAt: "2026-12-17T09:30:00.000Z",
  },
  {
    id: "car-part-003",
    slug: "toyota-corolla-brake-pad",
    name: "Toyota Corolla Front Brake Pad Set",
    description:
      "Front brake pad set for compatible Toyota Corolla vehicles. Professional installation recommended.",
    vehicleType: "car",
    category: "brakes-suspension",
    subcategory: "Brake Pads",
    brand: "Toyota",
    manufacturer: "Toyota",
    sku: "TYT-BRK-003",
    price: 2800,
    originalPrice: 3200,
    negotiable: false,
    condition: "new",
    availability: "available",
    stock: 18,
    images: ["/images/parts/car/brake-pad.webp"],
    compatibility: [
      {
        vehicleType: "car",
        brands: ["Toyota"],
        models: ["Corolla", "Axio"],
        yearFrom: 2012,
        yearTo: 2023,
      },
    ],
    seller: {
      sellerId: "shop-demo-001",
      sellerType: "shop",
      businessName: "Auto Parts Center",
      verified: true,
    },
    location: {
      district: "Dhaka",
      city: "Dhaka",
      area: "Mirpur",
    },
    warranty: {
      available: true,
      duration: "30 Days",
    },
    specifications: {
      position: "Front",
      quantity: "1 Set",
      material: "Ceramic",
    },
    featured: true,
    active: true,
    createdAt: "2026-12-16T11:00:00.000Z",
    updatedAt: "2026-12-16T11:00:00.000Z",
  },
  {
    id: "car-part-004",
    slug: "car-all-weather-floor-mat",
    name: "Universal All-Weather Car Floor Mat",
    description:
      "Easy-to-clean all-weather floor mats designed to protect vehicle interiors from dust, mud and water.",
    vehicleType: "universal",
    category: "interior-comfort",
    subcategory: "Floor Mats",
    brand: "AutoGuard",
    sku: "AG-MAT-004",
    price: 1800,
    originalPrice: 2200,
    negotiable: false,
    condition: "new",
    availability: "available",
    stock: 30,
    images: ["/images/parts/car/floor-mat.webp"],
    compatibility: [
      {
        vehicleType: "car",
        notes: "Universal size. Confirm dimensions before ordering.",
      },
    ],
    seller: {
      sellerId: "shop-demo-003",
      sellerType: "shop",
      businessName: "Car Accessories BD",
      verified: false,
    },
    location: {
      district: "Chattogram",
      city: "Chattogram",
      area: "GEC Circle",
    },
    specifications: {
      material: "Rubber",
      quantity: "4 Pieces",
      color: "Black",
    },
    featured: false,
    active: true,
    createdAt: "2026-12-15T08:00:00.000Z",
    updatedAt: "2026-12-15T08:00:00.000Z",
  },
  {
    id: "car-part-005",
    slug: "car-wiper-blade-pair",
    name: "Universal Windshield Wiper Blade Pair",
    description:
      "Replacement windshield wiper blades for compatible vehicles. Confirm blade length before purchasing.",
    vehicleType: "universal",
    category: "exterior-body-parts",
    subcategory: "Wiper Blades",
    brand: "Bosch",
    manufacturer: "Bosch",
    sku: "BSH-WPR-005",
    price: 1250,
    negotiable: false,
    condition: "new",
    availability: "available",
    stock: 20,
    images: ["/images/parts/car/wiper-blade.webp"],
    compatibility: [
      {
        vehicleType: "car",
        notes: "Check driver and passenger side blade lengths.",
      },
    ],
    seller: {
      sellerId: "shop-demo-002",
      sellerType: "shop",
      businessName: "Dhaka Auto Lighting",
      verified: true,
    },
    location: {
      district: "Dhaka",
      city: "Dhaka",
      area: "Uttara",
    },
    specifications: {
      quantity: "2 Pieces",
      material: "Rubber",
      fitting: "Vehicle Specific Adapter",
    },
    featured: false,
    active: true,
    createdAt: "2026-12-14T12:00:00.000Z",
    updatedAt: "2026-12-14T12:00:00.000Z",
  },
  {
    id: "car-part-006",
    slug: "car-engine-air-filter",
    name: "Car Engine Air Filter",
    description:
      "Replacement engine air filter for compatible vehicles. Helps filter dust and particles from incoming engine air.",
    vehicleType: "car",
    category: "engine-mechanical",
    subcategory: "Air Filters",
    brand: "Denso",
    manufacturer: "Denso",
    sku: "DNS-AIR-006",
    price: 1100,
    originalPrice: 1350,
    negotiable: false,
    condition: "new",
    availability: "available",
    stock: 15,
    images: ["/images/parts/car/air-filter.webp"],
    compatibility: [
      {
        vehicleType: "car",
        brands: ["Toyota"],
        models: ["Corolla", "Premio", "Allion"],
        yearFrom: 2010,
        yearTo: 2022,
      },
    ],
    seller: {
      sellerId: "shop-demo-001",
      sellerType: "shop",
      businessName: "Auto Parts Center",
      verified: true,
    },
    location: {
      district: "Dhaka",
      city: "Dhaka",
      area: "Tejgaon",
    },
    specifications: {
      type: "Engine Air Filter",
      material: "Pleated Filter Media",
    },
    featured: false,
    active: true,
    createdAt: "2026-12-13T10:00:00.000Z",
    updatedAt: "2026-12-13T10:00:00.000Z",
  },
  {
    id: "car-part-007",
    slug: "car-alloy-wheel-set",
    name: "Universal Alloy Wheel Set",
    description:
      "Alloy wheel set for vehicles with matching size, bolt pattern, offset and load rating. Verify fitment before purchase.",
    vehicleType: "universal",
    category: "wheels-tyres",
    subcategory: "Alloy Wheels",
    brand: "Enkei",
    manufacturer: "Enkei",
    sku: "ENK-WHL-007",
    price: 42000,
    negotiable: true,
    condition: "new",
    availability: "available",
    stock: 4,
    images: ["/images/parts/car/alloy-wheel.webp"],
    compatibility: [
      {
        vehicleType: "car",
        notes: "Check rim diameter, width, PCD, offset and center bore.",
      },
    ],
    seller: {
      sellerId: "shop-demo-004",
      sellerType: "shop",
      businessName: "Wheel House BD",
      verified: true,
    },
    location: {
      district: "Dhaka",
      city: "Dhaka",
      area: "Mohammadpur",
    },
    warranty: {
      available: true,
      duration: "1 Year",
    },
    specifications: {
      type: "Alloy Wheel",
      quantity: "4 Pieces",
      finish: "Matte Black",
    },
    featured: true,
    active: true,
    createdAt: "2026-12-12T09:00:00.000Z",
    updatedAt: "2026-12-12T09:00:00.000Z",
  },
  {
    id: "car-part-008",
    slug: "car-engine-oil-5w30",
    name: "Fully Synthetic Engine Oil 5W-30",
    description:
      "Fully synthetic engine oil for vehicles requiring the specified 5W-30 grade. Always follow the vehicle manufacturer's recommendation.",
    vehicleType: "universal",
    category: "lubricants-care",
    subcategory: "Engine Oil",
    brand: "Mobil",
    manufacturer: "Mobil",
    sku: "MOB-OIL-008",
    price: 3800,
    originalPrice: 4200,
    negotiable: false,
    condition: "new",
    availability: "available",
    stock: 10,
    images: ["/images/parts/car/engine-oil.webp"],
    compatibility: [
      {
        vehicleType: "car",
        notes: "Confirm oil grade and manufacturer specification before use.",
      },
    ],
    seller: {
      sellerId: "shop-demo-005",
      sellerType: "shop",
      businessName: "Lubricants Point",
      verified: true,
    },
    location: {
      district: "Chattogram",
      city: "Chattogram",
      area: "Agrabad",
    },
    warranty: {
      available: true,
      duration: "Manufacturer Policy",
    },
    specifications: {
      grade: "5W-30",
      type: "Fully Synthetic",
      package: "4 Litres",
    },
    featured: false,
    active: true,
    createdAt: "2026-12-11T10:00:00.000Z",
    updatedAt: "2026-12-11T10:00:00.000Z",
  },
];

// --------------------------------------------------
// ADDITIONAL DEMO PRODUCTS
// --------------------------------------------------

const additionalDemoInputs: DemoPartInput[] = [
  // CAR — Safety & Accessories
  {
    slug: "car-dash-camera-full-hd",
    name: "Full HD Car Dash Camera",
    description:
      "Full HD dashboard camera for recording journeys and providing additional driving evidence.",
    vehicleType: "universal",
    category: "safety-accessories",
    subcategory: "Dash Cameras",
    brand: "70mai",
    price: 6500,
    originalPrice: 7200,
    sellerName: "Car Accessories BD",
    sellerId: "shop-demo-003",
    district: "Chattogram",
    area: "GEC Circle",
    warranty: "6 Months",
    specifications: {
      resolution: "Full HD",
      connectivity: "Wi-Fi",
      installation: "Dashboard Mount",
    },
  },

  // MOTORCYCLE — Engine & Mechanical
  {
    slug: "motorcycle-engine-oil-filter",
    name: "Motorcycle Engine Oil Filter",
    description: "Replacement oil filter for compatible commuter motorcycles.",
    vehicleType: "motorcycle",
    category: "engine-mechanical",
    subcategory: "Oil Filters",
    brand: "Yamaha",
    price: 450,
    sellerName: "Bike Parts House",
    sellerId: "bike-shop-001",
    specifications: {
      type: "Oil Filter",
      material: "Metal",
      fitment: "Model Specific",
    },
  },
  {
    slug: "motorcycle-chain-sprocket-kit",
    name: "Motorcycle Chain & Sprocket Kit",
    description:
      "Replacement chain and sprocket kit for compatible motorcycles.",
    vehicleType: "motorcycle",
    category: "engine-mechanical",
    subcategory: "Chain & Sprocket",
    brand: "DID",
    price: 3200,
    originalPrice: 3500,
    sellerName: "Bike Parts House",
    sellerId: "bike-shop-001",
    specifications: {
      type: "Drive Chain Kit",
      quantity: "Complete Set",
      material: "Alloy Steel",
    },
  },

  // MOTORCYCLE — Body & Exterior
  {
    slug: "motorcycle-side-mirror-pair",
    name: "Motorcycle Side Mirror Pair",
    description:
      "Replacement pair of motorcycle rear-view mirrors with adjustable mounting.",
    vehicleType: "motorcycle",
    category: "body-exterior",
    subcategory: "Side Mirrors",
    brand: "Racing Boy",
    price: 950,
    sellerName: "Moto Accessories BD",
    sellerId: "bike-shop-002",
    specifications: {
      quantity: "2 Pieces",
      material: "Metal & ABS",
      color: "Black",
    },
  },
  {
    slug: "motorcycle-front-fender",
    name: "Motorcycle Front Fender",
    description: "Replacement front mudguard for compatible motorcycle models.",
    vehicleType: "motorcycle",
    category: "body-exterior",
    subcategory: "Fenders",
    brand: "Yamaha",
    price: 1450,
    sellerName: "Bike Parts House",
    sellerId: "bike-shop-001",
    specifications: {
      position: "Front",
      material: "ABS Plastic",
      color: "Black",
    },
  },

  // MOTORCYCLE — Tyres, Wheels & Brakes
  {
    slug: "motorcycle-tubeless-tyre",
    name: "Motorcycle Tubeless Tyre",
    description:
      "Tubeless motorcycle tyre. Confirm tyre dimensions before ordering.",
    vehicleType: "motorcycle",
    category: "tyres-wheels-brakes",
    subcategory: "Tyres",
    brand: "CEAT",
    price: 2800,
    sellerName: "Tyre World BD",
    sellerId: "bike-shop-003",
    warranty: "Manufacturer Policy",
    specifications: {
      type: "Tubeless",
      position: "Rear",
      size: "Model Specific",
    },
  },
  {
    slug: "motorcycle-disc-brake-pad",
    name: "Motorcycle Disc Brake Pad",
    description:
      "Replacement disc brake pad for compatible motorcycle braking systems.",
    vehicleType: "motorcycle",
    category: "tyres-wheels-brakes",
    subcategory: "Brake Pads",
    brand: "Endurance",
    price: 750,
    sellerName: "Moto Accessories BD",
    sellerId: "bike-shop-002",
    specifications: {
      position: "Front",
      material: "Friction Composite",
      quantity: "1 Set",
    },
  },

  // MOTORCYCLE — Helmets & Riding Gear
  {
    slug: "motorcycle-full-face-helmet",
    name: "Full Face Riding Helmet",
    description:
      "Full face motorcycle helmet with comfortable inner padding and secure fastening.",
    vehicleType: "motorcycle",
    category: "helmets-riding-gear",
    subcategory: "Helmets",
    brand: "Studds",
    price: 4200,
    originalPrice: 4600,
    sellerName: "Rider Zone",
    sellerId: "bike-shop-004",
    warranty: "Manufacturer Policy",
    specifications: {
      type: "Full Face",
      visor: "Clear",
      size: "Multiple Sizes",
    },
  },
  {
    slug: "motorcycle-riding-gloves",
    name: "Motorcycle Riding Gloves",
    description: "Comfortable riding gloves with reinforced palm protection.",
    vehicleType: "motorcycle",
    category: "helmets-riding-gear",
    subcategory: "Riding Gloves",
    brand: "Rynox",
    price: 1800,
    sellerName: "Rider Zone",
    sellerId: "bike-shop-004",
    specifications: {
      material: "Textile",
      protection: "Palm Reinforcement",
      type: "Full Finger",
    },
  },

  // MOTORCYCLE — Electrical & Electronics
  {
    slug: "motorcycle-led-headlight",
    name: "Motorcycle LED Headlight",
    description:
      "LED headlight replacement for compatible motorcycle headlight assemblies.",
    vehicleType: "motorcycle",
    category: "electrical-electronics",
    subcategory: "LED Headlights",
    brand: "Philips",
    price: 1900,
    sellerName: "Moto Accessories BD",
    sellerId: "bike-shop-002",
    warranty: "3 Months",
    specifications: {
      technology: "LED",
      color: "White",
      fitting: "Check Connector",
    },
  },
  {
    slug: "motorcycle-battery-12v",
    name: "Motorcycle Battery 12V",
    description:
      "12V replacement motorcycle battery. Verify dimensions and terminal configuration.",
    vehicleType: "motorcycle",
    category: "electrical-electronics",
    subcategory: "Batteries",
    brand: "GS",
    price: 2200,
    sellerName: "Bike Parts House",
    sellerId: "bike-shop-001",
    warranty: "6 Months",
    specifications: {
      voltage: "12V",
      type: "Motorcycle Battery",
      capacity: "Model Specific",
    },
  },

  // MOTORCYCLE — Lubricants & Accessories
  {
    slug: "motorcycle-engine-oil-10w40",
    name: "Motorcycle Engine Oil 10W-40",
    description:
      "Motorcycle engine oil for engines requiring the specified 10W-40 grade.",
    vehicleType: "motorcycle",
    category: "lubricants-accessories",
    subcategory: "Engine Oil",
    brand: "Motul",
    price: 1250,
    sellerName: "Lubricants Point",
    sellerId: "shop-demo-005",
    district: "Chattogram",
    area: "Agrabad",
    specifications: {
      grade: "10W-40",
      package: "1 Litre",
      type: "Motorcycle Engine Oil",
    },
  },
  {
    slug: "motorcycle-chain-lubricant",
    name: "Motorcycle Chain Lubricant",
    description:
      "Chain lubricant designed to help maintain motorcycle drive chains.",
    vehicleType: "motorcycle",
    category: "lubricants-accessories",
    subcategory: "Chain Care",
    brand: "Motul",
    price: 850,
    sellerName: "Lubricants Point",
    sellerId: "shop-demo-005",
    specifications: {
      type: "Chain Lubricant",
      package: "400 ml",
      application: "Motorcycle Chain",
    },
  },

  // BICYCLE — Frames & Forks
  {
    slug: "bicycle-alloy-frame",
    name: "Aluminium Bicycle Frame",
    description:
      "Lightweight aluminium bicycle frame for compatible bicycle builds.",
    vehicleType: "bicycle",
    category: "frames-forks",
    subcategory: "Frames",
    brand: "Trinx",
    price: 7500,
    sellerName: "Cycle World",
    sellerId: "cycle-shop-001",
    specifications: {
      material: "Aluminium Alloy",
      wheelSize: "29 Inch",
      type: "Mountain Bike",
    },
  },
  {
    slug: "bicycle-suspension-fork",
    name: "Bicycle Suspension Fork",
    description: "Front suspension fork for compatible mountain bicycles.",
    vehicleType: "bicycle",
    category: "frames-forks",
    subcategory: "Forks",
    brand: "SR Suntour",
    price: 6200,
    sellerName: "Cycle World",
    sellerId: "cycle-shop-001",
    specifications: {
      position: "Front",
      type: "Suspension",
      wheelSize: "29 Inch",
    },
  },

  // BICYCLE — Chains, Gears & Pedals
  {
    slug: "bicycle-gear-shifter-set",
    name: "Bicycle Gear Shifter Set",
    description: "Gear shifter set for compatible multi-speed bicycles.",
    vehicleType: "bicycle",
    category: "chains-gears-pedals",
    subcategory: "Gear Shifters",
    brand: "Shimano",
    price: 2400,
    sellerName: "Cycle World",
    sellerId: "cycle-shop-001",
    specifications: {
      type: "Gear Shifter",
      speed: "21 Speed Compatible",
    },
  },
  {
    slug: "bicycle-pedal-pair",
    name: "Bicycle Pedal Pair",
    description: "Durable replacement pedals for compatible bicycles.",
    vehicleType: "bicycle",
    category: "chains-gears-pedals",
    subcategory: "Pedals",
    brand: "Wellgo",
    price: 950,
    sellerName: "Cycle Accessories BD",
    sellerId: "cycle-shop-002",
    specifications: {
      quantity: "2 Pieces",
      material: "Alloy",
      type: "Platform Pedals",
    },
  },

  // BICYCLE — Brakes & Wheels
  {
    slug: "bicycle-disc-brake-set",
    name: "Bicycle Disc Brake Set",
    description: "Disc brake set for bicycles with compatible mounting points.",
    vehicleType: "bicycle",
    category: "brakes-wheels",
    subcategory: "Disc Brakes",
    brand: "Shimano",
    price: 3500,
    sellerName: "Cycle World",
    sellerId: "cycle-shop-001",
    specifications: {
      type: "Disc Brake",
      quantity: "Complete Set",
      compatibility: "Check Mounting",
    },
  },
  {
    slug: "bicycle-alloy-wheel",
    name: "Bicycle Alloy Wheel",
    description:
      "Replacement alloy bicycle wheel. Confirm wheel size and axle compatibility.",
    vehicleType: "bicycle",
    category: "brakes-wheels",
    subcategory: "Wheels",
    brand: "Alexrims",
    price: 2800,
    sellerName: "Cycle Accessories BD",
    sellerId: "cycle-shop-002",
    specifications: {
      material: "Alloy",
      wheelSize: "29 Inch",
      type: "Rim",
    },
  },

  // BICYCLE — Saddles & Handlebars
  {
    slug: "bicycle-comfort-saddle",
    name: "Bicycle Comfort Saddle",
    description: "Comfort-focused replacement saddle for everyday cycling.",
    vehicleType: "bicycle",
    category: "saddles-handlebars",
    subcategory: "Saddles",
    brand: "Velo",
    price: 1200,
    sellerName: "Cycle Accessories BD",
    sellerId: "cycle-shop-002",
    specifications: {
      type: "Comfort Saddle",
      padding: "Foam",
      use: "Daily Cycling",
    },
  },
  {
    slug: "bicycle-alloy-handlebar",
    name: "Bicycle Alloy Handlebar",
    description: "Replacement alloy handlebar for compatible bicycle stems.",
    vehicleType: "bicycle",
    category: "saddles-handlebars",
    subcategory: "Handlebars",
    brand: "Trinx",
    price: 1600,
    sellerName: "Cycle World",
    sellerId: "cycle-shop-001",
    specifications: {
      material: "Aluminium",
      type: "Flat Handlebar",
      fitting: "Check Stem Diameter",
    },
  },

  // BICYCLE — Lights & Safety
  {
    slug: "bicycle-led-light-set",
    name: "Bicycle Front & Rear LED Light Set",
    description:
      "Rechargeable front and rear bicycle lights for improved visibility.",
    vehicleType: "bicycle",
    category: "lights-safety",
    subcategory: "LED Lights",
    brand: "Rockbros",
    price: 1450,
    sellerName: "Cycle Accessories BD",
    sellerId: "cycle-shop-002",
    specifications: {
      quantity: "2 Pieces",
      power: "USB Rechargeable",
      position: "Front & Rear",
    },
  },
  {
    slug: "bicycle-safety-helmet",
    name: "Bicycle Safety Helmet",
    description: "Ventilated cycling helmet with adjustable fit system.",
    vehicleType: "bicycle",
    category: "lights-safety",
    subcategory: "Helmets",
    brand: "Giant",
    price: 2200,
    sellerName: "Cycle World",
    sellerId: "cycle-shop-001",
    specifications: {
      type: "Cycling Helmet",
      ventilation: "Multiple Vents",
      fitting: "Adjustable",
    },
  },

  // BICYCLE — Repair Tools & Kits
  {
    slug: "bicycle-multifunction-repair-tool",
    name: "Bicycle Multi-function Repair Tool",
    description:
      "Compact multi-function tool for common bicycle adjustments and roadside maintenance.",
    vehicleType: "bicycle",
    category: "repair-tools-kits",
    subcategory: "Multi-tools",
    brand: "Topeak",
    price: 1350,
    sellerName: "Cycle Accessories BD",
    sellerId: "cycle-shop-002",
    specifications: {
      type: "Multi-tool",
      material: "Steel",
      use: "Bicycle Maintenance",
    },
  },
  {
    slug: "bicycle-puncture-repair-kit",
    name: "Bicycle Puncture Repair Kit",
    description: "Portable repair kit for common bicycle tube punctures.",
    vehicleType: "bicycle",
    category: "repair-tools-kits",
    subcategory: "Repair Kits",
    brand: "Giyo",
    price: 450,
    sellerName: "Cycle Accessories BD",
    sellerId: "cycle-shop-002",
    specifications: {
      contents: "Patches & Adhesive",
      use: "Tube Repair",
      package: "Portable Kit",
    },
  },

  // TOOLS & WORKSHOP EQUIPMENT
  {
    slug: "automotive-mechanic-tool-kit",
    name: "Automotive Mechanic Tool Kit",
    description:
      "General-purpose mechanic tool kit for vehicle maintenance and workshop tasks.",
    vehicleType: "universal",
    category: "tools-workshop-equipment",
    subcategory: "Mechanic Tool Sets",
    brand: "Ingco",
    price: 5800,
    sellerName: "Workshop Tools BD",
    sellerId: "tool-shop-001",
    specifications: {
      pieces: "108 Pieces",
      type: "Mechanic Tool Kit",
      storage: "Carrying Case",
    },
  },
  {
    slug: "digital-automotive-multimeter",
    name: "Digital Automotive Multimeter",
    description:
      "Digital multimeter for basic automotive electrical diagnosis and workshop testing.",
    vehicleType: "universal",
    category: "tools-workshop-equipment",
    subcategory: "Diagnostic Tools",
    brand: "UNI-T",
    price: 2400,
    sellerName: "Workshop Tools BD",
    sellerId: "tool-shop-001",
    specifications: {
      display: "Digital",
      use: "Electrical Testing",
      type: "Multimeter",
    },
  },
];

// --------------------------------------------------
// FINAL INVENTORY
// --------------------------------------------------

export const additionalPartProducts: PartProduct[] = additionalDemoInputs.map(
  (item, index) => createDemoPart(item, index),
);

export const carPartProducts: PartProduct[] = [
  ...existingCarPartProducts,
  ...additionalPartProducts,
];

export default carPartProducts;
