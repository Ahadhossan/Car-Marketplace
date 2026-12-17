import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownWideNarrow,
  ArrowRight,
  BadgePercent,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock,
  Gift,
  Search,
  Sparkles,
  Tag,
  X,
} from "lucide-react";

import {
  type Promotion,
  type PromotionType,
  usePromotionStore,
} from "../../../store/promotionStore";

import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";

import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";

type PromotionCategoryFilter = "all" | "general" | "new" | "used";

type PromotionTypeFilter = "all" | PromotionType;

type PublicPromotion = {
  promotion: Promotion;
  category: "general" | "new" | "used";
  dealerName: string;
  dealerSlug: string;
  dealerPath: string;
  carName?: string;
  carImage?: string;
  carPath?: string;
  image?: string;
};

const promotionTypeLabels: Record<PromotionType, string> = {
  discount: "Discount",
  "special-price": "Special Price",
  emi: "EMI Offer",
  "free-accessories": "Free Accessories",
  exchange: "Exchange Offer",
  other: "Special Offer",
};

const categoryLabels: Record<PublicPromotion["category"], string> = {
  general: "General Offer",
  new: "New Car",
  used: "Used Car",
};

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const isPromotionDateValid = (promotion: Promotion) => {
  const today = getTodayDate();

  const startDate = promotion.startDate?.slice(0, 10);
  const endDate = promotion.endDate?.slice(0, 10);

  return Boolean(
    startDate && endDate && startDate <= today && endDate >= today,
  );
};

const formatPrice = (amount?: number) => {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    return null;
  }

  return `৳${amount.toLocaleString("en-BD")}`;
};

const formatDate = (date?: string) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getPromotionDiscount = (promotion: Promotion) => {
  if (
    promotion.discountType === "percentage" &&
    typeof promotion.discountValue === "number" &&
    promotion.discountValue > 0
  ) {
    return `${promotion.discountValue}% OFF`;
  }

  if (
    promotion.discountType === "amount" &&
    typeof promotion.discountValue === "number" &&
    promotion.discountValue > 0
  ) {
    return `${formatPrice(promotion.discountValue)} OFF`;
  }

  if (
    typeof promotion.discountPercentage === "number" &&
    promotion.discountPercentage > 0
  ) {
    return `${promotion.discountPercentage}% OFF`;
  }

  if (
    typeof promotion.originalPrice === "number" &&
    typeof promotion.offerPrice === "number" &&
    promotion.originalPrice > promotion.offerPrice
  ) {
    const discount = Math.round(
      ((promotion.originalPrice - promotion.offerPrice) /
        promotion.originalPrice) *
        100,
    );

    return `${discount}% OFF`;
  }

  return null;
};

const getPromotionImage = (promotion: Promotion, carImage?: string) => {
  return promotion.imageUrl || carImage || "";
};

const PromotionsPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] =
    useState<PromotionCategoryFilter>("all");
  const [typeFilter, setTypeFilter] = useState<PromotionTypeFilter>("all");
  const [sortBy, setSortBy] = useState<"latest" | "ending-soon">("latest");

  const promotions = usePromotionStore((state) => state.promotions);

  const dealers = useDealerAuthStore((state) => state.dealers);

  const newCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const usedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const publicPromotions = useMemo<PublicPromotion[]>(() => {
    const dealerMap = new Map(dealers.map((dealer) => [dealer.id, dealer]));

    const deletedNewCarIds = new Set(deletedNewCars.map((item) => item.car.id));

    const deletedNewCarSlugs = new Set(
      deletedNewCars.map((item) => item.car.slug),
    );

    const deletedUsedCarIds = new Set(
      deletedUsedCars.map((item) => item.car.id),
    );

    const deletedUsedCarSlugs = new Set(
      deletedUsedCars.map((item) => item.car.slug),
    );

    const result: PublicPromotion[] = [];

    promotions.forEach((promotion) => {
      // Only active and date-valid promotions can be public.
      if (promotion.status !== "active" || !isPromotionDateValid(promotion)) {
        return;
      }

      const dealer = dealerMap.get(promotion.dealerId);

      // Every registered promotion owner must be approved,
      // registration-completed and active.
      if (!dealer || !isDealerEligibleForPublicListings(dealer)) {
        return;
      }

      const dealerPath =
        dealer.registrationCategory === "registered-showroom"
          ? `/showrooms/${dealer.slug || dealer.id}`
          : `/dealers/${dealer.slug || dealer.id}`;

      const hasCarReference = Boolean(promotion.carId && promotion.carType);

      const isGeneralPromotion =
        promotion.category === "general" ||
        (!promotion.category && !hasCarReference);

      // General promotions can belong to an approved dealer
      // or registered showroom.
      if (isGeneralPromotion) {
        result.push({
          promotion,
          category: "general",
          dealerName: dealer.businessName,
          dealerSlug: dealer.slug || dealer.id,
          dealerPath,
          image: getPromotionImage(promotion),
        });

        return;
      }

      // Car-specific promotions require an authorized dealer.
      if (
        dealer.registrationCategory !== "authorized-dealer" ||
        !promotion.carId ||
        !promotion.carType
      ) {
        return;
      }

      if (promotion.carType === "new") {
        const car = newCars.find(
          (item) =>
            item.id === promotion.carId || item.slug === promotion.carId,
        );

        if (!car) return;

        if (deletedNewCarIds.has(car.id) || deletedNewCarSlugs.has(car.slug)) {
          return;
        }

        if (
          car.dealerId !== promotion.dealerId ||
          car.listingStatus !== "active" ||
          car.status !== "available" ||
          !Number.isSafeInteger(car.stock) ||
          car.stock <= 0
        ) {
          return;
        }

        result.push({
          promotion,
          category: "new",
          dealerName: dealer.businessName,
          dealerSlug: dealer.slug || dealer.id,
          dealerPath,
          carName: car.title,
          carImage: car.images?.[0],
          carPath: `/new-cars/${car.slug}`,
          image: getPromotionImage(promotion, car.images?.[0]),
        });

        return;
      }

      if (promotion.carType === "used") {
        const car = usedCars.find(
          (item) =>
            item.id === promotion.carId || item.slug === promotion.carId,
        );

        if (!car) return;

        if (
          deletedUsedCarIds.has(car.id) ||
          deletedUsedCarSlugs.has(car.slug)
        ) {
          return;
        }

        if (
          car.sellerType !== "dealer" ||
          car.sellerId !== promotion.dealerId ||
          car.status !== "available"
        ) {
          return;
        }

        result.push({
          promotion,
          category: "used",
          dealerName: dealer.businessName,
          dealerSlug: dealer.slug || dealer.id,
          dealerPath,
          carName: car.title,
          carImage: car.images?.[0],
          carPath: `/cars/${car.slug}`,
          image: getPromotionImage(promotion, car.images?.[0]),
        });
      }
    });

    return result;
  }, [promotions, dealers, newCars, deletedNewCars, usedCars, deletedUsedCars]);

  const filteredPromotions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = publicPromotions.filter((item) => {
      const promotion = item.promotion;

      const matchesSearch =
        !query ||
        promotion.title.toLowerCase().includes(query) ||
        promotion.description.toLowerCase().includes(query) ||
        item.dealerName.toLowerCase().includes(query) ||
        (item.carName || "").toLowerCase().includes(query) ||
        promotionTypeLabels[promotion.type].toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      const matchesType = typeFilter === "all" || promotion.type === typeFilter;

      return matchesSearch && matchesCategory && matchesType;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "ending-soon") {
        return (
          new Date(a.promotion.endDate).getTime() -
          new Date(b.promotion.endDate).getTime()
        );
      }

      return (
        new Date(b.promotion.createdAt).getTime() -
        new Date(a.promotion.createdAt).getTime()
      );
    });
  }, [publicPromotions, searchQuery, categoryFilter, typeFilter, sortBy]);

  const categoryCounts = useMemo(
    () => ({
      all: publicPromotions.length,
      general: publicPromotions.filter((item) => item.category === "general")
        .length,
      new: publicPromotions.filter((item) => item.category === "new").length,
      used: publicPromotions.filter((item) => item.category === "used").length,
    }),
    [publicPromotions],
  );

  const clearFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setTypeFilter("all");
    setSortBy("latest");
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    categoryFilter !== "all" ||
    typeFilter !== "all";

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[#101214]">
        <div className="absolute inset-0 bg-gradient-to-br from-[#B7F36B]/15 via-transparent to-transparent" />

        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#B7F36B]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#B7F36B]/30 bg-[#B7F36B]/10 px-4 py-2 text-sm font-semibold text-[#B7F36B]">
              <Sparkles size={16} />
              AutoNest Special Offers
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover Exclusive{" "}
              <span className="text-[#B7F36B]">Deals & Offers</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-white/65 sm:text-lg">
              Explore verified promotions from approved dealers and showrooms.
              Find special prices, discounts, EMI offers, exchange deals and
              more.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#B7F36B] px-5 py-3 text-sm font-bold text-black">
                <BadgePercent size={18} />
                {publicPromotions.length} Active Promotions
              </div>

              <Link
                to="/new-cars"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#B7F36B]"
              >
                Explore New Cars
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Promotion Summary */}
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              {
                label: "All Offers",
                value: categoryCounts.all,
                icon: Gift,
              },
              {
                label: "General Offers",
                value: categoryCounts.general,
                icon: Sparkles,
              },
              {
                label: "New Car Offers",
                value: categoryCounts.new,
                icon: CarFront,
              },
              {
                label: "Used Car Offers",
                value: categoryCounts.used,
                icon: Tag,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-sm"
                >
                  <Icon size={23} className="mb-3 text-[#B7F36B]" />

                  <p className="text-3xl font-bold text-white">{item.value}</p>

                  <p className="mt-1 text-sm text-white/55">{item.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Promotions Directory */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
              Explore Promotions
            </h2>

            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Browse currently available offers from approved businesses.
            </p>
          </div>

          <p className="text-sm font-medium text-[var(--muted-foreground)]">
            Showing {filteredPromotions.length} of {publicPromotions.length}{" "}
            promotions
          </p>
        </div>

        {/* Search */}
        <div className="mb-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search promotions, cars, dealers or offer types..."
              aria-label="Search promotions"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 pl-12 pr-4 text-sm text-[var(--foreground)] outline-none transition focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="mb-5 flex flex-wrap gap-2">
          {(
            [
              ["all", "All Promotions"],
              ["general", "General Offers"],
              ["new", "New Cars"],
              ["used", "Used Cars"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setCategoryFilter(value)}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                categoryFilter === value
                  ? "bg-[var(--accent)] text-black"
                  : "border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--accent)]"
              }`}
            >
              {label}
              <span className="ml-2 opacity-70">{categoryCounts[value]}</span>
            </button>
          ))}
        </div>

        {/* Type and Sort Filters */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="promotion-type"
              className="text-sm font-medium text-[var(--muted-foreground)]"
            >
              Offer Type
            </label>

            <select
              id="promotion-type"
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as PromotionTypeFilter)
              }
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)]"
            >
              <option value="all">All Types</option>

              {Object.entries(promotionTypeLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <ArrowDownWideNarrow
              size={17}
              className="text-[var(--muted-foreground)]"
            />

            <label
              htmlFor="promotion-sort"
              className="text-sm text-[var(--muted-foreground)]"
            >
              Sort by
            </label>

            <select
              id="promotion-sort"
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as "latest" | "ending-soon")
              }
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)]"
            >
              <option value="latest">Latest First</option>
              <option value="ending-soon">Ending Soon</option>
            </select>
          </div>
        </div>

        {/* Promotion Cards */}
        {filteredPromotions.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPromotions.map((item) => {
              const promotion = item.promotion;
              const discount = getPromotionDiscount(promotion);
              const originalPrice =
                promotion.originalPrice ?? promotion.carPrice;
              const offerPrice = promotion.offerPrice;

              return (
                <article
                  key={promotion.id}
                  className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/50 hover:shadow-xl"
                >
                  {/* Promotion Image */}
                  <div className="relative h-52 overflow-hidden bg-[var(--muted)]">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={promotion.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#101214] to-[#273321]">
                        <Gift size={54} className="text-[#B7F36B]" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10" />

                    {discount && (
                      <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-lg bg-[#B7F36B] px-3 py-2 text-sm font-extrabold text-black shadow-lg">
                        <BadgePercent size={16} />
                        {discount}
                      </div>
                    )}

                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                      <span className="rounded-lg border border-white/20 bg-black/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                        {categoryLabels[item.category]}
                      </span>

                      <span className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                        {promotionTypeLabels[promotion.type]}
                      </span>
                    </div>
                  </div>

                  {/* Promotion Details */}
                  <div className="p-5">
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-emerald-600">
                      <CheckCircle2 size={14} />
                      Approved Promotion
                    </div>

                    <h3 className="line-clamp-2 text-lg font-bold text-[var(--foreground)]">
                      {promotion.title}
                    </h3>

                    <p className="mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-[var(--muted-foreground)]">
                      {promotion.description}
                    </p>

                    {/* Car Information */}
                    {item.carName && (
                      <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--muted-foreground)]">
                          <CarFront
                            size={15}
                            className="text-[var(--accent)]"
                          />
                          Related Vehicle
                        </div>

                        <p className="mt-1 font-semibold text-[var(--foreground)]">
                          {item.carName}
                        </p>

                        {item.carPath && (
                          <Link
                            to={item.carPath}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline"
                          >
                            View Vehicle
                            <ArrowRight size={13} />
                          </Link>
                        )}
                      </div>
                    )}

                    {/* Offer Price */}
                    {(originalPrice || offerPrice) && (
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        {originalPrice && (
                          <span className="text-sm text-[var(--muted-foreground)] line-through">
                            {formatPrice(originalPrice)}
                          </span>
                        )}

                        {offerPrice && (
                          <span className="text-xl font-extrabold text-[var(--foreground)]">
                            {formatPrice(offerPrice)}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Promotion Validity */}
                    <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-4">
                      <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                        <CalendarDays
                          size={16}
                          className="text-[var(--accent)]"
                        />
                        <span>
                          {formatDate(promotion.startDate)} –{" "}
                          {formatDate(promotion.endDate)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                        <Clock size={16} className="text-[var(--accent)]" />
                        <span>Valid until {formatDate(promotion.endDate)}</span>
                      </div>
                    </div>

                    {/* Dealer Information */}
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-[var(--muted-foreground)]">
                          Offered by
                        </p>

                        <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                          {item.dealerName}
                        </p>
                      </div>

                      <Link
                        to={item.dealerPath}
                        className="shrink-0 text-xs font-bold text-[var(--accent)] hover:underline"
                      >
                        View Profile
                      </Link>
                    </div>

                    {/* Main Action */}
                    <div className="mt-5">
                      <Link
                        to={item.carPath || item.dealerPath}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-black transition hover:opacity-90"
                      >
                        {item.carPath ? "Explore This Offer" : "Explore Offer"}
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-2xl border border-dashed border-[var(--border)] px-6 py-16 text-center">
            <Gift
              size={44}
              className="mx-auto mb-4 text-[var(--muted-foreground)]"
            />

            <h3 className="text-xl font-bold text-[var(--foreground)]">
              {publicPromotions.length === 0
                ? "No Active Promotions"
                : "No Promotions Found"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted-foreground)]">
              {publicPromotions.length === 0
                ? "There are no currently active promotions. Please check back later for new offers."
                : "No promotions match your current search or filters. Try changing your search criteria."}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-black transition hover:opacity-90"
              >
                <X size={15} />
                Clear Filters
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
};

export default PromotionsPage;
