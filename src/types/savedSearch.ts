export type SavedSearchMarketplace = "new" | "used";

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

export type SavedSearchFilters = NewCarSearchFilters | UsedCarSearchFilters;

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
