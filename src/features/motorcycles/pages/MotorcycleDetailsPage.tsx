import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  ArrowLeft,
  Bike,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Fuel,
  Gauge,
  Heart,
  MapPin,
  Phone,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  GitCompareArrows,
  Zap,
} from "lucide-react";

import { useMotorcycleStore } from "../../../store/motorcycleStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";
import { useWishlistStore } from "../../../store/wishlistStore";
import { useComparisonStore } from "../../../store/comparisonStore";

import type { Motorcycle } from "../../../types/motorcycle";

const formatPrice = (price: number) => `৳${price.toLocaleString("en-BD")}`;

const formatDate = (date?: string) => {
  if (!date) return "Not specified";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not specified";

  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getMotorcycleType = (motorcycle: Motorcycle) =>
  motorcycle.listingType === "new" ? "new-motorcycle" : "used-motorcycle";

const getDetailPath = (motorcycle: Motorcycle) =>
  motorcycle.listingType === "new"
    ? `/new-motorcycles/${motorcycle.slug}`
    : `/motorcycles/${motorcycle.slug}`;

const getMarketplacePath = (motorcycle: Motorcycle) =>
  motorcycle.listingType === "new" ? "/new-motorcycles" : "/motorcycles";

const getLocation = (motorcycle: Motorcycle) => {
  const details = motorcycle.locationDetails;

  if (details) {
    return [details.area, details.city, details.district]
      .filter(Boolean)
      .join(", ");
  }

  return motorcycle.location || "Location not specified";
};

const getWhatsAppNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("880")) return digits;

  if (digits.startsWith("0") && digits.length === 11) {
    return `88${digits}`;
  }

  if (digits.startsWith("88")) return digits;

  return digits;
};

const getWishlistItem = (motorcycle: Motorcycle) => ({
  category: "motorcycle" as const,
  motorcycleId: motorcycle.id,
  motorcycleSlug: motorcycle.slug,
  motorcycleTitle: motorcycle.title,
  carImage: motorcycle.images?.[0] || "",
  price: motorcycle.price,
  brand: motorcycle.brand,
  model: motorcycle.model,
  location: getLocation(motorcycle),
  type: getMotorcycleType(motorcycle),
  addedAt: new Date().toISOString(),
});

const getComparisonItem = (motorcycle: Motorcycle) => ({
  category: "motorcycle" as const,
  motorcycleId: motorcycle.id,
  motorcycleSlug: motorcycle.slug,
  motorcycleTitle: motorcycle.title,
  carImage: motorcycle.images?.[0] || "",
  brand: motorcycle.brand,
  model: motorcycle.model,
  variant: motorcycle.variant || "",
  price: motorcycle.price,
  manufacturingYear: motorcycle.manufacturingYear,
  fuel: motorcycle.fuel,
  transmission: motorcycle.transmission,
  location: getLocation(motorcycle),
  type: getMotorcycleType(motorcycle),
  engineCC: motorcycle.engineCC,
  registrationYear: motorcycle.registrationYear,
  motorPowerKW: motorcycle.motorPowerKW,
  batteryCapacityKWh: motorcycle.batteryCapacityKWh,
  rangeKm: motorcycle.rangeKm,
  mileage: motorcycle.mileage,
  condition: motorcycle.condition,
});

const MotorcycleDetailsPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const motorcycles = useMotorcycleStore((state) => state.motorcycles);

  const deletedMotorcycles = useMotorcycleStore(
    (state) => state.deletedMotorcycles,
  );

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const customers = useCustomerAuthStore((state) => state.customers);

  const isCustomerAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  const dealers = useDealerAuthStore((state) => state.dealers);

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const isDealerAuthenticated = useDealerAuthStore(
    (state) => state.isAuthenticated,
  );

  const addToWishlist = useWishlistStore((state) => state.addToWishlist);

  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist,
  );

  const isInWishlist = useWishlistStore((state) => state.isInWishlist);

  const addToComparison = useComparisonStore((state) => state.addToComparison);

  const removeFromComparison = useComparisonStore(
    (state) => state.removeFromComparison,
  );

  const isInComparison = useComparisonStore((state) => state.isInComparison);

  const [activeImage, setActiveImage] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  const motorcycle = motorcycles.find((item) => item.slug === slug);

  const isDeleted = deletedMotorcycles.some((item) => item.slug === slug);

  const isDealerSession = Boolean(currentDealer && isDealerAuthenticated());

  const customerId =
    !isDealerSession &&
    currentCustomer?.accountStatus === "active" &&
    isCustomerAuthenticated()
      ? currentCustomer.id
      : null;

  // Reset gallery state when navigating to another motorcycle.
  useEffect(() => {
    setActiveImage(0);
    setImageFailed(false);
  }, [slug]);

  if (!motorcycle || isDeleted) {
    const fallbackPath =
      motorcycle?.listingType === "new" ? "/new-motorcycles" : "/motorcycles";

    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
        <div className="max-w-md text-center">
          <Bike className="mx-auto mb-5 text-gray-400" size={58} />

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Motorcycle Not Found
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            This motorcycle may have been removed or the listing URL may be
            incorrect.
          </p>

          <Link
            to={fallbackPath}
            className="mt-6 inline-flex rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Browse Motorcycles
          </Link>
        </div>
      </div>
    );
  }

  const isNew = motorcycle.listingType === "new";
  const detailPath = getDetailPath(motorcycle);
  const marketplacePath = getMarketplacePath(motorcycle);

  // Resolve dealer from the live dealer store.
  const listingDealer =
    motorcycle.sellerType === "individual"
      ? undefined
      : dealers.find((dealer) => dealer.id === motorcycle.sellerId);

  const isEligibleDealer = Boolean(
    listingDealer && isDealerEligibleForPublicListings(listingDealer),
  );

  const hasCorrectDealerCategory =
    motorcycle.sellerType === "dealer"
      ? listingDealer?.registrationCategory === "authorized-dealer"
      : motorcycle.sellerType === "showroom"
        ? listingDealer?.registrationCategory === "registered-showroom"
        : false;

  // Individual sellers must have an active customer account.
  const individualSeller =
    motorcycle.sellerType === "individual"
      ? customers.find((customer) => customer.id === motorcycle.sellerId)
      : undefined;

  const isIndividualSellerEligible =
    motorcycle.listingType === "used" &&
    motorcycle.sellerType === "individual" &&
    individualSeller?.accountStatus === "active";

  const isSellerEligible =
    motorcycle.sellerType === "individual"
      ? isIndividualSellerEligible
      : isEligibleDealer && hasCorrectDealerCategory;

  const isPublicListing =
    motorcycle.listingStatus === "active" && isSellerEligible;

  if (!isPublicListing) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
        <div className="max-w-md text-center">
          <ShieldCheck className="mx-auto mb-5 text-amber-500" size={58} />

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Listing Not Available
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            This motorcycle listing is not currently available for public
            viewing.
          </p>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-6 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const verified =
    motorcycle.sellerType === "individual"
      ? motorcycle.sellerVerificationStatus !== undefined
        ? motorcycle.sellerVerificationStatus === "verified"
        : motorcycle.sellerVerified === true
      : isEligibleDealer;

  const motorcycleType = getMotorcycleType(motorcycle);

  const wishlisted = Boolean(
    customerId && isInWishlist(motorcycle.id, motorcycleType),
  );

  const compared = Boolean(
    customerId && isInComparison(motorcycle.id, motorcycleType),
  );

  const images = (motorcycle.images || []).filter((image) => Boolean(image));

  const activeImageUrl = images[activeImage];

  const hasStock = Number.isInteger(motorcycle.stock) && motorcycle.stock > 0;

  const isSold = motorcycle.status === "sold";

  const isAvailable = !isSold && hasStock && motorcycle.status === "available";

  const isOutOfStock = !isSold && !isAvailable;

  // Contact visibility requires verified seller status
  // and explicit listing-level privacy permission.
  const showPhone = verified && motorcycle.contactPrivacy?.showPhone === true;

  const showWhatsApp =
    verified && motorcycle.contactPrivacy?.showWhatsApp === true;

  const phone = motorcycle.phone || "";
  const whatsappNumber = getWhatsAppNumber(phone);

  const handleCustomerRequired = () => {
    if (!customerId) {
      toast.error("Please log in with your customer account first.");

      navigate("/customer/login", {
        state: {
          from: detailPath,
          accountType: "customer",
        },
      });

      return false;
    }

    return true;
  };

  const handleWishlist = () => {
    if (!handleCustomerRequired()) return;

    if (wishlisted) {
      removeFromWishlist(motorcycle.id, motorcycleType);
      toast.success("Removed from wishlist.");
      return;
    }

    const result = addToWishlist(getWishlistItem(motorcycle));

    if (result) {
      toast.success("Added to wishlist.");
    } else {
      toast.error("Unable to add to wishlist.");
    }
  };

  const handleCompare = () => {
    if (!handleCustomerRequired()) return;

    if (compared) {
      removeFromComparison(motorcycle.id, motorcycleType);

      toast.success("Removed from comparison.");
      return;
    }

    const result = addToComparison(getComparisonItem(motorcycle));

    if (result) {
      toast.success("Added to comparison.");
    } else {
      toast.error("Unable to add. Your comparison list may already be full.");
    }
  };

  const handleImageChange = (index: number) => {
    setActiveImage(index);
    setImageFailed(false);
  };

  const specifications = [
    {
      label: "Brand",
      value: motorcycle.brand,
      icon: Bike,
    },
    {
      label: "Model",
      value: motorcycle.model,
      icon: Bike,
    },
    {
      label: "Variant",
      value: motorcycle.variant || "Not specified",
      icon: Settings2,
    },
    {
      label: "Manufacturing Year",
      value: String(motorcycle.manufacturingYear),
      icon: CalendarDays,
    },
    {
      label: "Registration Year",
      value: motorcycle.registrationYear
        ? String(motorcycle.registrationYear)
        : "Not specified",
      icon: CalendarDays,
    },
    {
      label: "Fuel Type",
      value: motorcycle.fuel,
      icon: Fuel,
    },
    {
      label: "Transmission",
      value: motorcycle.transmission,
      icon: Settings2,
    },
    ...(motorcycle.fuel === "Electric"
      ? [
          {
            label: "Motor Power",
            value: motorcycle.motorPowerKW
              ? `${motorcycle.motorPowerKW} kW`
              : "Not specified",
            icon: Zap,
          },
          {
            label: "Battery Capacity",
            value: motorcycle.batteryCapacityKWh
              ? `${motorcycle.batteryCapacityKWh} kWh`
              : "Not specified",
            icon: Zap,
          },
          {
            label: "Estimated Range",
            value: motorcycle.rangeKm
              ? `${motorcycle.rangeKm} km`
              : "Not specified",
            icon: Gauge,
          },
        ]
      : [
          {
            label: "Engine Capacity",
            value: motorcycle.engineCC
              ? `${motorcycle.engineCC} CC`
              : "Not specified",
            icon: Gauge,
          },
        ]),
    ...(!isNew
      ? [
          {
            label: "Mileage",
            value:
              motorcycle.mileage !== undefined
                ? `${motorcycle.mileage.toLocaleString("en-BD")} km`
                : "Not specified",
            icon: Gauge,
          },
          {
            label: "Condition",
            value: motorcycle.condition || "Not specified",
            icon: CheckCircle2,
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-16 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-4 py-6">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-emerald-600 dark:text-gray-300"
          >
            <ArrowLeft size={17} />
            Go Back
          </button>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Link to="/" className="hover:text-emerald-600">
              Home
            </Link>

            <span>/</span>

            <Link to={marketplacePath} className="hover:text-emerald-600">
              {isNew ? "New Motorcycles" : "Used Motorcycles"}
            </Link>

            <span>/</span>

            <span className="max-w-40 truncate text-gray-700 dark:text-gray-300">
              {motorcycle.title}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main content */}
          <div className="space-y-7 lg:col-span-2">
            {/* Gallery */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
              <div className="relative flex aspect-[16/10] items-center justify-center bg-gray-100 dark:bg-gray-800">
                {activeImageUrl && !imageFailed ? (
                  <img
                    src={activeImageUrl}
                    alt={motorcycle.title}
                    className="h-full w-full object-contain"
                    onError={() => setImageFailed(true)}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-gray-400">
                    <Bike size={76} />
                    <span className="text-sm">No image available</span>
                  </div>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        handleImageChange(
                          activeImage === 0
                            ? images.length - 1
                            : activeImage - 1,
                        )
                      }
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75"
                    >
                      <ChevronLeft size={22} />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleImageChange(
                          activeImage === images.length - 1
                            ? 0
                            : activeImage + 1,
                        )
                      }
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75"
                    >
                      <ChevronRight size={22} />
                    </button>
                  </>
                )}

                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  <span className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">
                    {isNew ? "New Motorcycle" : "Used Motorcycle"}
                  </span>

                  {verified && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white">
                      <CheckCircle2 size={13} />
                      Verified Seller
                    </span>
                  )}
                </div>

                <div className="absolute bottom-4 right-4 rounded-lg bg-black/65 px-3 py-1.5 text-xs font-medium text-white">
                  {images.length > 0
                    ? `${activeImage + 1} / ${images.length}`
                    : "0 / 0"}
                </div>
              </div>

              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto p-4">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => handleImageChange(index)}
                      aria-label={`View image ${index + 1}`}
                      className={`h-20 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${
                        activeImage === index
                          ? "border-emerald-500"
                          : "border-transparent"
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${motorcycle.title} ${index + 1}`}
                        className="h-full w-full object-cover"
                        onError={(event) => {
                          event.currentTarget.style.opacity = "0";
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Title and overview */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div>
                  <p className="text-sm font-semibold text-emerald-600">
                    {motorcycle.brand}
                  </p>

                  <h1 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                    {motorcycle.title}
                  </h1>

                  {motorcycle.variant && (
                    <p className="mt-1 text-sm text-gray-500">
                      {motorcycle.variant}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-3 text-sm text-gray-500">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={16} />
                      {getLocation(motorcycle)}
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={16} />
                      Posted {formatDate(motorcycle.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 sm:self-start">
                  <button
                    type="button"
                    onClick={handleWishlist}
                    aria-label={
                      wishlisted ? "Remove from wishlist" : "Add to wishlist"
                    }
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                      wishlisted
                        ? "border-red-200 bg-red-50 text-red-500"
                        : "border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-500 dark:border-gray-700"
                    }`}
                  >
                    <Heart
                      size={20}
                      fill={wishlisted ? "currentColor" : "none"}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={handleCompare}
                    aria-label={
                      compared ? "Remove from comparison" : "Compare motorcycle"
                    }
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                      compared
                        ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                        : "border-gray-200 text-gray-500 hover:border-emerald-300 hover:text-emerald-600 dark:border-gray-700"
                    }`}
                  >
                    <GitCompareArrows size={20} />
                  </button>
                </div>
              </div>

              <div className="mt-6 border-t border-gray-100 pt-6 dark:border-gray-800">
                <p className="text-sm text-gray-500">Asking Price</p>

                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <h2 className="text-3xl font-extrabold text-emerald-600">
                    {formatPrice(motorcycle.price)}
                  </h2>

                  {motorcycle.negotiable && (
                    <span className="rounded-lg bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
                      Negotiable
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      isSold
                        ? "bg-red-50 text-red-600 dark:bg-red-900/20"
                        : isAvailable
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-900/20"
                    }`}
                  >
                    {isSold
                      ? "Sold"
                      : isAvailable
                        ? "Available"
                        : "Out of Stock"}
                  </span>

                  {!isNew && motorcycle.condition && (
                    <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                      {motorcycle.condition} Condition
                    </span>
                  )}

                  <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                    {motorcycle.sellerType === "individual"
                      ? "Individual Seller"
                      : motorcycle.sellerType === "dealer"
                        ? "Authorized Dealer"
                        : "Showroom"}
                  </span>
                </div>
              </div>
            </section>

            {/* Specifications */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:p-7">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Motorcycle Specifications
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {specifications.map((specification) => {
                  const Icon = specification.icon;

                  return (
                    <div
                      key={specification.label}
                      className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-800/70"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 dark:bg-gray-900">
                        <Icon size={19} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-gray-500">
                          {specification.label}
                        </p>

                        <p className="mt-1 break-words text-sm font-semibold text-gray-900 dark:text-white">
                          {specification.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {!isNew && motorcycle.ownership !== undefined && (
                <div className="mt-5 rounded-xl border border-gray-100 p-4 dark:border-gray-800">
                  <p className="text-xs text-gray-500">Ownership</p>

                  <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                    {motorcycle.ownership || "Not specified"}
                  </p>
                </div>
              )}
            </section>

            {/* Description */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:p-7">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Description
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-gray-600 dark:text-gray-300">
                {motorcycle.description || "No description provided."}
              </p>
            </section>

            {/* Features */}
            {motorcycle.features?.length > 0 && (
              <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:p-7">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Features
                </h2>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {motorcycle.features.map((feature, index) => (
                    <div
                      key={`${feature}-${index}`}
                      className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300"
                    >
                      <CheckCircle2
                        size={17}
                        className="shrink-0 text-emerald-600"
                      />
                      {feature}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Location */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:p-7">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Location
              </h2>

              <div className="mt-4 flex items-start gap-3">
                <MapPin className="mt-1 shrink-0 text-emerald-600" size={21} />

                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {getLocation(motorcycle)}
                  </p>

                  {motorcycle.address && (
                    <p className="mt-1 text-sm text-gray-500">
                      {motorcycle.address}
                    </p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Seller information */}
            <section className="sticky top-5 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Seller Information
              </h2>

              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20">
                  <ShoppingBag size={23} />
                </div>

                <div className="min-w-0">
                  <p className="break-words font-semibold text-gray-900 dark:text-white">
                    {motorcycle.sellerName || "Seller"}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {motorcycle.sellerType === "individual"
                      ? "Individual Seller"
                      : motorcycle.sellerType === "dealer"
                        ? "Authorized Dealer"
                        : "Registered Showroom"}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
                <div className="flex items-center gap-2">
                  {verified ? (
                    <CheckCircle2 size={17} className="text-emerald-600" />
                  ) : (
                    <ShieldCheck size={17} className="text-gray-400" />
                  )}

                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {verified
                      ? "Seller verification confirmed"
                      : "Seller verification not confirmed"}
                  </span>
                </div>
              </div>

              {isAvailable ? (
                <div className="mt-5 space-y-3">
                  {showPhone && phone ? (
                    <a
                      href={`tel:${phone}`}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <Phone size={18} />
                      Call Seller
                    </a>
                  ) : (
                    <div className="rounded-xl bg-gray-50 px-4 py-3 text-center text-xs text-gray-500 dark:bg-gray-800">
                      Seller phone number is private.
                    </div>
                  )}

                  {showWhatsApp && whatsappNumber.length > 0 && (
                    <a
                      href={`https://wa.me/${whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-600 px-4 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/20"
                    >
                      WhatsApp Seller
                    </a>
                  )}
                </div>
              ) : (
                <div className="mt-5 rounded-xl bg-gray-50 px-4 py-3 text-center text-sm text-gray-500 dark:bg-gray-800">
                  {isSold
                    ? "This motorcycle has been sold."
                    : "This motorcycle is currently out of stock."}
                </div>
              )}

              <p className="mt-4 text-center text-xs leading-5 text-gray-400">
                Verify the motorcycle, documents and ownership before making any
                payment.
              </p>
            </section>

            {/* Quick details */}
            <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Listing Information
              </h2>

              <div className="mt-4 space-y-3 text-sm">
                <InfoRow
                  label="Listing Type"
                  value={isNew ? "New Motorcycle" : "Used Motorcycle"}
                />

                <InfoRow
                  label="Availability"
                  value={
                    isSold ? "Sold" : isAvailable ? "Available" : "Out of Stock"
                  }
                />

                <InfoRow label="Stock" value={String(motorcycle.stock)} />

                <InfoRow
                  label="Created"
                  value={formatDate(motorcycle.createdAt)}
                />

                {motorcycle.updatedAt && (
                  <InfoRow
                    label="Last Updated"
                    value={formatDate(motorcycle.updatedAt)}
                  />
                )}

                <InfoRow label="Seller Type" value={motorcycle.sellerType} />
              </div>
            </section>

            {/* Compare link */}
            <Link
              to="/compare"
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-emerald-500 hover:text-emerald-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300"
            >
              <GitCompareArrows size={18} />
              View Comparison
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
};

interface InfoRowProps {
  label: string;
  value: string;
}

const InfoRow = ({ label, value }: InfoRowProps) => (
  <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3 last:border-0 last:pb-0 dark:border-gray-800">
    <span className="text-gray-500">{label}</span>

    <span className="break-words text-right font-medium text-gray-900 dark:text-white">
      {value}
    </span>
  </div>
);

export default MotorcycleDetailsPage;
