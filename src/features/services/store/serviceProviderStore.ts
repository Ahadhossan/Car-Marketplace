import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { ServiceProvider } from "../types/service.types";
import { demoServiceProviders } from "../data/serviceProviders";

interface ServiceProviderStore {
  providers: ServiceProvider[];
  deletedProviders: ServiceProvider[];
  permanentlyDeletedDemoProviderIds: string[];

  addProvider: (provider: ServiceProvider) => void;

  updateProvider: (
    providerId: string,
    updates: Partial<ServiceProvider>,
  ) => void;

  deleteProvider: (providerId: string) => void;
  restoreProvider: (providerId: string) => void;
  permanentlyDeleteProvider: (providerId: string) => void;

  getProviderById: (providerId: string) => ServiceProvider | undefined;
  getProviderBySlug: (slug: string) => ServiceProvider | undefined;

  getPublicProviders: () => ServiceProvider[];

  getProvidersByType: (
    providerType: ServiceProvider["providerType"],
  ) => ServiceProvider[];

  getProvidersByDistrict: (district: string) => ServiceProvider[];
  searchProviders: (keyword: string) => ServiceProvider[];

  updateProviderStatus: (
    providerId: string,
    status: ServiceProvider["status"],
  ) => void;

  updateVerificationStatus: (
    providerId: string,
    verificationStatus: ServiceProvider["verificationStatus"],
  ) => void;
}

const normalizeProvider = (provider: ServiceProvider): ServiceProvider => ({
  ...provider,
  gallery: Array.isArray(provider.gallery) ? provider.gallery : [],
  specialties: Array.isArray(provider.specialties) ? provider.specialties : [],
  supportedVehicleTypes: Array.isArray(provider.supportedVehicleTypes)
    ? provider.supportedVehicleTypes
    : [],
  supportedBrands: Array.isArray(provider.supportedBrands)
    ? provider.supportedBrands
    : [],
  contactPrivacy: {
    showPhone: false,
    showWhatsApp: false,
    showEmail: false,
    ...provider.contactPrivacy,
  },
  location: {
    ...provider.location,
  },
  status: provider.status ?? "inactive",
  verificationStatus: provider.verificationStatus ?? "pending",
  verified:
    provider.verificationStatus === "approved" && provider.verified === true,
});

/**
 * Merge demo and saved providers.
 * Saved records take priority over demo records.
 * Deleted and permanently deleted demo records are excluded.
 */
const mergeDemoProviders = (
  savedProviders: ServiceProvider[],
  deletedProviders: ServiceProvider[],
  permanentlyDeletedIds: string[] = [],
): ServiceProvider[] => {
  const deletedIds = new Set([
    ...deletedProviders.map((provider) => provider.id),
    ...deletedProviders.map((provider) => provider.slug),
    ...permanentlyDeletedIds,
  ]);

  const saved = savedProviders.map(normalizeProvider);

  const savedIds = new Set(saved.map((provider) => provider.id));
  const savedSlugs = new Set(saved.map((provider) => provider.slug));

  const demos = demoServiceProviders
    .map(normalizeProvider)
    .filter((provider) => {
      if (deletedIds.has(provider.id) || deletedIds.has(provider.slug)) {
        return false;
      }

      if (savedIds.has(provider.id) || savedSlugs.has(provider.slug)) {
        return false;
      }

      return true;
    });

  return [...saved, ...demos];
};

