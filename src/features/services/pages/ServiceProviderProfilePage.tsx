import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Bike,
  CalendarDays,
  Car,
  Clock3,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Wrench,
} from "lucide-react";

import useServiceStore from "../store/serviceStore";
import useServiceProviderStore from "../store/serviceProviderStore";
import { demoServiceProviders } from "../data/serviceProviders";
import { useLanguage } from "../../../i18n/useLanguage";

import type {
  Service,
  ServiceCategory,
  ServiceProvider,
} from "../types/service.types";

const categoryLabels: Record<ServiceCategory, { en: string; bn: string }> = {
  "vehicle-maintenance": {
    en: "Vehicle Maintenance",
    bn: "যানবাহন রক্ষণাবেক্ষণ",
  },
  "vehicle-repair": { en: "Vehicle Repair", bn: "যানবাহন মেরামত" },
  "engine-diagnostics": {
    en: "Engine Diagnostics",
    bn: "ইঞ্জিন ডায়াগনস্টিকস",
  },
  "electrical-services": {
    en: "Electrical Services",
    bn: "ইলেকট্রিক্যাল সার্ভিস",
  },
  "ac-services": { en: "AC Services", bn: "এসি সার্ভিস" },
  "body-paint": { en: "Body & Paint", bn: "বডি ও পেইন্ট" },
  detailing: { en: "Detailing", bn: "ডিটেইলিং" },
  "car-wash": { en: "Car Wash", bn: "কার ওয়াশ" },
  "tyre-wheel-services": {
    en: "Tyre & Wheel Services",
    bn: "টায়ার ও হুইল সার্ভিস",
  },
  "battery-services": { en: "Battery Services", bn: "ব্যাটারি সার্ভিস" },
  "glass-services": { en: "Glass Services", bn: "গ্লাস সার্ভিস" },
  "roadside-assistance": {
    en: "Roadside Assistance",
    bn: "রোডসাইড অ্যাসিস্ট্যান্স",
  },
  "vehicle-inspection": { en: "Vehicle Inspection", bn: "যানবাহন পরিদর্শন" },
  "accessories-installation": {
    en: "Accessories Installation",
    bn: "অ্যাক্সেসরিজ ইনস্টলেশন",
  },
  "motorcycle-services": {
    en: "Motorcycle Services",
    bn: "মোটরসাইকেল সার্ভিস",
  },
  "bicycle-services": { en: "Bicycle Services", bn: "সাইকেল সার্ভিস" },
  other: { en: "Other Services", bn: "অন্যান্য সার্ভিস" },
};

const providerTypeLabels: Record<string, { en: string; bn: string }> = {
  "service-center": { en: "Service Center", bn: "সার্ভিস সেন্টার" },
  workshop: { en: "Workshop", bn: "ওয়ার্কশপ" },
  "authorized-center": { en: "Authorized Center", bn: "অনুমোদিত সেন্টার" },
  "individual-technician": {
    en: "Individual Technician",
    bn: "ব্যক্তিগত টেকনিশিয়ান",
  },
  "mobile-service-provider": {
    en: "Mobile Service Provider",
    bn: "মোবাইল সার্ভিস প্রোভাইডার",
  },
};

const vehicleLabels: Record<string, { en: string; bn: string }> = {
  car: { en: "Car", bn: "গাড়ি" },
  motorcycle: { en: "Motorcycle", bn: "মোটরসাইকেল" },
  bicycle: { en: "Bicycle", bn: "সাইকেল" },
  all: { en: "All Vehicles", bn: "সব ধরনের যানবাহন" },
};

const normalizeText = (value?: string) =>
  value?.trim().toLowerCase().replace(/\s+/g, " ") ?? "";

const formatPrice = (price?: number) => {
  if (typeof price !== "number" || !Number.isFinite(price)) return null;
  return `৳${price.toLocaleString("en-BD")}`;
};

const getLocation = (location?: ServiceProvider["location"]) => {
  if (!location) return "";

  return [location.area, location.city, location.district, location.division]
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .join(", ");
};

