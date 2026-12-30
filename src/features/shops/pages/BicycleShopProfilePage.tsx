import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Bike,
  Building2,
  CalendarDays,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Search,
  ShieldCheck,
  Store,
  Tag,
} from "lucide-react";

import { demoBicycles } from "../../../data/bicycles";
import { useBicycleStore } from "../../../store/bicycleStore";
import type { Bicycle } from "../../../types/bicycle";
import { useLanguage } from "../../../i18n/useLanguage";

type SortOption = "recent" | "price-low" | "price-high" | "name";

type ShopProfile = {
  id: string;
  slug: string;
  name: string;
  coverImage: string;
  location: string;
  address: string;
  district: string;
  city: string;
  area: string;
  phone: string;
  showPhone: boolean;
  showWhatsApp: boolean;
  verified: boolean;
  joinedAt: string;
  bicycles: Bicycle[];
  brands: string[];
  totalStock: number;
  startingPrice: number;
};

const tx = (en: string, bn: string, language: string) =>
  language === "bn" ? bn : en;

const formatPrice = (price: number) => `৳${price.toLocaleString("en-BD")}`;

const createSlug = (name: string) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const normalizePhone = (phone: string) => phone.replace(/[^\d+]/g, "");

const getWhatsAppHref = (phone: string) => {
  let digits = phone.replace(/\D/g, "");

  if (!digits) return undefined;

  if (/^01[3-9]\d{8}$/.test(digits)) {
    digits = `88${digits}`;
  } else if (/^8801[3-9]\d{8}$/.test(digits)) {
    // Already in Bangladesh international format.
  } else if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  return `https://wa.me/${digits}`;
};

const formatDate = (value: string, language: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return tx("Not available", "তথ্য নেই", language);
  }

  return date.toLocaleDateString(language === "bn" ? "bn-BD" : "en-BD", {
    month: "long",
    year: "numeric",
  });
};

const isPublicShopBicycle = (bicycle: Bicycle) =>
  bicycle.sellerType === "shop" &&
  bicycle.listingStatus === "active" &&
  bicycle.status === "available" &&
  Number.isSafeInteger(bicycle.stock) &&
  bicycle.stock > 0;

