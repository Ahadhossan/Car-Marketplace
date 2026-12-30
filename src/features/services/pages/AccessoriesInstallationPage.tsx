import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BadgeCheck,
  MapPin,
  Wrench,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";

import useServiceStore from "../store/serviceStore";
import useServiceProviderStore from "../store/serviceProviderStore";
import { useLanguage } from "../../../i18n/useLanguage";
import type { Service, ServiceVehicleType } from "../types/service.types";

type VehicleFilter = ServiceVehicleType | "all";
type SortOption = "latest" | "price-low" | "price-high" | "rating";

const formatPrice = (price?: number) => {
  if (typeof price !== "number") return "Price on request";
  return `৳${price.toLocaleString("en-BD")}`;
};

function AccessoriesInstallationPage() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isBangla = language === "bn";

  const services = useServiceStore((state) => state.services);
  const deletedServices = useServiceStore((state) => state.deletedServices);

  const providers = useServiceProviderStore((state) => state.providers);
  const deletedProviders = useServiceProviderStore(
    (state) => state.deletedProviders,
  );

  const [search, setSearch] = useState("");
  const [vehicleType, setVehicleType] = useState<VehicleFilter>("all");
  const [district, setDistrict] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>("latest");
  const [showFilters, setShowFilters] = useState(false);

  const publicProviders = useMemo(() => {
    const deletedProviderIds = new Set(
      deletedProviders.map((provider) => provider.id),
    );

    return providers.filter(
      (provider) =>
        provider.status === "active" &&
        provider.verificationStatus === "approved" &&
        provider.verified === true &&
        !deletedProviderIds.has(provider.id),
    );
  }, [providers, deletedProviders]);

  const providerMap = useMemo(
    () => new Map(publicProviders.map((provider) => [provider.id, provider])),
    [publicProviders],
  );

  const districts = useMemo(
    () =>
      [
        ...new Set(
          publicProviders.map((provider) => provider.location.district),
        ),
      ]
        .filter(Boolean)
        .sort(),
    [publicProviders],
  );

  const filteredServices = useMemo(() => {
    const deletedServiceIds = new Set(
      deletedServices.map((service) => service.id),
    );

    const normalizedSearch = search.trim().toLowerCase();

    const result = services.filter((service) => {
      if (
        deletedServiceIds.has(service.id) ||
        service.category !== "accessories-installation" ||
        !service.active ||
        service.listingStatus !== "active" ||
        service.availability === "temporarily-unavailable"
      ) {
        return false;
      }

      const provider = providerMap.get(service.providerId);

      if (!provider) return false;

      const searchableText = [
        service.title,
        service.description,
        service.category,
        service.subcategory ?? "",
        service.providerName,
        provider.businessName,
        provider.description,
        ...(service.supportedBrands ?? []),
        ...(provider.specialties ?? []),
        ...(provider.supportedBrands ?? []),
        provider.location.district,
        provider.location.city ?? "",
        provider.location.area ?? "",
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      const matchesVehicle =
        vehicleType === "all" ||
        service.vehicleTypes.includes("all") ||
        service.vehicleTypes.includes(vehicleType);

      const matchesDistrict =
        !district || provider.location.district === district;

      const matchesVerified = !verifiedOnly || provider.verified;

      return (
        matchesSearch && matchesVehicle && matchesDistrict && matchesVerified
      );
    });

    return result.sort((a, b) => {
      if (sort === "price-low") {
        return (
          (a.price ?? Number.MAX_SAFE_INTEGER) -
          (b.price ?? Number.MAX_SAFE_INTEGER)
        );
      }

      if (sort === "price-high") {
        return (b.price ?? 0) - (a.price ?? 0);
      }

      if (sort === "rating") {
        return (b.averageRating ?? 0) - (a.averageRating ?? 0);
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [
    services,
    deletedServices,
    providerMap,
    search,
    vehicleType,
    district,
    verifiedOnly,
    sort,
  ]);

  const resetFilters = () => {
    setSearch("");
    setVehicleType("all");
    setDistrict("");
    setVerifiedOnly(false);
    setSort("latest");
  };

  const text = {
    title: isBangla
      ? "যানবাহনের অ্যাক্সেসরিজ ইনস্টলেশন"
      : "Accessories Installation",

    description: isBangla
      ? "গাড়ি, মোটরসাইকেল ও সাইকেলের বিভিন্ন অ্যাক্সেসরিজ ইনস্টলেশন সার্ভিস খুঁজুন। ড্যাশ ক্যামেরা, সাউন্ড সিস্টেম, লাইটিং, সিট কভার, সিকিউরিটি সিস্টেম ও অন্যান্য অ্যাক্সেসরিজ পেশাদারভাবে ইনস্টল করান।"
      : "Find professional vehicle accessories installation services, including dash cams, sound systems, lighting, seat covers, security systems and other automotive accessories.",

    search: isBangla
      ? "অ্যাক্সেসরিজ সার্ভিস বা প্রতিষ্ঠানের নাম খুঁজুন..."
      : "Search accessories services or providers...",

    filters: isBangla ? "ফিল্টার" : "Filters",

    allVehicles: isBangla ? "সব যানবাহন" : "All Vehicles",
    car: isBangla ? "গাড়ি" : "Car",
    motorcycle: isBangla ? "মোটরসাইকেল" : "Motorcycle",
    bicycle: isBangla ? "সাইকেল" : "Bicycle",

    district: isBangla ? "জেলা নির্বাচন করুন" : "Select district",

    verified: isBangla ? "শুধু যাচাইকৃত প্রতিষ্ঠান" : "Verified providers only",

    latest: isBangla ? "সর্বশেষ" : "Latest",
    lowPrice: isBangla ? "কম দাম আগে" : "Price: Low to High",
    highPrice: isBangla ? "বেশি দাম আগে" : "Price: High to Low",
    rating: isBangla ? "সর্বোচ্চ রেটিং" : "Top Rated",

    results: isBangla
      ? "টি অ্যাক্সেসরিজ ইনস্টলেশন সার্ভিস পাওয়া গেছে"
      : "accessories installation services found",

    empty: isBangla
      ? "কোনো অ্যাক্সেসরিজ ইনস্টলেশন সার্ভিস পাওয়া যায়নি"
      : "No accessories installation services found",

    emptyDescription: isBangla
      ? "নতুন করে সার্চ করুন অথবা ফিল্টার পরিবর্তন করুন।"
      : "Try another search or adjust your filters.",

    clear: isBangla ? "ফিল্টার মুছুন" : "Clear filters",

    details: isBangla ? "বিস্তারিত দেখুন" : "View Details",

    starting: isBangla ? "শুরু" : "Starting",

    requestQuote: isBangla ? "মূল্য জানতে যোগাযোগ করুন" : "Request a quote",

    location: isBangla ? "অবস্থান উল্লেখ নেই" : "Location not specified",

    verifiedBadge: isBangla ? "যাচাইকৃত" : "Verified",
  };

  const vehicleOptions: {
    value: VehicleFilter;
    label: string;
  }[] = [
    { value: "all", label: text.allVehicles },
    { value: "car", label: text.car },
    { value: "motorcycle", label: text.motorcycle },
    { value: "bicycle", label: text.bicycle },
  ];

  const ServiceCard = ({ service }: { service: Service }) => {
    const provider = providerMap.get(service.providerId);

    if (!provider) return null;

    const rating = service.averageRating ?? provider.averageRating;

    return (
      <article className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:-translate-y-0.5 hover:shadow-lg">
        <div className="relative flex h-44 items-center justify-center overflow-hidden bg-[var(--surface-secondary)]">
          {service.images?.[0] ? (
            <img
              src={service.images[0]}
              alt={service.title}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <Wrench size={48} className="text-[var(--muted)]" />
          )}

          {provider.verified && (
            <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-[var(--background)] px-2.5 py-1 text-xs font-semibold">
              <BadgeCheck size={14} className="text-[var(--accent)]" />
              {text.verifiedBadge}
            </span>
          )}
        </div>

        <div className="space-y-3 p-4">
          <div>
            <h2 className="line-clamp-2 font-bold text-[var(--text)]">
              {service.title}
            </h2>

            <button
              type="button"
              onClick={() => navigate(`/services/provider/${provider.slug}`)}
              className="mt-1 text-sm text-[var(--muted)] transition hover:text-[var(--text)]"
            >
              {provider.businessName}
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-sm text-[var(--muted)]">
            <MapPin size={15} />
            <span>
              {provider.location.area ? `${provider.location.area}, ` : ""}
              {provider.location.district || text.location}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
            <div>
              <p className="text-xs text-[var(--muted)]">{text.starting}</p>
              <p className="font-bold text-[var(--text)]">
                {service.priceType === "quote-required"
                  ? text.requestQuote
                  : formatPrice(service.price)}
              </p>
            </div>

            <div className="flex items-center gap-1 text-sm">
              <Star size={15} className="fill-amber-400 text-amber-400" />
              <span className="font-semibold text-[var(--text)]">
                {typeof rating === "number" ? rating.toFixed(1) : "0.0"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/services/details/${service.slug}`)}
            className="flex w-full items-center justify-center rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-black transition hover:brightness-95"
          >
            {text.details}
          </button>
        </div>
      </article>
    );
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-7 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-9">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)]/20">
            <Wrench size={25} />
          </div>

          <h1 className="text-2xl font-extrabold sm:text-3xl">{text.title}</h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            {text.description}
          </p>
        </header>

        <section className="mb-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={text.search}
                className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-11 pr-4 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((value) => !value)}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-semibold"
            >
              <SlidersHorizontal size={17} />
              {text.filters}
            </button>
          </div>

          {showFilters && (
            <div className="grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-2 lg:grid-cols-4">
              <select
                value={vehicleType}
                onChange={(event) =>
                  setVehicleType(event.target.value as VehicleFilter)
                }
                className="h-11 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
              >
                {vehicleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <select
                value={district}
                onChange={(event) => setDistrict(event.target.value)}
                className="h-11 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
              >
                <option value="">{text.district}</option>
                {districts.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="h-11 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm"
              >
                <option value="latest">{text.latest}</option>
                <option value="price-low">{text.lowPrice}</option>
                <option value="price-high">{text.highPrice}</option>
                <option value="rating">{text.rating}</option>
              </select>

              <label className="flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] px-3 text-sm">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(event) => setVerifiedOnly(event.target.checked)}
                  className="accent-[var(--accent)]"
                />
                {text.verified}
              </label>
            </div>
          )}
        </section>

        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm text-[var(--muted)]">
            <strong className="text-[var(--text)]">
              {filteredServices.length}
            </strong>{" "}
            {text.results}
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center gap-1.5 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)]"
          >
            <X size={15} />
            {text.clear}
          </button>
        </div>

        {filteredServices.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-16 text-center">
            <Wrench size={42} className="mx-auto mb-4 text-[var(--muted)]" />

            <h2 className="text-lg font-bold">{text.empty}</h2>

            <p className="mt-2 text-sm text-[var(--muted)]">
              {text.emptyDescription}
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-black"
            >
              {text.clear}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default AccessoriesInstallationPage;
