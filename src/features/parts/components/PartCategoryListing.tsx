import { useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Grid2X2,
  List,
  X,
  ChevronDown,
  Package,
  MapPin,
  ShieldCheck,
  RotateCcw,
  Filter,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useLanguage } from "../../../i18n/useLanguage";
import { usePartStore } from "../store/partStore";

import type {
  PartCategory,
  PartFilters,
  PartProduct,
  PartVehicleType,
} from "../types/part.types";

interface PartCategoryListingProps {
  category: PartCategory;
  vehicleType: PartVehicleType;
  title: {
    en: string;
    bn: string;
  };
  description: {
    en: string;
    bn: string;
  };
}

const translations = {
  en: {
    search: "Search products...",
    filters: "Filters",
    brand: "Brand",
    allBrands: "All Brands",
    price: "Price Range",
    minPrice: "Min price",
    maxPrice: "Max price",
    condition: "Condition",
    allConditions: "All Conditions",
    new: "New",
    used: "Used",
    refurbished: "Refurbished",
    availability: "Availability",
    allAvailability: "All",
    available: "Available",
    outOfStock: "Out of Stock",
    discontinued: "Discontinued",
    district: "District",
    city: "City",
    area: "Area",
    allDistricts: "All Districts",
    allCities: "All Cities",
    allAreas: "All Areas",
    sort: "Sort by",
    latest: "Latest",
    lowHigh: "Price: Low to High",
    highLow: "Price: High to Low",
    popular: "Popular",
    products: "products found",
    reset: "Reset Filters",
    grid: "Grid View",
    list: "List View",
    verified: "Verified Seller",
    negotiable: "Negotiable",
    universal: "Universal Fit",
    compatibility: "Compatibility",
    warranty: "Warranty",
    viewDetails: "View Details",
    noProducts: "No products found",
    noProductsDesc: "Try changing your search or filters.",
    clearFilters: "Clear Filters",
    featured: "Featured",
    unavailable: "Unavailable",
    showResults: "Show Results",
  },
  bn: {
    search: "পণ্য খুঁজুন...",
    filters: "ফিল্টার",
    brand: "ব্র্যান্ড",
    allBrands: "সব ব্র্যান্ড",
    price: "দামের সীমা",
    minPrice: "সর্বনিম্ন দাম",
    maxPrice: "সর্বোচ্চ দাম",
    condition: "পণ্যের অবস্থা",
    allConditions: "সব ধরনের",
    new: "নতুন",
    used: "ব্যবহৃত",
    refurbished: "রিফারবিশড",
    availability: "পণ্যের স্ট্যাটাস",
    allAvailability: "সব",
    available: "পাওয়া যাচ্ছে",
    outOfStock: "স্টক শেষ",
    discontinued: "বিক্রি বন্ধ",
    district: "জেলা",
    city: "শহর",
    area: "এলাকা",
    allDistricts: "সব জেলা",
    allCities: "সব শহর",
    allAreas: "সব এলাকা",
    sort: "সাজান",
    latest: "সর্বশেষ",
    lowHigh: "দাম: কম থেকে বেশি",
    highLow: "দাম: বেশি থেকে কম",
    popular: "জনপ্রিয়",
    products: "টি পণ্য পাওয়া গেছে",
    reset: "ফিল্টার রিসেট",
    grid: "গ্রিড ভিউ",
    list: "লিস্ট ভিউ",
    verified: "ভেরিফায়েড বিক্রেতা",
    negotiable: "আলোচনা সাপেক্ষে",
    universal: "সবার জন্য উপযুক্ত",
    compatibility: "যেসব গাড়িতে ব্যবহারযোগ্য",
    warranty: "ওয়ারেন্টি",
    viewDetails: "বিস্তারিত দেখুন",
    noProducts: "কোনো পণ্য পাওয়া যায়নি",
    noProductsDesc: "সার্চ বা ফিল্টার পরিবর্তন করে দেখুন।",
    clearFilters: "ফিল্টার মুছুন",
    featured: "ফিচার্ড",
    unavailable: "পাওয়া যাচ্ছে না",
    showResults: "ফলাফল দেখুন",
  },
};