export default function BicycleShopProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useLanguage();

  const bicycles = useBicycleStore((state) => state.bicycles);
  const deletedBicycles = useBicycleStore((state) => state.deletedBicycles);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("recent");

  // --------------------------------------------------
  // Resolve Shop Profile
  // --------------------------------------------------

  const shop = useMemo<ShopProfile | undefined>(() => {
    if (!slug) return undefined;

    const deletedIds = new Set(deletedBicycles.map((item) => item.bicycle.id));

    const deletedSlugs = new Set(
      deletedBicycles.map((item) => item.bicycle.slug),
    );

    const merged = new Map<string, Bicycle>();

    [...demoBicycles, ...bicycles].forEach((bicycle) => {
      if (
        deletedIds.has(bicycle.id) ||
        deletedSlugs.has(bicycle.slug) ||
        !isPublicShopBicycle(bicycle)
      ) {
        return;
      }

      const key = bicycle.slug || bicycle.id;
      const existing = merged.get(key);

      if (
        !existing ||
        new Date(bicycle.updatedAt || bicycle.createdAt).getTime() >
          new Date(existing.updatedAt || existing.createdAt).getTime()
      ) {
        merged.set(key, bicycle);
      }
    });

    const shopBicycles = Array.from(merged.values()).filter(
      (bicycle) => createSlug(bicycle.sellerName) === slug,
    );

    if (shopBicycles.length === 0) return undefined;

    const first = shopBicycles[0];
    const locationDetails = first.locationDetails;

    const brands = Array.from(
      new Set(shopBicycles.map((item) => item.brand).filter(Boolean)),
    ).sort();

    const totalStock = shopBicycles.reduce((sum, item) => sum + item.stock, 0);

    const listingDates = shopBicycles
      .map((item) => item.createdAt)
      .filter(Boolean)
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    const oldestDate = listingDates[0] || first.createdAt;

    return {
      id: first.sellerId,
      slug,
      name: first.sellerName,
      coverImage: first.images?.[0] || "",
      location:
        first.location ||
        [
          locationDetails?.area,
          locationDetails?.city,
          locationDetails?.district,
        ]
          .filter(Boolean)
          .join(", "),
      address: first.address || "",
      district: locationDetails?.district || "",
      city: locationDetails?.city || "",
      area: locationDetails?.area || "",
      phone: first.phone || "",
      showPhone: first.contactPrivacy?.showPhone === true,
      showWhatsApp: first.contactPrivacy?.showWhatsApp === true,
      verified: shopBicycles.some(
        (item) =>
          item.sellerVerified || item.sellerVerificationStatus === "verified",
      ),
      joinedAt: oldestDate,
      bicycles: shopBicycles,
      brands,
      totalStock,
      startingPrice: Math.min(...shopBicycles.map((item) => item.price)),
    };
  }, [slug, bicycles, deletedBicycles]);

  // --------------------------------------------------
  // Search and Sort Inventory
  // --------------------------------------------------

  const filteredBicycles = useMemo(() => {
    if (!shop) return [];

    const keyword = search.trim().toLowerCase();

    const result = shop.bicycles.filter((bicycle) => {
      const searchableText = [
        bicycle.title,
        bicycle.brand,
        bicycle.model,
        bicycle.variant,
        bicycle.bicycleType,
        bicycle.condition,
        bicycle.frameSize,
        bicycle.frameMaterial,
        bicycle.wheelSize,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return !keyword || searchableText.includes(keyword);
    });

    return result.sort((a, b) => {
      switch (sort) {
        case "price-low":
          return a.price - b.price;

        case "price-high":
          return b.price - a.price;

        case "name":
          return a.title.localeCompare(b.title);

        case "recent":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [shop, search, sort]);

  // --------------------------------------------------
  // Not Found
  // --------------------------------------------------

  if (!shop) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-16 text-[var(--text)]">
        <div className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-sm">
          <Store size={48} className="mx-auto mb-5 text-[var(--muted)]" />

          <h1 className="text-2xl font-bold">
            {tx("Bicycle Shop Not Found", "সাইকেল শপ পাওয়া যায়নি", language)}
          </h1>

          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            {tx(
              "This shop may no longer have active bicycle listings.",
              "এই শপে বর্তমানে কোনো সক্রিয় সাইকেল লিস্টিং নেই।",
              language,
            )}
          </p>

          <Link
            to="/shops/bicycle"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
          >
            <ArrowLeft size={17} />
            {tx("Browse Bicycle Shops", "সাইকেল শপ দেখুন", language)}
          </Link>
        </div>
      </main>
    );
  }

  // --------------------------------------------------
  // Derived Information
  // --------------------------------------------------

  const phone = normalizePhone(shop.phone);

  const phoneHref = shop.showPhone && phone ? `tel:${phone}` : undefined;

  const whatsappHref =
    shop.showWhatsApp && phone ? getWhatsAppHref(shop.phone) : undefined;

  const stats = [
    {
      icon: Bike,
      label: tx("Bicycle Models", "সাইকেল মডেল", language),
      value: shop.bicycles.length,
    },
    {
      icon: Package,
      label: tx("Total Stock", "মোট স্টক", language),
      value: shop.totalStock,
    },
    {
      icon: Tag,
      label: tx("Available Brands", "উপলভ্য ব্র্যান্ড", language),
      value: shop.brands.length,
    },
    {
      icon: CalendarDays,
      label: tx("Starting Price", "শুরুর দাম", language),
      value: formatPrice(shop.startingPrice),
    },
  ];

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15";

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text)] transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
          <Link to="/" className="transition hover:text-[var(--accent)]">
            {tx("Home", "হোম", language)}
          </Link>

          <span>/</span>

          <Link
            to="/shops/bicycle"
            className="transition hover:text-[var(--accent)]"
          >
            {tx("Bicycle Shops", "সাইকেল শপ", language)}
          </Link>

          <span>/</span>

          <span className="text-[var(--text)]">{shop.name}</span>
        </div>

        {/* Back Link */}
        <Link
          to="/shops/bicycle"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--accent)]"
        >
          <ArrowLeft size={17} />
          {tx("Back to Bicycle Shops", "সাইকেল শপে ফিরে যান", language)}
        </Link>

        {/* ==========================================
            Cover and Shop Profile
        ========================================== */}

        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          {/* Cover */}
          <div className="relative h-52 bg-[var(--surface-secondary)] sm:h-72">
            {shop.coverImage ? (
              <img
                src={shop.coverImage}
                alt={`${shop.name} cover`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Bike size={90} className="text-[var(--muted)] opacity-30" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end gap-4 sm:bottom-7 sm:left-7">
              {/* Shop Logo */}
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-[var(--surface)] text-[var(--accent)] shadow-xl sm:h-24 sm:w-24">
                <Building2 size={38} />
              </div>

              {/* Shop Identity */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-white sm:text-3xl">
                    {shop.name}
                  </h1>

                  {shop.verified && (
                    <BadgeCheck size={24} className="text-[var(--accent)]" />
                  )}
                </div>

                <p className="mt-1 text-sm text-white/75">
                  {tx("Bicycle Shop", "সাইকেল শপ", language)}
                </p>

                <div className="mt-2 flex items-center gap-2 text-sm text-white/80">
                  <MapPin size={15} />

                  <span>
                    {shop.location ||
                      tx(
                        "Location not provided",
                        "লোকেশন দেওয়া হয়নি",
                        language,
                      )}
                  </span>
                </div>
              </div>

              {shop.verified && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300">
                  <ShieldCheck size={15} />
                  {tx("Verified Shop", "যাচাইকৃত শপ", language)}
                </span>
              )}
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 gap-5 p-5 sm:grid-cols-4 sm:p-7">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div key={stat.label} className="flex items-center gap-3">
                  <div className="rounded-xl bg-[var(--surface-secondary)] p-3">
                    <Icon size={21} className="text-[var(--accent)]" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-[var(--muted)]">{stat.label}</p>

                    <p className="mt-1 break-words text-lg font-bold text-[var(--text)]">
                      {stat.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ==========================================
            Main Content
        ========================================== */}

        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Left Content */}
          <div className="min-w-0 space-y-8">
            {/* About Shop */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <Store size={21} className="text-[var(--accent)]" />

                <h2 className="text-xl font-bold text-[var(--text)]">
                  {tx("About", "পরিচিতি", language)} {shop.name}
                </h2>
              </div>

              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                {tx(
                  `${shop.name} offers a range of bicycles from different brands. Explore available models, compare prices and contact the shop for product information.`,
                  `${shop.name}-এ বিভিন্ন ব্র্যান্ডের সাইকেল পাওয়া যাচ্ছে। উপলভ্য মডেল দেখুন, দাম তুলনা করুন এবং পণ্যের বিস্তারিত জানতে শপে যোগাযোগ করুন।`,
                  language,
                )}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                  <p className="text-xs text-[var(--muted)]">
                    {tx("Shop Location", "শপের অবস্থান", language)}
                  </p>

                  <p className="mt-2 font-semibold text-[var(--text)]">
                    {shop.location ||
                      tx("Not provided", "উল্লেখ করা হয়নি", language)}
                  </p>
                </div>

                <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                  <p className="text-xs text-[var(--muted)]">
                    {tx("Shop First Listed", "শপের প্রথম লিস্টিং", language)}
                  </p>

                  <p className="mt-2 font-semibold text-[var(--text)]">
                    {formatDate(shop.joinedAt, language)}
                  </p>
                </div>
              </div>

              {shop.verified && (
                <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck size={18} />

                  {tx(
                    "Verified Bicycle Shop on AutoNest",
                    "AutoNest-এ যাচাইকৃত সাইকেল শপ",
                    language,
                  )}
                </div>
              )}
            </section>

            {/* Brands and Specialties */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <Tag size={21} className="text-[var(--accent)]" />

                <h2 className="text-xl font-bold text-[var(--text)]">
                  {tx("Brands & Specialties", "ব্র্যান্ড ও বিশেষত্ব", language)}
                </h2>
              </div>

              <p className="mt-2 text-sm text-[var(--muted)]">
                {tx(
                  "Bicycle brands currently available at this shop.",
                  "এই শপে বর্তমানে উপলভ্য সাইকেল ব্র্যান্ডগুলো।",
                  language,
                )}
              </p>

              {shop.brands.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {shop.brands.map((brand) => (
                    <span
                      key={brand}
                      className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2 text-sm font-medium text-[var(--text)]"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-[var(--muted)]">
                  {tx(
                    "No brands have been added yet.",
                    "এখনো কোনো ব্র্যান্ড যোগ করা হয়নি।",
                    language,
                  )}
                </p>
              )}
            </section>

            {/* Shop Information */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <MapPin size={21} className="text-[var(--accent)]" />

                <h2 className="text-xl font-bold text-[var(--text)]">
                  {tx("Shop Information", "শপের তথ্য", language)}
                </h2>
              </div>

              <div className="mt-5 space-y-4">
                {[
                  {
                    label: tx("District", "জেলা", language),
                    value: shop.district,
                  },
                  {
                    label: tx("City", "শহর", language),
                    value: shop.city,
                  },
                  {
                    label: tx("Area", "এলাকা", language),
                    value: shop.area,
                  },
                  {
                    label: tx("Full Address", "সম্পূর্ণ ঠিকানা", language),
                    value: shop.address,
                  },
                ]
                  .filter((item) => item.value)
                  .map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-col gap-1 border-b border-[var(--border)] pb-4 last:border-0 last:pb-0 sm:flex-row sm:justify-between"
                    >
                      <span className="text-sm text-[var(--muted)]">
                        {item.label}
                      </span>

                      <span className="text-sm font-medium text-[var(--text)] sm:max-w-[65%] sm:text-right">
                        {item.value}
                      </span>
                    </div>
                  ))}

                {!shop.district &&
                  !shop.city &&
                  !shop.area &&
                  !shop.address && (
                    <p className="text-sm text-[var(--muted)]">
                      {tx(
                        "Detailed address has not been provided.",
                        "বিস্তারিত ঠিকানা দেওয়া হয়নি।",
                        language,
                      )}
                    </p>
                  )}
              </div>
            </section>

            {/* ======================================
                Bicycle Inventory
            ====================================== */}

            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-2xl font-bold text-[var(--text)]">
                    <Bike size={24} className="text-[var(--accent)]" />

                    {tx("Bicycle Inventory", "সাইকেল ইনভেন্টরি", language)}
                  </h2>

                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {tx(
                      "Explore available bicycles from this shop.",
                      "এই শপের উপলভ্য সাইকেলগুলো দেখুন।",
                      language,
                    )}
                  </p>
                </div>

                <span className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)]">
                  {filteredBicycles.length}{" "}
                  {tx("Available", "উপলভ্য", language)}
                </span>
              </div>

              {/* Search and Sort */}
              <div className="mb-6 grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-[1fr_auto]">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  />

                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={tx(
                      "Search bicycle, brand or model...",
                      "সাইকেল, ব্র্যান্ড বা মডেল খুঁজুন...",
                      language,
                    )}
                    className={`${inputClass} pl-11`}
                  />
                </div>

                <select
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as SortOption)
                  }
                  className={`${inputClass} md:w-auto`}
                  aria-label={tx("Sort bicycles", "সাইকেল সাজান", language)}
                >
                  <option value="recent">
                    {tx("Recently Added", "সাম্প্রতিক", language)}
                  </option>

                  <option value="price-low">
                    {tx("Price: Low to High", "দাম: কম থেকে বেশি", language)}
                  </option>

                  <option value="price-high">
                    {tx("Price: High to Low", "দাম: বেশি থেকে কম", language)}
                  </option>

                  <option value="name">
                    {tx("Name: A to Z", "নাম: A থেকে Z", language)}
                  </option>
                </select>
              </div>

              {/* Empty Inventory */}
              {filteredBicycles.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center">
                  <Bike
                    size={42}
                    className="mx-auto mb-4 text-[var(--muted)]"
                  />

                  <h3 className="text-lg font-semibold text-[var(--text)]">
                    {tx(
                      "No Bicycles Found",
                      "কোনো সাইকেল পাওয়া যায়নি",
                      language,
                    )}
                  </h3>

                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {tx(
                      "Try another search keyword.",
                      "অন্য কোনো শব্দ দিয়ে সার্চ করুন।",
                      language,
                    )}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {filteredBicycles.map((bicycle) => {
                    const detailPath =
                      bicycle.listingType === "new"
                        ? `/new-bicycles/${bicycle.slug}`
                        : `/bicycles/${bicycle.slug}`;

                    return (
                      <article
                        key={bicycle.id}
                        className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                      >
                        {/* Product Image */}
                        <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-secondary)]">
                          {bicycle.images?.[0] ? (
                            <img
                              src={bicycle.images[0]}
                              alt={bicycle.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Bike
                                size={55}
                                className="text-[var(--muted)] opacity-40"
                              />
                            </div>
                          )}

                          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                            <span className="rounded-lg bg-black/70 px-3 py-1.5 text-xs font-semibold text-white">
                              {bicycle.listingType === "new"
                                ? tx("New", "নতুন", language)
                                : tx("Used", "ব্যবহৃত", language)}
                            </span>

                            <span className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white">
                              {tx("Available", "উপলভ্য", language)}
                            </span>
                          </div>

                          {bicycle.sellerVerified && (
                            <div className="absolute right-3 top-3 rounded-full bg-[var(--surface)] p-2 text-emerald-500 shadow-sm">
                              <BadgeCheck size={17} />
                            </div>
                          )}
                        </div>

                        {/* Product Details */}
                        <div className="p-5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                              {bicycle.brand}
                            </p>

                            <span className="text-xs text-[var(--muted)]">
                              {bicycle.bicycleType}
                            </span>
                          </div>

                          <h3 className="mt-2 line-clamp-1 text-lg font-bold text-[var(--text)]">
                            {bicycle.title}
                          </h3>

                          <p className="mt-2 line-clamp-1 text-sm text-[var(--muted)]">
                            {[bicycle.model, bicycle.variant]
                              .filter(Boolean)
                              .join(" • ")}
                          </p>

                          <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[var(--surface-secondary)] p-3">
                            <div>
                              <p className="text-xs text-[var(--muted)]">
                                {tx("Condition", "অবস্থা", language)}
                              </p>

                              <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                                {bicycle.condition}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-[var(--muted)]">
                                {tx("Stock", "স্টক", language)}
                              </p>

                              <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                                {bicycle.stock}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-3">
                            <p className="text-xl font-bold text-[var(--accent)]">
                              {formatPrice(bicycle.price)}
                            </p>

                            <span className="text-xs text-[var(--muted)]">
                              {formatDate(bicycle.createdAt, language)}
                            </span>
                          </div>

                          <div className="mt-5 border-t border-[var(--border)] pt-4">
                            <Link
                              to={detailPath}
                              className="flex w-full items-center justify-center rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                            >
                              {tx(
                                "View Bicycle Details",
                                "সাইকেলের বিস্তারিত দেখুন",
                                language,
                              )}
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* ==========================================
              Contact Sidebar
          ========================================== */}

          <aside className="min-w-0 self-start">
            {/* Shop Contact */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <Building2 size={21} className="text-[var(--accent)]" />

                <h3 className="text-lg font-bold text-[var(--text)]">
                  {tx("Shop Contact", "শপের যোগাযোগ", language)}
                </h3>
              </div>

              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                {tx(
                  "Contact this shop for bicycle details, pricing, stock availability and purchasing information.",
                  "সাইকেলের বিস্তারিত, দাম, স্টক এবং কেনাকাটার তথ্য জানতে এই শপে যোগাযোগ করুন।",
                  language,
                )}
              </p>

              <div className="mt-6 space-y-5">
                {/* Address */}
                <div className="flex gap-3">
                  <MapPin
                    size={19}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />

                  <div className="min-w-0">
                    <p className="text-xs text-[var(--muted)]">
                      {tx("Address", "ঠিকানা", language)}
                    </p>

                    <p className="mt-1 break-words text-sm font-medium leading-6 text-[var(--text)]">
                      {shop.address ||
                        shop.location ||
                        tx("Not available", "তথ্য নেই", language)}
                    </p>
                  </div>
                </div>

                {/* Location */}
                {shop.location && (
                  <div className="flex gap-3">
                    <Building2
                      size={19}
                      className="shrink-0 text-[var(--accent)]"
                    />

                    <div className="min-w-0">
                      <p className="text-xs text-[var(--muted)]">
                        {tx("Location", "অবস্থান", language)}
                      </p>

                      <p className="mt-1 break-words text-sm font-medium text-[var(--text)]">
                        {shop.location}
                      </p>
                    </div>
                  </div>
                )}

                {/* Phone */}
                {shop.showPhone && (
                  <div className="flex gap-3">
                    <Phone
                      size={19}
                      className="shrink-0 text-[var(--accent)]"
                    />

                    <div className="min-w-0">
                      <p className="text-xs text-[var(--muted)]">
                        {tx("Phone", "ফোন", language)}
                      </p>

                      {phoneHref ? (
                        <a
                          href={phoneHref}
                          className="mt-1 block break-all text-sm font-medium text-[var(--text)] transition hover:text-[var(--accent)]"
                        >
                          {shop.phone}
                        </a>
                      ) : (
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {tx("Not available", "তথ্য নেই", language)}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Available Stock */}
                <div className="flex gap-3">
                  <Package
                    size={19}
                    className="shrink-0 text-[var(--accent)]"
                  />

                  <div>
                    <p className="text-xs text-[var(--muted)]">
                      {tx("Available Inventory", "উপলভ্য ইনভেন্টরি", language)}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                      {shop.totalStock}{" "}
                      {tx("Bicycles in stock", "টি সাইকেল স্টকে", language)}
                    </p>
                  </div>
                </div>

                {/* First Listing */}
                <div className="flex gap-3">
                  <CalendarDays
                    size={19}
                    className="shrink-0 text-[var(--accent)]"
                  />

                  <div>
                    <p className="text-xs text-[var(--muted)]">
                      {tx("First Listing", "প্রথম লিস্টিং", language)}
                    </p>

                    <p className="mt-1 text-sm font-medium text-[var(--text)]">
                      {formatDate(shop.joinedAt, language)}
                    </p>
                  </div>
                </div>

                {/* Verification */}
                <div className="flex gap-3">
                  <ShieldCheck
                    size={19}
                    className="shrink-0 text-[var(--accent)]"
                  />

                  <div>
                    <p className="text-xs text-[var(--muted)]">
                      {tx("Verification", "যাচাইকরণ", language)}
                    </p>

                    <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[var(--text)]">
                      {shop.verified ? (
                        <>
                          <CheckCircle2
                            size={15}
                            className="text-emerald-500"
                          />

                          {tx("Verified Shop", "যাচাইকৃত শপ", language)}
                        </>
                      ) : (
                        tx("Not Verified", "যাচাই করা হয়নি", language)
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Call */}
              {shop.showPhone && phoneHref && (
                <a
                  href={phoneHref}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  <Phone size={18} />

                  {tx("Call Bicycle Shop", "শপে কল করুন", language)}
                </a>
              )}

              {/* WhatsApp */}
              {shop.showWhatsApp && whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3.5 font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                >
                  <MessageCircle size={18} />

                  {tx(
                    "Contact on WhatsApp",
                    "WhatsApp-এ যোগাযোগ করুন",
                    language,
                  )}
                </a>
              )}

              {/* Private Contact Notice */}
              {!phoneHref && !whatsappHref && (
                <div className="mt-6 rounded-xl bg-[var(--surface-secondary)] p-4 text-center">
                  <p className="text-sm leading-6 text-[var(--muted)]">
                    {tx(
                      "Contact information is currently private.",
                      "যোগাযোগের তথ্য বর্তমানে গোপন রাখা হয়েছে।",
                      language,
                    )}
                  </p>
                </div>
              )}
            </section>

            {/* ======================================
                Quick Inventory Summary
            ====================================== */}

            <section className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h3 className="text-lg font-bold text-[var(--text)]">
                {tx("Inventory Summary", "ইনভেন্টরি সারাংশ", language)}
              </h3>

              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[var(--muted)]">
                    {tx("Bicycle Models", "সাইকেল মডেল", language)}
                  </span>

                  <span className="font-bold text-[var(--text)]">
                    {shop.bicycles.length}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[var(--muted)]">
                    {tx("Total Stock", "মোট স্টক", language)}
                  </span>

                  <span className="font-bold text-[var(--text)]">
                    {shop.totalStock}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[var(--muted)]">
                    {tx("Brands", "ব্র্যান্ড", language)}
                  </span>

                  <span className="font-bold text-[var(--text)]">
                    {shop.brands.length}
                  </span>
                </div>

                <div className="border-t border-[var(--border)] pt-4">
                  <p className="text-xs text-[var(--muted)]">
                    {tx("Starting Price", "শুরুর দাম", language)}
                  </p>

                  <p className="mt-1 text-2xl font-bold text-[var(--accent)]">
                    {formatPrice(shop.startingPrice)}
                  </p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
