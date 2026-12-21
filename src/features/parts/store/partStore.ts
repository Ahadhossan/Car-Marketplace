import { create } from "zustand";
import { persist } from "zustand/middleware";

import demoPartProducts from "../data/partProducts";

import type {
  PartAvailability,
  PartFilters,
  PartProduct,
  PartSortOption,
} from "../types/part.types";

interface PartStore {
  products: PartProduct[];
  deletedProducts: PartProduct[];

  addProduct: (product: PartProduct) => void;
  updateProduct: (productId: string, updates: Partial<PartProduct>) => boolean;
  deleteProduct: (productId: string) => boolean;
  restoreProduct: (productId: string) => boolean;
  permanentlyDeleteProduct: (productId: string) => boolean;

  updateStock: (productId: string, quantity: number) => boolean;
  updateAvailability: (
    productId: string,
    availability: PartAvailability,
  ) => boolean;

  getProductById: (productId: string) => PartProduct | undefined;
  getProductBySlug: (slug: string) => PartProduct | undefined;

  getPublicProducts: () => PartProduct[];
  getFeaturedProducts: (limit?: number) => PartProduct[];

  getFilteredProducts: (filters: PartFilters) => PartProduct[];
}

type PersistedPartState = {
  products?: PartProduct[];
  deletedProducts?: PartProduct[];
};

const sortProducts = (
  products: PartProduct[],
  sort: PartSortOption,
): PartProduct[] => {
  const result = [...products];

  switch (sort) {
    case "price-low":
      return result.sort((a, b) => a.price - b.price);

    case "price-high":
      return result.sort((a, b) => b.price - a.price);

    case "popular":
      return result.sort((a, b) => Number(b.featured) - Number(a.featured));

    case "latest":
    default:
      return result.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }
};

/**
 * Merge the latest demo inventory with persisted inventory.
 *
 * Existing products retain their saved values.
 * Deleted demo products are not automatically restored.
 * Missing demo products are added.
 */
const mergeDemoInventory = (
  persistedProducts: PartProduct[],
  deletedProducts: PartProduct[],
): PartProduct[] => {
  const products = [...persistedProducts];

  const existingIds = new Set(products.map((product) => product.id));
  const existingSlugs = new Set(products.map((product) => product.slug));

  const deletedIds = new Set(deletedProducts.map((product) => product.id));

  const deletedSlugs = new Set(deletedProducts.map((product) => product.slug));

  for (const demoProduct of demoPartProducts) {
    const alreadyDeleted =
      deletedIds.has(demoProduct.id) || deletedSlugs.has(demoProduct.slug);

    const alreadyExists =
      existingIds.has(demoProduct.id) || existingSlugs.has(demoProduct.slug);

    if (alreadyDeleted || alreadyExists) {
      continue;
    }

    products.push(demoProduct);

    existingIds.add(demoProduct.id);
    existingSlugs.add(demoProduct.slug);
  }

  return products;
};

const deduplicateProducts = (products: PartProduct[]): PartProduct[] => {
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  return products.filter((product) => {
    if (
      !product?.id ||
      !product?.slug ||
      seenIds.has(product.id) ||
      seenSlugs.has(product.slug)
    ) {
      return false;
    }

    seenIds.add(product.id);
    seenSlugs.add(product.slug);

    return true;
  });
};

const matchesSearch = (product: PartProduct, search: string): boolean => {
  if (!search.trim()) return true;

  const query = search.trim().toLowerCase();

  const searchableText = [
    product.name,
    product.description,
    product.brand,
    product.manufacturer ?? "",
    product.sku ?? "",
    product.category,
    product.subcategory ?? "",
  ]
    .join(" ")
    .toLowerCase();

  return searchableText.includes(query);
};

const matchesCompatibility = (
  product: PartProduct,
  vehicleType: PartFilters["vehicleType"],
): boolean => {
  if (vehicleType === "all") return true;

  return (
    product.vehicleType === vehicleType ||
    product.vehicleType === "universal" ||
    product.compatibility.some((item) => item.vehicleType === vehicleType)
  );
};

const matchesLocation = (
  product: PartProduct,
  filters: PartFilters,
): boolean => {
  if (
    filters.district &&
    product.location.district.toLowerCase() !== filters.district.toLowerCase()
  ) {
    return false;
  }

  if (
    filters.city &&
    (product.location.city ?? "").toLowerCase() !== filters.city.toLowerCase()
  ) {
    return false;
  }

  if (
    filters.area &&
    (product.location.area ?? "").toLowerCase() !== filters.area.toLowerCase()
  ) {
    return false;
  }

  return true;
};

const matchesPrice = (product: PartProduct, filters: PartFilters): boolean => {
  if (filters.minPrice !== null && product.price < filters.minPrice) {
    return false;
  }

  if (filters.maxPrice !== null && product.price > filters.maxPrice) {
    return false;
  }

  return true;
};

const matchesAvailability = (
  product: PartProduct,
  availability: PartFilters["availability"],
): boolean => {
  if (availability === "all") return true;

  return product.availability === availability;
};

const matchesCondition = (
  product: PartProduct,
  condition: PartFilters["condition"],
): boolean => {
  if (condition === "all") return true;

  return product.condition === condition;
};

