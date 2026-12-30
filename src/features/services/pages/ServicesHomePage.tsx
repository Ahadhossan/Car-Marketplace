import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wrench,
  Settings,
  Activity,
  Zap,
  Snowflake,
  Paintbrush,
  Sparkles,
  CarFront,
  CircleDot,
  BatteryCharging,
  Glasses,
  Truck,
  ClipboardCheck,
  Package,
  Bike,
  Search,
  MapPin,
  ArrowRight,
  Star,
  ShieldCheck,
  Clock,
  Store,
} from "lucide-react";

import useServiceStore from "../store/serviceStore";
import useServiceProviderStore from "../store/serviceProviderStore";
import { useLanguage } from "../../../i18n/useLanguage";

import type {
  Service,
  ServiceCategory,
  ServiceProvider,
} from "../types/service.types";

interface CategoryItem {
  id: ServiceCategory;
  en: string;
  bn: string;
  icon: typeof Wrench;
  color: string;
}

const categories: CategoryItem[] = [
  {
    id: "vehicle-maintenance",
    en: "Vehicle Maintenance",
    bn: "গাড়ির রক্ষণাবেক্ষণ",
    icon: Wrench,
    color: "bg-blue-500/10 text-blue-500",
  },
  {
    id: "vehicle-repair",
    en: "Vehicle Repair",
    bn: "গাড়ি মেরামত",
    icon: Settings,
    color: "bg-orange-500/10 text-orange-500",
  },
  {
    id: "engine-diagnostics",
    en: "Engine Diagnostics",
    bn: "ইঞ্জিন ডায়াগনস্টিক",
    icon: Activity,
    color: "bg-purple-500/10 text-purple-500",
  },
  {
    id: "electrical-services",
    en: "Electrical Services",
    bn: "ইলেকট্রিক্যাল সার্ভিস",
    icon: Zap,
    color: "bg-yellow-500/10 text-yellow-500",
  },
  {
    id: "ac-services",
    en: "AC Services",
    bn: "এসি সার্ভিস",
    icon: Snowflake,
    color: "bg-cyan-500/10 text-cyan-500",
  },
  {
    id: "body-paint",
    en: "Body & Paint",
    bn: "বডি ও পেইন্ট",
    icon: Paintbrush,
    color: "bg-pink-500/10 text-pink-500",
  },
  {
    id: "detailing",
    en: "Car Detailing",
    bn: "কার ডিটেইলিং",
    icon: Sparkles,
    color: "bg-indigo-500/10 text-indigo-500",
  },
  {
    id: "car-wash",
    en: "Car Wash",
    bn: "কার ওয়াশ",
    icon: CarFront,
    color: "bg-sky-500/10 text-sky-500",
  },
  {
    id: "tyre-wheel-services",
    en: "Tyre & Wheel Services",
    bn: "টায়ার ও হুইল সার্ভিস",
    icon: CircleDot,
    color: "bg-rose-500/10 text-rose-500",
  },
  {
    id: "battery-services",
    en: "Battery Services",
    bn: "ব্যাটারি সার্ভিস",
    icon: BatteryCharging,
    color: "bg-green-500/10 text-green-500",
  },
  {
    id: "glass-services",
    en: "Glass Services",
    bn: "গ্লাস সার্ভিস",
    icon: Glasses,
    color: "bg-teal-500/10 text-teal-500",
  },
  {
    id: "roadside-assistance",
    en: "Roadside Assistance",
    bn: "রোডসাইড সহায়তা",
    icon: Truck,
    color: "bg-red-500/10 text-red-500",
  },
  {
    id: "vehicle-inspection",
    en: "Vehicle Inspection",
    bn: "গাড়ি পরিদর্শন",
    icon: ClipboardCheck,
    color: "bg-violet-500/10 text-violet-500",
  },
  {
    id: "accessories-installation",
    en: "Accessories Installation",
    bn: "অ্যাক্সেসরিজ ইনস্টলেশন",
    icon: Package,
    color: "bg-amber-500/10 text-amber-500",
  },
  {
    id: "motorcycle-services",
    en: "Motorcycle Services",
    bn: "মোটরসাইকেল সার্ভিস",
    icon: Bike,
    color: "bg-lime-500/10 text-lime-600",
  },
  {
    id: "bicycle-services",
    en: "Bicycle Services",
    bn: "সাইকেল সার্ভিস",
    icon: Bike,
    color: "bg-emerald-500/10 text-emerald-500",
  },
  {
    id: "other",
    en: "Other Services",
    bn: "অন্যান্য সার্ভিস",
    icon: Store,
    color: "bg-gray-500/10 text-gray-500",
  },
];

