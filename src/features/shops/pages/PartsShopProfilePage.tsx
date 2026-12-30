import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Bike,
  Building2,
  CalendarDays,
  CarFront,
  CheckCircle2,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Store,
  Tag,
  Wrench,
} from "lucide-react";

import { usePartStore } from "../../parts/store/partStore";
import type {
  PartProduct,
  PartVehicleType,
} from "../../parts/types/part.types";
import { useLanguage } from "../../../i18n/useLanguage";

type ProductSort = "latest" | "price-low" | "price-high" | "name";

type ShopProfile = {
  sellerId: string;
  slug: string;
  name: string;
  coverImage: string;
  verified: boolean;
  products: PartProduct[];
  brands: string[];
  vehicleTypes: PartVehicleType[];
  categories: string[];
  districts: string[];
  cities: string[];
  areas: string[];
  stockCount: number;
  startingPrice: number;
  joinedAt: string;
};

const tx = (en: string, bn: string, language: string) =>
  language === "bn" ? bn : en;

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const formatPrice = (price: number) =>
  `৳${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(price)}`;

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

const vehicleLabel = (type: PartVehicleType, language: string) => {
  const labels: Record<PartVehicleType, [string, string]> = {
    car: ["Cars", "গাড়ি"],
    motorcycle: ["Motorcycles", "মোটরসাইকেল"],
    bicycle: ["Bicycles", "সাইকেল"],
    universal: ["Universal", "সর্বজনীন"],
  };

  return labels[type][language === "bn" ? 1 : 0];
};

const categoryLabel = (category: string, language: string) => {
  const labels: Record<string, [string, string]> = {
    "engine-mechanical": ["Engine & Mechanical", "ইঞ্জিন ও মেকানিক্যাল"],
    "electrical-electronics": [
      "Electrical & Electronics",
      "ইলেকট্রিক্যাল ও ইলেকট্রনিক্স",
    ],
    "exterior-body-parts": ["Exterior & Body Parts", "বডি ও এক্সটেরিয়র পার্টস"],
    "interior-comfort": ["Interior & Comfort", "ইন্টেরিয়র ও কমফোর্ট"],
    "wheels-tyres": ["Wheels & Tyres", "চাকা ও টায়ার"],
    "brakes-suspension": ["Brakes & Suspension", "ব্রেক ও সাসপেনশন"],
    "lubricants-care": ["Lubricants & Care", "লুব্রিকেন্ট ও কেয়ার"],
    "safety-accessories": ["Safety & Accessories", "নিরাপত্তা ও অ্যাক্সেসরিজ"],
    "body-exterior": ["Body & Exterior", "বডি ও এক্সটেরিয়র"],
    "tyres-wheels-brakes": ["Tyres, Wheels & Brakes", "টায়ার, চাকা ও ব্রেক"],
    "helmets-riding-gear": ["Helmets & Riding Gear", "হেলমেট ও রাইডিং গিয়ার"],
    "lubricants-accessories": [
      "Lubricants & Accessories",
      "লুব্রিকেন্ট ও অ্যাক্সেসরিজ",
    ],
    "frames-forks": ["Frames & Forks", "ফ্রেম ও ফর্ক"],
    "chains-gears-pedals": ["Chains, Gears & Pedals", "চেইন, গিয়ার ও প্যাডেল"],
    "brakes-wheels": ["Brakes & Wheels", "ব্রেক ও চাকা"],
    "saddles-handlebars": ["Saddles & Handlebars", "সেডল ও হ্যান্ডেলবার"],
    "lights-safety": ["Lights & Safety", "লাইট ও নিরাপত্তা"],
    "repair-tools-kits": ["Repair Tools & Kits", "রিপেয়ার টুলস ও কিট"],
    "tools-workshop-equipment": [
      "Tools & Workshop Equipment",
      "টুলস ও ওয়ার্কশপ সরঞ্জাম",
    ],
  };

  const item = labels[category];

  if (item) {
    return item[language === "bn" ? 1 : 0];
  }

  return category.replace(/-/g, " ");
};

const vehicleIcon = (type: PartVehicleType) => {
  switch (type) {
    case "car":
      return CarFront;
    case "motorcycle":
    case "bicycle":
      return Bike;
    default:
      return Wrench;
  }
};

