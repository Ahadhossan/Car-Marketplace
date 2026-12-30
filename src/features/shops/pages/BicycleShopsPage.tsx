import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Bike,
  Building2,
  ChevronDown,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { demoBicycles } from "../../../data/bicycles";
import { useBicycleStore } from "../../../store/bicycleStore";
import type { Bicycle } from "../../../types/bicycle";
import { useLanguage } from "../../../i18n/useLanguage";

type ShopData = {
  id: string;
  slug: string;
  name: string;
  location: string;
  district: string;
  city: string;
  area: string;
  phone: string;
  showPhone: boolean;
  showWhatsApp: boolean;
  verified: boolean;
  bicycles: Bicycle[];
  brands: string[];
  startingPrice: number;
  latestDate: string;
};

type SortOption = "recent" | "name" | "most-stock" | "lowest-price";

const tx = (en: string, bn: string, language: string) =>
  language === "bn" ? bn : en;

const formatPrice = (price: number) => `৳${price.toLocaleString("en-BD")}`;

const normalizePhone = (phone: string) => phone.replace(/[^\d+]/g, "");

const createSlug = (name: string) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const isPublicShopBicycle = (bicycle: Bicycle) =>
  bicycle.sellerType === "shop" &&
  bicycle.listingStatus === "active" &&
  bicycle.status === "available" &&
  Number.isInteger(bicycle.stock) &&
  bicycle.stock > 0;