export const usePartStore = create<PartStore>()(
  persist(
    (set, get) => ({
      products: demoPartProducts,
      deletedProducts: [],

      addProduct: (product) => {
        const exists = get().products.some(
          (item) => item.id === product.id || item.slug === product.slug,
        );

        if (exists) return;

        set((state) => ({
          products: [product, ...state.products],
        }));
      },

      updateProduct: (productId, updates) => {
        const exists = get().products.some(
          (product) => product.id === productId,
        );

        if (!exists) return false;

        set((state) => ({
          products: state.products.map((product) =>
            product.id === productId
              ? {
                  ...product,
                  ...updates,
                  id: product.id,
                  updatedAt: new Date().toISOString(),
                }
              : product,
          ),
        }));

        return true;
      },

      deleteProduct: (productId) => {
        const product = get().products.find((item) => item.id === productId);

        if (!product) return false;

        set((state) => ({
          products: state.products.filter((item) => item.id !== productId),
          deletedProducts: [
            product,
            ...state.deletedProducts.filter((item) => item.id !== productId),
          ],
        }));

        return true;
      },

      restoreProduct: (productId) => {
        const product = get().deletedProducts.find(
          (item) => item.id === productId,
        );

        if (!product) return false;

        const duplicate = get().products.some(
          (item) => item.id === product.id || item.slug === product.slug,
        );

        if (duplicate) return false;

        set((state) => ({
          deletedProducts: state.deletedProducts.filter(
            (item) => item.id !== productId,
          ),
          products: [
            {
              ...product,
              updatedAt: new Date().toISOString(),
            },
            ...state.products,
          ],
        }));

        return true;
      },

      permanentlyDeleteProduct: (productId) => {
        const exists = get().deletedProducts.some(
          (item) => item.id === productId,
        );

        if (!exists) return false;

        set((state) => ({
          deletedProducts: state.deletedProducts.filter(
            (item) => item.id !== productId,
          ),
        }));

        return true;
      },

      updateStock: (productId, quantity) => {
        if (!Number.isInteger(quantity) || quantity < 0) {
          return false;
        }

        const exists = get().products.some((item) => item.id === productId);

        if (!exists) return false;

        set((state) => ({
          products: state.products.map((product) => {
            if (product.id !== productId) return product;

            return {
              ...product,
              stock: quantity,
              availability: quantity > 0 ? "available" : "out-of-stock",
              updatedAt: new Date().toISOString(),
            };
          }),
        }));

        return true;
      },

      updateAvailability: (productId, availability) => {
        const exists = get().products.some((item) => item.id === productId);

        if (!exists) return false;

        set((state) => ({
          products: state.products.map((product) =>
            product.id === productId
              ? {
                  ...product,
                  availability,
                  updatedAt: new Date().toISOString(),
                }
              : product,
          ),
        }));

        return true;
      },

      getProductById: (productId) =>
        get().products.find((product) => product.id === productId),

      getProductBySlug: (slug) =>
        get().products.find((product) => product.slug === slug),

      getPublicProducts: () =>
        get().products.filter(
          (product) =>
            product.active &&
            product.availability === "available" &&
            product.stock > 0,
        ),

      getFeaturedProducts: (limit = 6) =>
        sortProducts(
          get().products.filter(
            (product) =>
              product.active &&
              product.featured &&
              product.availability === "available" &&
              product.stock > 0,
          ),
          "latest",
        ).slice(0, Math.max(0, limit)),

      getFilteredProducts: (filters) => {
        const products = get().products.filter((product) => {
          if (!product.active) return false;

          if (!matchesSearch(product, filters.search)) {
            return false;
          }

          if (
            filters.category !== "all" &&
            product.category !== filters.category
          ) {
            return false;
          }

          if (
            filters.brand &&
            product.brand.toLowerCase() !== filters.brand.toLowerCase()
          ) {
            return false;
          }

          if (!matchesCompatibility(product, filters.vehicleType)) {
            return false;
          }

          if (!matchesPrice(product, filters)) {
            return false;
          }

          if (!matchesCondition(product, filters.condition)) {
            return false;
          }

          if (!matchesAvailability(product, filters.availability)) {
            return false;
          }

          if (!matchesLocation(product, filters)) {
            return false;
          }

          return true;
        });

        return sortProducts(products, filters.sort);
      },
    }),
    {
      name: "autonest-parts-store",
      version: 2,

      migrate: (persistedState, version) => {
        const state = (persistedState as PersistedPartState | undefined) ?? {};

        const persistedProducts = Array.isArray(state.products)
          ? state.products
          : [];

        const deletedProducts = Array.isArray(state.deletedProducts)
          ? state.deletedProducts
          : [];

        if (version < 2) {
          return {
            products: deduplicateProducts(
              mergeDemoInventory(persistedProducts, deletedProducts),
            ),
            deletedProducts: deduplicateProducts(deletedProducts),
          };
        }

        return {
          products: deduplicateProducts(persistedProducts),
          deletedProducts: deduplicateProducts(deletedProducts),
        };
      },

      partialize: (state) => ({
        products: state.products,
        deletedProducts: state.deletedProducts,
      }),
    },
  ),
);