export default function PartsShopProfilePage() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useLanguage();

  const products = usePartStore((state) => state.products);
  const deletedProducts = usePartStore((state) => state.deletedProducts);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ProductSort>("latest");

  // --------------------------------------------------
  // Resolve Shop Profile
  // --------------------------------------------------

  const shop = useMemo<ShopProfile | undefined>(() => {
    if (!slug) return undefined;

    const deletedIds = new Set(deletedProducts.map((item) => item.id));

    const deletedSlugs = new Set(deletedProducts.map((item) => item.slug));

    const merged = new Map<string, PartProduct>();

    products.forEach((product) => {
      if (
        !product ||
        product.seller?.sellerType !== "shop" ||
        !product.active ||
        product.availability !== "available" ||
        !Number.isSafeInteger(product.stock) ||
        product.stock <= 0 ||
        deletedIds.has(product.id) ||
        deletedSlugs.has(product.slug)
      ) {
        return;
      }

      const key = product.slug || product.id;
      const existing = merged.get(key);

      if (
        !existing ||
        new Date(product.updatedAt || product.createdAt).getTime() >
          new Date(existing.updatedAt || existing.createdAt).getTime()
      ) {
        merged.set(key, product);
      }
    });

    const groups = new Map<string, PartProduct[]>();

    Array.from(merged.values()).forEach((product) => {
      const sellerId = product.seller.sellerId;

      if (!sellerId) return;

      const current = groups.get(sellerId) || [];
      current.push(product);
      groups.set(sellerId, current);
    });

    for (const [sellerId, items] of groups.entries()) {
      const sortedItems = [...items].sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt).getTime() -
          new Date(a.updatedAt || a.createdAt).getTime(),
      );

      const shopName =
        sortedItems
          .find((item) => item.seller.businessName?.trim())
          ?.seller.businessName?.trim() || "Parts Shop";

      const generatedSlug = `${
        slugify(shopName) || "parts-shop"
      }-${slugify(sellerId)}`;

      if (generatedSlug !== slug) continue;

      const unique = (values: string[]) =>
        [...new Set(values.filter(Boolean))].sort();

      const brands = unique(items.map((item) => item.brand));

      const vehicleTypes = [
        ...new Set(items.map((item) => item.vehicleType)),
      ] as PartVehicleType[];

      const categories = unique(items.map((item) => item.category));

      const districts = unique(
        items.map((item) => item.location?.district || ""),
      );

      const cities = unique(items.map((item) => item.location?.city || ""));

      const areas = unique(items.map((item) => item.location?.area || ""));

      const listingDates = items
        .map((item) => item.createdAt)
        .filter(Boolean)
        .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

      return {
        sellerId,
        slug: generatedSlug,
        name: shopName,
        coverImage:
          sortedItems.find((item) => item.images?.[0])?.images[0] || "",
        verified: items.some((item) => item.seller.verified),
        products: sortedItems,
        brands,
        vehicleTypes,
        categories,
        districts,
        cities,
        areas,
        stockCount: items.reduce((total, item) => total + item.stock, 0),
        startingPrice: Math.min(...items.map((item) => item.price)),
        joinedAt: listingDates[0] || sortedItems[0].createdAt,
      };
    }

    return undefined;
  }, [products, deletedProducts, slug]);

  // --------------------------------------------------
  // Search and Sort Inventory
  // --------------------------------------------------

  const filteredProducts = useMemo(() => {
    if (!shop) return [];

    const keyword = search.trim().toLowerCase();

    const result = shop.products.filter((product) => {
      const searchable = [
        product.name,
        product.description,
        product.brand,
        product.manufacturer || "",
        product.category,
        product.subcategory || "",
        product.sku || "",
        product.vehicleType,
        ...product.compatibility.flatMap((item) => [
          item.vehicleType,
          ...(item.brands || []),
          ...(item.models || []),
        ]),
      ]
        .join(" ")
        .toLowerCase();

      return !keyword || searchable.includes(keyword);
    });

    return result.sort((a, b) => {
      switch (sort) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "name":
          return a.name.localeCompare(b.name);
        case "latest":
        default:
          return (
            new Date(b.updatedAt || b.createdAt).getTime() -
            new Date(a.updatedAt || a.createdAt).getTime()
          );
      }
    });
  }, [shop, search, sort]);

  // --------------------------------------------------
  // Not Found
  // --------------------------------------------------

  if (!shop) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[var(--background)] px-4 py-16 text-[var(--text)]">
        <div className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-sm">
          <Store size={48} className="mx-auto mb-5 text-[var(--muted)]" />

          <h1 className="text-2xl font-bold">
            {tx("Parts Shop Not Found", "পার্টস শপ পাওয়া যায়নি", language)}
          </h1>

          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            {tx(
              "This shop may no longer have active parts listings.",
              "এই শপে বর্তমানে কোনো সক্রিয় পার্টস লিস্টিং নেই।",
              language,
            )}
          </p>

          <Link
            to="/shops/parts"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
          >
            <ArrowLeft size={17} />
            {tx("Browse Parts Shops", "পার্টস শপ দেখুন", language)}
          </Link>
        </div>
      </main>
    );
  }

  // --------------------------------------------------
  // Derived Information
  // --------------------------------------------------

  const location = [...shop.areas, ...shop.cities, ...shop.districts]
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index)
    .join(", ");

  const stats = [
    {
      icon: Package,
      label: tx("Total Products", "মোট পণ্য", language),
      value: shop.products.length,
    },
    {
      icon: ShieldCheck,
      label: tx("Total Stock", "মোট স্টক", language),
      value: shop.stockCount,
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

          <Link to="/parts" className="transition hover:text-[var(--accent)]">
            {tx("Parts & Accessories", "পার্টস ও অ্যাক্সেসরিজ", language)}
          </Link>

          <span>/</span>

          <Link
            to="/shops/parts"
            className="transition hover:text-[var(--accent)]"
          >
            {tx("Parts Shops", "পার্টস শপ", language)}
          </Link>

          <span>/</span>

          <span className="text-[var(--text)]">{shop.name}</span>
        </div>

        {/* Back Link */}

        <Link
          to="/shops/parts"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--accent)]"
        >
          <ArrowLeft size={17} />
          {tx("Back to Parts Shops", "পার্টস শপে ফিরে যান", language)}
        </Link>

        {/* Cover and Shop Profile */}

        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="relative h-52 bg-[var(--surface-secondary)] sm:h-72">
            {shop.coverImage ? (
              <img
                src={shop.coverImage}
                alt={`${shop.name} cover`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Store size={90} className="text-[var(--muted)] opacity-30" />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end gap-4 sm:bottom-7 sm:left-7">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-[var(--surface)] text-[var(--accent)] shadow-xl sm:h-24 sm:w-24">
                <Building2 size={38} />
              </div>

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
                  {tx("Automotive Parts Shop", "অটোমোটিভ পার্টস শপ", language)}
                </p>

                <div className="mt-2 flex items-center gap-2 text-sm text-white/80">
                  <MapPin size={15} />
                  <span>
                    {location ||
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

        {/* Main Content */}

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
                  `${shop.name} offers automotive parts and accessories across different vehicle categories. Explore available products, compare prices and check compatibility before purchasing.`,
                  `${shop.name}-এ বিভিন্ন ধরনের যানবাহনের পার্টস ও অ্যাক্সেসরিজ পাওয়া যাচ্ছে। পণ্য দেখুন, দাম তুলনা করুন এবং কেনার আগে আপনার গাড়ির সঙ্গে সামঞ্জস্য যাচাই করুন।`,
                  language,
                )}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                  <p className="text-xs text-[var(--muted)]">
                    {tx("Shop Location", "শপের অবস্থান", language)}
                  </p>

                  <p className="mt-2 font-semibold text-[var(--text)]">
                    {location ||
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
                    "Verified Parts Shop on AutoNest",
                    "AutoNest-এ যাচাইকৃত পার্টস শপ",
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
                  "Brands and product categories currently available at this shop.",
                  "এই শপে বর্তমানে উপলভ্য ব্র্যান্ড ও পণ্যের ক্যাটাগরি।",
                  language,
                )}
              </p>

              <div className="mt-5">
                <p className="mb-3 text-sm font-semibold text-[var(--text)]">
                  {tx("Brands", "ব্র্যান্ড", language)}
                </p>

                {shop.brands.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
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
                  <p className="text-sm text-[var(--muted)]">
                    {tx(
                      "No brands added yet.",
                      "এখনো কোনো ব্র্যান্ড যোগ করা হয়নি।",
                      language,
                    )}
                  </p>
                )}
              </div>

              <div className="mt-6 border-t border-[var(--border)] pt-5">
                <p className="mb-3 text-sm font-semibold text-[var(--text)]">
                  {tx("Product Categories", "পণ্যের ক্যাটাগরি", language)}
                </p>

                <div className="flex flex-wrap gap-2">
                  {shop.categories.map((category) => (
                    <span
                      key={category}
                      className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2 text-sm text-[var(--text)]"
                    >
                      {categoryLabel(category, language)}
                    </span>
                  ))}
                </div>
              </div>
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
                    label: tx("Districts", "জেলা", language),
                    value: shop.districts.join(", "),
                  },
                  {
                    label: tx("Cities", "শহর", language),
                    value: shop.cities.join(", "),
                  },
                  {
                    label: tx("Areas", "এলাকা", language),
                    value: shop.areas.join(", "),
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

                {!shop.districts.length &&
                  !shop.cities.length &&
                  !shop.areas.length && (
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

            {/* Parts Inventory */}

            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-2xl font-bold text-[var(--text)]">
                    <Package size={24} className="text-[var(--accent)]" />

                    {tx("Parts Inventory", "পার্টস ইনভেন্টরি", language)}
                  </h2>

                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {tx(
                      "Explore available parts and accessories from this shop.",
                      "এই শপের উপলভ্য পার্টস ও অ্যাক্সেসরিজ দেখুন।",
                      language,
                    )}
                  </p>
                </div>

                <span className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)]">
                  {filteredProducts.length}{" "}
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
                      "Search product, brand or category...",
                      "পণ্য, ব্র্যান্ড বা ক্যাটাগরি খুঁজুন...",
                      language,
                    )}
                    className={`${inputClass} pl-11`}
                  />
                </div>

                <select
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as ProductSort)
                  }
                  className={`${inputClass} md:w-auto`}
                  aria-label={tx("Sort products", "পণ্য সাজান", language)}
                >
                  <option value="latest">
                    {tx("Recently Updated", "সাম্প্রতিক", language)}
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

              {filteredProducts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center">
                  <Package
                    size={42}
                    className="mx-auto mb-4 text-[var(--muted)]"
                  />

                  <h3 className="text-lg font-semibold text-[var(--text)]">
                    {tx("No Products Found", "কোনো পণ্য পাওয়া যায়নি", language)}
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
                  {filteredProducts.map((product) => {
                    const compatibleVehicles = [
                      ...new Set(
                        product.compatibility.map((item) => item.vehicleType),
                      ),
                    ];

                    return (
                      <article
                        key={product.id}
                        className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                      >
                        {/* Product Image */}

                        <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-secondary)]">
                          {product.images?.[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Package
                                size={55}
                                className="text-[var(--muted)] opacity-40"
                              />
                            </div>
                          )}

                          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                            <span className="rounded-lg bg-black/70 px-3 py-1.5 text-xs font-semibold text-white">
                              {categoryLabel(product.category, language)}
                            </span>

                            <span className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white">
                              {tx("Available", "উপলভ্য", language)}
                            </span>
                          </div>

                          {product.seller.verified && (
                            <div className="absolute right-3 top-3 rounded-full bg-[var(--surface)] p-2 text-emerald-500 shadow-sm">
                              <BadgeCheck size={17} />
                            </div>
                          )}
                        </div>

                        {/* Product Details */}

                        <div className="p-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                              {product.brand}
                            </p>

                            <span className="text-xs text-[var(--muted)]">
                              {vehicleLabel(product.vehicleType, language)}
                            </span>
                          </div>

                          <h3 className="mt-2 line-clamp-2 min-h-12 text-lg font-bold text-[var(--text)]">
                            {product.name}
                          </h3>

                          <p className="mt-2 line-clamp-2 min-h-10 text-sm text-[var(--muted)]">
                            {product.subcategory ||
                              product.manufacturer ||
                              categoryLabel(product.category, language)}
                          </p>

                          {/* Compatibility */}

                          <div className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-3">
                            <p className="text-xs text-[var(--muted)]">
                              {tx(
                                "Compatible With",
                                "যেসব যানবাহনে ব্যবহারযোগ্য",
                                language,
                              )}
                            </p>

                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {compatibleVehicles.length > 0 ? (
                                compatibleVehicles.map((type) => (
                                  <span
                                    key={type}
                                    className="rounded-md border border-[var(--border)] px-2 py-1 text-xs font-medium text-[var(--text)]"
                                  >
                                    {vehicleLabel(type, language)}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-[var(--muted)]">
                                  {vehicleLabel(product.vehicleType, language)}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[var(--surface-secondary)] p-3">
                            <div>
                              <p className="text-xs text-[var(--muted)]">
                                {tx("Condition", "অবস্থা", language)}
                              </p>

                              <p className="mt-1 text-sm font-semibold capitalize text-[var(--text)]">
                                {product.condition}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-[var(--muted)]">
                                {tx("Stock", "স্টক", language)}
                              </p>

                              <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                                {product.stock}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-3">
                            <p className="text-xl font-bold text-[var(--accent)]">
                              {formatPrice(product.price)}
                            </p>

                            <span className="text-xs text-[var(--muted)]">
                              {formatDate(product.createdAt, language)}
                            </span>
                          </div>

                          <div className="mt-5 border-t border-[var(--border)] pt-4">
                            <Link
                              to={`/products/${product.slug}`}
                              className="flex w-full items-center justify-center rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                            >
                              {tx(
                                "View Product Details",
                                "পণ্যের বিস্তারিত দেখুন",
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

          {/* Contact Sidebar */}

          <aside className="min-w-0 self-start">
            {/* Shop Contact */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <Building2 size={21} className="text-[var(--accent)]" />

                <h3 className="text-lg font-bold text-[var(--text)]">
                  {tx("Shop Information", "শপের যোগাযোগ", language)}
                </h3>
              </div>

              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                {tx(
                  "Explore this shop's parts inventory and check product availability, compatibility and pricing.",
                  "এই শপের পার্টস ইনভেন্টরি দেখুন এবং পণ্যের স্টক, সামঞ্জস্য ও দাম যাচাই করুন।",
                  language,
                )}
              </p>

              <div className="mt-6 space-y-5">
                {/* Location */}

                <div className="flex gap-3">
                  <MapPin
                    size={19}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />

                  <div className="min-w-0">
                    <p className="text-xs text-[var(--muted)]">
                      {tx("Location", "অবস্থান", language)}
                    </p>

                    <p className="mt-1 break-words text-sm font-medium leading-6 text-[var(--text)]">
                      {location || tx("Not available", "তথ্য নেই", language)}
                    </p>
                  </div>
                </div>

                {/* Product Categories */}

                <div className="flex gap-3">
                  <Tag
                    size={19}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />

                  <div className="min-w-0">
                    <p className="text-xs text-[var(--muted)]">
                      {tx("Product Categories", "পণ্যের ক্যাটাগরি", language)}
                    </p>

                    <p className="mt-1 break-words text-sm font-medium leading-6 text-[var(--text)]">
                      {shop.categories
                        .map((category) => categoryLabel(category, language))
                        .join(", ")}
                    </p>
                  </div>
                </div>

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
                      {shop.stockCount}{" "}
                      {tx("Items in stock", "টি পণ্য স্টকে", language)}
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

              {/* Contact Notice */}

              <div className="mt-7 rounded-xl bg-[var(--surface-secondary)] p-4 text-center">
                <p className="text-sm leading-6 text-[var(--muted)]">
                  {tx(
                    "Direct contact information is not currently available for this shop.",
                    "এই শপের সরাসরি যোগাযোগের তথ্য বর্তমানে পাওয়া যাচ্ছে না।",
                    language,
                  )}
                </p>
              </div>
            </section>

            {/* Inventory Summary */}

            <section className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h3 className="text-lg font-bold text-[var(--text)]">
                {tx("Inventory Summary", "ইনভেন্টরি সারাংশ", language)}
              </h3>

              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[var(--muted)]">
                    {tx("Total Products", "মোট পণ্য", language)}
                  </span>

                  <span className="font-bold text-[var(--text)]">
                    {shop.products.length}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[var(--muted)]">
                    {tx("Total Stock", "মোট স্টক", language)}
                  </span>

                  <span className="font-bold text-[var(--text)]">
                    {shop.stockCount}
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

                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[var(--muted)]">
                    {tx("Categories", "ক্যাটাগরি", language)}
                  </span>

                  <span className="font-bold text-[var(--text)]">
                    {shop.categories.length}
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