const initialFilterValues = {
  search: "",
  brand: "",
  minPrice: null,
  maxPrice: null,
  condition: "all",
  availability: "all",
  district: "",
  city: "",
  area: "",
  sort: "latest",
} as const;

function createInitialFilters(
  vehicleType: PartVehicleType,
  category: PartCategory,
): PartFilters {
  return {
    ...initialFilterValues,
    vehicleType,
    category,
  };
}

function formatPrice(price: number, isBn: boolean) {
  return new Intl.NumberFormat(isBn ? "bn-BD" : "en-BD", {
    maximumFractionDigits: 0,
  }).format(price);
}

function ProductImage({
  product,
  isBn,
}: {
  product: PartProduct;
  isBn: boolean;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = product.images?.[0];

  useEffect(() => {
    setImageFailed(false);
  }, [image]);

  return (
    <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-gray-100 dark:bg-gray-800">
      {image && !imageFailed ? (
        <img
          src={image}
          alt={product.name}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      ) : (
        <Package className="h-12 w-12 text-gray-400" />
      )}

      {product.featured && (
        <span className="absolute left-3 top-3 rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-gray-900">
          {isBn ? "ফিচার্ড" : "Featured"}
        </span>
      )}

      {product.availability !== "available" && (
        <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-medium text-white">
          {isBn ? "স্টক নেই" : "Unavailable"}
        </span>
      )}
    </div>
  );
}

function ProductCard({
  product,
  isBn,
  t,
  view,
}: {
  product: PartProduct;
  isBn: boolean;
  t: (typeof translations)["en"] | (typeof translations)["bn"];
  view: "grid" | "list";
}) {
  const compatibility = product.compatibility;

  const compatibilityValues = [
    ...(compatibility?.flatMap((item) => item.brands ?? []) ?? []),
    ...(compatibility?.flatMap((item) => item.models ?? []) ?? []),
  ];

  const isUniversal =
    product.vehicleType === "universal" || compatibilityValues.length === 0;

  return (
    <article
      className={`group overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg dark:border-gray-700 dark:bg-gray-900 ${
        view === "list" ? "sm:flex" : ""
      }`}
    >
      <div className={view === "list" ? "sm:w-64 sm:shrink-0" : ""}>
        <ProductImage product={product} isBn={isBn} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            {isBn
              ? product.condition === "new"
                ? "নতুন"
                : product.condition === "used"
                  ? "ব্যবহৃত"
                  : "রিফারবিশড"
              : product.condition}
          </span>

          {product.seller.verified && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-green-600">
              <ShieldCheck size={14} />
              {t.verified}
            </span>
          )}
        </div>

        <h3 className="line-clamp-2 font-semibold text-gray-900 dark:text-white">
          {product.name}
        </h3>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {product.brand}
          {product.manufacturer ? ` · ${product.manufacturer}` : ""}
        </p>

        <div className="mt-3 text-sm text-gray-600 dark:text-gray-300">
          <p className="mb-1 font-medium">{t.compatibility}</p>
          {isUniversal ? (
            <p>{t.universal}</p>
          ) : (
            <p className="line-clamp-2">
              {compatibilityValues.slice(0, 4).join(", ")}
            </p>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
          <span className="inline-flex items-center gap-1">
            <MapPin size={13} />
            {[product.location.district, product.location.city]
              .filter(Boolean)
              .join(", ")}
          </span>

          {product.warranty?.available && (
            <span>
              {t.warranty}: {product.warranty.duration}
            </span>
          )}
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-xl font-bold text-gray-900 dark:text-white">
              ৳{formatPrice(product.price, isBn)}
            </p>

            {product.originalPrice && product.originalPrice > product.price && (
              <p className="text-sm text-gray-400 line-through">
                ৳{formatPrice(product.originalPrice, isBn)}
              </p>
            )}

            {product.negotiable && (
              <span className="text-xs text-green-600">{t.negotiable}</span>
            )}
          </div>

          <Link
            to={`/products/${product.slug}`}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-gray-900 transition hover:opacity-90"
          >
            {t.viewDetails}
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function PartCategoryListing({
  category,
  vehicleType,
  title,
  description,
}: PartCategoryListingProps) {
  const { language } = useLanguage();
  const isBn = language === "bn";
  const t = translations[isBn ? "bn" : "en"];

  const products = usePartStore((state) => state.products);

  const [filters, setFilters] = useState<PartFilters>(() =>
    createInitialFilters(vehicleType, category),
  );

  const [view, setView] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);

  // Reset category-specific filters whenever the route category changes.
  useEffect(() => {
    setFilters(createInitialFilters(vehicleType, category));
    setShowFilters(false);
  }, [category, vehicleType]);

  const updateFilter = <K extends keyof PartFilters>(
    key: K,
    value: PartFilters[K],
  ) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const categoryProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = product.category === category;

      const matchesVehicle =
        vehicleType === "universal"
          ? product.vehicleType === "universal"
          : product.vehicleType === vehicleType ||
            product.vehicleType === "universal";

      return (
        product.active &&
        product.availability === "available" &&
        product.stock > 0 &&
        matchesCategory &&
        matchesVehicle
      );
    });
  }, [products, category, vehicleType]);

  const filteredProducts = useMemo(() => {
    let result = categoryProducts.filter((product) => {
      const searchText = filters.search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        [
          product.name,
          product.description,
          product.brand,
          product.manufacturer,
          product.sku,
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(searchText));

      const matchesBrand = !filters.brand || product.brand === filters.brand;

      const matchesMinPrice =
        filters.minPrice === null || product.price >= filters.minPrice;

      const matchesMaxPrice =
        filters.maxPrice === null || product.price <= filters.maxPrice;

      const matchesCondition =
        filters.condition === "all" || product.condition === filters.condition;

      const matchesAvailability =
        filters.availability === "all" ||
        product.availability === filters.availability;

      const matchesDistrict =
        !filters.district || product.location.district === filters.district;

      const matchesCity =
        !filters.city || product.location.city === filters.city;

      const matchesArea =
        !filters.area || product.location.area === filters.area;

      return (
        matchesSearch &&
        matchesBrand &&
        matchesMinPrice &&
        matchesMaxPrice &&
        matchesCondition &&
        matchesAvailability &&
        matchesDistrict &&
        matchesCity &&
        matchesArea
      );
    });

    switch (filters.sort) {
      case "price-low":
        result = [...result].sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result = [...result].sort((a, b) => b.price - a.price);
        break;

      case "popular":
        result = [...result].sort(
          (a, b) => Number(b.featured) - Number(a.featured),
        );
        break;

      case "latest":
      default:
        result = [...result].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        break;
    }

    return result;
  }, [categoryProducts, filters]);

  const brands = useMemo(
    () =>
      Array.from(
        new Set(
          categoryProducts.map((product) => product.brand).filter(Boolean),
        ),
      ).sort(),
    [categoryProducts],
  );

  const districts = useMemo(
    () =>
      Array.from(
        new Set(
          categoryProducts
            .map((product) => product.location.district)
            .filter(Boolean),
        ),
      ).sort(),
    [categoryProducts],
  );

  const cities = useMemo(
    () =>
      Array.from(
        new Set(
          categoryProducts
            .filter(
              (product) =>
                !filters.district ||
                product.location.district === filters.district,
            )
            .map((product) => product.location.city)
            .filter((value): value is string => Boolean(value)),
        ),
      ).sort(),
    [categoryProducts, filters.district],
  );

  const areas = useMemo(
    () =>
      Array.from(
        new Set(
          categoryProducts
            .filter(
              (product) =>
                (!filters.district ||
                  product.location.district === filters.district) &&
                (!filters.city || product.location.city === filters.city),
            )
            .map((product) => product.location.area)
            .filter((value): value is string => Boolean(value)),
        ),
      ).sort(),
    [categoryProducts, filters.district, filters.city],
  );

  const hasActiveFilters =
    filters.search.trim() !== "" ||
    filters.brand !== "" ||
    filters.minPrice !== null ||
    filters.maxPrice !== null ||
    filters.condition !== "all" ||
    filters.availability !== "all" ||
    filters.district !== "" ||
    filters.city !== "" ||
    filters.area !== "";

  const resetFilters = () => {
    setFilters(createInitialFilters(vehicleType, category));
  };

  const FilterSelect = ({
    value,
    onChange,
    children,
  }: {
    value: string;
    onChange: (value: string) => void;
    children: React.ReactNode;
  }) => (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full appearance-none rounded-lg border border-gray-200 bg-white px-3 py-2.5 pr-9 text-sm text-gray-700 outline-none focus:border-[var(--accent)] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
      >
        {children}
      </select>

      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
      />
    </div>
  );

  return (
    <main className="min-h-screen bg-gray-50 pb-12 dark:bg-gray-950">
      <section className="bg-gray-900 px-4 py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-4 flex items-center gap-2 text-sm text-gray-300">
            <Package size={18} />
            <span>AutoNest</span>
            <span>/</span>
            <span>{isBn ? title.bn : title.en}</span>
          </div>

          <h1 className="text-3xl font-bold sm:text-4xl">
            {isBn ? title.bn : title.en}
          </h1>

          <p className="mt-3 max-w-2xl text-gray-300">
            {isBn ? description.bn : description.en}
          </p>

          <div className="mt-7 flex max-w-2xl gap-2">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={filters.search}
                onChange={(event) => updateFilter("search", event.target.value)}
                placeholder={t.search}
                className="w-full rounded-lg border border-white/20 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 outline-none focus:border-[var(--accent)]"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((current) => !current)}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-3 font-semibold text-gray-900 lg:hidden"
            >
              <SlidersHorizontal size={18} />
              {t.filters}
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex items-start gap-6">
          <aside
            className={`${
              showFilters ? "block" : "hidden"
            } w-full shrink-0 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900 lg:block lg:w-72`}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                <Filter size={18} />
                {t.filters}
              </h2>

              <button
                type="button"
                onClick={resetFilters}
                className="text-sm font-medium text-gray-500 hover:text-gray-900 dark:hover:text-white"
              >
                {t.reset}
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  {t.brand}
                </label>

                <FilterSelect
                  value={filters.brand}
                  onChange={(value) => updateFilter("brand", value)}
                >
                  <option value="">{t.allBrands}</option>
                  {brands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </FilterSelect>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  {t.price}
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    value={filters.minPrice ?? ""}
                    placeholder={t.minPrice}
                    onChange={(event) =>
                      updateFilter(
                        "minPrice",
                        event.target.value === ""
                          ? null
                          : Number(event.target.value),
                      )
                    }
                    className="min-w-0 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)] dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                  />

                  <input
                    type="number"
                    min="0"
                    value={filters.maxPrice ?? ""}
                    placeholder={t.maxPrice}
                    onChange={(event) =>
                      updateFilter(
                        "maxPrice",
                        event.target.value === ""
                          ? null
                          : Number(event.target.value),
                      )
                    }
                    className="min-w-0 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)] dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  {t.condition}
                </label>

                <FilterSelect
                  value={filters.condition}
                  onChange={(value) =>
                    updateFilter("condition", value as PartFilters["condition"])
                  }
                >
                  <option value="all">{t.allConditions}</option>
                  <option value="new">{t.new}</option>
                  <option value="used">{t.used}</option>
                  <option value="refurbished">{t.refurbished}</option>
                </FilterSelect>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  {t.availability}
                </label>

                <FilterSelect
                  value={filters.availability}
                  onChange={(value) =>
                    updateFilter(
                      "availability",
                      value as PartFilters["availability"],
                    )
                  }
                >
                  <option value="all">{t.allAvailability}</option>
                  <option value="available">{t.available}</option>
                  <option value="out-of-stock">{t.outOfStock}</option>
                  <option value="discontinued">{t.discontinued}</option>
                </FilterSelect>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  {t.district}
                </label>

                <FilterSelect
                  value={filters.district}
                  onChange={(value) =>
                    setFilters((current) => ({
                      ...current,
                      district: value,
                      city: "",
                      area: "",
                    }))
                  }
                >
                  <option value="">{t.allDistricts}</option>
                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </FilterSelect>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  {t.city}
                </label>

                <FilterSelect
                  value={filters.city}
                  onChange={(value) =>
                    setFilters((current) => ({
                      ...current,
                      city: value,
                      area: "",
                    }))
                  }
                >
                  <option value="">{t.allCities}</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </FilterSelect>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  {t.area}
                </label>

                <FilterSelect
                  value={filters.area}
                  onChange={(value) => updateFilter("area", value)}
                >
                  <option value="">{t.allAreas}</option>
                  {areas.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </FilterSelect>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowFilters(false)}
              className="mt-6 w-full rounded-lg bg-[var(--accent)] px-4 py-2.5 font-semibold text-gray-900 lg:hidden"
            >
              {t.showResults}
            </button>
          </aside>

          <section className="min-w-0 flex-1">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <strong className="text-gray-900 dark:text-white">
                  {formatPrice(filteredProducts.length, isBn)}
                </strong>{" "}
                {t.products}
              </p>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <select
                    value={filters.sort}
                    onChange={(event) =>
                      updateFilter(
                        "sort",
                        event.target.value as PartFilters["sort"],
                      )
                    }
                    className="appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-9 text-sm text-gray-700 outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                  >
                    <option value="latest">{t.latest}</option>
                    <option value="price-low">{t.lowHigh}</option>
                    <option value="price-high">{t.highLow}</option>
                    <option value="popular">{t.popular}</option>
                  </select>

                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>

                <div className="hidden rounded-lg border border-gray-200 bg-white p-1 dark:border-gray-700 dark:bg-gray-900 sm:flex">
                  <button
                    type="button"
                    title={t.grid}
                    onClick={() => setView("grid")}
                    className={`rounded-md p-2 ${
                      view === "grid"
                        ? "bg-[var(--accent)] text-gray-900"
                        : "text-gray-500"
                    }`}
                  >
                    <Grid2X2 size={18} />
                  </button>

                  <button
                    type="button"
                    title={t.list}
                    onClick={() => setView("list")}
                    className={`rounded-md p-2 ${
                      view === "list"
                        ? "bg-[var(--accent)] text-gray-900"
                        : "text-gray-500"
                    }`}
                  >
                    <List size={18} />
                  </button>
                </div>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {filters.search && (
                  <span className="rounded-full bg-gray-200 px-3 py-1 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                    {filters.search}
                  </span>
                )}

                {filters.brand && (
                  <span className="rounded-full bg-gray-200 px-3 py-1 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                    {filters.brand}
                  </span>
                )}

                {filters.district && (
                  <span className="rounded-full bg-gray-200 px-3 py-1 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-200">
                    {filters.district}
                  </span>
                )}

                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600"
                >
                  <X size={14} />
                  {t.clearFilters}
                </button>
              </div>
            )}

            {filteredProducts.length > 0 ? (
              <div
                className={
                  view === "grid"
                    ? "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
                    : "flex flex-col gap-4"
                }
              >
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isBn={isBn}
                    t={t}
                    view={view}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center dark:border-gray-700 dark:bg-gray-900">
                <Package className="mx-auto mb-4 h-12 w-12 text-gray-400" />

                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {t.noProducts}
                </h3>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  {t.noProductsDesc}
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-gray-900"
                >
                  <RotateCcw size={16} />
                  {t.clearFilters}
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
