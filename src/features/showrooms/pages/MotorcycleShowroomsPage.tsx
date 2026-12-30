import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpDown,
  Bike,
  Building2,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  SlidersHorizontal,
  Store,
  Tag,
  X,
} from "lucide-react";

import { dealers as demoDealers } from "../../../data/dealers";
import { demoMotorcycles } from "../../../data/motorcycles";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useMotorcycleStore } from "../../../store/motorcycleStore";
import { useLanguage } from "../../../i18n/useLanguage";
import type { Motorcycle } from "../../../types/motorcycle";

interface MotorcycleShowroomCardData {
  id: string;
  slug: string;
  name: string;
  logo: string;
  coverImage: string;
  location: string;
  address: string;
  phone: string;
  showPhone: boolean;
  showWhatsApp: boolean;
  description: string;
  specialties: string[];
  verified: boolean;
  createdAt?: string;
}

type SortOption = "recent" | "name-asc" | "motorcycles" | "price-low";

const DEFAULT_COVER_IMAGE =
  "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=80";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getRegisteredShowroomSlug = (businessName: string, dealerId: string) => {
  const shortId = dealerId.replace(/^dealer-/, "");
  return `${slugify(businessName)}-${shortId}`;
};

const getLocationFromAddress = (address: string) => {
  const parts = address
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  return parts.length >= 3 ? parts[1] : parts[0] || "Bangladesh";
};

const isPublicMotorcycle = (motorcycle: Motorcycle) =>
  motorcycle.listingType === "new" &&
  (motorcycle.listingStatus ?? "active") === "active" &&
  motorcycle.status === "available" &&
  Number.isSafeInteger(motorcycle.stock) &&
  motorcycle.stock > 0 &&
  motorcycle.sellerType === "showroom";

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

function MotorcycleShowroomsPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";

  const tx = (en: string, bn: string) => (isBn ? bn : en);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("All Locations");
  const [selectedBrand, setSelectedBrand] = useState("All Brands");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [stockOnly, setStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("recent");

  const registeredDealers = useDealerAuthStore((state) => state.dealers);

  const storeMotorcycles = useMotorcycleStore((state) => state.motorcycles);
  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  // Only eligible registered showrooms can publish new motorcycles.
  const eligibleShowroomIds = useMemo(
    () =>
      new Set(
        registeredDealers
          .filter(
            (dealer) => dealer.registrationCategory === "registered-showroom",
          )
          .filter(isDealerEligibleForPublicListings)
          .map((dealer) => dealer.id),
      ),
    [registeredDealers],
  );

  // Merge demo and showroom-created motorcycle inventory.
  const showroomInventory = useMemo(() => {
    const inventoryMap = new Map<string, Motorcycle>();

    [...demoMotorcycles, ...storeMotorcycles].forEach((motorcycle) => {
      inventoryMap.set(motorcycle.slug, motorcycle);
    });

    const deletedIds = new Set(
      deletedMotorcycles.map((item) => item.motorcycle.id),
    );
    const deletedSlugs = new Set(
      deletedMotorcycles.map((item) => item.motorcycle.slug),
    );

    return Array.from(inventoryMap.values()).filter((motorcycle) => {
      if (
        deletedIds.has(motorcycle.id) ||
        deletedSlugs.has(motorcycle.slug) ||
        !isPublicMotorcycle(motorcycle)
      ) {
        return false;
      }

      const registeredShowroom = registeredDealers.find(
        (dealer) => dealer.id === motorcycle.sellerId,
      );

      if (registeredShowroom) {
        return eligibleShowroomIds.has(motorcycle.sellerId);
      }

      // Demo showroom inventory remains publicly visible.
      return true;
    });
  }, [
    storeMotorcycles,
    deletedMotorcycles,
    registeredDealers,
    eligibleShowroomIds,
  ]);

  // Build the public motorcycle showroom directory.
  const showrooms = useMemo<MotorcycleShowroomCardData[]>(() => {
    const demoShowrooms: MotorcycleShowroomCardData[] = demoDealers
      .filter(
        (dealer) => dealer.type === "registered-showroom" && dealer.verified,
      )
      .map((dealer) => ({
        id: dealer.id,
        slug: dealer.slug,
        name: dealer.name,
        logo: dealer.logo || "",
        coverImage: dealer.coverImage || DEFAULT_COVER_IMAGE,
        location: dealer.location,
        address: dealer.address,
        phone: dealer.phone,
        showPhone: true,
        showWhatsApp: true,
        description: dealer.description,
        specialties: dealer.specialties || [],
        verified: true,
      }));

    const approvedShowrooms: MotorcycleShowroomCardData[] = registeredDealers
      .filter(
        (dealer) =>
          dealer.registrationCategory === "registered-showroom" &&
          isDealerEligibleForPublicListings(dealer),
      )
      .map((dealer) => ({
        id: dealer.id,
        slug:
          dealer.slug ||
          getRegisteredShowroomSlug(dealer.businessName, dealer.id),
        name: dealer.businessName,
        logo: dealer.logo || "",
        coverImage: dealer.coverImage || DEFAULT_COVER_IMAGE,
        location: getLocationFromAddress(dealer.address),
        address: dealer.address,
        phone: dealer.phone,
        showPhone: dealer.contactPrivacy?.showPhone === true,
        showWhatsApp: dealer.contactPrivacy?.showWhatsApp === true,
        description:
          dealer.description ||
          (isBn
            ? "এই নিবন্ধিত শোরুমের উপলব্ধ মোটরসাইকেল সম্পর্কে জানুন।"
            : "Explore available motorcycles from this registered showroom."),
        specialties: dealer.specialties || [],
        verified: true,
        createdAt: dealer.registrationCompletedAt,
      }));

    // Registered showroom records take priority over demo records.
    const showroomMap = new Map<string, MotorcycleShowroomCardData>();

    [...demoShowrooms, ...approvedShowrooms].forEach((showroom) => {
      showroomMap.set(showroom.slug, showroom);
    });

    return Array.from(showroomMap.values());
  }, [registeredDealers, isBn]);

  // Group public motorcycles by showroom.
  const inventoryByShowroom = useMemo(() => {
    const grouped = new Map<string, Motorcycle[]>();

    showroomInventory.forEach((motorcycle) => {
      const current = grouped.get(motorcycle.sellerId) ?? [];
      grouped.set(motorcycle.sellerId, [...current, motorcycle]);
    });

    return grouped;
  }, [showroomInventory]);

  const getShowroomMotorcycles = (showroomId: string) =>
    inventoryByShowroom.get(showroomId) ?? [];

  const getShowroomBrands = (showroomId: string) =>
    Array.from(
      new Set(
        getShowroomMotorcycles(showroomId).map(
          (motorcycle) => motorcycle.brand,
        ),
      ),
    ).sort((a, b) => a.localeCompare(b));

  const getStartingPrice = (showroomId: string) => {
    const prices = getShowroomMotorcycles(showroomId)
      .map((motorcycle) => motorcycle.price)
      .filter((price) => Number.isFinite(price) && price > 0);

    return prices.length ? Math.min(...prices) : null;
  };

  // Dynamic locations and motorcycle brands.
  const locations = useMemo(
    () => [
      "All Locations",
      ...Array.from(
        new Set(showrooms.map((showroom) => showroom.location)),
      ).sort(),
    ],
    [showrooms],
  );

  const brands = useMemo(
    () => [
      "All Brands",
      ...Array.from(
        new Set(
          showroomInventory
            .map((motorcycle) => motorcycle.brand)
            .filter(Boolean),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    ],
    [showroomInventory],
  );

  const availableMotorcyclesCount = useMemo(() => {
    const showroomIds = new Set(showrooms.map((showroom) => showroom.id));

    return showroomInventory.filter((motorcycle) =>
      showroomIds.has(motorcycle.sellerId),
    ).length;
  }, [showrooms, showroomInventory]);

  const verifiedCount = useMemo(
    () => showrooms.filter((showroom) => showroom.verified).length,
    [showrooms],
  );

  // Search, filters and sorting.
  const filteredShowrooms = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    const result = showrooms.filter((showroom) => {
      const showroomMotorcycles = inventoryByShowroom.get(showroom.id) ?? [];

      const showroomBrands = showroomMotorcycles.map(
        (motorcycle) => motorcycle.brand,
      );

      const motorcycleSearchValues = showroomMotorcycles.flatMap(
        (motorcycle) => [
          motorcycle.brand,
          motorcycle.model,
          motorcycle.variant,
          motorcycle.title,
        ],
      );

      const matchesSearch =
        !query ||
        showroom.name.toLowerCase().includes(query) ||
        showroom.location.toLowerCase().includes(query) ||
        showroom.address.toLowerCase().includes(query) ||
        showroom.specialties.some((item) =>
          item.toLowerCase().includes(query),
        ) ||
        motorcycleSearchValues.some((item) =>
          item.toLowerCase().includes(query),
        );

      const matchesLocation =
        selectedLocation === "All Locations" ||
        showroom.location.toLowerCase() === selectedLocation.toLowerCase();

      const matchesBrand =
        selectedBrand === "All Brands" ||
        showroomBrands.includes(selectedBrand);

      const matchesVerified = !verifiedOnly || showroom.verified;

      const matchesStock = !stockOnly || showroomMotorcycles.length > 0;

      return (
        matchesSearch &&
        matchesLocation &&
        matchesBrand &&
        matchesVerified &&
        matchesStock
      );
    });

    return [...result].sort((a, b) => {
      const motorcyclesA = inventoryByShowroom.get(a.id) ?? [];
      const motorcyclesB = inventoryByShowroom.get(b.id) ?? [];

      switch (sortBy) {
        case "name-asc":
          return a.name.localeCompare(b.name);

        case "motorcycles":
          return motorcyclesB.length - motorcyclesA.length;

        case "price-low":
          return (
            (getStartingPrice(a.id) ?? Infinity) -
            (getStartingPrice(b.id) ?? Infinity)
          );

        case "recent":
        default:
          return (
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime()
          );
      }
    });
  }, [
    showrooms,
    searchQuery,
    selectedLocation,
    selectedBrand,
    verifiedOnly,
    stockOnly,
    sortBy,
    inventoryByShowroom,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedLocation !== "All Locations" ||
    selectedBrand !== "All Brands" ||
    verifiedOnly ||
    stockOnly;

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedLocation("All Locations");
    setSelectedBrand("All Brands");
    setVerifiedOnly(false);
    setStockOnly(false);
    setSortBy("recent");
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent)]/10 via-transparent to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-4 py-2 text-sm font-semibold text-[var(--accent)]">
              <Store size={16} />
              {tx(
                "AutoNest Motorcycle Showroom Network",
                "AutoNest মোটরসাইকেল শোরুম নেটওয়ার্ক",
              )}
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-[var(--foreground)] sm:text-5xl lg:text-6xl">
              {tx("Explore Trusted", "বিশ্বস্ত")}{" "}
              <span className="text-[var(--accent)]">
                {tx("Motorcycle Showrooms", "মোটরসাইকেল শোরুম")}
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--muted-foreground)] sm:text-lg">
              {tx(
                "Discover registered motorcycle showrooms across Bangladesh. Explore their available new motorcycles and connect with showrooms directly.",
                "বাংলাদেশজুড়ে নিবন্ধিত মোটরসাইকেল শোরুম খুঁজুন। তাদের উপলব্ধ নতুন মোটরসাইকেল দেখুন এবং সরাসরি যোগাযোগ করুন।",
              )}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/showrooms"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)]"
              >
                {tx("Explore Car Showrooms", "গাড়ির শোরুম দেখুন")}
                <ArrowRight size={16} />
              </Link>

              <Link
                to="/dealers"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)]"
              >
                {tx("Explore Authorized Dealers", "অনুমোদিত ডিলার দেখুন")}
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Statistics */}
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
              <Store className="mb-3 text-[var(--accent)]" size={24} />
              <p className="text-3xl font-bold text-[var(--foreground)]">
                {showrooms.length}
              </p>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                {tx("Registered Showrooms", "নিবন্ধিত শোরুম")}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
              <CheckCircle2 className="mb-3 text-[var(--accent)]" size={24} />
              <p className="text-3xl font-bold text-[var(--foreground)]">
                {verifiedCount}
              </p>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                {tx("Approved Showrooms", "অনুমোদিত শোরুম")}
              </p>
            </div>

            <div className="col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 lg:col-span-1">
              <Bike className="mb-3 text-[var(--accent)]" size={24} />
              <p className="text-3xl font-bold text-[var(--foreground)]">
                {availableMotorcyclesCount}
              </p>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                {tx("Available New Motorcycles", "উপলব্ধ নতুন মোটরসাইকেল")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Motorcycle Showroom Directory */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
              {tx("Find a Motorcycle Showroom", "মোটরসাইকেল শোরুম খুঁজুন")}
            </h2>

            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              {tx(
                "Browse approved registered showrooms and their new motorcycle collections.",
                "অনুমোদিত নিবন্ধিত শোরুম এবং তাদের নতুন মোটরসাইকেলের সংগ্রহ দেখুন।",
              )}
            </p>
          </div>

          <p className="text-sm font-medium text-[var(--muted-foreground)]">
            {isBn
              ? `${filteredShowrooms.length}টি শোরুম পাওয়া গেছে`
              : `${filteredShowrooms.length} showroom${filteredShowrooms.length !== 1 ? "s" : ""} found`}
          </p>
        </div>

        {/* Search and Advanced Filters */}
        <div className="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="relative">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
              />

              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={tx(
                  "Search showroom, location, motorcycle brand or model...",
                  "শোরুম, অবস্থান, মোটরসাইকেল ব্র্যান্ড অথবা মডেল দিয়ে খুঁজুন...",
                )}
                aria-label={tx(
                  "Search motorcycle showrooms",
                  "মোটরসাইকেল শোরুম খুঁজুন",
                )}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-12 pr-4 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--accent)]"
              />
            </div>

            <select
              value={selectedLocation}
              onChange={(event) => setSelectedLocation(event.target.value)}
              aria-label={tx(
                "Filter showrooms by location",
                "অবস্থান অনুযায়ী শোরুম ফিল্টার করুন",
              )}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)]"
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
              value={selectedBrand}
              onChange={(event) => setSelectedBrand(event.target.value)}
              aria-label={tx(
                "Filter by motorcycle brand",
                "মোটরসাইকেল ব্র্যান্ড অনুযায়ী ফিল্টার করুন",
              )}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)]"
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
              aria-label={tx(
                "Sort motorcycle showrooms",
                "মোটরসাইকেল শোরুম সাজান",
              )}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)]"
            >
              <option value="recent">
                {tx("Recently Added", "সম্প্রতি যুক্ত")}
              </option>
              <option value="name-asc">
                {tx("Name: A to Z", "নাম: অ থেকে হ")}
              </option>
              <option value="motorcycles">
                {tx("Most Available Motorcycles", "সবচেয়ে বেশি মোটরসাইকেল")}
              </option>
              <option value="price-low">
                {tx("Lowest Starting Price", "সর্বনিম্ন শুরুর মূল্য")}
              </option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-[var(--border)] pt-4">
            <span className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
              <SlidersHorizontal size={17} />
              {tx("Quick Filters", "দ্রুত ফিল্টার")}
            </span>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--muted-foreground)]">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(event) => setVerifiedOnly(event.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              {tx("Verified Showrooms Only", "শুধু যাচাইকৃত শোরুম")}
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--muted-foreground)]">
              <input
                type="checkbox"
                checked={stockOnly}
                onChange={(event) => setStockOnly(event.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              {tx("Has Available Stock", "মোটরসাইকেল স্টকে আছে")}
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
          <p className="text-sm text-[var(--muted-foreground)]">
            {tx("Showing", "দেখানো হচ্ছে")}{" "}
            <span className="font-bold text-[var(--foreground)]">
              {filteredShowrooms.length}
            </span>{" "}
            {tx("showrooms", "টি শোরুম")}
          </p>

          <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
            <ArrowUpDown size={15} />
            {tx(
              "Sorted by selected preference",
              "নির্বাচিত পছন্দ অনুযায়ী সাজানো",
            )}
          </div>
        </div>

        {/* Showroom Cards */}
        {filteredShowrooms.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredShowrooms.map((showroom) => {
              const showroomMotorcycles = getShowroomMotorcycles(showroom.id);

              const motorcycleCount = showroomMotorcycles.length;
              const showroomBrands = getShowroomBrands(showroom.id);
              const startingPrice = getStartingPrice(showroom.id);

              const whatsappNumber = showroom.showWhatsApp
                ? normalizeBangladeshPhone(showroom.phone)
                : "";

              const canUseWhatsApp =
                whatsappNumber.length >= 11 && whatsappNumber.length <= 13;

              const whatsappMessage = encodeURIComponent(
                tx(
                  `Hello ${showroom.name}, I found your motorcycle showroom profile on AutoNest. I would like to know more about your available motorcycles.`,
                  `হ্যালো ${showroom.name}, AutoNest-এ আপনার মোটরসাইকেল শোরুমের প্রোফাইল দেখেছি। আপনার উপলব্ধ মোটরসাইকেল সম্পর্কে জানতে চাই।`,
                ),
              );

              return (
                <article
                  key={showroom.id}
                  className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/50 hover:shadow-xl"
                >
                  {/* Cover */}
                  <div className="relative h-48 overflow-hidden bg-[var(--muted)]">
                    <img
                      src={showroom.coverImage}
                      alt={
                        isBn
                          ? `${showroom.name} মোটরসাইকেল শোরুম`
                          : `${showroom.name} motorcycle showroom`
                      }
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                    <div className="absolute bottom-4 left-4 flex items-center gap-3">
                      <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-white/30 bg-white text-lg font-bold text-gray-800 shadow-lg">
                        {showroom.logo ? (
                          showroom.logo.startsWith("http") ||
                          showroom.logo.startsWith("/") ||
                          showroom.logo.startsWith("data:") ? (
                            <img
                              src={showroom.logo}
                              alt={
                                isBn
                                  ? `${showroom.name} লোগো`
                                  : `${showroom.name} logo`
                              }
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            showroom.logo
                          )
                        ) : (
                          showroom.name.slice(0, 2).toUpperCase()
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white/80">
                          {tx("Motorcycle Showroom", "মোটরসাইকেল শোরুম")}
                        </p>
                        <h3 className="truncate font-bold text-white">
                          {showroom.name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    {showroom.verified && (
                      <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 size={14} />
                        {tx("Admin Approved", "অ্যাডমিন অনুমোদিত")}
                      </div>
                    )}

                    <p className="min-h-12 text-sm leading-6 text-[var(--muted-foreground)]">
                      {showroom.description}
                    </p>

                    {/* Contact and location */}
                    <div className="mt-5 space-y-3 border-t border-[var(--border)] pt-4">
                      <div className="flex items-start gap-2 text-sm text-[var(--muted-foreground)]">
                        <MapPin
                          size={17}
                          className="mt-0.5 shrink-0 text-[var(--accent)]"
                        />
                        <span>{showroom.address}</span>
                      </div>

                      {showroom.showPhone && showroom.phone && (
                        <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                          <Phone
                            size={16}
                            className="shrink-0 text-[var(--accent)]"
                          />
                          <span>{showroom.phone}</span>
                        </div>
                      )}
                    </div>

                    {/* Motorcycle Inventory Preview */}
                    <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
                          <Bike size={18} className="text-[var(--accent)]" />
                          {tx("Motorcycle Inventory", "মোটরসাইকেলের তালিকা")}
                        </span>

                        <span className="rounded-full bg-[var(--muted)] px-2.5 py-1 text-xs font-bold text-[var(--foreground)]">
                          {motorcycleCount} {tx("Available", "উপলব্ধ")}
                        </span>
                      </div>

                      {motorcycleCount > 0 ? (
                        <>
                          {startingPrice !== null && (
                            <div className="mt-3">
                              <p className="text-xs text-[var(--muted-foreground)]">
                                {tx("Starting from", "শুরুর মূল্য")}
                              </p>
                              <p className="mt-1 text-lg font-bold text-[var(--foreground)]">
                                {formatPrice(startingPrice, isBn)}
                              </p>
                            </div>
                          )}

                          {showroomBrands.length > 0 && (
                            <div className="mt-3">
                              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--muted-foreground)]">
                                <Tag size={13} />
                                {tx("Available Brands", "উপলব্ধ ব্র্যান্ড")}
                              </p>

                              <div className="flex flex-wrap gap-1.5">
                                {showroomBrands.slice(0, 4).map((item) => (
                                  <span
                                    key={item}
                                    className="rounded-md bg-[var(--muted)] px-2 py-1 text-xs text-[var(--foreground)]"
                                  >
                                    {item}
                                  </span>
                                ))}

                                {showroomBrands.length > 4 && (
                                  <span className="rounded-md bg-[var(--muted)] px-2 py-1 text-xs text-[var(--muted-foreground)]">
                                    +{showroomBrands.length - 4}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <p className="mt-3 text-xs text-[var(--muted-foreground)]">
                          {tx(
                            "No publicly available new motorcycles at the moment.",
                            "এই মুহূর্তে কোনো প্রকাশিত নতুন মোটরসাইকেল উপলব্ধ নেই।",
                          )}
                        </p>
                      )}
                    </div>

                    {/* Specialties */}
                    {showroom.specialties.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {showroom.specialties.slice(0, 3).map((item) => (
                          <span
                            key={item}
                            className="rounded-lg bg-[var(--muted)] px-2.5 py-1 text-xs text-[var(--muted-foreground)]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Profile */}
                    <Link
                      to={`/showrooms/${showroom.slug}`}
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-black transition hover:opacity-90"
                    >
                      {tx("View Showroom", "শোরুমের বিস্তারিত দেখুন")}
                      <ArrowRight size={16} />
                    </Link>

                    {/* Quick Contact */}
                    {(showroom.showPhone && showroom.phone) ||
                    (showroom.showWhatsApp && canUseWhatsApp) ? (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {showroom.showPhone && showroom.phone ? (
                          <a
                            href={`tel:${showroom.phone.replace(/[^\d+]/g, "")}`}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            <Phone size={16} />
                            {tx("Call Showroom", "কল করুন")}
                          </a>
                        ) : (
                          <span />
                        )}

                        {showroom.showWhatsApp && canUseWhatsApp && (
                          <a
                            href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2.5 text-sm font-semibold text-[var(--foreground)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            <MessageCircle size={16} />
                            WhatsApp
                          </a>
                        )}
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border)] px-6 py-16 text-center">
            <Building2
              size={42}
              className="mx-auto mb-4 text-[var(--muted-foreground)]"
            />

            <h3 className="text-xl font-bold text-[var(--foreground)]">
              {tx(
                "No Motorcycle Showrooms Found",
                "কোনো মোটরসাইকেল শোরুম পাওয়া যায়নি",
              )}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted-foreground)]">
              {tx(
                "No approved motorcycle showrooms match your search. Try another showroom name or filter.",
                "আপনার অনুসন্ধানের সঙ্গে মেলে এমন কোনো অনুমোদিত মোটরসাইকেল শোরুম নেই। অন্য নাম অথবা ফিল্টার দিয়ে চেষ্টা করুন।",
              )}
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-black transition hover:opacity-90"
            >
              {tx("Clear Filters", "ফিল্টার মুছুন")}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default MotorcycleShowroomsPage;
