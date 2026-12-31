import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  Service,
  ServiceCategory,
  ServiceFilters,
  ServiceProvider,
} from "../types/service.types";

import { vehicleInspectionServices } from "../data/vehicleInspectionServices";
import { additionalServiceListings } from "../data/additionalServiceListings";
import useServiceProviderStore from "./serviceProviderStore";

interface ServiceStore {
  services: Service[];
  deletedServices: Service[];
  permanentlyDeletedDemoServiceIds: string[];

  addService: (service: Service) => void;
  updateService: (serviceId: string, updates: Partial<Service>) => void;

  deleteService: (serviceId: string) => void;
  restoreService: (serviceId: string) => void;
  permanentlyDeleteService: (serviceId: string) => void;

  getServiceById: (serviceId: string) => Service | undefined;
  getServiceBySlug: (slug: string) => Service | undefined;

  getPublicServices: () => Service[];
  getServicesByCategory: (category: ServiceCategory) => Service[];
  getServicesByProvider: (providerId: string) => Service[];

  getFilteredServices: (filters: ServiceFilters) => Service[];

  updateServiceStatus: (
    serviceId: string,
    status: Service["listingStatus"],
  ) => void;

  updateServiceAvailability: (
    serviceId: string,
    availability: Service["availability"],
  ) => void;
}

const allDemoServices: Service[] = [
  ...vehicleInspectionServices,
  ...additionalServiceListings,
];

const normalizeText = (value?: string) =>
  value?.trim().toLowerCase().replace(/\s+/g, " ") ?? "";

const normalizeService = (service: Service): Service => ({
  ...service,

  images: Array.isArray(service.images) ? service.images : [],
  features: Array.isArray(service.features) ? service.features : [],

  includedItems: Array.isArray(service.includedItems)
    ? service.includedItems
    : [],

  excludedItems: Array.isArray(service.excludedItems)
    ? service.excludedItems
    : [],

  vehicleTypes: Array.isArray(service.vehicleTypes) ? service.vehicleTypes : [],

  supportedBrands: Array.isArray(service.supportedBrands)
    ? service.supportedBrands
    : [],

  supportedModels: Array.isArray(service.supportedModels)
    ? service.supportedModels
    : [],

  serviceAreas: Array.isArray(service.serviceAreas) ? service.serviceAreas : [],

  active: service.active ?? false,
  featured: service.featured ?? false,

  availability: service.availability ?? "temporarily-unavailable",
  listingStatus: service.listingStatus ?? "inactive",
});

/**
 * Match service provider using provider ID or provider slug.
 */
const findServiceProvider = (
  providers: ServiceProvider[],
  service: Service,
): ServiceProvider | undefined => {
  const providerId = normalizeText(service.providerId);
  const providerSlug = normalizeText(service.providerSlug);

  return providers.find((provider) => {
    const idMatches = !!providerId && normalizeText(provider.id) === providerId;

    const slugMatches =
      !!providerSlug && normalizeText(provider.slug) === providerSlug;

    return idMatches || slugMatches;
  });
};

/**
 * Merge persisted services with demo services.
 */
const mergeDemoServices = (
  savedServices: Service[],
  deletedServices: Service[],
  permanentlyDeletedIds: string[] = [],
): Service[] => {
  const saved = savedServices.map(normalizeService);

  const excludedIds = new Set(
    deletedServices.flatMap((service) => [
      normalizeText(service.id),
      normalizeText(service.slug),
    ]),
  );

  permanentlyDeletedIds.forEach((id) => {
    excludedIds.add(normalizeText(id));
  });

  const savedIds = new Set(saved.map((service) => normalizeText(service.id)));

  const savedSlugs = new Set(
    saved.map((service) => normalizeText(service.slug)),
  );

  const demos = allDemoServices.map(normalizeService).filter((service) => {
    const id = normalizeText(service.id);
    const slug = normalizeText(service.slug);

    if (excludedIds.has(id) || excludedIds.has(slug)) {
      return false;
    }

    if (savedIds.has(id) || savedSlugs.has(slug)) {
      return false;
    }

    return true;
  });

  return [...saved, ...demos];
};

const matchesLocation = (value: string | undefined, filter: string) =>
  !filter || normalizeText(value) === normalizeText(filter);

