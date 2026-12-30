import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  Phone,
  BadgeCheck,
  CarFront,
  ArrowUpRight,
  Store,
  ShieldCheck,
  SlidersHorizontal,
  MessageCircle,
  X,
  ArrowUpDown,
  Tag,
} from "lucide-react";

import { dealers as demoDealers } from "../../../data/dealers";
import { newCars } from "../../../data/newCars";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";
import { useLanguage } from "../../../i18n/useLanguage";

interface DealerCardData {
  id: string;
  slug: string;
  name: string;
  location: string;
  address: string;
  phone: string;
  showPhone: boolean;
  type: "authorized-dealer";
  verified: boolean;
  description: string;
  specialties: string[];
  logo: string;
  coverImage: string;
  isRegistered: boolean;
  createdAt?: string;
}

type SortOption = "recent" | "name-asc" | "vehicles" | "price-low";

const DEFAULT_COVER_IMAGE =
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getLocationFromAddress = (address: string) => {
  const parts = address
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  return parts.length >= 3 ? parts[1] : parts[0] || "Bangladesh";
};

const getRegisteredDealerSlug = (businessName: string, dealerId: string) => {
  const shortId = dealerId.replace(/^dealer-/, "");
  return `${slugify(businessName)}-${shortId}`;
};

const isPublicCar = (car: (typeof newCars)[number]) =>
  (car.listingStatus ?? "active") === "active" &&
  car.status === "available" &&
  Number.isSafeInteger(car.stock) &&
  car.stock > 0;

const normalizeBangladeshPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `88${digits}`;

  return digits;
};