const useServiceProviderStore = create<ServiceProviderStore>()(
  persist(
    (set, get) => ({
      providers: demoServiceProviders.map(normalizeProvider),
      deletedProviders: [],
      permanentlyDeletedDemoProviderIds: [],

      addProvider: (provider) => {
        const normalized = normalizeProvider(provider);

        set((state) => {
          const duplicate = state.providers.some(
            (item) =>
              item.id === normalized.id || item.slug === normalized.slug,
          );

          if (duplicate) return state;

          return {
            providers: [...state.providers, normalized],
          };
        });
      },

      updateProvider: (providerId, updates) => {
        set((state) => ({
          providers: state.providers.map((provider) => {
            if (provider.id !== providerId) return provider;

            return normalizeProvider({
              ...provider,
              ...updates,
              id: provider.id,
              updatedAt: new Date().toISOString(),
            });
          }),
        }));
      },

      deleteProvider: (providerId) => {
        set((state) => {
          const provider = state.providers.find(
            (item) => item.id === providerId,
          );

          if (!provider) return state;

          return {
            providers: state.providers.filter((item) => item.id !== providerId),
            deletedProviders: [
              ...state.deletedProviders.filter(
                (item) => item.id !== providerId,
              ),
              provider,
            ],
          };
        });
      },

      restoreProvider: (providerId) => {
        set((state) => {
          const provider = state.deletedProviders.find(
            (item) => item.id === providerId,
          );

          if (!provider) return state;

          const duplicate = state.providers.some(
            (item) => item.id === provider.id || item.slug === provider.slug,
          );

          if (duplicate) return state;

          return {
            deletedProviders: state.deletedProviders.filter(
              (item) => item.id !== providerId,
            ),
            providers: [...state.providers, normalizeProvider(provider)],
            permanentlyDeletedDemoProviderIds:
              state.permanentlyDeletedDemoProviderIds.filter(
                (id) => id !== providerId,
              ),
          };
        });
      },

      permanentlyDeleteProvider: (providerId) => {
        set((state) => {
          const deletedProvider = state.deletedProviders.find(
            (item) => item.id === providerId,
          );

          const isDemoProvider = demoServiceProviders.some(
            (item) =>
              item.id === providerId || item.slug === deletedProvider?.slug,
          );

          return {
            deletedProviders: state.deletedProviders.filter(
              (item) => item.id !== providerId,
            ),
            providers: state.providers.filter((item) => item.id !== providerId),
            permanentlyDeletedDemoProviderIds: isDemoProvider
              ? [
                  ...new Set([
                    ...state.permanentlyDeletedDemoProviderIds,
                    providerId,
                  ]),
                ]
              : state.permanentlyDeletedDemoProviderIds,
          };
        });
      },

      getProviderById: (providerId) =>
        get().providers.find((provider) => provider.id === providerId),

      getProviderBySlug: (slug) =>
        get().providers.find((provider) => provider.slug === slug),

      getPublicProviders: () =>
        get().providers.filter(
          (provider) =>
            provider.status === "active" &&
            provider.verificationStatus === "approved" &&
            provider.verified === true,
        ),

      getProvidersByType: (providerType) =>
        get()
          .getPublicProviders()
          .filter((provider) => provider.providerType === providerType),

      getProvidersByDistrict: (district) => {
        const query = district.trim().toLowerCase();

        return get()
          .getPublicProviders()
          .filter(
            (provider) => provider.location.district.toLowerCase() === query,
          );
      },

      searchProviders: (keyword) => {
        const query = keyword.trim().toLowerCase();

        if (!query) return get().getPublicProviders();

        return get()
          .getPublicProviders()
          .filter((provider) => {
            const searchableText = [
              provider.businessName,
              provider.description,
              provider.location.district,
              provider.location.city,
              provider.location.area,
              provider.location.address,
              ...provider.specialties,
              ...provider.supportedBrands,
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();

            return searchableText.includes(query);
          });
      },

      updateProviderStatus: (providerId, status) => {
        set((state) => ({
          providers: state.providers.map((provider) =>
            provider.id === providerId
              ? {
                  ...provider,
                  status,
                  updatedAt: new Date().toISOString(),
                }
              : provider,
          ),
        }));
      },

      updateVerificationStatus: (providerId, verificationStatus) => {
        set((state) => ({
          providers: state.providers.map((provider) =>
            provider.id === providerId
              ? {
                  ...provider,
                  verificationStatus,
                  verified: verificationStatus === "approved",
                  updatedAt: new Date().toISOString(),
                }
              : provider,
          ),
        }));
      },
    }),
    {
      name: "autonest-service-providers",
      storage: createJSONStorage(() => localStorage),
      version: 2,

      partialize: (state) => ({
        providers: state.providers,
        deletedProviders: state.deletedProviders,
        permanentlyDeletedDemoProviderIds:
          state.permanentlyDeletedDemoProviderIds,
      }),

      migrate: (persistedState) => {
        const state = persistedState as
          | Partial<ServiceProviderStore>
          | undefined;

        const savedProviders = (state?.providers ?? []).map(normalizeProvider);

        const deletedProviders = (state?.deletedProviders ?? []).map(
          normalizeProvider,
        );

        const permanentlyDeletedIds =
          state?.permanentlyDeletedDemoProviderIds ?? [];

        return {
          providers: mergeDemoProviders(
            savedProviders,
            deletedProviders,
            permanentlyDeletedIds,
          ),
          deletedProviders,
          permanentlyDeletedDemoProviderIds: permanentlyDeletedIds,
        };
      },

      merge: (persistedState, currentState) => {
        const state = persistedState as
          | Partial<ServiceProviderStore>
          | undefined;

        if (!state) return currentState;

        const deletedProviders = (state.deletedProviders ?? []).map(
          normalizeProvider,
        );

        const permanentlyDeletedIds =
          state.permanentlyDeletedDemoProviderIds ?? [];

        return {
          ...currentState,
          deletedProviders,
          permanentlyDeletedDemoProviderIds: permanentlyDeletedIds,
          providers: mergeDemoProviders(
            state.providers ?? [],
            deletedProviders,
            permanentlyDeletedIds,
          ),
        };
      },
    },
  ),
);

export default useServiceProviderStore;
