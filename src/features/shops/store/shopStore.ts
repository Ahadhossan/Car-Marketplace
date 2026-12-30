import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  ShopCategory,
  ShopInventoryReference,
  ShopProfile,
} from "../types/shop.types";

interface ShopStore {
  shops: ShopProfile[];
  deletedShops: ShopProfile[];
  inventoryReferences: ShopInventoryReference[];

  addShop: (shop: ShopProfile) => void;

  updateShop: (shopId: string, updates: Partial<ShopProfile>) => void;

  deleteShop: (shopId: string) => void;

  restoreShop: (shopId: string) => void;

  permanentlyDeleteShop: (shopId: string) => void;

  getShopById: (shopId: string) => ShopProfile | undefined;

  getShopBySlug: (slug: string) => ShopProfile | undefined;

  getPublicShops: () => ShopProfile[];

  getShopsByCategory: (category: ShopCategory) => ShopProfile[];

  addInventoryReference: (reference: ShopInventoryReference) => void;

  removeInventoryReference: (referenceId: string) => void;

  getShopInventoryReferences: (shopId: string) => ShopInventoryReference[];
}

export const useShopStore = create<ShopStore>()(
  persist(
    (set, get) => ({
      shops: [],
      deletedShops: [],
      inventoryReferences: [],

      addShop: (shop) => {
        set((state) => {
          const exists = state.shops.some(
            (item) => item.id === shop.id || item.slug === shop.slug,
          );

          if (exists) return state;

          return {
            shops: [
              {
                ...shop,
                categories: [...new Set(shop.categories)],
                brands: [...new Set(shop.brands)],
                specialties: [...new Set(shop.specialties)],
                updatedAt: shop.updatedAt || new Date().toISOString(),
              },
              ...state.shops,
            ],
          };
        });
      },

      updateShop: (shopId, updates) => {
        set((state) => ({
          shops: state.shops.map((shop) =>
            shop.id === shopId
              ? {
                  ...shop,
                  ...updates,
                  id: shop.id,
                  slug: updates.slug ?? shop.slug,
                  updatedAt: new Date().toISOString(),
                }
              : shop,
          ),
        }));
      },

      deleteShop: (shopId) => {
        set((state) => {
          const shop = state.shops.find((item) => item.id === shopId);

          if (!shop) return state;

          return {
            shops: state.shops.filter((item) => item.id !== shopId),
            deletedShops: [
              shop,
              ...state.deletedShops.filter((item) => item.id !== shopId),
            ],
          };
        });
      },

      restoreShop: (shopId) => {
        set((state) => {
          const shop = state.deletedShops.find((item) => item.id === shopId);

          if (!shop) return state;

          const duplicate = state.shops.some(
            (item) => item.id === shop.id || item.slug === shop.slug,
          );

          if (duplicate) return state;

          return {
            shops: [shop, ...state.shops],
            deletedShops: state.deletedShops.filter(
              (item) => item.id !== shopId,
            ),
          };
        });
      },

      permanentlyDeleteShop: (shopId) => {
        set((state) => ({
          deletedShops: state.deletedShops.filter((shop) => shop.id !== shopId),
          inventoryReferences: state.inventoryReferences.filter(
            (reference) => reference.shopId !== shopId,
          ),
        }));
      },

      getShopById: (shopId) => get().shops.find((shop) => shop.id === shopId),

      getShopBySlug: (slug) => get().shops.find((shop) => shop.slug === slug),

      getPublicShops: () =>
        get().shops.filter((shop) => shop.status === "active"),

      getShopsByCategory: (category) =>
        get().shops.filter(
          (shop) =>
            shop.status === "active" && shop.categories.includes(category),
        ),

      addInventoryReference: (reference) => {
        set((state) => {
          const exists = state.inventoryReferences.some(
            (item) =>
              item.id === reference.id ||
              (item.shopId === reference.shopId &&
                item.itemId === reference.itemId),
          );

          if (exists) return state;

          return {
            inventoryReferences: [reference, ...state.inventoryReferences],
          };
        });
      },

      removeInventoryReference: (referenceId) => {
        set((state) => ({
          inventoryReferences: state.inventoryReferences.filter(
            (reference) => reference.id !== referenceId,
          ),
        }));
      },

      getShopInventoryReferences: (shopId) =>
        get().inventoryReferences.filter(
          (reference) => reference.shopId === shopId,
        ),
    }),
    {
      name: "autonest-shop-store",
      version: 1,

      partialize: (state) => ({
        shops: state.shops,
        deletedShops: state.deletedShops,
        inventoryReferences: state.inventoryReferences,
      }),
    },
  ),
);
