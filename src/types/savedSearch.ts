export type SavedSearchMarketplace =
  | "new"
  | "used"
  | "new-motorcycle"
  | "used-motorcycle"
  | "new-bicycle"
  | "used-bicycle";

export interface NewCarSearchFilters {
  search: string;
  brand: string;
  model: string;
  bodyType: string;
  fuel: string;
  transmission: string;
  district: string;
  city: string;
  area: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
  availability: string;
  priceMode: string;
}

export interface UsedCarSearchFilters {
  search: string;
  brand: string;
  district: string;
  city: string;
  area: string;
  bodyType: string;
  condition: string;
  fuel: string;
  transmission: string;
  minPrice: string;
  maxPrice: string;
  maxMileage: string;
  sort: string;
}

export interface NewMotorcycleSearchFilters {
  search: string;
  brand: string;
  model: string;
  fuel: string;
  transmission: string;
  district: string;
  city: string;
  area: string;
  minPrice: string;
  maxPrice: string;
  minEngineCC: string;
  maxEngineCC: string;
  sort: string;
  availability: string;
}

export interface UsedMotorcycleSearchFilters {
  search: string;
  brand: string;
  model: string;
  fuel: string;
  transmission: string;
  condition: string;
  district: string;
  city: string;
  area: string;
  minPrice: string;
  maxPrice: string;
  minEngineCC: string;
  maxEngineCC: string;
  maxMileage: string;
  sort: string;
  availability: string;
}

export interface NewBicycleSearchFilters {
  search: string;
  brand: string;
  model: string;
  bicycleType: string;
  frameMaterial: string;
  brakeType: string;
  suspension: string;
  wheelSize: string;
  minGearCount: string;
  maxGearCount: string;
  isElectric: string;
  district: string;
  city: string;
  area: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
  availability: string;
}

export interface UsedBicycleSearchFilters {
  search: string;
  brand: string;
  model: string;
  bicycleType: string;
  frameMaterial: string;
  brakeType: string;
  suspension: string;
  wheelSize: string;
  minGearCount: string;
  maxGearCount: string;
  isElectric: string;
  condition: string;
  district: string;
  city: string;
  area: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
  availability: string;
}

export type SavedSearchFilters =
  | NewCarSearchFilters
  | UsedCarSearchFilters
  | NewMotorcycleSearchFilters
  | UsedMotorcycleSearchFilters
  | NewBicycleSearchFilters
  | UsedBicycleSearchFilters;

export interface SavedSearch {
  id: string;
  customerId: string;
  name: string;
  marketplace: SavedSearchMarketplace;
  filters: SavedSearchFilters;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSavedSearchData {
  name: string;
  marketplace: SavedSearchMarketplace;
  filters: SavedSearchFilters;
}

export interface UpdateSavedSearchData {
  name?: string;
  filters?: SavedSearchFilters;
}
