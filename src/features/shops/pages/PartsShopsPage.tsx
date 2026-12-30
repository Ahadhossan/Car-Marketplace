import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Bike,
  CarFront,
  MapPin,
  Package,
  Search,
  SlidersHorizontal,
  Store,
  Wrench,
  X,
} from "lucide-react";

import { usePartStore } from "../../parts/store/partStore";
import type {
  PartProduct,
  PartVehicleType,
} from "../../parts/types/part.types";
import { useLanguage } from "../../../i18n/useLanguage";

type ShopSort = "latest" | "name" | "products" | "price";

interface PartsShop {
  sellerId: string;
  name: string;
  slug: string;
  verified: boolean;
  products: PartProduct[];
  brands: string[];
  vehicleTypes: PartVehicleType[];
  districts: string[];
  areas: string[];
  stockCount: number;
  startingPrice: number;
  latestDate: number;
  image: string;
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const vehicleLabel = (type: PartVehicleType, isBn: boolean) => {
  const labels: Record<PartVehicleType, [string, string]> = {
    car: ["Cars", "গাড়ি"],
    motorcycle: ["Motorcycles", "মোটরসাইকেল"],
    bicycle: ["Bicycles", "সাইকেল"],
    universal: ["Universal", "সর্বজনীন"],
  };

  return labels[type][isBn ? 1 : 0];
};

const formatPrice = (price: number) =>
  `৳${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(price)}`;

export default function PartsShopsPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";

  const products = usePartStore((state) => state.products);
  const deletedProducts = usePartStore((state) => state.deletedProducts);

  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [brand, setBrand] = useState("");
  const [vehicleType, setVehicleType] = useState<"all" | PartVehicleType>(
    "all",
  );
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [hasStock, setHasStock] = useState(true);
  const [sort, setSort] = useState<ShopSort>("latest");
  const [showFilters, setShowFilters] = useState(false);

  const publicProducts = useMemo(() => {
    const deletedIds = new Set(deletedProducts.map((item) => item.id));
    const deletedSlugs = new Set(deletedProducts.map((item) => item.slug));

    const uniqueProducts = new Map<string, PartProduct>();

    for (const product of products) {
      if (
        !product ||
        product.seller.sellerType !== "shop" ||
        !product.active ||
        product.availability !== "available" ||
        !Number.isInteger(product.stock) ||
        product.stock <= 0 ||
        deletedIds.has(product.id) ||
        deletedSlugs.has(product.slug)
      ) {
        continue;
      }

      uniqueProducts.set(product.seller.sellerId, product);
    }

    // Keep the current store inventory as the source of truth.
    return products.filter(
      (product) =>
        product?.seller?.sellerType === "shop" &&
        product.active &&
        product.availability === "available" &&
        Number.isInteger(product.stock) &&
        product.stock > 0 &&
        !deletedIds.has(product.id) &&
        !deletedSlugs.has(product.slug),
    );
  }, [products, deletedProducts]);