const useServiceStore = create<ServiceStore>()(
  persist(
    (set, get) => ({
      services: allDemoServices.map(normalizeService),

      deletedServices: [],

      permanentlyDeletedDemoServiceIds: [],

      // ADD SERVICE
      addService: (service) => {
        const normalized = normalizeService(service);

        set((state) => {
          const duplicate = state.services.some(
            (item) =>
              normalizeText(item.id) === normalizeText(normalized.id) ||
              normalizeText(item.slug) === normalizeText(normalized.slug),
          );

          const deletedDuplicate = state.deletedServices.some(
            (item) =>
              normalizeText(item.id) === normalizeText(normalized.id) ||
              normalizeText(item.slug) === normalizeText(normalized.slug),
          );

          if (duplicate || deletedDuplicate) return state;

          return {
            services: [...state.services, normalized],
          };
        });
      },

      // UPDATE SERVICE
      updateService: (serviceId, updates) => {
        set((state) => ({
          services: state.services.map((service) =>
            service.id === serviceId
              ? normalizeService({
                  ...service,
                  ...updates,
                  id: service.id,
                  updatedAt: new Date().toISOString(),
                })
              : service,
          ),
        }));
      },

      // DELETE SERVICE
      deleteService: (serviceId) => {
        set((state) => {
          const service = state.services.find((item) => item.id === serviceId);

          if (!service) return state;

          return {
            services: state.services.filter((item) => item.id !== serviceId),

            deletedServices: [
              ...state.deletedServices.filter((item) => item.id !== serviceId),
              service,
            ],
          };
        });
      },

      // RESTORE SERVICE
      restoreService: (serviceId) => {
        set((state) => {
          const service = state.deletedServices.find(
            (item) => item.id === serviceId,
          );

          if (!service) return state;

          const duplicate = state.services.some(
            (item) =>
              item.id === service.id ||
              normalizeText(item.slug) === normalizeText(service.slug),
          );

          if (duplicate) return state;

          return {
            deletedServices: state.deletedServices.filter(
              (item) => item.id !== serviceId,
            ),

            services: [...state.services, normalizeService(service)],

            permanentlyDeletedDemoServiceIds:
              state.permanentlyDeletedDemoServiceIds.filter(
                (id) => normalizeText(id) !== normalizeText(serviceId),
              ),
          };
        });
      },

      // PERMANENTLY DELETE SERVICE
      permanentlyDeleteService: (serviceId) => {
        set((state) => {
          const service = [...state.services, ...state.deletedServices].find(
            (item) => item.id === serviceId,
          );

          const demoService = allDemoServices.find(
            (item) =>
              item.id === serviceId ||
              normalizeText(item.slug) === normalizeText(service?.slug),
          );

          const demoId = demoService?.id;

          return {
            services: state.services.filter((item) => item.id !== serviceId),

            deletedServices: state.deletedServices.filter(
              (item) => item.id !== serviceId,
            ),

            permanentlyDeletedDemoServiceIds: demoId
              ? [
                  ...new Set([
                    ...state.permanentlyDeletedDemoServiceIds,
                    demoId,
                  ]),
                ]
              : state.permanentlyDeletedDemoServiceIds,
          };
        });
      },

      // GET SERVICE BY ID
      getServiceById: (serviceId) =>
        get().services.find((service) => service.id === serviceId),

      // GET SERVICE BY SLUG
      getServiceBySlug: (slug) =>
        get().services.find(
          (service) => normalizeText(service.slug) === normalizeText(slug),
        ),

      // GET PUBLIC SERVICES
      getPublicServices: () => {
        const providers = useServiceProviderStore.getState().providers;

        return get().services.filter((service) => {
          const provider = findServiceProvider(providers, service);

          return (
            service.active === true &&
            service.listingStatus === "active" &&
            service.availability !== "temporarily-unavailable" &&
            provider?.status === "active" &&
            provider?.verificationStatus === "approved" &&
            provider?.verified === true
          );
        });
      },

      // GET SERVICES BY CATEGORY
      getServicesByCategory: (category) =>
        get()
          .getPublicServices()
          .filter((service) => service.category === category),

      // GET SERVICES BY PROVIDER
      getServicesByProvider: (providerId) => {
        const providers = useServiceProviderStore.getState().providers;

        const normalizedId = normalizeText(providerId);

        const provider = providers.find(
          (item) =>
            normalizeText(item.id) === normalizedId ||
            normalizeText(item.slug) === normalizedId,
        );

        if (!provider) return [];

        const providerSlug = normalizeText(provider.slug);

        return get()
          .getPublicServices()
          .filter((service) => {
            return (
              normalizeText(service.providerId) ===
                normalizeText(provider.id) ||
              normalizeText(service.providerSlug) === providerSlug
            );
          });
      },

      // FILTER SERVICES
      getFilteredServices: (filters) => {
        const query = normalizeText(filters.search);

        const providers = useServiceProviderStore.getState().providers;

        let results = get()
          .getPublicServices()
          .filter((service) => {
            const provider = findServiceProvider(providers, service);

            if (!provider) return false;

            const searchableText = [
              service.title,
              service.description,
              service.category,
              service.subcategory,
              service.providerName,
              provider.businessName,

              ...service.supportedBrands,
              ...service.supportedModels,
              ...service.features,
              ...provider.specialties,

              provider.location?.district,
              provider.location?.city,
              provider.location?.area,
              provider.location?.address,

              ...(service.serviceAreas ?? []),
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();

            const matchesSearch = !query || searchableText.includes(query);

            const matchesCategory =
              filters.category === "all" ||
              service.category === filters.category;

            const matchesVehicle =
              filters.vehicleType === "all" ||
              service.vehicleTypes.includes(filters.vehicleType) ||
              service.vehicleTypes.includes("all");

            const matchesBrand =
              !filters.brand ||
              service.supportedBrands.some(
                (brand) =>
                  normalizeText(brand) === normalizeText(filters.brand),
              );

            const matchesMinPrice =
              filters.minPrice === null ||
              (service.price ?? 0) >= filters.minPrice;

            const matchesMaxPrice =
              filters.maxPrice === null ||
              (service.price ?? 0) <= filters.maxPrice;

            const matchesDistrict = matchesLocation(
              provider.location?.district,
              filters.district,
            );

            const matchesCity = matchesLocation(
              provider.location?.city,
              filters.city,
            );

            const matchesArea = matchesLocation(
              provider.location?.area,
              filters.area,
            );

            const matchesProviderType =
              filters.providerType === "all" ||
              provider.providerType === filters.providerType;

            const matchesVerified =
              !filters.verifiedOnly || provider.verified === true;

            const matchesHomeService =
              !filters.homeServiceOnly || service.homeServiceAvailable === true;

            const matchesEmergency =
              !filters.emergencyServiceOnly ||
              service.emergencyServiceAvailable === true;

            const matchesAvailability =
              filters.availability === "all" ||
              service.availability === filters.availability;

            return (
              matchesSearch &&
              matchesCategory &&
              matchesVehicle &&
              matchesBrand &&
              matchesMinPrice &&
              matchesMaxPrice &&
              matchesDistrict &&
              matchesCity &&
              matchesArea &&
              matchesProviderType &&
              matchesVerified &&
              matchesHomeService &&
              matchesEmergency &&
              matchesAvailability
            );
          });

        // SORT SERVICES
        switch (filters.sort) {
          case "price-low":
            results = [...results].sort(
              (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
            );
            break;

          case "price-high":
            results = [...results].sort(
              (a, b) => (b.price ?? 0) - (a.price ?? 0),
            );
            break;

          case "rating":
            results = [...results].sort(
              (a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0),
            );
            break;

          case "popular":
            results = [...results].sort(
              (a, b) => (b.totalBookings ?? 0) - (a.totalBookings ?? 0),
            );
            break;

          case "latest":
          default:
            results = [...results].sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            );
        }

        return results;
      },

      // UPDATE SERVICE STATUS
      updateServiceStatus: (serviceId, status) => {
        set((state) => ({
          services: state.services.map((service) =>
            service.id === serviceId
              ? {
                  ...service,
                  listingStatus: status,
                  active: status === "active",
                  updatedAt: new Date().toISOString(),
                }
              : service,
          ),
        }));
      },

      // UPDATE SERVICE AVAILABILITY
      updateServiceAvailability: (serviceId, availability) => {
        set((state) => ({
          services: state.services.map((service) =>
            service.id === serviceId
              ? {
                  ...service,
                  availability,
                  updatedAt: new Date().toISOString(),
                }
              : service,
          ),
        }));
      },
    }),

    {
      name: "autonest-services",

      storage: createJSONStorage(() => localStorage),

      version: 4,

      partialize: (state) => ({
        services: state.services,
        deletedServices: state.deletedServices,
        permanentlyDeletedDemoServiceIds:
          state.permanentlyDeletedDemoServiceIds,
      }),

      migrate: (persistedState) => {
        const state = persistedState as Partial<ServiceStore> | undefined;

        const savedServices = (state?.services ?? []).map(normalizeService);

        const deletedServices = (state?.deletedServices ?? []).map(
          normalizeService,
        );

        const permanentlyDeletedIds =
          state?.permanentlyDeletedDemoServiceIds ?? [];

        return {
          services: mergeDemoServices(
            savedServices,
            deletedServices,
            permanentlyDeletedIds,
          ),

          deletedServices,

          permanentlyDeletedDemoServiceIds: permanentlyDeletedIds,
        };
      },

      merge: (persistedState, currentState) => {
        const state = persistedState as Partial<ServiceStore> | undefined;

        if (!state) return currentState;

        const deletedServices = (state.deletedServices ?? []).map(
          normalizeService,
        );

        const permanentlyDeletedIds =
          state.permanentlyDeletedDemoServiceIds ?? [];

        return {
          ...currentState,

          deletedServices,

          permanentlyDeletedDemoServiceIds: permanentlyDeletedIds,

          services: mergeDemoServices(
            state.services ?? [],
            deletedServices,
            permanentlyDeletedIds,
          ),
        };
      },
    },
  ),
);

export default useServiceStore;
