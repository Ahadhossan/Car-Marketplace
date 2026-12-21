export type PartsVehicleType = "car" | "motorcycle" | "bicycle";

export interface PartsSubcategory {
  id: string;
  slug: string;
  labelKey: string;
  path: string;
  icon: string;
}

export interface PartsCategoryMenu {
  id: PartsVehicleType;
  labelKey: string;
  path: string;
  icon: string;
  subcategories: PartsSubcategory[];
}

const createSubcategory = (
  vehicleType: PartsVehicleType,
  slug: string,
  labelKey: string,
  icon: string,
): PartsSubcategory => ({
  id: `${vehicleType}-${slug}`,
  slug,
  labelKey,
  path: `/parts/${vehicleType}/${slug}`,
  icon,
});

export const PARTS_CATEGORIES: PartsCategoryMenu[] = [
  {
    id: "car",
    labelKey: "parts.categories.car.title",
    path: "/parts/car",
    icon: "car",
    subcategories: [
      createSubcategory(
        "car",
        "engine-mechanical",
        "parts.categories.car.engineMechanical",
        "settings",
      ),
      createSubcategory(
        "car",
        "electrical-electronics",
        "parts.categories.car.electricalElectronics",
        "zap",
      ),
      createSubcategory(
        "car",
        "exterior-body-parts",
        "parts.categories.car.exteriorBody",
        "paintbrush",
      ),
      createSubcategory(
        "car",
        "interior-comfort",
        "parts.categories.car.interiorComfort",
        "armchair",
      ),
      createSubcategory(
        "car",
        "wheels-tyres",
        "parts.categories.car.wheelsTyres",
        "circle",
      ),
      createSubcategory(
        "car",
        "brakes-suspension",
        "parts.categories.car.brakesSuspension",
        "disc",
      ),
      createSubcategory(
        "car",
        "lubricants-care",
        "parts.categories.car.lubricantsCare",
        "droplets",
      ),
      createSubcategory(
        "car",
        "safety-accessories",
        "parts.categories.car.safetyAccessories",
        "shield-check",
      ),
    ],
  },
  {
    id: "motorcycle",
    labelKey: "parts.categories.motorcycle.title",
    path: "/parts/motorcycle",
    icon: "bike",
    subcategories: [
      createSubcategory(
        "motorcycle",
        "engine-mechanical",
        "parts.categories.motorcycle.engineMechanical",
        "settings",
      ),
      createSubcategory(
        "motorcycle",
        "electrical-lighting",
        "parts.categories.motorcycle.electricalLighting",
        "lightbulb",
      ),
      createSubcategory(
        "motorcycle",
        "body-exterior",
        "parts.categories.motorcycle.bodyExterior",
        "paintbrush",
      ),
      createSubcategory(
        "motorcycle",
        "tyres-wheels-brakes",
        "parts.categories.motorcycle.tyresWheelsBrakes",
        "disc",
      ),
      createSubcategory(
        "motorcycle",
        "helmets-riding-gear",
        "parts.categories.motorcycle.helmetsRidingGear",
        "hard-hat",
      ),
      createSubcategory(
        "motorcycle",
        "lubricants-accessories",
        "parts.categories.motorcycle.lubricantsAccessories",
        "droplets",
      ),
    ],
  },
  {
    id: "bicycle",
    labelKey: "parts.categories.bicycle.title",
    path: "/parts/bicycle",
    icon: "bike",
    subcategories: [
      createSubcategory(
        "bicycle",
        "frames-forks",
        "parts.categories.bicycle.framesForks",
        "frame",
      ),
      createSubcategory(
        "bicycle",
        "chains-gears-pedals",
        "parts.categories.bicycle.chainsGearsPedals",
        "link",
      ),
      createSubcategory(
        "bicycle",
        "brakes-wheels",
        "parts.categories.bicycle.brakesWheels",
        "disc",
      ),
      createSubcategory(
        "bicycle",
        "saddles-handlebars",
        "parts.categories.bicycle.saddlesHandlebars",
        "grip",
      ),
      createSubcategory(
        "bicycle",
        "lights-safety",
        "parts.categories.bicycle.lightsSafety",
        "lightbulb",
      ),
      createSubcategory(
        "bicycle",
        "repair-tools-kits",
        "parts.categories.bicycle.repairToolsKits",
        "wrench",
      ),
    ],
  },
];

export const ALL_PARTS_CATEGORIES = PARTS_CATEGORIES.flatMap((category) => [
  {
    id: `all-${category.id}`,
    slug: "all",
    labelKey: `parts.categories.${category.id}.all`,
    path: category.path,
    icon: "grid-2x2",
    vehicleType: category.id,
  },
  ...category.subcategories.map((subcategory) => ({
    ...subcategory,
    vehicleType: category.id,
  })),
]);

export const TOOLS_WORKSHOP_CATEGORY = {
  id: "tools-workshop",
  slug: "tools",
  labelKey: "parts.categories.toolsWorkshop",
  path: "/parts/tools",
  icon: "hammer",
} as const;

export const PARTS_MENU_ITEMS = [
  ...PARTS_CATEGORIES,
  TOOLS_WORKSHOP_CATEGORY,
] as const;

export function getPartsCategory(
  vehicleType: PartsVehicleType,
): PartsCategoryMenu | undefined {
  return PARTS_CATEGORIES.find((category) => category.id === vehicleType);
}

export function getPartsSubcategory(
  vehicleType: PartsVehicleType,
  slug: string,
): PartsSubcategory | undefined {
  return getPartsCategory(vehicleType)?.subcategories.find(
    (subcategory) => subcategory.slug === slug,
  );
}

export function getPartsCategoryByPath(
  path: string,
): PartsSubcategory | undefined {
  return ALL_PARTS_CATEGORIES.find((category) => category.path === path);
}
