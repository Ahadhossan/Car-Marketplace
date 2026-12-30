import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Bike,
  Building2,
  CarFront,
  MapPin,
  Package,
  Search,
  SlidersHorizontal,
  Store,
  Wrench,
  X,
} from "lucide-react";

import { useShopStore } from "../store/shopStore";
import type { ShopCategory, ShopProfile } from "../types/shop.types";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";
import type { Dealer } from "../../../store/dealerAuthStore";
import { useLanguage } from "../../../i18n/useLanguage";

type SortOption = "latest" | "name" | "most-categories";

type DisplayShop = {
  shop: ShopProfile;
  profilePath: string;
  source: "shop" | "dealer";
};

const categoryLabels: Record<ShopCategory, { en: string; bn: string }> = {
  "car-showroom": { en: "Car Showroom", bn: "গাড়ির শোরুম" },
  "authorized-dealer": {
    en: "Authorized Dealer",
    bn: "অনুমোদিত ডিলার",
  },
  "motorcycle-showroom": {
    en: "Motorcycle Showroom",
    bn: "মোটরসাইকেল শোরুম",
  },
  "bicycle-shop": { en: "Bicycle Shop", bn: "সাইকেল শপ" },
  "parts-shop": { en: "Parts Shop", bn: "পার্টস শপ" },
  "multi-category": { en: "Multi-category", bn: "মাল্টি-ক্যাটাগরি" },
};

const categories = Object.keys(categoryLabels) as ShopCategory[];

function getCategoryIcon(category: ShopCategory) {
  switch (category) {
    case "car-showroom":
    case "authorized-dealer":
      return CarFront;
    case "motorcycle-showroom":
    case "bicycle-shop":
      return Bike;
    case "parts-shop":
      return Wrench;
    default:
      return Building2;
  }
}

function normalizeText(value?: string) {
  return (value ?? "").trim().toLowerCase();
}

function getDealerCategory(dealer: Dealer): ShopCategory {
  return dealer.registrationCategory === "authorized-dealer"
    ? "authorized-dealer"
    : "car-showroom";
}

function dealerToShop(dealer: Dealer): ShopProfile {
  const category = getDealerCategory(dealer);

  return {
    id: `dealer-${dealer.id}`,
    slug: dealer.slug,
    businessName: dealer.businessName,
    description: dealer.description ?? "",
    logo: dealer.logo,
    coverImage: dealer.coverImage,
    gallery: dealer.showroomPhotos ?? [],
    categories: [category],
    brands: [],
    specialties: dealer.specialties ?? [],
    location: {
      district: dealer.district ?? "",
      city: dealer.city,
      area: dealer.area,
      address: dealer.address,
    },
    contact: {
      phone: dealer.phone,
      whatsapp: dealer.phone,
      email: dealer.email,
      website: dealer.website,
      showPhone: dealer.contactPrivacy?.showPhone === true,
      showWhatsApp: dealer.contactPrivacy?.showWhatsApp === true,
      showEmail: false,
    },
    socialLinks: dealer.socialLinks,
    businessHours: dealer.businessHours
      ? [
          {
            day: dealer.businessHours.days,
            open: dealer.businessHours.hours,
            close: "",
          },
        ]
      : [],
    verified: isDealerEligibleForPublicListings(dealer),
    status: "active",
    ownerId: dealer.id,
    createdAt: dealer.createdAt,
    updatedAt: dealer.registrationCompletedAt ?? dealer.createdAt,
  };
}

function MultiCategoryShopsPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";

  const registeredShops = useShopStore((state) => state.shops);
  const dealers = useDealerAuthStore((state) => state.dealers);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ShopCategory | "all">("all");
  const [district, setDistrict] = useState("all");
  const [city, setCity] = useState("all");
  const [area, setArea] = useState("all");
  const [brand, setBrand] = useState("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>("latest");
  const [showFilters, setShowFilters] = useState(true);

  const labels = {
    title: isBn ? "মাল্টি-ক্যাটাগরি শপ" : "Multi-category Shops",
    subtitle: isBn
      ? "এক জায়গায় বিভিন্ন ধরনের গাড়ি, বাইক ও পার্টসের ব্যবসা খুঁজুন।"
      : "Explore registered businesses across vehicle and parts categories.",
    search: isBn
      ? "শপ, ব্যবসা, ব্র্যান্ড বা ক্যাটাগরি খুঁজুন"
      : "Search shops, businesses, brands or categories",
    allCategories: isBn ? "সকল ক্যাটাগরি" : "All Categories",
    allDistricts: isBn ? "সকল জেলা" : "All Districts",
    allCities: isBn ? "সকল শহর" : "All Cities",
    allAreas: isBn ? "সকল এলাকা" : "All Areas",
    allBrands: isBn ? "সকল ব্র্যান্ড" : "All Brands",
    verifiedOnly: isBn ? "শুধু ভেরিফায়েড শপ" : "Verified Shops Only",
    filters: isBn ? "ফিল্টার" : "Filters",
    clear: isBn ? "রিসেট" : "Clear",
    sort: isBn ? "সাজান" : "Sort By",
    latest: isBn ? "সর্বশেষ" : "Latest",
    name: isBn ? "নাম অনুযায়ী" : "Shop Name",
    mostCategories: isBn ? "বেশি ক্যাটাগরি" : "Most Categories",
    results: isBn ? "টি শপ পাওয়া গেছে" : "shops found",
    verified: isBn ? "ভেরিফায়েড" : "Verified",
    categories: isBn ? "ক্যাটাগরি" : "Categories",
    brands: isBn ? "ব্র্যান্ড" : "Brands",
    location: isBn ? "অবস্থান" : "Location",
    noResults: isBn ? "কোনো শপ পাওয়া যায়নি" : "No shops found",
    noResultsText: isBn
      ? "অন্য সার্চ বা ফিল্টার ব্যবহার করে দেখুন।"
      : "Try another search or change your filters.",
    registered: isBn ? "নিবন্ধিত ব্যবসা" : "Registered Business",
    shopProfile: isBn ? "শপ প্রোফাইল দেখুন" : "View Shop Profile",
  };

  const displayShops = useMemo<DisplayShop[]>(() => {
    const shopProfiles: DisplayShop[] = registeredShops
      .filter(
        (shop) =>
          shop.status === "active" &&
          shop.categories.length > 0 &&
          shop.categories.every((item) => categories.includes(item)),
      )
      .map((shop) => ({
        shop,
        profilePath: `/shops/multi-category/${shop.slug}`,
        source: "shop",
      }));

    const registeredDealers: DisplayShop[] = dealers
      .filter(
        (dealer) =>
          Boolean(dealer.registrationCategory) &&
          isDealerEligibleForPublicListings(dealer),
      )
      .map((dealer) => {
        const shop = dealerToShop(dealer);

        const isShowroom =
          dealer.registrationCategory === "registered-showroom";

        return {
          shop,
          profilePath: isShowroom
            ? `/showrooms/${dealer.slug}`
            : `/dealers/${dealer.slug}`,
          source: "dealer",
        };
      });

    // Prefer a ShopProfile when the same owner already has one.
    const shopOwnerIds = new Set(shopProfiles.map((item) => item.shop.ownerId));

    const uniqueDealers = registeredDealers.filter(
      (item) => !shopOwnerIds.has(item.shop.ownerId),
    );

    return [...shopProfiles, ...uniqueDealers];
  }, [registeredShops, dealers]);

  const districts = useMemo(
    () =>
      [
        ...new Set(
          displayShops
            .map((item) => item.shop.location.district)
            .filter(Boolean),
        ),
      ].sort(),
    [displayShops],
  );

  const cities = useMemo(
    () =>
      [
        ...new Set(
          displayShops
            .filter(
              ({ shop }) =>
                district === "all" || shop.location.district === district,
            )
            .map(({ shop }) => shop.location.city)
            .filter((value): value is string => Boolean(value)),
        ),
      ].sort(),
    [displayShops, district],
  );

  const areas = useMemo(
    () =>
      [
        ...new Set(
          displayShops
            .filter(
              ({ shop }) =>
                (district === "all" || shop.location.district === district) &&
                (city === "all" || shop.location.city === city),
            )
            .map(({ shop }) => shop.location.area)
            .filter((value): value is string => Boolean(value)),
        ),
      ].sort(),
    [displayShops, district, city],
  );

  const brands = useMemo(
    () =>
      [...new Set(displayShops.flatMap(({ shop }) => shop.brands))]
        .filter(Boolean)
        .sort(),
    [displayShops],
  );

  const getCategoryName = (value: ShopCategory) =>
    categoryLabels[value]?.[isBn ? "bn" : "en"] ?? value;

  const filteredShops = useMemo(() => {
    const query = normalizeText(search);

    const result = displayShops.filter(({ shop }) => {
      const searchableValues = [
        shop.businessName,
        shop.description,
        ...shop.brands,
        ...shop.specialties,
        ...shop.categories.map((item) => categoryLabels[item]?.en ?? item),
        ...shop.categories.map((item) => categoryLabels[item]?.bn ?? item),
        shop.location.district,
        shop.location.city,
        shop.location.area,
        shop.location.address,
      ];

      const matchesSearch =
        !query ||
        searchableValues.some((value) => normalizeText(value).includes(query));

      const matchesCategory =
        category === "all" || shop.categories.includes(category);

      const matchesDistrict =
        district === "all" || shop.location.district === district;

      const matchesCity = city === "all" || shop.location.city === city;

      const matchesArea = area === "all" || shop.location.area === area;

      const matchesBrand = brand === "all" || shop.brands.includes(brand);

      const matchesVerified = !verifiedOnly || shop.verified;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesDistrict &&
        matchesCity &&
        matchesArea &&
        matchesBrand &&
        matchesVerified
      );
    });

    return result.sort((a, b) => {
      if (sort === "name") {
        return a.shop.businessName.localeCompare(b.shop.businessName);
      }

      if (sort === "most-categories") {
        return b.shop.categories.length - a.shop.categories.length;
      }

      return (
        new Date(b.shop.updatedAt || b.shop.createdAt).getTime() -
        new Date(a.shop.updatedAt || a.shop.createdAt).getTime()
      );
    });
  }, [
    displayShops,
    search,
    category,
    district,
    city,
    area,
    brand,
    verifiedOnly,
    sort,
  ]);

  const clearFilters = () => {
    setSearch("");
    setCategory("all");
    setDistrict("all");
    setCity("all");
    setArea("all");
    setBrand("all");
    setVerifiedOnly(false);
    setSort("latest");
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm text-[var(--muted)]">
            <Link to="/" className="hover:text-[var(--accent)]">
              {isBn ? "হোম" : "Home"}
            </Link>
            <span>/</span>
            <Link to="/shops" className="hover:text-[var(--accent)]">
              {isBn ? "শপ" : "Shops"}
            </Link>
            <span>/</span>
            <span className="text-[var(--text)]">{labels.title}</span>
          </div>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                <Building2 size={25} />
              </div>

              <h1 className="text-2xl font-bold sm:text-3xl">{labels.title}</h1>

              <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
                {labels.subtitle}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
              <p className="text-2xl font-bold tabular-nums">
                {filteredShops.length}
              </p>
              <p className="text-xs text-[var(--muted)]">{labels.results}</p>
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={labels.search}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-10 pr-4 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((value) => !value)}
              aria-expanded={showFilters}
              className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-medium hover:bg-[var(--surface-secondary)]"
            >
              <SlidersHorizontal size={17} />
              {labels.filters}
            </button>

            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap text-sm text-[var(--muted)]">
                {labels.sort}
              </span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-sm outline-none"
              >
                <option value="latest">{labels.latest}</option>
                <option value="name">{labels.name}</option>
                <option value="most-categories">{labels.mostCategories}</option>
              </select>
            </div>
          </div>

          {showFilters && (
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as ShopCategory | "all")
                }
                className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-sm"
              >
                <option value="all">{labels.allCategories}</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {getCategoryName(item)}
                  </option>
                ))}
              </select>

              <select
                value={district}
                onChange={(event) => {
                  setDistrict(event.target.value);
                  setCity("all");
                  setArea("all");
                }}
                className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-sm"
              >
                <option value="all">{labels.allDistricts}</option>
                {districts.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={city}
                onChange={(event) => {
                  setCity(event.target.value);
                  setArea("all");
                }}
                className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-sm"
              >
                <option value="all">{labels.allCities}</option>
                {cities.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={area}
                onChange={(event) => setArea(event.target.value)}
                className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-sm"
              >
                <option value="all">{labels.allAreas}</option>
                {areas.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-3 text-sm"
              >
                <option value="all">{labels.allBrands}</option>
                {brands.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <label className="flex items-center gap-3 rounded-xl border border-[var(--border)] px-3 py-3 text-sm">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(event) => setVerifiedOnly(event.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                {labels.verifiedOnly}
              </label>

              <button
                type="button"
                onClick={clearFilters}
                className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3 py-3 text-sm hover:bg-[var(--surface-secondary)]"
              >
                <X size={16} />
                {labels.clear}
              </button>
            </div>
          )}
        </div>

        {filteredShops.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-16 text-center">
            <Store size={42} className="mx-auto mb-4 text-[var(--muted)]" />
            <h2 className="text-lg font-semibold">{labels.noResults}</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {labels.noResultsText}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-foreground)]"
            >
              {labels.clear}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredShops.map(({ shop, profilePath, source }) => (
              <ShopCard
                key={`${source}-${shop.id}`}
                shop={shop}
                profilePath={profilePath}
                isBn={isBn}
                labels={labels}
                getCategoryName={getCategoryName}
                source={source}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface ShopCardProps {
  shop: ShopProfile;
  profilePath: string;
  isBn: boolean;
  labels: Record<string, string>;
  getCategoryName: (category: ShopCategory) => string;
  source: "shop" | "dealer";
}

function ShopCard({
  shop,
  profilePath,
  isBn,
  labels,
  getCategoryName,
  source,
}: ShopCardProps) {
  const primaryCategory = shop.categories[0];
  const CategoryIcon = getCategoryIcon(primaryCategory);

  return (
    <article className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-36 overflow-hidden bg-[var(--surface-secondary)]">
        {shop.coverImage ? (
          <img
            src={shop.coverImage}
            alt={shop.businessName}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-[var(--surface-secondary)] to-[var(--border)]">
            <Building2 size={48} className="text-[var(--muted)] opacity-60" />
          </div>
        )}

        {shop.verified && (
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] shadow">
            <BadgeCheck size={14} className="text-emerald-500" />
            {labels.verified}
          </span>
        )}

        <div className="absolute -bottom-7 left-5 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border-4 border-[var(--surface)] bg-[var(--surface)] shadow">
          {shop.logo ? (
            <img
              src={shop.logo}
              alt={`${shop.businessName} logo`}
              className="h-full w-full object-cover"
            />
          ) : (
            <CategoryIcon size={28} className="text-[var(--muted)]" />
          )}
        </div>
      </div>

      <div className="px-5 pb-5 pt-10">
        <h2 className="line-clamp-1 text-lg font-bold">{shop.businessName}</h2>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--muted)]">
          <MapPin size={15} />
          <span className="line-clamp-1">
            {[shop.location.area, shop.location.city, shop.location.district]
              .filter(Boolean)
              .join(", ") ||
              (isBn ? "অবস্থান দেওয়া হয়নি" : "Location not provided")}
          </span>
        </p>

        <p className="mt-3 line-clamp-2 min-h-10 text-sm text-[var(--muted)]">
          {shop.description ||
            (isBn
              ? "নিবন্ধিত ব্যবসা প্রতিষ্ঠান।"
              : "Registered business profile.")}
        </p>

        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold text-[var(--muted)]">
            {labels.categories}
          </p>
          <div className="flex flex-wrap gap-2">
            {shop.categories.map((item) => (
              <span
                key={item}
                className="rounded-lg bg-[var(--surface-secondary)] px-2.5 py-1.5 text-xs font-medium"
              >
                {getCategoryName(item)}
              </span>
            ))}
          </div>
        </div>

        {shop.brands.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold text-[var(--muted)]">
              {labels.brands}
            </p>
            <p className="line-clamp-1 text-sm">
              {shop.brands.slice(0, 5).join(", ")}
              {shop.brands.length > 5 ? ` +${shop.brands.length - 5}` : ""}
            </p>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-4">
          <div className="rounded-xl bg-[var(--surface-secondary)] p-3">
            <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
              <Package size={14} />
              {labels.categories}
            </div>
            <p className="mt-1 text-lg font-bold tabular-nums">
              {shop.categories.length}
            </p>
          </div>

          <div className="rounded-xl bg-[var(--surface-secondary)] p-3">
            <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
              <Store size={14} />
              {labels.brands}
            </div>
            <p className="mt-1 text-lg font-bold tabular-nums">
              {shop.brands.length}
            </p>
          </div>
        </div>

        {source === "dealer" && (
          <p className="mt-3 text-xs text-[var(--muted)]">
            {labels.registered}
          </p>
        )}

        <Link
          to={profilePath}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
        >
          {labels.shopProfile}
        </Link>
      </div>
    </article>
  );
}

export default MultiCategoryShopsPage;