const formatPrice = (price?: number) => {
  if (price === undefined || price === null) return "—";

  return `৳${price.toLocaleString("en-BD")}`;
};

const ServicesHomePage = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isBn = language === "bn";

  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState("");

  const services = useServiceStore((state) => state.services);
  const providers = useServiceProviderStore((state) => state.providers);

  const publicServices = useMemo(() => {
    const publicProviders = new Set(
      providers
        .filter(
          (provider) =>
            provider.status === "active" &&
            provider.verificationStatus === "approved" &&
            provider.verified,
        )
        .map((provider) => provider.id),
    );

    return services.filter(
      (service) =>
        service.active &&
        service.listingStatus === "active" &&
        service.availability !== "temporarily-unavailable" &&
        publicProviders.has(service.providerId),
    );
  }, [services, providers]);

  const publicProviders = useMemo(
    () =>
      providers.filter(
        (provider) =>
          provider.status === "active" &&
          provider.verificationStatus === "approved" &&
          provider.verified,
      ),
    [providers],
  );

  const featuredServices = useMemo(
    () => publicServices.filter((service) => service.featured).slice(0, 6),
    [publicServices],
  );

  const popularServices = useMemo(
    () =>
      [...publicServices]
        .sort((a, b) => (b.totalBookings ?? 0) - (a.totalBookings ?? 0))
        .slice(0, 6),
    [publicServices],
  );

  const topProviders = useMemo(
    () =>
      [...publicProviders]
        .sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0))
        .slice(0, 4),
    [publicProviders],
  );

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return categories;

    return categories.filter((category) =>
      `${category.en} ${category.bn} ${category.id}`
        .toLowerCase()
        .includes(query),
    );
  }, [search]);

  const districtOptions = useMemo(
    () =>
      Array.from(
        new Set(
          publicProviders
            .map((provider) => provider.location.district)
            .filter(Boolean),
        ),
      ).sort(),
    [publicProviders],
  );

  const districtServices = useMemo(() => {
    if (!district) return popularServices;

    const providerIds = new Set(
      publicProviders
        .filter(
          (provider) =>
            provider.location.district.toLowerCase() === district.toLowerCase(),
        )
        .map((provider) => provider.id),
    );

    return publicServices
      .filter((service) => providerIds.has(service.providerId))
      .slice(0, 6);
  }, [district, publicProviders, publicServices, popularServices]);

  const getProvider = (providerId: string) =>
    publicProviders.find((provider) => provider.id === providerId);

  const openCategory = (category: ServiceCategory) => {
    navigate(`/services/${category}`);
  };

  const openService = (service: Service) => {
    navigate(`/services/details/${service.slug}`);
  };

  const openProvider = (provider: ServiceProvider) => {
    navigate(`/services/provider/${provider.slug}`);
  };

  const handleSearch = () => {
    const query = search.trim();

    navigate(
      `/services/search${query ? `?q=${encodeURIComponent(query)}` : ""}`,
    );
  };

  const sectionTitle = (en: string, bn: string) => (isBn ? bn : en);

  const ServiceCard = ({ service }: { service: Service }) => {
    const provider = getProvider(service.providerId);

    return (
      <button
        type="button"
        onClick={() => openService(service)}
        className="group min-w-0 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-left transition hover:-translate-y-1 hover:shadow-lg"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-secondary)]">
          {service.images?.[0] ? (
            <img
              src={service.images[0]}
              alt={service.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Wrench className="h-12 w-12 text-[var(--muted)]" />
            </div>
          )}

          {service.featured && (
            <span className="absolute left-3 top-3 rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-[var(--accent-foreground)]">
              {isBn ? "ফিচারড" : "Featured"}
            </span>
          )}
        </div>

        <div className="space-y-3 p-4">
          <div>
            <h3 className="line-clamp-1 font-semibold text-[var(--text)]">
              {service.title}
            </h3>
            <p className="mt-1 line-clamp-1 text-sm text-[var(--muted)]">
              {provider?.businessName ?? service.providerName}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[var(--text)]">
              {service.priceType === "quote-required"
                ? isBn
                  ? "মূল্য জানতে যোগাযোগ করুন"
                  : "Request a quote"
                : service.priceType === "starting-from"
                  ? `${isBn ? "শুরু" : "From"} ${formatPrice(service.price)}`
                  : formatPrice(service.price)}
            </span>

            {service.averageRating !== undefined && (
              <span className="flex items-center gap-1 text-sm text-[var(--text)]">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {service.averageRating.toFixed(1)}
              </span>
            )}
          </div>

          {provider && (
            <div className="flex items-center gap-1 text-xs text-[var(--muted)]">
              <MapPin className="h-3.5 w-3.5" />
              {provider.location.area ? `${provider.location.area}, ` : ""}
              {provider.location.district}
            </div>
          )}
        </div>
      </button>
    );
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2 text-sm font-medium">
              <Wrench className="h-4 w-4 text-[var(--accent)]" />
              {isBn
                ? "AutoNest সার্ভিস মার্কেটপ্লেস"
                : "AutoNest Services Marketplace"}
            </span>

            <h1 className="mt-6 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              {isBn
                ? "আপনার গাড়ির প্রয়োজনীয় সব সার্ভিস এক জায়গায়"
                : "Find the Right Service for Your Vehicle"}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-[var(--muted)]">
              {isBn
                ? "বিশ্বস্ত সার্ভিস প্রোভাইডার খুঁজুন, সার্ভিস তুলনা করুন এবং সহজেই বুকিং দিন।"
                : "Discover verified service providers, explore available services and book with confidence."}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4">
                <Search className="h-5 w-5 shrink-0 text-[var(--muted)]" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") handleSearch();
                  }}
                  placeholder={
                    isBn
                      ? "সার্ভিস বা ক্যাটাগরি খুঁজুন"
                      : "Search services or categories"
                  }
                  className="h-12 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
                />
              </div>

              <button
                type="button"
                onClick={handleSearch}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                <Search className="h-4 w-4" />
                {isBn ? "খুঁজুন" : "Search"}
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-5 text-sm text-[var(--muted)]">
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
                {isBn ? "যাচাইকৃত প্রোভাইডার" : "Verified Providers"}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--accent)]" />
                {isBn ? "সহজ বুকিং" : "Easy Booking"}
              </span>
            </div>
          </div>

          <div className="relative hidden md:block">
            <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-secondary)]">
              <img
                src="https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1200&q=85"
                alt="Vehicle maintenance workshop"
                className="h-[390px] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -left-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-lg">
              <p className="text-2xl font-bold">{publicServices.length}</p>
              <p className="text-sm text-[var(--muted)]">
                {isBn ? "সক্রিয় সার্ভিস" : "Active Services"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[var(--accent)]">
              {isBn ? "সার্ভিস ক্যাটাগরি" : "SERVICE CATEGORIES"}
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              {isBn
                ? "আপনার প্রয়োজনীয় সার্ভিস বেছে নিন"
                : "Explore Our Services"}
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)]">
            {categories.length} {isBn ? "টি ক্যাটাগরি" : "Categories"}
          </p>
        </div>

        {filteredCategories.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredCategories.map((category) => {
              const Icon = category.icon;

              const count = publicServices.filter(
                (service) => service.category === category.id,
              ).length;

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => openCategory(category.id)}
                  className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-md"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${category.color}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>

                  <h3 className="mt-4 text-sm font-semibold sm:text-base">
                    {isBn ? category.bn : category.en}
                  </h3>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--muted)]">
                      {count} {isBn ? "টি সার্ভিস" : "Services"}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[var(--muted)] transition group-hover:translate-x-1 group-hover:text-[var(--accent)]" />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-[var(--border)] p-8 text-center text-[var(--muted)]">
            {isBn ? "কোনো ক্যাটাগরি পাওয়া যায়নি।" : "No categories found."}
          </p>
        )}
      </section>

      {/* Featured Services */}
      {featuredServices.length > 0 && (
        <section className="border-y border-[var(--border)] bg-[var(--surface-secondary)]">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-sm font-semibold text-[var(--accent)]">
                {isBn ? "বিশেষভাবে নির্বাচিত" : "HANDPICKED"}
              </p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                {sectionTitle("Featured Services", "ফিচারড সার্ভিস")}
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredServices.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Popular Services */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold text-[var(--accent)]">
            {isBn ? "জনপ্রিয় সার্ভিস" : "POPULAR"}
          </p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            {sectionTitle("Popular Services", "জনপ্রিয় সার্ভিসসমূহ")}
          </h2>
        </div>

        {popularServices.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {popularServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">
            <Wrench className="mx-auto h-10 w-10 text-[var(--muted)]" />
            <h3 className="mt-4 font-semibold">
              {isBn ? "এখনো কোনো সার্ভিস নেই" : "No services available yet"}
            </h3>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {isBn
                ? "প্রোভাইডাররা সার্ভিস প্রকাশ করলে এখানে দেখা যাবে।"
                : "Services will appear here when providers publish them."}
            </p>
          </div>
        )}
      </section>

      {/* District Discovery */}
      <section className="border-y border-[var(--border)] bg-[var(--surface-secondary)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[var(--accent)]">
                {isBn ? "আপনার এলাকায়" : "NEAR YOUR LOCATION"}
              </p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                {sectionTitle(
                  "Find Services by District",
                  "জেলা অনুযায়ী সার্ভিস খুঁজুন",
                )}
              </h2>
            </div>

            <select
              value={district}
              onChange={(event) => setDistrict(event.target.value)}
              className="h-11 min-w-48 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm outline-none"
            >
              <option value="">{isBn ? "সব জেলা" : "All Districts"}</option>
              {districtOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {districtServices.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {districtServices.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-[var(--muted)]">
              {isBn
                ? "এই জেলায় এখনো কোনো সার্ভিস পাওয়া যায়নি।"
                : "No services found in this district yet."}
            </p>
          )}
        </div>
      </section>

      {/* Top Providers */}
      {topProviders.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-sm font-semibold text-[var(--accent)]">
              {isBn ? "বিশ্বস্ত প্রোভাইডার" : "TRUSTED PROVIDERS"}
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              {sectionTitle("Top Service Providers", "সেরা সার্ভিস প্রোভাইডার")}
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {topProviders.map((provider) => (
              <button
                key={provider.id}
                type="button"
                onClick={() => openProvider(provider)}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  {provider.logo ? (
                    <img
                      src={provider.logo}
                      alt={provider.businessName}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--surface-secondary)]">
                      <Store className="h-7 w-7 text-[var(--muted)]" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="line-clamp-1 font-semibold">
                      {provider.businessName}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[var(--muted)]">
                      <MapPin className="h-3 w-3" />
                      {provider.location.district}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-sm">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {provider.averageRating?.toFixed(1) ?? "—"}
                  </span>

                  <span className="flex items-center gap-1 text-xs font-medium text-green-600">
                    <ShieldCheck className="h-4 w-4" />
                    {isBn ? "যাচাইকৃত" : "Verified"}
                  </span>
                </div>

                <p className="mt-3 line-clamp-2 text-sm text-[var(--muted)]">
                  {provider.description}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

export default ServicesHomePage;