export default function BicycleShopsPage() {
  const { language } = useLanguage();

  const bicycles = useBicycleStore((state) => state.bicycles);
  const deletedBicycles = useBicycleStore((state) => state.deletedBicycles);

  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState("all");
  const [brand, setBrand] = useState("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [stockOnly, setStockOnly] = useState(true);
  const [sort, setSort] = useState<SortOption>("recent");
  const [showFilters, setShowFilters] = useState(false);

  const shops = useMemo<ShopData[]>(() => {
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
        new Date(bicycle.updatedAt || bicycle.createdAt) >
          new Date(existing.updatedAt || existing.createdAt)
      ) {
        merged.set(key, bicycle);
      }
    });

    const grouped = new Map<string, Bicycle[]>();

    merged.forEach((bicycle) => {
      const key = bicycle.sellerId;

      if (!grouped.has(key)) {
        grouped.set(key, []);
      }

      grouped.get(key)!.push(bicycle);
    });

    return Array.from(grouped.entries()).map(([sellerId, items]) => {
      const first = items[0];

      const shopBrands = Array.from(
        new Set(items.map((item) => item.brand).filter(Boolean)),
      ).sort();

      const locationDetails = first.locationDetails;

      return {
        id: sellerId,
        slug: createSlug(first.sellerName),
        name: first.sellerName,
        location:
          first.location ||
          [
            locationDetails?.area,
            locationDetails?.city,
            locationDetails?.district,
          ]
            .filter(Boolean)
            .join(", "),
        district: locationDetails?.district || "",
        city: locationDetails?.city || "",
        area: locationDetails?.area || "",
        phone: first.phone || "",
        showPhone: first.contactPrivacy?.showPhone === true,
        showWhatsApp: first.contactPrivacy?.showWhatsApp === true,
        verified: items.some(
          (item) =>
            item.sellerVerified || item.sellerVerificationStatus === "verified",
        ),
        bicycles: items,
        brands: shopBrands,
        startingPrice: Math.min(...items.map((item) => item.price)),
        latestDate:
          items
            .map((item) => item.createdAt)
            .sort()
            .at(-1) || first.createdAt,
      };
    });
  }, [bicycles, deletedBicycles]);

  const districts = useMemo(
    () =>
      Array.from(
        new Set(shops.map((shop) => shop.district).filter(Boolean)),
      ).sort(),
    [shops],
  );

  const brands = useMemo(
    () => Array.from(new Set(shops.flatMap((shop) => shop.brands))).sort(),
    [shops],
  );

  const filteredShops = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    const result = shops.filter((shop) => {
      const matchesSearch =
        !keyword ||
        [
          shop.name,
          shop.location,
          shop.district,
          shop.city,
          shop.area,
          ...shop.brands,
          ...shop.bicycles.map((item) => item.model),
          ...shop.bicycles.map((item) => item.title),
        ]
          .join(" ")
          .toLowerCase()
          .includes(keyword);

      const matchesDistrict = district === "all" || shop.district === district;
      const matchesBrand = brand === "all" || shop.brands.includes(brand);
      const matchesVerified = !verifiedOnly || shop.verified;
      const matchesStock = !stockOnly || shop.bicycles.length > 0;

      return (
        matchesSearch &&
        matchesDistrict &&
        matchesBrand &&
        matchesVerified &&
        matchesStock
      );
    });

    return result.sort((a, b) => {
      switch (sort) {
        case "name":
          return a.name.localeCompare(b.name);

        case "most-stock":
          return (
            b.bicycles.reduce((sum, item) => sum + item.stock, 0) -
            a.bicycles.reduce((sum, item) => sum + item.stock, 0)
          );

        case "lowest-price":
          return a.startingPrice - b.startingPrice;

        case "recent":
        default:
          return (
            new Date(b.latestDate).getTime() - new Date(a.latestDate).getTime()
          );
      }
    });
  }, [shops, search, district, brand, verifiedOnly, stockOnly, sort]);

  const resetFilters = () => {
    setSearch("");
    setDistrict("all");
    setBrand("all");
    setVerifiedOnly(false);
    setStockOnly(true);
    setSort("recent");
  };

  const activeFilterCount = [
    district !== "all",
    brand !== "all",
    verifiedOnly,
    !stockOnly,
  ].filter(Boolean).length;

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-lime-500 focus:ring-2 focus:ring-lime-500/15";

  const secondaryButtonClass =
    "flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-hover)]";

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text)] transition-colors duration-200">
      {/* Hero */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-lime-500/30 bg-lime-500/10 px-4 py-2 text-sm font-medium text-lime-600 dark:text-lime-400">
              <Bike size={17} />
              {tx("Bicycle Marketplace", "সাইকেল মার্কেটপ্লেস", language)}
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl">
              {tx("Find Bicycle Shops", "সাইকেল শপ খুঁজুন", language)}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] sm:text-base">
              {tx(
                "Explore bicycle shops, discover available models and compare brands across Bangladesh.",
                "বাংলাদেশের বিভিন্ন সাইকেল শপ, উপলভ্য মডেল এবং ব্র্যান্ড সম্পর্কে জানুন।",
                language,
              )}
            </p>

            <div className="mt-7 flex flex-wrap gap-5 text-sm text-[var(--muted)]">
              <span className="flex items-center gap-2">
                <Building2 size={17} className="text-lime-500" />
                {shops.length} {tx("Bicycle Shops", "টি সাইকেল শপ", language)}
              </span>

              <span className="flex items-center gap-2">
                <Bike size={17} className="text-lime-500" />
                {shops.reduce(
                  (sum, shop) => sum + shop.bicycles.length,
                  0,
                )}{" "}
                {tx("Available Listings", "টি উপলভ্য লিস্টিং", language)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Search and filters */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={tx(
                  "Search shop, bicycle brand, model or location...",
                  "শপ, সাইকেল ব্র্যান্ড, মডেল বা লোকেশন খুঁজুন...",
                  language,
                )}
                className={`${inputClass} bg-[var(--background)] py-3.5 pl-11 pr-4`}
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((value) => !value)}
              className={secondaryButtonClass}
            >
              <SlidersHorizontal size={17} />
              {tx("Filters", "ফিল্টার", language)}

              {activeFilterCount > 0 && (
                <span className="rounded-full bg-lime-500/15 px-2 py-0.5 text-xs text-lime-600 dark:text-lime-400">
                  {activeFilterCount}
                </span>
              )}

              <ChevronDown
                size={16}
                className={showFilters ? "rotate-180 transition" : "transition"}
              />
            </button>
          </div>

          {showFilters && (
            <div className="mt-5 grid gap-4 border-t border-[var(--border)] pt-5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-2 block text-xs font-semibold text-[var(--muted)]">
                  {tx("District", "জেলা", language)}
                </label>

                <select
                  value={district}
                  onChange={(event) => setDistrict(event.target.value)}
                  className={inputClass}
                >
                  <option value="all">
                    {tx("All Districts", "সব জেলা", language)}
                  </option>
                  {districts.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[var(--muted)]">
                  {tx("Bicycle Brand", "সাইকেল ব্র্যান্ড", language)}
                </label>

                <select
                  value={brand}
                  onChange={(event) => setBrand(event.target.value)}
                  className={inputClass}
                >
                  <option value="all">
                    {tx("All Brands", "সব ব্র্যান্ড", language)}
                  </option>
                  {brands.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col justify-end gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--text)]">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(event) => setVerifiedOnly(event.target.checked)}
                    className="accent-lime-500"
                  />
                  {tx("Verified shops only", "শুধু ভেরিফাইড শপ", language)}
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--text)]">
                  <input
                    type="checkbox"
                    checked={stockOnly}
                    onChange={(event) => setStockOnly(event.target.checked)}
                    className="accent-lime-500"
                  />
                  {tx(
                    "Shops with available stock",
                    "স্টক আছে এমন শপ",
                    language,
                  )}
                </label>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className={`${secondaryButtonClass} w-full`}
                >
                  <X size={16} />
                  {tx("Reset filters", "ফিল্টার রিসেট", language)}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results heading and sorting */}
        <div className="mb-5 mt-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-[var(--text)]">
              {tx("Bicycle Shops", "সাইকেল শপ", language)}
            </h2>

            <p className="mt-1 text-sm text-[var(--muted)]">
              {filteredShops.length}{" "}
              {tx("shops found", "টি শপ পাওয়া গেছে", language)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="whitespace-nowrap text-sm text-[var(--muted)]">
              {tx("Sort by", "সাজান", language)}
            </span>

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortOption)}
              className={`${inputClass} w-auto`}
            >
              <option value="recent">
                {tx("Recently Added", "সাম্প্রতিক", language)}
              </option>
              <option value="name">
                {tx("Name: A to Z", "নাম: A থেকে Z", language)}
              </option>
              <option value="most-stock">
                {tx("Most Inventory", "বেশি ইনভেন্টরি", language)}
              </option>
              <option value="lowest-price">
                {tx("Lowest Starting Price", "সর্বনিম্ন দাম", language)}
              </option>
            </select>
          </div>
        </div>

        {/* Empty state */}
        {filteredShops.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-16 text-center">
            <Bike className="mx-auto mb-4 text-[var(--muted)]" size={42} />

            <h3 className="text-lg font-semibold text-[var(--text)]">
              {tx(
                "No bicycle shops found",
                "কোনো সাইকেল শপ পাওয়া যায়নি",
                language,
              )}
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              {tx(
                "Try changing your search or filters.",
                "সার্চ অথবা ফিল্টার পরিবর্তন করে দেখুন।",
                language,
              )}
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-xl bg-lime-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-lime-400"
            >
              {tx("Clear filters", "ফিল্টার মুছুন", language)}
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredShops.map((shop) => {
              const totalStock = shop.bicycles.reduce(
                (sum, item) => sum + item.stock,
                0,
              );

              const phone = normalizePhone(shop.phone);

              return (
                <article
                  key={shop.id}
                  className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Shop cover */}
                  <div className="relative h-36 overflow-hidden bg-[var(--surface-hover)]">
                    {shop.bicycles[0]?.images[0] ? (
                      <img
                        src={shop.bicycles[0].images[0]}
                        alt={shop.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Bike
                          size={48}
                          className="text-[var(--muted)] opacity-50"
                        />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-black/25 text-white backdrop-blur">
                        <Building2 size={25} />
                      </div>

                      {shop.verified && (
                        <span className="flex items-center gap-1 rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <BadgeCheck size={15} />
                          {tx("Verified", "ভেরিফাইড", language)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Shop information */}
                  <div className="p-5">
                    <h3 className="line-clamp-1 text-lg font-bold text-[var(--text)]">
                      {shop.name}
                    </h3>

                    <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--muted)]">
                      <MapPin size={15} className="shrink-0" />
                      <span className="line-clamp-1">{shop.location}</span>
                    </p>

                    {/* Inventory statistics */}
                    <div className="mt-5 grid grid-cols-3 divide-x divide-[var(--border)] rounded-xl bg-[var(--background)] py-3">
                      <div className="px-2 text-center">
                        <p className="text-lg font-bold text-[var(--text)]">
                          {shop.bicycles.length}
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--muted)]">
                          {tx("Models", "মডেল", language)}
                        </p>
                      </div>

                      <div className="px-2 text-center">
                        <p className="text-lg font-bold text-[var(--text)]">
                          {totalStock}
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--muted)]">
                          {tx("In Stock", "স্টকে", language)}
                        </p>
                      </div>

                      <div className="px-2 text-center">
                        <p className="text-sm font-bold text-[var(--text)]">
                          {formatPrice(shop.startingPrice)}
                        </p>
                        <p className="mt-1 text-[11px] text-[var(--muted)]">
                          {tx("Starting", "শুরু", language)}
                        </p>
                      </div>
                    </div>

                    {/* Available brands */}
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-semibold text-[var(--muted)]">
                        {tx("Available Brands", "উপলভ্য ব্র্যান্ড", language)}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {shop.brands.slice(0, 4).map((item) => (
                          <span
                            key={item}
                            className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-xs text-[var(--muted)]"
                          >
                            {item}
                          </span>
                        ))}

                        {shop.brands.length > 4 && (
                          <span className="rounded-lg bg-[var(--surface-hover)] px-2.5 py-1 text-xs text-[var(--muted)]">
                            +{shop.brands.length - 4}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
                      <Link
                        to={`/shops/bicycle/${shop.slug}`}
                        className="flex flex-1 items-center justify-center rounded-xl bg-lime-500 px-3 py-3 text-sm font-semibold text-slate-950 transition hover:bg-lime-400"
                      >
                        {tx("View Shop", "শপ দেখুন", language)}
                      </Link>

                      {shop.showPhone && phone && (
                        <a
                          href={`tel:${phone}`}
                          aria-label={tx("Call shop", "শপে কল করুন", language)}
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] text-[var(--text)] transition hover:bg-[var(--surface-hover)]"
                        >
                          <Phone size={17} />
                        </a>
                      )}

                      {shop.showWhatsApp && phone && (
                        <a
                          href={`https://wa.me/${phone.replace(/^\+/, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="WhatsApp"
                          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] text-emerald-600 transition hover:bg-emerald-500/10"
                        >
                          <MessageCircle size={18} />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
