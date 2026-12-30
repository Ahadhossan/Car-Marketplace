import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  Service,
  ServiceCategory,
  ServiceFilters,
} from "../types/service.types";

import { vehicleInspectionServices } from "../data/vehicleInspectionServices";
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

const mergeDemoServices = (
  savedServices: Service[],
  deletedServices: Service[],
  permanentlyDeletedIds: string[] = [],
): Service[] => {
  const saved = savedServices.map(normalizeService);

  const excludedIds = new Set([
    ...deletedServices.map((service) => service.id),
    ...deletedServices.map((service) => service.slug),
    ...permanentlyDeletedIds,
  ]);

  const savedIds = new Set(saved.map((service) => service.id));
  const savedSlugs = new Set(saved.map((service) => service.slug));

  const demos = vehicleInspectionServices
    .map(normalizeService)
    .filter((service) => {
      if (excludedIds.has(service.id) || excludedIds.has(service.slug)) {
        return false;
      }

      if (savedIds.has(service.id) || savedSlugs.has(service.slug)) {
        return false;
      }

      return true;
    });

  return [...saved, ...demos];
};

const matchesLocation = (value: string | undefined, filter: string) =>
  !filter || (value ?? "").trim().toLowerCase() === filter.trim().toLowerCase();

const useServiceStore = create<ServiceStore>()(
  persist(
    (set, get) => ({
      services: vehicleInspectionServices.map(normalizeService),
      deletedServices: [],
      permanentlyDeletedDemoServiceIds: [],

      addService: (service) => {
        const normalized = normalizeService(service);

        set((state) => {
          const duplicate = state.services.some(
            (item) =>
              item.id === normalized.id || item.slug === normalized.slug,
          );

          if (duplicate) return state;

          return {
            services: [...state.services, normalized],
          };
        });
      },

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

      restoreService: (serviceId) => {
        set((state) => {
          const service = state.deletedServices.find(
            (item) => item.id === serviceId,
          );

          if (!service) return state;

          const duplicate = state.services.some(
            (item) => item.id === service.id || item.slug === service.slug,
          );

          if (duplicate) return state;

          return {
            deletedServices: state.deletedServices.filter(
              (item) => item.id !== serviceId,
            ),
            services: [...state.services, normalizeService(service)],
            permanentlyDeletedDemoServiceIds:
              state.permanentlyDeletedDemoServiceIds.filter(
                (id) => id !== serviceId,
              ),
          };
        });
      },

      permanentlyDeleteService: (serviceId) => {
        set((state) => {
          const service = [...state.services, ...state.deletedServices].find(
            (item) => item.id === serviceId,
          );

          const isDemoService = vehicleInspectionServices.some(
            (item) => item.id === serviceId || item.slug === service?.slug,
          );

          return {
            services: state.services.filter((item) => item.id !== serviceId),
            deletedServices: state.deletedServices.filter(
              (item) => item.id !== serviceId,
            ),
            permanentlyDeletedDemoServiceIds: isDemoService
              ? [
                  ...new Set([
                    ...state.permanentlyDeletedDemoServiceIds,
                    serviceId,
                  ]),
                ]
              : state.permanentlyDeletedDemoServiceIds,
          };
        });
      },

      getServiceById: (serviceId) =>
        get().services.find((service) => service.id === serviceId),

      getServiceBySlug: (slug) =>
        get().services.find((service) => service.slug === slug),

      getPublicServices: () => {
        const providers = useServiceProviderStore.getState().providers;

        return get().services.filter((service) => {
          const provider = providers.find(
            (item) => item.id === service.providerId,
          );

          return (
            service.active &&
            service.listingStatus === "active" &&
            service.availability !== "temporarily-unavailable" &&
            provider?.status === "active" &&
            provider.verificationStatus === "approved" &&
            provider.verified === true
          );
        });
      },

      getServicesByCategory: (category) =>
        get()
          .getPublicServices()
          .filter((service) => service.category === category),

      getServicesByProvider: (providerId) =>
        get()
          .getPublicServices()
          .filter((service) => service.providerId === providerId),

      getFilteredServices: (filters) => {
        const query = filters.search.trim().toLowerCase();

        const providers = useServiceProviderStore.getState().providers;

        let results = get()
          .getPublicServices()
          .filter((service) => {
            const provider = providers.find(
              (item) => item.id === service.providerId,
            );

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
              provider.location.district,
              provider.location.city,
              provider.location.area,
              provider.location.address,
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
                (brand) => brand.toLowerCase() === filters.brand.toLowerCase(),
              );

            const matchesMinPrice =
              filters.minPrice === null ||
              (service.price ?? 0) >= filters.minPrice;

            const matchesMaxPrice =
              filters.maxPrice === null ||
              (service.price ?? 0) <= filters.maxPrice;

            const matchesDistrict = matchesLocation(
              provider.location.district,
              filters.district,
            );

            const matchesCity = matchesLocation(
              provider.location.city,
              filters.city,
            );

            const matchesArea = matchesLocation(
              provider.location.area,
              filters.area,
            );

            const matchesProviderType =
              filters.providerType === "all" ||
              provider.providerType === filters.providerType;

            const matchesVerified = !filters.verifiedOnly || provider.verified;

            const matchesHomeService =
              !filters.homeServiceOnly || service.homeServiceAvailable;

            const matchesEmergency =
              !filters.emergencyServiceOnly ||
              service.emergencyServiceAvailable;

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
      version: 2,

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