const formatPrice = (price: number, isBn: boolean) =>
  new Intl.NumberFormat(isBn ? "bn-BD" : "en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(price);

function DealersPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";

  const tx = (en: string, bn: string) => (isBn ? bn : en);

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All Locations");
  const [brand, setBrand] = useState("All Brands");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [stockOnly, setStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("recent");

  const registeredDealers = useDealerAuthStore((state) => state.dealers);

  const dealerInventory = useNewCarStore((state) => state.cars);
  const deletedCars = useNewCarStore((state) => state.deletedCars);

  // Merge demo and dealer-managed inventory.
  const publicCars = useMemo(() => {
    const carsBySlug = new Map(newCars.map((car) => [car.slug, car]));

    dealerInventory.forEach((car) => {
      carsBySlug.set(car.slug, car);
    });

    const deletedIds = new Set(deletedCars.map((item) => item.car.id));
    const deletedSlugs = new Set(deletedCars.map((item) => item.car.slug));

    return Array.from(carsBySlug.values()).filter(
      (car) =>
        !deletedIds.has(car.id) &&
        !deletedSlugs.has(car.slug) &&
        isPublicCar(car),
    );
  }, [dealerInventory, deletedCars]);

  // Demo authorized dealers.
  const demoDealerCards = useMemo<DealerCardData[]>(
    () =>
      demoDealers
        .filter(
          (dealer) => dealer.type === "authorized-dealer" && dealer.verified,
        )
        .map((dealer) => ({
          id: dealer.id,
          slug: dealer.slug,
          name: dealer.name,
          location: dealer.location,
          address: dealer.address,
          phone: dealer.phone,
          showPhone: true,
          type: "authorized-dealer",
          verified: true,
          description: dealer.description,
          specialties: dealer.specialties || [],
          logo: dealer.logo || "",
          coverImage: dealer.coverImage || DEFAULT_COVER_IMAGE,
          isRegistered: false,
        })),
    [],
  );

  // Only publicly eligible registered authorized dealers.
  const registeredDealerCards = useMemo<DealerCardData[]>(
    () =>
      registeredDealers
        .filter(
          (dealer) =>
            Boolean(dealer.registrationCompletedAt) &&
            dealer.registrationCategory === "authorized-dealer" &&
            dealer.registrationStatus === "approved" &&
            (dealer.accountStatus ?? "active") === "active" &&
            isDealerEligibleForPublicListings(dealer),
        )
        .map((dealer) => ({
          id: dealer.id,
          slug:
            dealer.slug ||
            getRegisteredDealerSlug(dealer.businessName, dealer.id),
          name: dealer.businessName,
          location: getLocationFromAddress(dealer.address),
          address: dealer.address,
          phone: dealer.phone,
          showPhone: dealer.contactPrivacy?.showPhone ?? true,
          type: "authorized-dealer",
          verified: true,
          description:
            dealer.description ||
            (isBn
              ? "AutoNest প্ল্যাটফর্মের একজন অনুমোদিত ডিলার।"
              : "An approved authorized dealer on the AutoNest platform."),
          specialties: dealer.specialties ?? [],
          logo: dealer.logo || dealer.businessName.slice(0, 2).toUpperCase(),
          coverImage: dealer.coverImage || DEFAULT_COVER_IMAGE,
          isRegistered: true,
          createdAt: dealer.registrationCompletedAt,
        })),
    [registeredDealers, isBn],
  );

  // Combine demo and registered dealers.
  const allDealers = useMemo(() => {
    const dealerMap = new Map<string, DealerCardData>();

    demoDealerCards.forEach((dealer) => {
      dealerMap.set(dealer.id, dealer);
    });

    registeredDealerCards.forEach((dealer) => {
      dealerMap.set(dealer.id, dealer);
    });

    const uniqueDealers = new Map<string, DealerCardData>();

    dealerMap.forEach((dealer) => {
      uniqueDealers.set(dealer.slug, dealer);
    });

    return Array.from(uniqueDealers.values());
  }, [demoDealerCards, registeredDealerCards]);

  // Actual public inventory grouped by dealer.
  const inventoryByDealer = useMemo(() => {
    const grouped = new Map<string, typeof publicCars>();

    publicCars.forEach((car) => {
      const current = grouped.get(car.dealerId) ?? [];
      grouped.set(car.dealerId, [...current, car]);
    });

    return grouped;
  }, [publicCars]);

  const getDealerCars = (dealerId: string) =>
    inventoryByDealer.get(dealerId) ?? [];

  const getDealerBrands = (dealerId: string) =>
    Array.from(new Set(getDealerCars(dealerId).map((car) => car.brand))).sort(
      (a, b) => a.localeCompare(b),
    );

  const getStartingPrice = (dealerId: string) => {
    const prices = getDealerCars(dealerId)
      .map((car) => car.price)
      .filter((price) => Number.isFinite(price) && price > 0);

    return prices.length ? Math.min(...prices) : null;
  };

  // Dynamic locations and brands.
  const locations = useMemo(
    () => [
      "All Locations",
      ...Array.from(
        new Set(allDealers.map((dealer) => dealer.location)),
      ).sort(),
    ],
    [allDealers],
  );

  const brands = useMemo(
    () => [
      "All Brands",
      ...Array.from(
        new Set(publicCars.map((car) => car.brand).filter(Boolean)),
      ).sort((a, b) => a.localeCompare(b)),
    ],
    [publicCars],
  );

  const verifiedCount = allDealers.filter((dealer) => dealer.verified).length;

  const availableVehicleCount = useMemo(() => {
    const dealerIds = new Set(allDealers.map((dealer) => dealer.id));

    return publicCars.filter((car) => dealerIds.has(car.dealerId)).length;
  }, [allDealers, publicCars]);

  // Search, advanced filters and sorting.
  const filteredDealers = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    const result = allDealers.filter((dealer) => {
      const dealerCars = inventoryByDealer.get(dealer.id) ?? [];

      const dealerBrands = dealerCars.map((car) => car.brand);

      const matchesSearch =
        !searchText ||
        dealer.name.toLowerCase().includes(searchText) ||
        dealer.location.toLowerCase().includes(searchText) ||
        dealer.address.toLowerCase().includes(searchText) ||
        dealer.specialties.some((item) =>
          item.toLowerCase().includes(searchText),
        ) ||
        dealerBrands.some((item) => item.toLowerCase().includes(searchText));

      const matchesLocation =
        location === "All Locations" ||
        dealer.location.toLowerCase() === location.toLowerCase();

      const matchesBrand =
        brand === "All Brands" || dealerBrands.includes(brand);

      const matchesVerified = !verifiedOnly || dealer.verified;

      const matchesStock = !stockOnly || dealerCars.length > 0;

      return (
        matchesSearch &&
        matchesLocation &&
        matchesBrand &&
        matchesVerified &&
        matchesStock
      );
    });

    return [...result].sort((a, b) => {
      const carsA = inventoryByDealer.get(a.id) ?? [];
      const carsB = inventoryByDealer.get(b.id) ?? [];

      switch (sortBy) {
        case "name-asc":
          return a.name.localeCompare(b.name);

        case "vehicles":
          return carsB.length - carsA.length;

        case "price-low": {
          const priceA = getStartingPrice(a.id) ?? Infinity;
          const priceB = getStartingPrice(b.id) ?? Infinity;
          return priceA - priceB;
        }

        case "recent":
        default:
          return (
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime()
          );
      }
    });
  }, [
    allDealers,
    search,
    location,
    brand,
    verifiedOnly,
    stockOnly,
    sortBy,
    inventoryByDealer,
  ]);

  const hasActiveFilters =
    Boolean(search) ||
    location !== "All Locations" ||
    brand !== "All Brands" ||
    verifiedOnly ||
    stockOnly;

  const clearFilters = () => {
    setSearch("");
    setLocation("All Locations");
    setBrand("All Brands");
    setVerifiedOnly(false);
    setStockOnly(false);
    setSortBy("recent");
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2 text-sm font-semibold text-[var(--accent)]">
              <Store size={16} />
              {tx(
                "AutoNest Authorized Dealer Network",
                "AutoNest অনুমোদিত ডিলার নেটওয়ার্ক",
              )}
            </span>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[var(--text)] sm:text-5xl">
              {tx("Find Trusted", "বিশ্বস্ত")}{" "}
              <span className="text-[var(--accent)]">
                {tx("Authorized Dealers", "অনুমোদিত ডিলার খুঁজুন")}
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--muted)]">
              {tx(
                "Explore authorized car dealers across Bangladesh. Discover their new vehicle collections and connect directly with approved automotive businesses.",
                "বাংলাদেশজুড়ে অনুমোদিত গাড়ির ডিলার খুঁজুন। তাদের নতুন গাড়ির সংগ্রহ দেখুন এবং অনুমোদিত ব্যবসা প্রতিষ্ঠানের সঙ্গে সরাসরি যোগাযোগ করুন।",
              )}
            </p>

            <div className="mt-7 flex flex-wrap gap-6">
              <div>
                <p className="text-3xl font-bold text-[var(--text)]">
                  {allDealers.length}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {tx("Authorized Dealers", "অনুমোদিত ডিলার")}
                </p>
              </div>

              <div>
                <p className="text-3xl font-bold text-[var(--text)]">
                  {verifiedCount}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {tx("Verified Dealers", "যাচাইকৃত ডিলার")}
                </p>
              </div>

              <div>
                <p className="text-3xl font-bold text-[var(--text)]">
                  {availableVehicleCount}
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {tx("Available Vehicles", "উপলব্ধ গাড়ি")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dealer Directory */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[var(--text)]">
              {tx("Explore Authorized Dealers", "অনুমোদিত ডিলার দেখুন")}
            </h2>

            <p className="mt-2 text-sm text-[var(--muted)]">
              {tx(
                "Find trusted authorized dealers for your next car.",
                "আপনার পরবর্তী গাড়ির জন্য বিশ্বস্ত অনুমোদিত ডিলার খুঁজুন।",
              )}
            </p>
          </div>

          <Link
            to="/showrooms"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            {tx("Explore Showrooms", "শোরুম দেখুন")}
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Search and Advanced Filters */}
        <div className="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="relative">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={tx(
                  "Search dealer, location, specialty or brand...",
                  "ডিলার, অবস্থান, বিশেষত্ব অথবা ব্র্যান্ড দিয়ে খুঁজুন...",
                )}
                aria-label={tx(
                  "Search authorized dealers",
                  "অনুমোদিত ডিলার খুঁজুন",
                )}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-11 pr-4 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />
            </div>

            <select
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              aria-label={tx(
                "Filter dealers by location",
                "অবস্থান অনুযায়ী ডিলার ফিল্টার করুন",
              )}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            >
              {locations.map((item) => (
                <option key={item} value={item}>
                  {item === "All Locations"
                    ? tx("All Locations", "সব অবস্থান")
                    : item}
                </option>
              ))}
            </select>

            <select
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              aria-label={tx(
                "Filter by vehicle brand",
                "গাড়ির ব্র্যান্ড অনুযায়ী ফিল্টার করুন",
              )}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            >
              {brands.map((item) => (
                <option key={item} value={item}>
                  {item === "All Brands"
                    ? tx("All Brands", "সব ব্র্যান্ড")
                    : item}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              aria-label={tx("Sort dealers", "ডিলার সাজান")}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            >
              <option value="recent">
                {tx("Recently Added", "সম্প্রতি যুক্ত")}
              </option>
              <option value="name-asc">
                {tx("Name: A to Z", "নাম: অ থেকে হ")}
              </option>
              <option value="vehicles">
                {tx("Most Available Vehicles", "সবচেয়ে বেশি গাড়ি")}
              </option>
              <option value="price-low">
                {tx("Lowest Starting Price", "সর্বনিম্ন শুরুর মূল্য")}
              </option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-[var(--border)] pt-4">
            <span className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <SlidersHorizontal size={17} />
              {tx("Quick Filters", "দ্রুত ফিল্টার")}
            </span>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--muted)]">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(event) => setVerifiedOnly(event.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              {tx("Verified Dealers Only", "শুধু যাচাইকৃত ডিলার")}
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--muted)]">
              <input
                type="checkbox"
                checked={stockOnly}
                onChange={(event) => setStockOnly(event.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              {tx("Has Available Stock", "গাড়ি স্টকে আছে")}
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                <X size={15} />
                {tx("Clear Filters", "ফিল্টার মুছুন")}
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[var(--muted)]">
            {tx("Showing", "দেখানো হচ্ছে")}{" "}
            <span className="font-bold text-[var(--text)]">
              {filteredDealers.length}
            </span>{" "}
            {tx("authorized dealers", "জন অনুমোদিত ডিলার")}
          </p>

          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <ArrowUpDown size={15} />
            {tx(
              "Sorted by selected preference",
              "নির্বাচিত পছন্দ অনুযায়ী সাজানো",
            )}
          </div>
        </div>

        {/* Dealer Cards */}
        {filteredDealers.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredDealers.map((dealer) => {
              const dealerCars = getDealerCars(dealer.id);
              const availableCars = dealerCars.length;
              const dealerBrands = getDealerBrands(dealer.id);
              const startingPrice = getStartingPrice(dealer.id);

              const whatsappNumber = dealer.showPhone
                ? normalizeBangladeshPhone(dealer.phone)
                : "";

              const canUseWhatsApp =
                whatsappNumber.length >= 11 && whatsappNumber.length <= 13;

              const whatsappMessage = encodeURIComponent(
                tx(
                  `Hello ${dealer.name}, I found your dealer profile on AutoNest. I would like to know more about your available vehicles.`,
                  `হ্যালো ${dealer.name}, AutoNest-এ আপনার ডিলার প্রোফাইল দেখেছি। আপনার উপলব্ধ গাড়িগুলো সম্পর্কে জানতে চাই।`,
                ),
              );

              return (
                <article
                  key={dealer.id}
                  className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-xl"
                >
                  {/* Cover */}
                  <div className="relative h-48 overflow-hidden bg-[var(--surface-secondary)]">
                    <img
                      src={dealer.coverImage}
                      alt={
                        isBn
                          ? `${dealer.name} শোরুম`
                          : `${dealer.name} showroom`
                      }
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                    <div className="absolute left-4 top-4">
                      {dealer.verified && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white">
                          <BadgeCheck size={14} />
                          {tx("Verified", "যাচাইকৃত")}
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-4 left-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-white/30 bg-white text-lg font-black text-gray-900 shadow-lg">
                      {dealer.logo.startsWith("http") ||
                      dealer.logo.startsWith("/") ||
                      dealer.logo.startsWith("data:") ? (
                        <img
                          src={dealer.logo}
                          alt={
                            isBn ? `${dealer.name} লোগো` : `${dealer.name} logo`
                          }
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        dealer.logo
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-xl font-bold text-[var(--text)]">
                          {dealer.name}
                        </h3>

                        <p className="mt-1 text-xs font-medium text-[var(--accent)]">
                          {tx("Authorized Dealer", "অনুমোদিত ডিলার")}
                        </p>
                      </div>

                      {dealer.verified && (
                        <ShieldCheck
                          size={20}
                          className="shrink-0 text-emerald-500"
                        />
                      )}
                    </div>

                    <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-6 text-[var(--muted)]">
                      {dealer.description}
                    </p>

                    {/* Location and contact */}
                    <div className="mt-4 space-y-3">
                      <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                        <MapPin
                          size={17}
                          className="shrink-0 text-[var(--accent)]"
                        />
                        <span className="line-clamp-2">{dealer.address}</span>
                      </div>

                      {dealer.showPhone && dealer.phone && (
                        <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                          <Phone
                            size={17}
                            className="shrink-0 text-[var(--accent)]"
                          />
                          <span>{dealer.phone}</span>
                        </div>
                      )}
                    </div>

                    {/* Inventory Preview */}
                    <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                          <CarFront
                            size={18}
                            className="text-[var(--accent)]"
                          />
                          {tx("Vehicle Inventory", "গাড়ির তালিকা")}
                        </span>

                        <span className="rounded-full bg-[var(--surface-secondary)] px-2.5 py-1 text-xs font-bold text-[var(--text)]">
                          {availableCars} {tx("Available", "উপলব্ধ")}
                        </span>
                      </div>

                      {availableCars > 0 ? (
                        <>
                          {startingPrice !== null && (
                            <div className="mt-3">
                              <p className="text-xs text-[var(--muted)]">
                                {tx("Starting from", "শুরুর মূল্য")}
                              </p>
                              <p className="mt-1 text-lg font-bold text-[var(--text)]">
                                {formatPrice(startingPrice, isBn)}
                              </p>
                            </div>
                          )}

                          {dealerBrands.length > 0 && (
                            <div className="mt-3">
                              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
                                <Tag size={13} />
                                {tx("Available Brands", "উপলব্ধ ব্র্যান্ড")}
                              </p>

                              <div className="flex flex-wrap gap-1.5">
                                {dealerBrands.slice(0, 4).map((item) => (
                                  <span
                                    key={item}
                                    className="rounded-md bg-[var(--surface-secondary)] px-2 py-1 text-xs text-[var(--text)]"
                                  >
                                    {item}
                                  </span>
                                ))}

                                {dealerBrands.length > 4 && (
                                  <span className="rounded-md bg-[var(--surface-secondary)] px-2 py-1 text-xs text-[var(--muted)]">
                                    +{dealerBrands.length - 4}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <p className="mt-3 text-xs text-[var(--muted)]">
                          {tx(
                            "No publicly available vehicles at the moment.",
                            "এই মুহূর্তে কোনো প্রকাশিত গাড়ি উপলব্ধ নেই।",
                          )}
                        </p>
                      )}
                    </div>

                    {/* Specialties */}
                    {dealer.specialties.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {dealer.specialties.slice(0, 3).map((specialty) => (
                          <span
                            key={specialty}
                            className="rounded-lg bg-[var(--surface-secondary)] px-2.5 py-1.5 text-xs font-medium text-[var(--muted)]"
                          >
                            {specialty}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Footer */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
                      <div className="flex items-center gap-2">
                        <CarFront size={19} className="text-[var(--accent)]" />

                        <span className="text-sm font-semibold text-[var(--text)]">
                          {isBn
                            ? `${availableCars}টি গাড়ি উপলব্ধ`
                            : `${availableCars} Cars Available`}
                        </span>
                      </div>

                      <Link
                        to={`/dealers/${dealer.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-85"
                      >
                        {tx("View Profile", "প্রোফাইল দেখুন")}
                        <ArrowUpRight size={16} />
                      </Link>
                    </div>

                    {/* Quick Contact */}
                    {dealer.showPhone && dealer.phone && (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <a
                          href={`tel:${dealer.phone.replace(/[^\d+]/g, "")}`}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <Phone size={16} />
                          {tx("Call Dealer", "কল করুন")}
                        </a>

                        {canUseWhatsApp && (
                          <a
                            href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2.5 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            <MessageCircle size={16} />
                            WhatsApp
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-16 text-center">
            <Store size={44} className="mx-auto mb-4 text-[var(--muted)]" />

            <h3 className="text-xl font-bold text-[var(--text)]">
              {tx(
                "No Authorized Dealers Found",
                "কোনো অনুমোদিত ডিলার পাওয়া যায়নি",
              )}
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              {tx(
                "Try changing your search or filter options.",
                "অনুসন্ধান অথবা ফিল্টার পরিবর্তন করে দেখুন।",
              )}
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)]"
            >
              {tx("Reset Filters", "ফিল্টার রিসেট করুন")}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default DealersPage;
