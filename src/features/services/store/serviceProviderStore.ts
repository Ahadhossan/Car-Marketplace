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

const normalizeText = (value?: string) =>
  value?.trim().toLowerCase().replace(/\s+/g, " ") ?? "";

const findDemoProvider = (
  provider: Partial<ServiceProvider>,
): ServiceProvider | undefined => {
  const id = normalizeText(provider.id);
  const slug = normalizeText(provider.slug);

  return demoServiceProviders.find(
    (demo) =>
      (!!id && normalizeText(demo.id) === id) ||
      (!!slug && normalizeText(demo.slug) === slug),
  );
};

const normalizeProvider = (provider: ServiceProvider): ServiceProvider => {
  const demo = findDemoProvider(provider);

  return {
    ...demo,
    ...provider,

    // Demo provider identity must always remain canonical.
    id: demo?.id ?? provider.id,
    slug: demo?.slug ?? provider.slug?.trim() ?? "",

    // Prevent stale persisted demo names from overriding demo data.
    businessName: demo
      ? demo.businessName
      : (provider.businessName?.trim() ?? ""),

    description: provider.description?.trim() || demo?.description || "",

    logo: provider.logo?.trim() || demo?.logo || "",
    coverImage: provider.coverImage?.trim() || demo?.coverImage || "",

    phone: provider.phone?.trim() || demo?.phone || "",
    whatsapp: provider.whatsapp?.trim() || demo?.whatsapp || "",
    email: provider.email?.trim() || demo?.email || "",

    contactPrivacy: {
      showPhone: false,
      showWhatsApp: false,
      showEmail: false,
      ...demo?.contactPrivacy,
      ...provider.contactPrivacy,
    },

    location: {
      ...demo?.location,
      ...provider.location,
    },

    socialLinks: {
      ...demo?.socialLinks,
      ...provider.socialLinks,
    },

    gallery: Array.isArray(provider.gallery)
      ? provider.gallery
      : (demo?.gallery ?? []),

    specialties: provider.specialties?.length
      ? provider.specialties
      : (demo?.specialties ?? []),

    supportedVehicleTypes: provider.supportedVehicleTypes?.length
      ? provider.supportedVehicleTypes
      : (demo?.supportedVehicleTypes ?? []),

    supportedBrands: provider.supportedBrands?.length
      ? provider.supportedBrands
      : (demo?.supportedBrands ?? []),

    businessHours: provider.businessHours?.length
      ? provider.businessHours
      : (demo?.businessHours ?? []),

    status: provider.status ?? "inactive",
    verificationStatus: provider.verificationStatus ?? "pending",

    verified:
      provider.verificationStatus === "approved" && provider.verified === true,
  } as ServiceProvider;
};

const mergeDemoProviders = (
  savedProviders: ServiceProvider[],
  deletedProviders: ServiceProvider[],
  permanentlyDeletedIds: string[] = [],
): ServiceProvider[] => {
  const deletedKeys = new Set(
    deletedProviders.flatMap((provider) => [
      normalizeText(provider.id),
      normalizeText(provider.slug),
    ]),
  );

  const permanentlyDeleted = new Set(permanentlyDeletedIds.map(normalizeText));

  const saved = savedProviders.map(normalizeProvider);

  const savedById = new Map<string, ServiceProvider>();

  saved.forEach((provider) => {
    savedById.set(normalizeText(provider.id), provider);
  });

  const demos = demoServiceProviders
    .filter((demo) => {
      const id = normalizeText(demo.id);
      const slug = normalizeText(demo.slug);

      if (
        deletedKeys.has(id) ||
        deletedKeys.has(slug) ||
        permanentlyDeleted.has(id)
      ) {
        return false;
      }

      return !savedById.has(id);
    })
    .map(normalizeProvider);

  return [...savedById.values(), ...demos];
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
              normalizeText(item.id) === normalizeText(normalized.id) ||
              normalizeText(item.slug) === normalizeText(normalized.slug),
          );

          if (duplicate) return state;

          return {
            providers: [...state.providers, normalized],
          };
        });
      },

      updateProvider: (providerId, updates) => {
        set((state) => ({
          providers: state.providers.map((provider) =>
            provider.id === providerId
              ? normalizeProvider({
                  ...provider,
                  ...updates,
                  id: provider.id,
                  updatedAt: new Date().toISOString(),
                })
              : provider,
          ),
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

          const normalized = normalizeProvider(provider);

          const duplicate = state.providers.some(
            (item) =>
              item.id === normalized.id ||
              normalizeText(item.slug) === normalizeText(normalized.slug),
          );

          if (duplicate) return state;

          return {
            deletedProviders: state.deletedProviders.filter(
              (item) => item.id !== providerId,
            ),
            providers: [...state.providers, normalized],
            permanentlyDeletedDemoProviderIds:
              state.permanentlyDeletedDemoProviderIds.filter(
                (id) => normalizeText(id) !== normalizeText(normalized.id),
              ),
          };
        });
      },

      permanentlyDeleteProvider: (providerId) => {
        set((state) => {
          const provider =
            state.providers.find((item) => item.id === providerId) ??
            state.deletedProviders.find((item) => item.id === providerId);

          const demo = provider
            ? findDemoProvider(provider)
            : demoServiceProviders.find((item) => item.id === providerId);

          return {
            providers: state.providers.filter((item) => item.id !== providerId),
            deletedProviders: state.deletedProviders.filter(
              (item) => item.id !== providerId,
            ),
            permanentlyDeletedDemoProviderIds: demo
              ? [
                  ...new Set([
                    ...state.permanentlyDeletedDemoProviderIds,
                    demo.id,
                  ]),
                ]
              : state.permanentlyDeletedDemoProviderIds,
          };
        });
      },

      getProviderById: (providerId) =>
        get().providers.find((provider) => provider.id === providerId),

      getProviderBySlug: (slug) =>
        get().providers.find(
          (provider) => normalizeText(provider.slug) === normalizeText(slug),
        ),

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
        const query = normalizeText(district);

        return get()
          .getPublicProviders()
          .filter(
            (provider) => normalizeText(provider.location?.district) === query,
          );
      },

      searchProviders: (keyword) => {
        const query = normalizeText(keyword);

        if (!query) return get().getPublicProviders();

        return get()
          .getPublicProviders()
          .filter((provider) => {
            const searchableText = [
              provider.businessName,
              provider.description,
              provider.slug,
              provider.location?.district,
              provider.location?.city,
              provider.location?.area,
              provider.location?.address,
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
      version: 5,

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

        const deletedProviders = (state?.deletedProviders ?? []).map(
          normalizeProvider,
        );

        const permanentlyDeletedIds =
          state?.permanentlyDeletedDemoProviderIds ?? [];

        return {
          providers: mergeDemoProviders(
            state?.providers ?? [],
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