const formatDate = (date: string, isBangla: boolean) => {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleDateString(isBangla ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const ServiceProviderProfilePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useLanguage();
  const isBangla = language === "bn";

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("latest");

  const providers = useServiceProviderStore((state) => state.providers);
  const deletedProviders = useServiceProviderStore(
    (state) => state.deletedProviders,
  );

  const services = useServiceStore((state) => state.services);
  const deletedServices = useServiceStore((state) => state.deletedServices);

  const t = (en: string, bn: string) => (isBangla ? bn : en);

  // Find the matching demo provider using the URL slug.
  const demoProvider = useMemo(() => {
    if (!slug) return undefined;

    return demoServiceProviders.find(
      (item) => normalizeText(item.slug) === normalizeText(slug),
    );
  }, [slug]);

  // Find the saved provider.
  const storedProvider = useMemo(() => {
    if (!slug) return undefined;

    const deletedIds = new Set(deletedProviders.map((item) => item.id));
    const deletedSlugs = new Set(
      deletedProviders.map((item) => normalizeText(item.slug)),
    );

    return providers.find((item) => {
      const itemSlug = normalizeText(item.slug);

      return (
        itemSlug === normalizeText(slug) &&
        !deletedIds.has(item.id) &&
        !deletedSlugs.has(itemSlug) &&
        item.status === "active" &&
        item.verificationStatus === "approved" &&
        item.verified
      );
    });
  }, [slug, providers, deletedProviders]);

  /*
   * IMPORTANT:
   * A saved provider may have an empty businessName.
   * Merge demo and saved data instead of simply using:
   * storedProvider ?? demoProvider
   */
  const profileProvider = useMemo<ServiceProvider | undefined>(() => {
    if (!storedProvider && !demoProvider) return undefined;

    if (!storedProvider) return demoProvider;
    if (!demoProvider) return storedProvider;

    const savedName = storedProvider.businessName?.trim();
    const demoName = demoProvider.businessName?.trim();

    return {
      ...demoProvider,
      ...storedProvider,

      // Always recover the business name when saved value is empty.
      businessName: savedName || demoName || "",

      // Preserve demo location fields if saved location is incomplete.
      location: {
        ...demoProvider.location,
        ...storedProvider.location,
        district:
          storedProvider.location?.district || demoProvider.location.district,
      },

      // Recover empty arrays from demo data.
      gallery:
        storedProvider.gallery?.length > 0
          ? storedProvider.gallery
          : demoProvider.gallery,

      specialties:
        storedProvider.specialties?.length > 0
          ? storedProvider.specialties
          : demoProvider.specialties,

      supportedVehicleTypes:
        storedProvider.supportedVehicleTypes?.length > 0
          ? storedProvider.supportedVehicleTypes
          : demoProvider.supportedVehicleTypes,

      supportedBrands:
        storedProvider.supportedBrands?.length > 0
          ? storedProvider.supportedBrands
          : demoProvider.supportedBrands,

      // Recover optional profile fields if the stored values are empty.
      description:
        storedProvider.description?.trim() || demoProvider.description,

      logo: storedProvider.logo || demoProvider.logo,
      coverImage: storedProvider.coverImage || demoProvider.coverImage,

      phone: storedProvider.phone?.trim() || demoProvider.phone,
      whatsapp: storedProvider.whatsapp || demoProvider.whatsapp,
      email: storedProvider.email || demoProvider.email,

      businessHours: storedProvider.businessHours?.length
        ? storedProvider.businessHours
        : demoProvider.businessHours,

      socialLinks: {
        ...demoProvider.socialLinks,
        ...storedProvider.socialLinks,
      },
    };
  }, [storedProvider, demoProvider]);

  // Resolve name from services as an additional fallback.
  const providerNameFromServices = useMemo(() => {
    if (!profileProvider) return "";

    const matchingService = services.find(
      (service) =>
        (service.providerId === profileProvider.id ||
          normalizeText(service.providerSlug) ===
            normalizeText(profileProvider.slug)) &&
        Boolean(service.providerName?.trim()),
    );

    return matchingService?.providerName?.trim() ?? "";
  }, [profileProvider, services]);

  // Find this provider's active services.
  const providerServices = useMemo(() => {
    if (!profileProvider) return [];

    const deletedIds = new Set(deletedServices.map((item) => item.id));

    return services.filter((service) => {
      const matchesId = service.providerId === profileProvider.id;

      const matchesSlug =
        normalizeText(service.providerSlug) ===
        normalizeText(profileProvider.slug);

      const belongsToProvider = matchesId || matchesSlug;

      return (
        belongsToProvider &&
        !deletedIds.has(service.id) &&
        service.active === true &&
        service.listingStatus === "active" &&
        service.availability !== "temporarily-unavailable"
      );
    });
  }, [profileProvider, services, deletedServices]);

  const displayName = useMemo(() => {
    const businessName = profileProvider?.businessName?.trim();

    if (businessName) return businessName;
    if (providerNameFromServices) return providerNameFromServices;

    const fallbackSlug = profileProvider?.slug || slug || "";

    if (fallbackSlug) {
      return fallbackSlug
        .split("-")
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    }

    return t("Service Provider", "সার্ভিস প্রোভাইডার");
  }, [profileProvider, providerNameFromServices, slug, isBangla]);

  const visibleServices = useMemo(() => {
    const keyword = normalizeText(search);

    const filtered = providerServices.filter((service) => {
      if (!keyword) return true;

      const searchableValues = [
        service.title,
        service.description,
        categoryLabels[service.category]?.en,
        categoryLabels[service.category]?.bn,
        ...service.features,
        ...service.supportedBrands,
      ];

      return searchableValues.some((value) =>
        normalizeText(value).includes(keyword),
      );
    });

    return [...filtered].sort((a, b) => {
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

      if (sort === "popular") {
        return (b.totalBookings ?? 0) - (a.totalBookings ?? 0);
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [providerServices, search, sort]);

  const getPriceLabel = (service: Service) => {
    const price = formatPrice(service.price);

    if (service.priceType === "quote-required") {
      return t("Request a quote", "মূল্য জানতে যোগাযোগ করুন");
    }

    if (service.priceType === "negotiable") {
      return price
        ? `${price} · ${t("Negotiable", "আলোচনা সাপেক্ষে")}`
        : t("Negotiable", "আলোচনা সাপেক্ষে");
    }

    if (service.priceType === "starting-from") {
      return price
        ? `${t("From", "শুরু")} ${price}`
        : t("Price on request", "মূল্য জানতে যোগাযোগ করুন");
    }

    return price ?? t("Price on request", "মূল্য জানতে যোগাযোগ করুন");
  };

  const getServiceDuration = (service: Service) => {
    if (!service.estimatedDuration) return "";

    const unitLabels = {
      minutes: t("minutes", "মিনিট"),
      hours: t("hours", "ঘণ্টা"),
      days: t("days", "দিন"),
    };

    return `${service.estimatedDuration} ${
      unitLabels[service.durationUnit ?? "hours"]
    }`;
  };

  if (!profileProvider) {
    return (
      <main className="min-h-screen bg-[var(--background)] px-4 py-16 text-[var(--text)]">
        <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
          <Wrench className="mx-auto mb-4 h-12 w-12 text-[var(--muted)]" />

          <h1 className="text-2xl font-bold">
            {t(
              "Service provider not found",
              "সার্ভিস প্রোভাইডার পাওয়া যায়নি",
            )}
          </h1>

          <p className="mt-3 text-sm text-[var(--muted)]">
            {t(
              "This provider may be unavailable or the profile link is incorrect.",
              "এই প্রোভাইডারটি বর্তমানে পাওয়া যাচ্ছে না অথবা প্রোফাইল লিংকটি সঠিক নয়।",
            )}
          </p>

          <Link
            to="/services"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--accent-foreground)]"
          >
            <ArrowLeft size={18} />
            {t("Explore Services", "সার্ভিস দেখুন")}
          </Link>
        </div>
      </main>
    );
  }

  const location = getLocation(profileProvider.location);

  const phoneVisible =
    profileProvider.contactPrivacy?.showPhone && Boolean(profileProvider.phone);

  const whatsappVisible =
    profileProvider.contactPrivacy?.showWhatsApp &&
    Boolean(profileProvider.whatsapp);

  const emailVisible =
    profileProvider.contactPrivacy?.showEmail && Boolean(profileProvider.email);

  const website = profileProvider.socialLinks?.website;

  return (
    <main className="min-h-screen bg-[var(--background)] pb-16 text-[var(--text)]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Link
          to="/services"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--text)]"
        >
          <ArrowLeft size={17} />
          {t("Back to Services", "সার্ভিসে ফিরে যান")}
        </Link>

        {/* Provider Header */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="relative h-48 bg-[var(--surface-secondary)] sm:h-64">
            {profileProvider.coverImage ? (
              <img
                src={profileProvider.coverImage}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Wrench className="h-16 w-16 text-[var(--muted)] opacity-40" />
              </div>
            )}
          </div>

          <div className="px-5 pb-6 sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
              <div className="relative z-10 -mt-12 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-[var(--surface)] bg-[var(--surface-secondary)] shadow-sm">
                {profileProvider.logo ? (
                  <img
                    src={profileProvider.logo}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Wrench className="h-10 w-10 text-[var(--muted)]" />
                )}
              </div>

              <div className="min-w-0 flex-1 sm:pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="break-words text-2xl font-bold sm:text-3xl">
                    {displayName}
                  </h1>

                  {profileProvider.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-secondary)] px-3 py-1 text-xs font-semibold">
                      <BadgeCheck size={15} />
                      {t("Verified", "যাচাইকৃত")}
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm text-[var(--muted)]">
                  {providerTypeLabels[profileProvider.providerType]?.[
                    isBangla ? "bn" : "en"
                  ] ?? profileProvider.providerType}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--muted)]">
                  {location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={16} />
                      {location}
                    </span>
                  )}

                  {typeof profileProvider.averageRating === "number" && (
                    <span className="inline-flex items-center gap-1.5">
                      <Star
                        className="fill-amber-400 text-amber-400"
                        size={16}
                      />
                      <strong className="text-[var(--text)]">
                        {profileProvider.averageRating.toFixed(1)}
                      </strong>
                      ({profileProvider.totalReviews ?? 0}{" "}
                      {t("reviews", "টি রিভিউ")})
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-5 sm:grid-cols-3">
              <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                <p className="text-2xl font-bold">{providerServices.length}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {t("Active Services", "সক্রিয় সার্ভিস")}
                </p>
              </div>

              <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                <p className="text-2xl font-bold">
                  {profileProvider.totalCompletedServices ?? 0}
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {t("Completed Services", "সম্পন্ন সার্ভিস")}
                </p>
              </div>

              <div className="col-span-2 rounded-xl bg-[var(--surface-secondary)] p-4 sm:col-span-1">
                <p className="text-2xl font-bold">
                  {profileProvider.supportedBrands?.length ?? 0}
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {t("Supported Brands", "সমর্থিত ব্র্যান্ড")}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-8">
            {/* About */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <h2 className="text-xl font-bold">
                {t("About Business", "প্রতিষ্ঠান সম্পর্কে")}
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[var(--muted)]">
                {profileProvider.description ||
                  t(
                    "No business description available.",
                    "প্রতিষ্ঠানের বিবরণ দেওয়া হয়নি।",
                  )}
              </p>

              {!!profileProvider.specialties?.length && (
                <div className="mt-6">
                  <h3 className="mb-3 text-sm font-semibold">
                    {t("Specialties", "বিশেষায়িত সেবা")}
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {profileProvider.specialties.map((specialty) => (
                      <span
                        key={specialty}
                        className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-1.5 text-xs"
                      >
                        {specialty}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {!!profileProvider.supportedVehicleTypes?.length && (
                <div className="mt-6">
                  <h3 className="mb-3 text-sm font-semibold">
                    {t("Supported Vehicles", "যেসব যানবাহনে সেবা দেয়")}
                  </h3>

                  <div className="flex flex-wrap gap-3">
                    {profileProvider.supportedVehicleTypes.map((vehicle) => {
                      const VehicleIcon =
                        vehicle === "car"
                          ? Car
                          : vehicle === "motorcycle" || vehicle === "bicycle"
                            ? Bike
                            : Wrench;

                      return (
                        <span
                          key={vehicle}
                          className="inline-flex items-center gap-2 rounded-xl bg-[var(--surface-secondary)] px-3 py-2 text-sm"
                        >
                          <VehicleIcon size={17} />
                          {vehicleLabels[vehicle]?.[isBangla ? "bn" : "en"] ??
                            vehicle}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {!!profileProvider.supportedBrands?.length && (
                <div className="mt-6">
                  <h3 className="mb-3 text-sm font-semibold">
                    {t("Supported Brands", "সমর্থিত ব্র্যান্ড")}
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {profileProvider.supportedBrands.map((brand) => (
                      <span
                        key={brand}
                        className="rounded-lg border border-[var(--border)] px-3 py-2 text-sm"
                      >
                        {brand}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Gallery */}
            {!!profileProvider.gallery?.length && (
              <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <h2 className="mb-5 text-xl font-bold">
                  {t("Business Gallery", "প্রতিষ্ঠানের গ্যালারি")}
                </h2>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {profileProvider.gallery.map((image, index) => (
                    <div
                      key={`${image}-${index}`}
                      className="aspect-[4/3] overflow-hidden rounded-xl bg-[var(--surface-secondary)]"
                    >
                      <img
                        src={image}
                        alt={`${displayName} ${index + 1}`}
                        className="h-full w-full object-cover transition duration-300 hover:scale-105"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Services */}
            <section>
              <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold">
                    {t("Services Offered", "প্রদত্ত সার্ভিসসমূহ")}
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {providerServices.length}{" "}
                    {t(
                      "active services available",
                      "টি সক্রিয় সার্ভিস রয়েছে",
                    )}
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t("Search services...", "সার্ভিস খুঁজুন...")}
                    className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                  />

                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value)}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm outline-none"
                  >
                    <option value="latest">{t("Latest", "সর্বশেষ")}</option>
                    <option value="price-low">
                      {t("Price: Low to High", "কম মূল্য")}
                    </option>
                    <option value="price-high">
                      {t("Price: High to Low", "বেশি মূল্য")}
                    </option>
                    <option value="rating">
                      {t("Top Rated", "সর্বোচ্চ রেটিং")}
                    </option>
                    <option value="popular">
                      {t("Most Popular", "জনপ্রিয়")}
                    </option>
                  </select>
                </div>
              </div>

              {visibleServices.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-12 text-center">
                  <Wrench className="mx-auto mb-3 h-10 w-10 text-[var(--muted)]" />

                  <h3 className="font-semibold">
                    {providerServices.length === 0
                      ? t(
                          "No services listed yet",
                          "এখনো কোনো সার্ভিস যোগ করা হয়নি",
                        )
                      : t("No services found", "কোনো সার্ভিস পাওয়া যায়নি")}
                  </h3>

                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {providerServices.length === 0
                      ? t(
                          "Contact the provider to ask about available services.",
                          "সার্ভিস সম্পর্কে জানতে প্রোভাইডারের সাথে যোগাযোগ করুন।",
                        )
                      : t(
                          "Try another search keyword.",
                          "অন্য কোনো শব্দ দিয়ে খুঁজে দেখুন।",
                        )}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {visibleServices.map((service) => (
                    <article
                      key={service.id}
                      className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:-translate-y-1 hover:shadow-lg"
                    >
                      <Link
                        to={`/services/details/${service.slug}`}
                        className="block"
                      >
                        <div className="relative aspect-[16/9] bg-[var(--surface-secondary)]">
                          {service.images?.[0] ? (
                            <img
                              src={service.images[0]}
                              alt={service.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Wrench className="h-12 w-12 text-[var(--muted)] opacity-40" />
                            </div>
                          )}

                          {service.featured && (
                            <span className="absolute left-3 top-3 rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-[var(--accent-foreground)]">
                              {t("Featured", "বিশেষ")}
                            </span>
                          )}
                        </div>

                        <div className="p-4">
                          <p className="text-xs font-medium text-[var(--muted)]">
                            {categoryLabels[service.category]?.[
                              isBangla ? "bn" : "en"
                            ] ?? service.category}
                          </p>

                          <h3 className="mt-2 line-clamp-2 font-bold">
                            {service.title}
                          </h3>

                          <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--muted)]">
                            {service.description}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
                            {typeof service.averageRating === "number" && (
                              <span className="inline-flex items-center gap-1">
                                <Star
                                  size={14}
                                  className="fill-amber-400 text-amber-400"
                                />
                                {service.averageRating.toFixed(1)}
                              </span>
                            )}

                            {getServiceDuration(service) && (
                              <span className="inline-flex items-center gap-1">
                                <Clock3 size={14} />
                                {getServiceDuration(service)}
                              </span>
                            )}

                            {service.homeServiceAvailable && (
                              <span>{t("Home Service", "হোম সার্ভিস")}</span>
                            )}
                          </div>

                          <div className="mt-4 border-t border-[var(--border)] pt-3">
                            <p className="font-bold">
                              {getPriceLabel(service)}
                            </p>
                          </div>
                        </div>
                      </Link>

                      <div className="px-4 pb-4">
                        <Link
                          to={`/services/details/${service.slug}`}
                          className="block rounded-xl bg-[var(--accent)] px-4 py-2.5 text-center text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
                        >
                          {t("View Details", "বিস্তারিত দেখুন")}
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="min-w-0 space-y-5 self-start">
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="text-lg font-bold">
                {t("Contact Information", "যোগাযোগের তথ্য")}
              </h2>

              <div className="mt-5 space-y-4">
                {phoneVisible && (
                  <a
                    href={`tel:${profileProvider.phone}`}
                    className="flex items-center gap-3 text-sm transition hover:text-[var(--accent)]"
                  >
                    <span className="rounded-xl bg-[var(--surface-secondary)] p-2.5">
                      <Phone size={18} />
                    </span>
                    <span className="min-w-0 break-all">
                      {profileProvider.phone}
                    </span>
                  </a>
                )}

                {whatsappVisible && (
                  <a
                    href={`https://wa.me/${profileProvider.whatsapp?.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 text-sm transition hover:text-[var(--accent)]"
                  >
                    <span className="rounded-xl bg-[var(--surface-secondary)] p-2.5">
                      <MessageCircle size={18} />
                    </span>
                    <span className="min-w-0 break-all">
                      {profileProvider.whatsapp}
                    </span>
                  </a>
                )}

                {emailVisible && (
                  <a
                    href={`mailto:${profileProvider.email}`}
                    className="flex items-center gap-3 text-sm transition hover:text-[var(--accent)]"
                  >
                    <span className="rounded-xl bg-[var(--surface-secondary)] p-2.5">
                      <Mail size={18} />
                    </span>
                    <span className="min-w-0 break-all">
                      {profileProvider.email}
                    </span>
                  </a>
                )}

                {website && (
                  <a
                    href={website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 break-all text-sm transition hover:text-[var(--accent)]"
                  >
                    <span className="rounded-xl bg-[var(--surface-secondary)] p-2.5">
                      <Globe size={18} />
                    </span>
                    {website}
                  </a>
                )}

                {!phoneVisible &&
                  !whatsappVisible &&
                  !emailVisible &&
                  !website && (
                    <p className="text-sm leading-6 text-[var(--muted)]">
                      {t(
                        "The provider has not made contact information public.",
                        "প্রোভাইডার যোগাযোগের তথ্য প্রকাশ করেননি।",
                      )}
                    </p>
                  )}
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="text-lg font-bold">
                {t("Business Location", "প্রতিষ্ঠানের ঠিকানা")}
              </h2>

              <div className="mt-4 flex items-start gap-3">
                <span className="rounded-xl bg-[var(--surface-secondary)] p-2.5">
                  <MapPin size={19} />
                </span>

                <div className="min-w-0 text-sm leading-6">
                  <p className="font-medium">
                    {profileProvider.location.address ||
                      location ||
                      t("Address not provided", "ঠিকানা দেওয়া হয়নি")}
                  </p>
                  {profileProvider.location.address &&
                    location !== profileProvider.location.address && (
                      <p className="mt-1 text-[var(--muted)]">{location}</p>
                    )}
                </div>
              </div>
            </section>

            {!!profileProvider.businessHours?.length && (
              <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <h2 className="text-lg font-bold">
                  {t("Business Hours", "খোলার সময়")}
                </h2>

                <div className="mt-4 space-y-3">
                  {profileProvider.businessHours.map((hour) => {
                    const dayLabels: Record<string, string> = {
                      Saturday: "শনিবার",
                      Sunday: "রবিবার",
                      Monday: "সোমবার",
                      Tuesday: "মঙ্গলবার",
                      Wednesday: "বুধবার",
                      Thursday: "বৃহস্পতিবার",
                      Friday: "শুক্রবার",
                    };

                    return (
                      <div
                        key={hour.day}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="text-[var(--muted)]">
                          {isBangla
                            ? (dayLabels[hour.day] ?? hour.day)
                            : hour.day}
                        </span>

                        <span className="text-right font-medium">
                          {hour.closed
                            ? t("Closed", "বন্ধ")
                            : `${hour.open} - ${hour.close}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-[var(--surface-secondary)] p-2.5">
                  <ShieldCheck size={21} />
                </span>

                <div>
                  <h2 className="font-bold">
                    {t("Verified Provider", "যাচাইকৃত প্রোভাইডার")}
                  </h2>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {t(
                      "This provider has passed platform verification.",
                      "এই প্রোভাইডার প্ল্যাটফর্মের যাচাই প্রক্রিয়া সম্পন্ন করেছেন।",
                    )}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="flex items-center gap-3">
                <CalendarDays size={19} className="text-[var(--muted)]" />

                <div>
                  <p className="text-xs text-[var(--muted)]">
                    {t("Joined AutoNest", "AutoNest-এ যোগদান")}
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    {formatDate(profileProvider.createdAt, isBangla)}
                  </p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default ServiceProviderProfilePage;