  const shops = useMemo<PartsShop[]>(() => {
    const grouped = new Map<string, PartProduct[]>();

    publicProducts.forEach((product) => {
      const sellerId = product.seller.sellerId;
      if (!sellerId) return;

      const current = grouped.get(sellerId) ?? [];
      current.push(product);
      grouped.set(sellerId, current);
    });

    return Array.from(grouped.entries()).map(([sellerId, items]) => {
      const sortedItems = [...items].sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt).getTime() -
          new Date(a.updatedAt || a.createdAt).getTime(),
      );

      const first = sortedItems[0];
      const brands = [
        ...new Set(items.map((item) => item.brand).filter(Boolean)),
      ];
      const vehicleTypes = [
        ...new Set(items.map((item) => item.vehicleType)),
      ] as PartVehicleType[];
      const districts = [
        ...new Set(items.map((item) => item.location.district).filter(Boolean)),
      ];
      const areas = [
        ...new Set(items.map((item) => item.location.area).filter(Boolean)),
      ];

      const sellerNames = items
        .map((item) => item.seller.businessName?.trim())
        .filter((name): name is string => Boolean(name));

      const shopName = sellerNames[0] || "Parts Shop";

      return {
        sellerId,
        name: shopName,
        slug: `${slugify(shopName) || "parts-shop"}-${slugify(sellerId)}`,
        verified: items.some((item) => item.seller.verified),
        products: sortedItems,
        brands,
        vehicleTypes,
        districts,
        areas,
        stockCount: items.reduce((total, item) => total + item.stock, 0),
        startingPrice: Math.min(...items.map((item) => item.price)),
        latestDate: new Date(first.updatedAt || first.createdAt).getTime(),
        image: items.find((item) => item.images?.[0])?.images[0] ?? "",
      };
    });
  }, [publicProducts]);

  const filterOptions = useMemo(() => {
    const allProducts = publicProducts;

    return {
      districts: [
        ...new Set(allProducts.map((item) => item.location.district)),
      ].sort(),
      cities: [
        ...new Set(
          allProducts
            .filter((item) => !district || item.location.district === district)
            .map((item) => item.location.city)
            .filter((value): value is string => Boolean(value)),
        ),
      ].sort(),
      areas: [
        ...new Set(
          allProducts
            .filter(
              (item) =>
                (!district || item.location.district === district) &&
                (!city || item.location.city === city),
            )
            .map((item) => item.location.area)
            .filter((value): value is string => Boolean(value)),
        ),
      ].sort(),
      brands: [
        ...new Set(allProducts.map((item) => item.brand).filter(Boolean)),
      ].sort(),
    };
  }, [publicProducts, district, city]);

  const filteredShops = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = shops.filter((shop) => {
      if (verifiedOnly && !shop.verified) return false;
      if (district && !shop.districts.includes(district)) return false;
      if (area && !shop.areas.includes(area)) return false;
      if (brand && !shop.brands.includes(brand)) return false;

      if (
        vehicleType !== "all" &&
        !shop.vehicleTypes.includes(vehicleType) &&
        !shop.products.some((product) =>
          product.compatibility.some(
            (compatibility) => compatibility.vehicleType === vehicleType,
          ),
        )
      ) {
        return false;
      }

      if (hasStock && shop.stockCount <= 0) return false;

      if (
        city &&
        !shop.products.some((product) => product.location.city === city)
      ) {
        return false;
      }

      if (query) {
        const searchable = [
          shop.name,
          shop.sellerId,
          ...shop.brands,
          ...shop.districts,
          ...shop.areas,
          ...shop.products.map((item) => item.name),
          ...shop.products.map((item) => item.category),
          ...shop.products.map((item) => item.subcategory ?? ""),
        ]
          .join(" ")
          .toLowerCase();

        if (!searchable.includes(query)) return false;
      }

      return true;
    });

    switch (sort) {
      case "name":
        return result.sort((a, b) => a.name.localeCompare(b.name));
      case "products":
        return result.sort((a, b) => b.products.length - a.products.length);
      case "price":
        return result.sort((a, b) => a.startingPrice - b.startingPrice);
      case "latest":
      default:
        return result.sort((a, b) => b.latestDate - a.latestDate);
    }
  }, [
    shops,
    search,
    district,
    city,
    area,
    brand,
    vehicleType,
    verifiedOnly,
    hasStock,
    sort,
  ]);

  const activeFilterCount = [
    district,
    city,
    area,
    brand,
    vehicleType !== "all" ? vehicleType : "",
    verifiedOnly ? "verified" : "",
    !hasStock ? "stock" : "",
  ].filter(Boolean).length;

  const clearFilters = () => {
    setDistrict("");
    setCity("");
    setArea("");
    setBrand("");
    setVehicleType("all");
    setVerifiedOnly(false);
    setHasStock(true);
  };

  const labels = {
    title: isBn ? "পার্টস শপ" : "Parts Shops",
    subtitle: isBn
      ? "গাড়ি, মোটরসাইকেল ও সাইকেলের পার্টস এবং অ্যাক্সেসরিজের দোকান খুঁজুন।"
      : "Discover shops for car, motorcycle and bicycle parts and accessories.",
    search: isBn
      ? "দোকান, পার্টস বা ব্র্যান্ড খুঁজুন..."
      : "Search shops, parts or brands...",
    filters: isBn ? "ফিল্টার" : "Filters",
    district: isBn ? "জেলা" : "District",
    city: isBn ? "শহর" : "City",
    area: isBn ? "এলাকা" : "Area",
    brand: isBn ? "ব্র্যান্ড" : "Brand",
    vehicle: isBn ? "যানবাহনের ধরন" : "Vehicle Type",
    all: isBn ? "সব" : "All",
    verified: isBn ? "শুধু ভেরিফাইড শপ" : "Verified shops only",
    stock: isBn ? "স্টক আছে এমন শপ" : "Shops with available stock",
    sort: isBn ? "সাজান" : "Sort by",
    latest: isBn ? "নতুন যুক্ত হয়েছে" : "Recently added",
    name: isBn ? "নাম (A-Z)" : "Name (A-Z)",
    products: isBn ? "সবচেয়ে বেশি পণ্য" : "Most products",
    price: isBn ? "সর্বনিম্ন দাম" : "Lowest starting price",
    results: isBn ? "টি পার্টস শপ পাওয়া গেছে" : "parts shops found",
    productsLabel: isBn ? "টি পণ্য" : "products",
    stockLabel: isBn ? "স্টক" : "items in stock",
    starting: isBn ? "শুরু" : "Starting from",
    viewShop: isBn ? "শপ দেখুন" : "View Shop",
    brands: isBn ? "ব্র্যান্ড" : "Brands",
    noResults: isBn ? "কোনো পার্টস শপ পাওয়া যায়নি" : "No parts shops found",
    noResultsText: isBn
      ? "আপনার সার্চ বা ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।"
      : "Try changing your search or filters.",
    clear: isBn ? "ফিল্টার মুছুন" : "Clear filters",
    reset: isBn ? "সব রিসেট" : "Reset all",
  };

  return (
    <main
      className="min-h-screen py-8 sm:py-10"
      style={{ background: "var(--background)", color: "var(--text)" }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7">
          <div
            className="mb-3 flex items-center gap-2 text-sm"
            style={{ color: "var(--muted)" }}
          >
            <Link to="/" className="transition hover:opacity-80">
              {isBn ? "হোম" : "Home"}
            </Link>
            <span>/</span>
            <Link to="/parts" className="transition hover:opacity-80">
              {isBn ? "পার্টস" : "Parts"}
            </Link>
            <span>/</span>
            <span style={{ color: "var(--text)" }}>{labels.title}</span>
          </div>

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <div
                className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{
                  background: "var(--surface-secondary)",
                  color: "var(--accent)",
                }}
              >
                <Store size={25} />
              </div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {labels.title}
              </h1>
              <p
                className="mt-2 max-w-2xl text-sm sm:text-base"
                style={{ color: "var(--muted)" }}
              >
                {labels.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-sm">
              <div
                className="rounded-xl border px-4 py-3"
                style={{
                  borderColor: "var(--border)",
                  background: "var(--surface)",
                }}
              >
                <span className="block text-xl font-bold">{shops.length}</span>
                <span style={{ color: "var(--muted)" }}>
                  {isBn ? "মোট শপ" : "Total shops"}
                </span>
              </div>
              <div
                className="rounded-xl border px-4 py-3"
                style={{
                  borderColor: "var(--border)",
                  background: "var(--surface)",
                }}
              >
                <span className="block text-xl font-bold">
                  {publicProducts.length}
                </span>
                <span style={{ color: "var(--muted)" }}>
                  {isBn ? "পণ্য" : "Available products"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <div
            className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border px-4"
            style={{
              borderColor: "var(--border)",
              background: "var(--surface)",
            }}
          >
            <Search size={19} style={{ color: "var(--muted)" }} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={labels.search}
              className="h-12 w-full bg-transparent text-sm outline-none"
              style={{ color: "var(--text)" }}
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={17} />
              </button>
            )}
          </div>

          <button
            onClick={() => setShowFilters((value) => !value)}
            className="flex h-12 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold"
            style={{
              borderColor: "var(--border)",
              background: "var(--surface)",
            }}
          >
            <SlidersHorizontal size={17} />
            {labels.filters}
            {activeFilterCount > 0 && (
              <span
                className="rounded-full px-2 py-0.5 text-xs"
                style={{
                  background: "var(--accent)",
                  color: "var(--accent-foreground)",
                }}
              >
                {activeFilterCount}
              </span>
            )}
          </button>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as ShopSort)}
            className="h-12 rounded-xl border px-4 text-sm outline-none"
            style={{
              borderColor: "var(--border)",
              background: "var(--surface)",
              color: "var(--text)",
            }}
            aria-label={labels.sort}
          >
            <option value="latest">{labels.latest}</option>
            <option value="name">{labels.name}</option>
            <option value="products">{labels.products}</option>
            <option value="price">{labels.price}</option>
          </select>
        </div>

        {showFilters && (
          <section
            className="mb-6 rounded-2xl border p-4 sm:p-5"
            style={{
              borderColor: "var(--border)",
              background: "var(--surface)",
            }}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: labels.district,
                  value: district,
                  setter: setDistrict,
                  options: filterOptions.districts,
                },
                {
                  label: labels.city,
                  value: city,
                  setter: (value: string) => {
                    setCity(value);
                    setArea("");
                  },
                  options: filterOptions.cities,
                },
                {
                  label: labels.area,
                  value: area,
                  setter: setArea,
                  options: filterOptions.areas,
                },
                {
                  label: labels.brand,
                  value: brand,
                  setter: setBrand,
                  options: filterOptions.brands,
                },
              ].map((filter) => (
                <label key={filter.label} className="block">
                  <span className="mb-2 block text-sm font-medium">
                    {filter.label}
                  </span>
                  <select
                    value={filter.value}
                    onChange={(event) => filter.setter(event.target.value)}
                    className="h-11 w-full rounded-lg border px-3 text-sm outline-none"
                    style={{
                      borderColor: "var(--border)",
                      background: "var(--background)",
                      color: "var(--text)",
                    }}
                  >
                    <option value="">{labels.all}</option>
                    {filter.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              ))}

              <label className="block">
                <span className="mb-2 block text-sm font-medium">
                  {labels.vehicle}
                </span>
                <select
                  value={vehicleType}
                  onChange={(event) =>
                    setVehicleType(
                      event.target.value as "all" | PartVehicleType,
                    )
                  }
                  className="h-11 w-full rounded-lg border px-3 text-sm outline-none"
                  style={{
                    borderColor: "var(--border)",
                    background: "var(--background)",
                    color: "var(--text)",
                  }}
                >
                  <option value="all">{labels.all}</option>
                  {(
                    [
                      "car",
                      "motorcycle",
                      "bicycle",
                      "universal",
                    ] as PartVehicleType[]
                  ).map((type) => (
                    <option key={type} value={type}>
                      {vehicleLabel(type, isBn)}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex flex-col justify-end gap-3 pb-1">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(event) => setVerifiedOnly(event.target.checked)}
                  />
                  {labels.verified}
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={hasStock}
                    onChange={(event) => setHasStock(event.target.checked)}
                  />
                  {labels.stock}
                </label>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={clearFilters}
                className="text-sm font-semibold"
                style={{ color: "var(--accent)" }}
              >
                {labels.clear}
              </button>
            </div>
          </section>
        )}

        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            <strong style={{ color: "var(--text)" }}>
              {filteredShops.length}
            </strong>{" "}
            {labels.results}
          </p>
          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="text-sm font-medium"
              style={{ color: "var(--accent)" }}
            >
              {labels.reset}
            </button>
          )}
        </div>

        {filteredShops.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredShops.map((shop) => (
              <article
                key={shop.sellerId}
                className="overflow-hidden rounded-2xl border transition hover:-translate-y-0.5"
                style={{
                  borderColor: "var(--border)",
                  background: "var(--surface)",
                }}
              >
                <div
                  className="relative h-44 overflow-hidden"
                  style={{ background: "var(--surface-secondary)" }}
                >
                  {shop.image ? (
                    <img
                      src={shop.image}
                      alt={shop.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Store size={52} style={{ color: "var(--muted)" }} />
                    </div>
                  )}

                  {shop.verified && (
                    <span
                      className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold"
                      style={{
                        background: "var(--surface)",
                        color: "var(--text)",
                      }}
                    >
                      <BadgeCheck
                        size={15}
                        style={{ color: "var(--accent)" }}
                      />
                      {isBn ? "ভেরিফাইড" : "Verified"}
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-bold">
                        {shop.name}
                      </h2>
                      <p
                        className="mt-1 flex items-center gap-1.5 text-sm"
                        style={{ color: "var(--muted)" }}
                      >
                        <MapPin size={15} />
                        {shop.districts.slice(0, 2).join(", ")}
                      </p>
                    </div>
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        background: "var(--surface-secondary)",
                        color: "var(--accent)",
                      }}
                    >
                      <Store size={20} />
                    </div>
                  </div>

                  <div className="mb-4 grid grid-cols-2 gap-3">
                    <div
                      className="rounded-xl p-3"
                      style={{ background: "var(--surface-secondary)" }}
                    >
                      <p className="text-lg font-bold">
                        {shop.products.length}
                      </p>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>
                        {labels.productsLabel}
                      </p>
                    </div>
                    <div
                      className="rounded-xl p-3"
                      style={{ background: "var(--surface-secondary)" }}
                    >
                      <p className="text-lg font-bold">{shop.stockCount}</p>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>
                        {labels.stockLabel}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p
                      className="mb-2 text-xs font-semibold uppercase tracking-wide"
                      style={{ color: "var(--muted)" }}
                    >
                      {labels.brands}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {shop.brands.slice(0, 4).map((item) => (
                        <span
                          key={item}
                          className="rounded-md border px-2 py-1 text-xs"
                          style={{ borderColor: "var(--border)" }}
                        >
                          {item}
                        </span>
                      ))}
                      {shop.brands.length > 4 && (
                        <span
                          className="rounded-md px-2 py-1 text-xs"
                          style={{ background: "var(--surface-secondary)" }}
                        >
                          +{shop.brands.length - 4}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mb-4 flex flex-wrap gap-2">
                    {shop.vehicleTypes.map((type) => (
                      <span
                        key={type}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs"
                        style={{
                          background: "var(--surface-secondary)",
                          color: "var(--muted)",
                        }}
                      >
                        {type === "car" ? (
                          <CarFront size={13} />
                        ) : type === "motorcycle" ? (
                          <Bike size={13} />
                        ) : type === "bicycle" ? (
                          <Bike size={13} />
                        ) : (
                          <Wrench size={13} />
                        )}
                        {vehicleLabel(type, isBn)}
                      </span>
                    ))}
                  </div>

                  <div
                    className="mb-4 flex items-center justify-between border-t pt-4 text-sm"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <span style={{ color: "var(--muted)" }}>
                      {labels.starting}
                    </span>
                    <strong className="text-base">
                      {formatPrice(shop.startingPrice)}
                    </strong>
                  </div>

                  <Link
                    to={`/shops/parts/${shop.slug}`}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold transition hover:opacity-90"
                    style={{
                      background: "var(--accent)",
                      color: "var(--accent-foreground)",
                    }}
                  >
                    <Package size={17} />
                    {labels.viewShop}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div
            className="rounded-2xl border px-5 py-16 text-center"
            style={{
              borderColor: "var(--border)",
              background: "var(--surface)",
            }}
          >
            <Store
              size={42}
              className="mx-auto mb-4"
              style={{ color: "var(--muted)" }}
            />
            <h2 className="text-xl font-bold">{labels.noResults}</h2>
            <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
              {labels.noResultsText}
            </p>
            <button
              onClick={() => {
                setSearch("");
                clearFilters();
              }}
              className="mt-5 rounded-lg px-5 py-2.5 text-sm font-semibold"
              style={{
                background: "var(--accent)",
                color: "var(--accent-foreground)",
              }}
            >
              {labels.reset}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
