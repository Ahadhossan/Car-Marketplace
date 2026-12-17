import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  AlertCircle,
  BadgeCheck,
  CalendarDays,
  CarFront,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Flag,
  Fuel,
  Gauge,
  HandCoins,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  Send,
  Settings2,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import CarPartsExplorer from "../components/CarPartsExplorer";
import PriceEstimator from "../components/PriceEstimator";
import EMICalculator from "../../../components/common/EMICalculator";
import TotalCostEstimator from "../../../components/common/TotalCostEstimator";
import CarInspectionChecklist from "../../../components/cars/CarInspectionChecklist";
import { usedCars } from "../../../data/usedCars";
import CarImageGallery from "../../../components/common/CarImageGallery";

import { useRecentlyViewedStore } from "../../../store/recentlyViewedStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useOfferStore } from "../../offer/store/offerStore";
import {
  useDealerAuthStore,
  isDealerEligibleForPublicListings,
} from "../../../store/dealerAuthStore";
import { useReportStore } from "../../../store/reportStore";

import type {
  UsedCar,
  UsedCarInspectionStatus,
  UsedCarDocumentStatus,
} from "../../../types/usedCar";
import type { ReportReason, ReportTargetType } from "../../../types/report";

// --------------------------------------------------
// Formatting helpers
// --------------------------------------------------

function formatPrice(price: number) {
  if (!Number.isFinite(price) || price < 0) {
    return "Price unavailable";
  }

  return `৳ ${price.toLocaleString("en-BD")}`;
}

function formatNumber(value: number) {
  if (!Number.isFinite(value) || value < 0) {
    return "N/A";
  }

  return value.toLocaleString("en-BD");
}

function formatDate(value?: string) {
  if (!value) return "Not provided";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatLocation(car: UsedCar) {
  const details = car.locationDetails;

  if (details) {
    const parts = [
      details.area,
      details.city,
      details.district,
      details.division,
    ].filter(Boolean);

    const uniqueParts = [...new Set(parts)];

    if (uniqueParts.length > 0) {
      return [...uniqueParts, "Bangladesh"].join(", ");
    }
  }

  const fallbackLocation = car.address || car.location;

  if (!fallbackLocation) {
    return "Location not provided";
  }

  return /bangladesh/i.test(fallbackLocation)
    ? fallbackLocation
    : `${fallbackLocation}, Bangladesh`;
}

function normalizeBangladeshPhone(phone: string) {
  const digits = phone.trim().replace(/\D/g, "");

  if (!digits) return "";

  const normalizedDigits = digits.startsWith("00") ? digits.slice(2) : digits;

  if (normalizedDigits.startsWith("880")) {
    return /^8801[3-9]\d{8}$/.test(normalizedDigits)
      ? `+${normalizedDigits}`
      : "";
  }

  if (/^01[3-9]\d{8}$/.test(normalizedDigits)) {
    return `+88${normalizedDigits}`;
  }

  return "";
}

function getStatusLabel(status: UsedCar["status"]) {
  switch (status) {
    case "available":
      return "Available";
    case "pending":
      return "Pending";
    case "sold":
      return "Sold";
    default:
      return status;
  }
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

// --------------------------------------------------
// Inspection and document helpers
// --------------------------------------------------

function getInspectionStatusLabel(status: UsedCarInspectionStatus) {
  const labels: Record<UsedCarInspectionStatus, string> = {
    not_inspected: "Not Inspected",
    scheduled: "Inspection Scheduled",
    passed: "Passed",
    passed_with_notes: "Passed with Notes",
    failed: "Failed",
  };

  return labels[status] || "Not Inspected";
}

function getInspectionStatusClass(status: UsedCarInspectionStatus) {
  switch (status) {
    case "passed":
      return "bg-emerald-500/10 text-emerald-500";
    case "passed_with_notes":
      return "bg-amber-500/10 text-amber-500";
    case "scheduled":
      return "bg-blue-500/10 text-blue-500";
    case "failed":
      return "bg-red-500/10 text-red-500";
    default:
      return "bg-[var(--surface-secondary)] text-[var(--muted)]";
  }
}

function getDocumentStatusLabel(status: UsedCarDocumentStatus) {
  const labels: Record<UsedCarDocumentStatus, string> = {
    not_provided: "Not Provided",
    pending: "Pending Verification",
    verified: "Verified",
    expired: "Expired",
    rejected: "Rejected",
  };

  return labels[status] || "Not Provided";
}

function getDocumentStatusClass(status: UsedCarDocumentStatus) {
  switch (status) {
    case "verified":
      return "bg-emerald-500/10 text-emerald-500";
    case "pending":
      return "bg-amber-500/10 text-amber-500";
    case "expired":
    case "rejected":
      return "bg-red-500/10 text-red-500";
    default:
      return "bg-[var(--surface-secondary)] text-[var(--muted)]";
  }
}

// --------------------------------------------------
// Report options
// --------------------------------------------------

const reportReasonOptions: {
  value: ReportReason;
  label: string;
  targets: ReportTargetType[];
}[] = [
  {
    value: "misleading_information",
    label: "Misleading information",
    targets: ["listing", "seller"],
  },
  {
    value: "fake_listing",
    label: "Fake or false listing",
    targets: ["listing"],
  },
  {
    value: "fraud_or_scam",
    label: "Fraud or scam",
    targets: ["listing", "seller"],
  },
  {
    value: "wrong_price",
    label: "Incorrect price",
    targets: ["listing"],
  },
  {
    value: "duplicate_listing",
    label: "Duplicate listing",
    targets: ["listing"],
  },
  {
    value: "stolen_vehicle",
    label: "Possibly stolen vehicle",
    targets: ["listing"],
  },
  {
    value: "suspicious_seller",
    label: "Suspicious seller",
    targets: ["seller"],
  },
  {
    value: "inappropriate_content",
    label: "Inappropriate content",
    targets: ["listing", "seller"],
  },
  {
    value: "other",
    label: "Other",
    targets: ["listing", "seller"],
  },
];

// --------------------------------------------------
// Resolve public used-car inventory
// --------------------------------------------------

function resolveUsedCar(
  slug: string | undefined,
  persistedCars: UsedCar[],
  deletedCars: { car: UsedCar; deletedAt: string }[],
) {
  if (!slug) return undefined;

  const deletedIds = new Set(deletedCars.map((item) => item.car.id));

  const deletedSlugs = new Set(deletedCars.map((item) => item.car.slug));

  const persistedCar = persistedCars.find((item) => item.slug === slug);

  if (persistedCar) {
    if (
      deletedIds.has(persistedCar.id) ||
      deletedSlugs.has(persistedCar.slug)
    ) {
      return undefined;
    }

    return persistedCar.status === "available" ? persistedCar : undefined;
  }

  if (deletedSlugs.has(slug)) {
    return undefined;
  }

  const demoCar = usedCars.find((item) => item.slug === slug);

  if (!demoCar || demoCar.status !== "available") {
    return undefined;
  }

  return demoCar;
}

// --------------------------------------------------
// Seller eligibility helpers
// --------------------------------------------------

function isEligiblePersistedSeller(
  car: UsedCar,
  customerAccounts: ReturnType<
    typeof useCustomerAuthStore.getState
  >["customers"],
  dealerAccounts: ReturnType<typeof useDealerAuthStore.getState>["dealers"],
) {
  if (car.sellerType === "individual") {
    const customer = customerAccounts.find((item) => item.id === car.sellerId);

    return Boolean(customer && customer.accountStatus === "active");
  }

  if (car.sellerType === "dealer") {
    const dealer = dealerAccounts.find((item) => item.id === car.sellerId);

    return Boolean(
      dealer &&
      dealer.registrationCategory === "authorized-dealer" &&
      isDealerEligibleForPublicListings(dealer),
    );
  }

  return false;
}

function isEligibleLiveListing(
  car: UsedCar,
  persistedCars: UsedCar[],
  deletedCars: { car: UsedCar; deletedAt: string }[],
  customerAccounts: ReturnType<
    typeof useCustomerAuthStore.getState
  >["customers"],
  dealerAccounts: ReturnType<typeof useDealerAuthStore.getState>["dealers"],
) {
  const liveCar = persistedCars.find((item) => item.id === car.id);

  if (
    !liveCar ||
    liveCar.slug !== car.slug ||
    liveCar.status !== "available" ||
    deletedCars.some(
      (item) => item.car.id === liveCar.id || item.car.slug === liveCar.slug,
    )
  ) {
    return false;
  }

  return isEligiblePersistedSeller(liveCar, customerAccounts, dealerAccounts);
}

// --------------------------------------------------
// Main Page
// --------------------------------------------------

function UsedCarDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const persistedCars = useUsedCarStore((state) => state.cars);

  const deletedCars = useUsedCarStore((state) => state.deletedCars);

  const customerAccounts = useCustomerAuthStore((state) => state.customers);

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const dealerAccounts = useDealerAuthStore((state) => state.dealers);

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const addRecentlyViewed = useRecentlyViewedStore(
    (state) => state.addRecentlyViewed,
  );

  const createReport = useReportStore((state) => state.createReport);

  const createOffer = useOfferStore((state) => state.createOffer);

  // --------------------------------------------------
  // Modal states
  // --------------------------------------------------

  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);

  const [offerAmount, setOfferAmount] = useState("");
  const [offerError, setOfferError] = useState("");
  const [isOfferSubmitting, setIsOfferSubmitting] = useState(false);

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const [reportTargetType, setReportTargetType] =
    useState<ReportTargetType>("listing");

  const [reportReason, setReportReason] = useState<ReportReason>(
    "misleading_information",
  );

  const [reportDescription, setReportDescription] = useState("");

  const [reportError, setReportError] = useState("");

  // --------------------------------------------------
  // Resolve listing
  // --------------------------------------------------

  const car = useMemo(
    () => resolveUsedCar(slug, persistedCars, deletedCars),
    [slug, persistedCars, deletedCars],
  );

  const isPersistedCar = Boolean(
    car && persistedCars.some((item) => item.id === car.id),
  );

  const customerSeller = car
    ? customerAccounts.find((seller) => seller.id === car.sellerId)
    : undefined;

  const dealerSeller = car
    ? dealerAccounts.find((seller) => seller.id === car.sellerId)
    : undefined;

  const isCustomerSellerActive =
    car?.sellerType === "individual" &&
    Boolean(customerSeller && customerSeller.accountStatus === "active");

  // A showroom is not eligible to publish Used Cars.
  const isDealerSellerEligible =
    car?.sellerType === "dealer" &&
    Boolean(
      dealerSeller &&
      dealerSeller.registrationCategory === "authorized-dealer" &&
      isDealerEligibleForPublicListings(dealerSeller),
    );

  // Demo listings remain available as sample data.
  // Persisted listings must have an eligible seller.
  const isPublicSellerEligible =
    !isPersistedCar ||
    (car?.sellerType === "individual" && isCustomerSellerActive) ||
    (car?.sellerType === "dealer" && isDealerSellerEligible);

  const isPublicCarAvailable =
    Boolean(car) && car?.status === "available" && isPublicSellerEligible;

  // --------------------------------------------------
  // Recently viewed
  // --------------------------------------------------

  useEffect(() => {
    if (isPublicCarAvailable && car?.slug) {
      addRecentlyViewed(car.slug, "used");
    }
  }, [car?.slug, isPublicCarAvailable, addRecentlyViewed]);

  // --------------------------------------------------
  // Not found / unavailable
  // --------------------------------------------------

  if (!car || !isPublicCarAvailable) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[var(--background)] px-5 py-20">
        <div className="max-w-md text-center">
          <CarFront size={52} className="mx-auto text-[var(--muted)]" />

          <h1 className="mt-5 text-2xl font-bold text-[var(--text)]">
            Car Not Found
          </h1>

          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            This vehicle may have been removed or is no longer available.
          </p>

          <Link
            to="/cars"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
          >
            <ArrowLeft size={16} />
            Browse Used Cars
          </Link>
        </div>
      </main>
    );
  }

  // --------------------------------------------------
  // Seller verification
  // --------------------------------------------------

  const isSellerVerified =
    Boolean(car.sellerVerified) &&
    (car.sellerType === "individual"
      ? isCustomerSellerActive
      : isDealerSellerEligible);

  // --------------------------------------------------
  // Seller profile route
  // --------------------------------------------------

  const dealerProfilePath =
    isDealerSellerEligible && dealerSeller?.slug
      ? dealerSeller.registrationCategory === "registered-showroom"
        ? `/showrooms/${dealerSeller.slug}`
        : `/dealers/${dealerSeller.slug}`
      : "";

  // --------------------------------------------------
  // Contact privacy
  // --------------------------------------------------

  const sellerAccountAvailable =
    car.sellerType === "individual"
      ? isCustomerSellerActive
      : isDealerSellerEligible;

  const sellerContactPrivacy = {
    showPhone:
      sellerAccountAvailable &&
      isSellerVerified &&
      (car.sellerType === "individual"
        ? customerSeller?.contactPrivacy?.showPhone === true
        : dealerSeller?.contactPrivacy?.showPhone === true),

    showWhatsApp:
      sellerAccountAvailable &&
      isSellerVerified &&
      (car.sellerType === "individual"
        ? customerSeller?.contactPrivacy?.showWhatsApp === true
        : dealerSeller?.contactPrivacy?.showWhatsApp === true),
  };

  const sellerContactNumber = sellerAccountAvailable
    ? car.sellerType === "individual"
      ? customerSeller?.phone || ""
      : dealerSeller?.phone || ""
    : "";

  const normalizedSellerPhone = normalizeBangladeshPhone(sellerContactNumber);

  const showPhone = sellerContactPrivacy.showPhone;
  const showWhatsApp = sellerContactPrivacy.showWhatsApp;

  const sellerPhone = showPhone ? normalizedSellerPhone : "";

  const whatsAppPhone =
    showWhatsApp && normalizedSellerPhone
      ? normalizedSellerPhone.replace(/\D/g, "")
      : "";

  const whatsAppMessage = encodeURIComponent(
    `Hi, I'm interested in your ${car.title} listed on AutoNest.`,
  );

  const whatsAppUrl = whatsAppPhone
    ? `https://wa.me/${whatsAppPhone}?text=${whatsAppMessage}`
    : "";

  const hasPhoneContact = Boolean(sellerPhone);
  const hasWhatsAppContact = Boolean(whatsAppUrl);
  const hasAnyContact = hasPhoneContact || hasWhatsAppContact;

  const contactUnavailableMessage = !sellerAccountAvailable
    ? "Seller account is unavailable."
    : !showPhone && !showWhatsApp
      ? "Seller has disabled direct contact."
      : "Valid contact number unavailable.";

  // --------------------------------------------------
  // Vehicle information
  // --------------------------------------------------

  const carLocation = formatLocation(car);

  const sellerName =
    car.sellerType === "dealer"
      ? dealerSeller?.businessName || car.sellerName || "Car Dealer"
      : car.sellerName || "Private Seller";

  const sellerType =
    car.sellerType === "dealer"
      ? dealerSeller?.registrationCategory === "registered-showroom"
        ? "Registered Showroom"
        : "Authorized Dealer"
      : "Individual Seller";

  const sellerInitials = getInitials(sellerName);
  const features = car.features || [];
  const images = car.images || [];

  const description = car.description || "No description available.";

  const specifications = [
    {
      label: "Manufacturing Year",
      value: formatNumber(car.manufacturingYear),
      icon: CalendarDays,
    },
    {
      label: "Registration Year",
      value: formatNumber(car.registrationYear),
      icon: CalendarDays,
    },
    {
      label: "Mileage",
      value: `${formatNumber(car.mileage)} km`,
      icon: Gauge,
    },
    {
      label: "Fuel Type",
      value: car.fuel || "Not specified",
      icon: Fuel,
    },
    {
      label: "Transmission",
      value: car.transmission || "Not specified",
      icon: Settings2,
    },
    {
      label: "Engine Capacity",
      value: `${formatNumber(car.engineCC)} cc`,
      icon: CarFront,
    },
    {
      label: "Body Type",
      value: car.bodyType || "Not specified",
      icon: CarFront,
    },
    {
      label: "Condition",
      value: car.condition || "Not specified",
      icon: ShieldCheck,
    },
    {
      label: "Exterior Color",
      value: car.exteriorColor || "Not specified",
      icon: Palette,
    },
    {
      label: "Interior Color",
      value: car.interiorColor || "Not specified",
      icon: Palette,
    },
  ];

  const statusLabel = getStatusLabel(car.status);

  const statusClass =
    car.status === "available"
      ? "bg-emerald-500/10 text-emerald-500"
      : car.status === "sold"
        ? "bg-red-500/10 text-red-500"
        : "bg-amber-500/10 text-amber-500";

  const ownershipValue = `${formatNumber(car.ownership)} Owner(s)`;

  const accidentHistoryLabel =
    car.accidentHistory === true
      ? "Accident Reported"
      : car.accidentHistory === false
        ? "Seller reports no accident"
        : "Not provided";

  // --------------------------------------------------
  // Inspection information
  // --------------------------------------------------

  const inspection = car.inspection;

  const inspectionStatus: UsedCarInspectionStatus =
    inspection?.status || "not_inspected";

  const inspectionStatusLabel = getInspectionStatusLabel(inspectionStatus);

  const inspectionStatusClass = getInspectionStatusClass(inspectionStatus);

  const hasInspectionRecord =
    Boolean(inspection) && inspectionStatus !== "not_inspected";

  // --------------------------------------------------
  // Document information
  // --------------------------------------------------

  const documents = car.documents || [];

  // --------------------------------------------------
  // Current account and listing ownership
  // --------------------------------------------------

  const activeCurrentCustomer = currentCustomer
    ? customerAccounts.find(
        (customer) =>
          customer.id === currentCustomer.id &&
          customer.accountStatus === "active",
      )
    : undefined;

  const activeCurrentDealer = currentDealer
    ? dealerAccounts.find((dealer) => dealer.id === currentDealer.id)
    : undefined;

  const isOwnListing =
    (car.sellerType === "individual" &&
      Boolean(activeCurrentCustomer) &&
      activeCurrentCustomer?.id === car.sellerId) ||
    (car.sellerType === "dealer" &&
      Boolean(
        activeCurrentDealer &&
        activeCurrentDealer.registrationCategory === "authorized-dealer" &&
        isDealerEligibleForPublicListings(activeCurrentDealer),
      ) &&
      activeCurrentDealer?.id === car.sellerId);

  // --------------------------------------------------
  // Customer session helpers
  // --------------------------------------------------

  const redirectToCustomerLogin = () => {
    navigate("/customer/login", {
      state: {
        from: {
          pathname: location.pathname,
          search: location.search,
          hash: location.hash,
        },
        accountType: "customer",
      },
    });
  };

  const getActiveCustomerSession = () => {
    const auth = useCustomerAuthStore.getState();

    if (!auth.isAuthenticated() || !auth.currentCustomer) {
      return null;
    }

    const customer = auth.customers.find(
      (item) => item.id === auth.currentCustomer?.id,
    );

    if (!customer || customer.accountStatus !== "active") {
      return null;
    }

    return customer;
  };

  const hasActiveDealerSession = () => {
    const auth = useDealerAuthStore.getState();

    return Boolean(auth.currentDealer && auth.isAuthenticated());
  };

  // --------------------------------------------------
  // Latest listing and seller validation
  // --------------------------------------------------

  const validateLatestListing = (requireNegotiable = false) => {
    const usedCarState = useUsedCarStore.getState();
    const customerState = useCustomerAuthStore.getState();
    const dealerState = useDealerAuthStore.getState();

    const liveCar = usedCarState.cars.find((item) => item.id === car.id);

    if (
      !liveCar ||
      liveCar.slug !== car.slug ||
      liveCar.status !== "available" ||
      liveCar.sellerId !== car.sellerId ||
      liveCar.sellerType !== car.sellerType ||
      usedCarState.deletedCars.some(
        (item) => item.car.id === liveCar.id || item.car.slug === liveCar.slug,
      )
    ) {
      return {
        success: false as const,
        message: "This listing is no longer available.",
      };
    }

    if (requireNegotiable && !liveCar.negotiable) {
      return {
        success: false as const,
        message: "This car is no longer accepting offers.",
      };
    }

    if (
      !isEligiblePersistedSeller(
        liveCar,
        customerState.customers,
        dealerState.dealers,
      )
    ) {
      return {
        success: false as const,
        message: "The seller account is no longer eligible.",
      };
    }

    return {
      success: true as const,
      car: liveCar,
    };
  };

  // --------------------------------------------------
  // Make an Offer
  // --------------------------------------------------

  const canMakeOffer =
    car.status === "available" &&
    car.negotiable &&
    !isOwnListing &&
    Boolean(car.sellerId);

  const handleOpenOffer = () => {
    if (hasActiveDealerSession()) {
      toast.error("Dealer accounts cannot make customer offers.");
      return;
    }

    const customer = getActiveCustomerSession();

    if (!customer) {
      redirectToCustomerLogin();
      return;
    }

    const validation = validateLatestListing(true);

    if (!validation.success) {
      toast.error(validation.message);
      return;
    }

    if (customer.id === validation.car.sellerId) {
      toast.error("You cannot make an offer on your own listing.");
      return;
    }

    setOfferAmount("");
    setOfferError("");
    setIsOfferSubmitting(false);
    setIsOfferModalOpen(true);
  };

  const handleOfferSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isOfferSubmitting) return;

    if (hasActiveDealerSession()) {
      setOfferError("Dealer accounts cannot make customer offers.");
      return;
    }

    const customer = getActiveCustomerSession();

    if (!customer) {
      setIsOfferModalOpen(false);
      redirectToCustomerLogin();
      return;
    }

    const validation = validateLatestListing(true);

    if (!validation.success) {
      setOfferError(validation.message);
      return;
    }

    const liveCar = validation.car;

    if (customer.id === liveCar.sellerId) {
      setOfferError("You cannot make an offer on your own listing.");
      return;
    }

    const amount = Number(offerAmount);

    if (!offerAmount.trim() || !Number.isSafeInteger(amount) || amount <= 0) {
      setOfferError("Enter a valid whole-number offer amount.");
      return;
    }

    if (
      !Number.isSafeInteger(liveCar.price) ||
      liveCar.price <= 0 ||
      amount >= liveCar.price
    ) {
      setOfferError("Your offer must be lower than the current asking price.");
      return;
    }

    if (!liveCar.sellerId) {
      setOfferError("Seller information is unavailable.");
      return;
    }

    const latestDealer = useDealerAuthStore
      .getState()
      .dealers.find((dealer) => dealer.id === liveCar.sellerId);

    setIsOfferSubmitting(true);
    setOfferError("");

    try {
      const createdOffer = createOffer({
        carId: liveCar.id,
        carSlug: liveCar.slug,
        carTitle: liveCar.title,
        carImage: liveCar.images?.[0] || "",
        askingPrice: liveCar.price,
        offeredPrice: amount,

        sellerId: liveCar.sellerId,
        sellerType: liveCar.sellerType,
        sellerName:
          liveCar.sellerType === "dealer"
            ? latestDealer?.businessName || liveCar.sellerName || "Car Dealer"
            : liveCar.sellerName || "Private Seller",

        message: "",
      });

      toast.success(
        `Offer submitted successfully! Reference: ${createdOffer.reference}`,
        { duration: 5000 },
      );

      setIsOfferModalOpen(false);
      setOfferAmount("");
      setOfferError("");
    } catch (error) {
      setOfferError(
        error instanceof Error
          ? error.message
          : "Unable to submit your offer. Please try again.",
      );
    } finally {
      setIsOfferSubmitting(false);
    }
  };

  // --------------------------------------------------
  // Report Listing / Seller
  // --------------------------------------------------

  const handleOpenReport = (targetType: ReportTargetType) => {
    if (hasActiveDealerSession()) {
      toast.error("Dealer accounts cannot submit customer reports.");
      return;
    }

    const customer = getActiveCustomerSession();

    if (!customer) {
      redirectToCustomerLogin();
      return;
    }

    if (customer.id === car.sellerId) {
      toast.error("You cannot report your own listing.");
      return;
    }

    if (targetType === "seller" && !car.sellerId) {
      toast.error("Seller information is unavailable.");
      return;
    }

    const validation = validateLatestListing();

    if (!validation.success) {
      toast.error(validation.message);
      return;
    }

    setReportTargetType(targetType);

    setReportReason(
      targetType === "seller" ? "suspicious_seller" : "misleading_information",
    );

    setReportDescription("");
    setReportError("");
    setIsReportModalOpen(true);
  };

  const handleReportSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (hasActiveDealerSession()) {
      setReportError("Dealer accounts cannot submit customer reports.");
      return;
    }

    const customer = getActiveCustomerSession();

    if (!customer) {
      setIsReportModalOpen(false);
      redirectToCustomerLogin();
      return;
    }

    const validation = validateLatestListing();

    if (!validation.success) {
      setReportError(validation.message);
      return;
    }

    const liveCar = validation.car;

    if (customer.id === liveCar.sellerId) {
      setReportError("You cannot report your own listing.");
      return;
    }

    const targetId =
      reportTargetType === "listing" ? liveCar.id : liveCar.sellerId;

    if (!targetId) {
      setReportError("The report target could not be identified.");
      return;
    }

    const allowedReason = reportReasonOptions.some(
      (option) =>
        option.value === reportReason &&
        option.targets.includes(reportTargetType),
    );

    if (!allowedReason) {
      setReportError("Please select a valid report reason.");
      return;
    }

    const trimmedDescription = reportDescription.trim();

    if (trimmedDescription.length < 10) {
      setReportError("Please provide at least 10 characters of details.");
      return;
    }

    if (trimmedDescription.length > 2000) {
      setReportError("Description cannot exceed 2000 characters.");
      return;
    }

    const result = createReport({
      targetType: reportTargetType,
      targetId,
      targetName: reportTargetType === "listing" ? liveCar.title : sellerName,
      targetSlug: liveCar.slug,
      reporterId: customer.id,
      reporterName: customer.fullName,
      reason: reportReason,
      description: trimmedDescription,
    });

    if (!result.success) {
      setReportError(result.message || "Unable to submit your report.");
      return;
    }

    toast.success(
      result.report?.reference
        ? `Report submitted. Reference: ${result.report.reference}`
        : result.message || "Report submitted successfully.",
      { duration: 5000 },
    );

    setIsReportModalOpen(false);
    setReportDescription("");
    setReportError("");
  };

  const availableReportReasons = reportReasonOptions.filter((option) =>
    option.targets.includes(reportTargetType),
  );

  // --------------------------------------------------
  // Contact actions
  // --------------------------------------------------

  const ContactActions = ({ compact = false }: { compact?: boolean }) => (
    <div className="mt-6 space-y-3">
      {hasPhoneContact && (
        <a
          href={`tel:${sellerPhone}`}
          aria-label={`Call seller about ${car.title}`}
          className={`flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:opacity-90 ${
            compact ? "text-sm" : ""
          }`}
        >
          <Phone size={18} />
          {compact ? "Contact Seller" : "Call Seller"}
        </a>
      )}

      {hasWhatsAppContact && (
        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Contact seller on WhatsApp about ${car.title}`}
          className={`flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 font-bold text-white transition hover:opacity-90 ${
            compact ? "text-sm" : ""
          }`}
        >
          <MessageCircle size={18} />
          WhatsApp Contact
        </a>
      )}

      {!hasAnyContact && (
        <div className="rounded-xl bg-[var(--surface-secondary)] px-4 py-3 text-center text-sm text-[var(--muted)]">
          {contactUnavailableMessage}
        </div>
      )}
    </div>
  );

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}

        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
          <Link to="/" className="transition hover:text-[var(--accent)]">
            Home
          </Link>

          <span>/</span>

          <Link to="/cars" className="transition hover:text-[var(--accent)]">
            Used Cars
          </Link>

          <span>/</span>

          <span className="font-medium text-[var(--text)]">{car.title}</span>
        </div>

        {/* Header */}

        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-bold text-[var(--accent)]">
                USED CAR
              </span>

              <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--text)]">
                {car.condition}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass}`}
              >
                {statusLabel}
              </span>

              {isSellerVerified && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--text)]">
                  <BadgeCheck size={14} className="text-[var(--accent)]" />
                  Verified Seller
                </span>
              )}
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
              {car.title}
            </h1>

            <p className="mt-2 text-[var(--muted)]">
              {car.brand} · {car.model} · {car.variant}
            </p>

            <div className="mt-3 flex items-center gap-2 text-sm text-[var(--muted)]">
              <MapPin size={16} />
              {carLocation}
            </div>
          </div>

          <div className="lg:text-right">
            <p className="text-sm text-[var(--muted)]">Asking Price</p>

            <p className="mt-1 text-3xl font-bold text-[var(--accent)]">
              {formatPrice(car.price)}
            </p>

            <p className="mt-1 text-xs text-[var(--muted)]">
              {car.negotiable ? "Price is negotiable" : "Fixed asking price"}
            </p>
          </div>
        </div>

        {/* Image Gallery */}

        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <CarImageGallery images={images} title={car.title} />
        </section>

        {/* Main Content */}

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_350px]">
          {/* Left Content */}

          <div className="min-w-0 space-y-8">
            {/* Vehicle Overview */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Vehicle Overview
              </h2>

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  {
                    label: "Manufacturing Year",
                    value: formatNumber(car.manufacturingYear),
                    icon: CalendarDays,
                  },
                  {
                    label: "Registration Year",
                    value: formatNumber(car.registrationYear),
                    icon: CalendarDays,
                  },
                  {
                    label: "Mileage",
                    value: `${formatNumber(car.mileage)} km`,
                    icon: Gauge,
                  },
                  {
                    label: "Fuel Type",
                    value: car.fuel,
                    icon: Fuel,
                  },
                  {
                    label: "Transmission",
                    value: car.transmission,
                    icon: Settings2,
                  },
                  {
                    label: "Engine",
                    value: `${formatNumber(car.engineCC)} cc`,
                    icon: CarFront,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4"
                    >
                      <Icon size={19} className="mb-3 text-[var(--accent)]" />

                      <p className="text-xs text-[var(--muted)]">
                        {item.label}
                      </p>

                      <p className="mt-1 font-semibold text-[var(--text)]">
                        {item.value || "Not specified"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Price Estimator */}

            <section>
              <PriceEstimator />
            </section>

            {/* EMI Calculator */}

            <section>
              <EMICalculator carPrice={car.price} />
            </section>

            {/* Total Cost Estimator */}

            <section>
              <TotalCostEstimator carPrice={car.price} />
            </section>

            {/* Technical Specifications */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Technical Specifications
              </h2>

              <div className="mt-5 divide-y divide-[var(--border)]">
                {specifications.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
                        <Icon size={17} />
                        {item.label}
                      </div>

                      <span className="text-right text-sm font-semibold text-[var(--text)]">
                        {item.value || "Not specified"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Car Parts Explorer */}

            <section>
              <CarPartsExplorer car={car} />
            </section>

            {/* Description */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                About This Car
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[var(--muted)]">
                {description}
              </p>
            </section>

            {/* Key Features */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Key Features
              </h2>

              {features.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {features.map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-3 rounded-xl bg-[var(--surface-secondary)] p-3 text-sm text-[var(--text)]"
                    >
                      <CheckCircle2
                        size={17}
                        className="shrink-0 text-[var(--accent)]"
                      />
                      {feature}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-[var(--muted)]">
                  No feature information available.
                </p>
              )}
            </section>

            {/* Vehicle History */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Vehicle History
              </h2>

              <div className="mt-5 divide-y divide-[var(--border)]">
                <HistoryRow label="Previous Ownership" value={ownershipValue} />

                <HistoryRow
                  label="Accident History"
                  value={accidentHistoryLabel}
                />

                <HistoryRow
                  label="Registration Status"
                  value={car.registrationStatus || "Not specified"}
                />
              </div>
            </section>

            {/* Inspection Information */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
                    <ClipboardCheck size={22} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-[var(--text)]">
                      Inspection Information
                    </h2>

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Vehicle inspection record
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${inspectionStatusClass}`}
                >
                  {inspectionStatusLabel}
                </span>
              </div>

              {hasInspectionRecord ? (
                <>
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InfoCard
                      label="Inspection Date"
                      value={formatDate(inspection?.inspectedAt)}
                      icon={CalendarDays}
                    />

                    <InfoCard
                      label="Inspection Provider"
                      value={inspection?.inspectionProvider || "Not provided"}
                      icon={ShieldCheck}
                    />

                    <InfoCard
                      label="Inspector"
                      value={inspection?.inspectorName || "Not provided"}
                      icon={UserRound}
                    />

                    <InfoCard
                      label="Inspection Status"
                      value={inspectionStatusLabel}
                      icon={ClipboardCheck}
                    />
                  </div>

                  {inspection?.summary && (
                    <div className="mt-5 rounded-xl bg-[var(--surface-secondary)] p-4">
                      <p className="text-sm font-semibold text-[var(--text)]">
                        Inspection Summary
                      </p>

                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[var(--muted)]">
                        {inspection.summary}
                      </p>
                    </div>
                  )}

                  {inspectionStatus === "passed_with_notes" && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-500/10 p-4 text-sm leading-6 text-amber-500">
                      <AlertCircle size={18} className="mt-0.5 shrink-0" />
                      This vehicle passed inspection with notes. Review the
                      inspection summary and verify the vehicle independently.
                    </div>
                  )}

                  {inspectionStatus === "failed" && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-500/10 p-4 text-sm leading-6 text-red-500">
                      <AlertCircle size={18} className="mt-0.5 shrink-0" />
                      This vehicle has a failed inspection record. Review the
                      details carefully before considering a purchase.
                    </div>
                  )}

                  {inspectionStatus === "scheduled" && (
                    <div className="mt-4 rounded-xl bg-blue-500/10 p-4 text-sm leading-6 text-blue-500">
                      An inspection has been scheduled. This does not mean the
                      vehicle has passed inspection.
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-5 rounded-xl bg-[var(--surface-secondary)] p-5">
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      size={20}
                      className="mt-0.5 shrink-0 text-[var(--muted)]"
                    />

                    <div>
                      <p className="font-semibold text-[var(--text)]">
                        No Inspection Record Provided
                      </p>

                      <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                        The seller has not provided an inspection record for
                        this vehicle. Arrange an independent physical inspection
                        before purchasing.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <p className="mt-5 text-xs leading-5 text-[var(--muted)]">
                Inspection information is based on the listing data provided by
                the seller. Always verify the vehicle condition independently.
              </p>
            </section>

            {/* Document Status */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
                  <FileText size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-[var(--text)]">
                    Document Status
                  </h2>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Vehicle document information
                  </p>
                </div>
              </div>

              {documents.length > 0 ? (
                <div className="mt-6 space-y-3">
                  {documents.map((document, index) => (
                    <div
                      key={`${document.type}-${index}`}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface)] text-[var(--accent)]">
                            <FileCheck2 size={19} />
                          </div>

                          <div className="min-w-0">
                            <p className="break-words font-semibold text-[var(--text)]">
                              {document.label || "Vehicle Document"}
                            </p>

                            <p className="mt-1 text-xs capitalize text-[var(--muted)]">
                              {document.type.replace(/_/g, " ")}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${getDocumentStatusClass(document.status)}`}
                        >
                          {getDocumentStatusLabel(document.status)}
                        </span>
                      </div>

                      {(document.expiryDate ||
                        document.verifiedAt ||
                        document.note) && (
                        <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-3">
                          {document.expiryDate && (
                            <div className="flex flex-wrap justify-between gap-2 text-xs">
                              <span className="text-[var(--muted)]">
                                Expiry Date
                              </span>

                              <span className="font-medium text-[var(--text)]">
                                {formatDate(document.expiryDate)}
                              </span>
                            </div>
                          )}

                          {document.verifiedAt && (
                            <div className="flex flex-wrap justify-between gap-2 text-xs">
                              <span className="text-[var(--muted)]">
                                Verified At
                              </span>

                              <span className="font-medium text-[var(--text)]">
                                {formatDate(document.verifiedAt)}
                              </span>
                            </div>
                          )}

                          {document.note && (
                            <p className="pt-1 text-xs leading-5 text-[var(--muted)]">
                              {document.note}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-xl bg-[var(--surface-secondary)] p-5">
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      size={20}
                      className="mt-0.5 shrink-0 text-[var(--muted)]"
                    />

                    <div>
                      <p className="font-semibold text-[var(--text)]">
                        Document Information Not Provided
                      </p>

                      <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                        No document verification information is currently
                        available for this listing. Ask the seller to provide
                        the necessary vehicle documents before proceeding.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-500/10 p-4 text-xs leading-5 text-amber-500">
                <ShieldCheck size={17} className="mt-0.5 shrink-0" />

                <p>
                  Document status shown here is listing information, not a
                  guarantee of legal ownership or authenticity. Verify original
                  documents and relevant records before payment.
                </p>
              </div>
            </section>

            {/* Buyer Car Inspection Checklist */}

            <section>
              <CarInspectionChecklist carType="used" />
            </section>
          </div>

          {/* Right Sidebar */}

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {/* Price and Contact Card */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <p className="text-sm text-[var(--muted)]">
                Vehicle Asking Price
              </p>

              <p className="mt-2 text-3xl font-bold text-[var(--accent)]">
                {formatPrice(car.price)}
              </p>

              <p className="mt-2 text-xs text-[var(--muted)]">
                {car.negotiable
                  ? "You can discuss the price with the seller."
                  : "This listing has a fixed asking price."}
              </p>

              {/* Make an Offer */}

              {canMakeOffer && (
                <button
                  type="button"
                  onClick={handleOpenOffer}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)] bg-[var(--accent)]/10 px-5 py-3.5 font-bold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)]"
                >
                  <HandCoins size={19} />
                  Make an Offer
                </button>
              )}

              {isOwnListing && (
                <p className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-3 text-center text-xs text-[var(--muted)]">
                  You cannot make an offer on your own listing.
                </p>
              )}

              {!car.negotiable && !isOwnListing && (
                <p className="mt-4 text-center text-xs text-[var(--muted)]">
                  This seller has listed the car at a fixed price.
                </p>
              )}

              <div className="my-5 h-px bg-[var(--border)]" />

              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Seller</span>

                  <span className="text-right font-medium text-[var(--text)]">
                    {sellerName}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Seller Type</span>

                  <span className="text-right font-medium text-[var(--text)]">
                    {sellerType}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Location</span>

                  <span className="text-right font-medium text-[var(--text)]">
                    {carLocation}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Condition</span>

                  <span className="text-right font-semibold text-[var(--text)]">
                    {car.condition}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Listing Status</span>

                  <span className="font-semibold text-emerald-500">
                    {statusLabel}
                  </span>
                </div>
              </div>

              <ContactActions />

              <p className="mt-3 text-center text-xs leading-5 text-[var(--muted)]">
                Confirm the final price and vehicle details directly with the
                seller.
              </p>
            </section>

            {/* Seller Information */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="text-[var(--accent)]" />

                <h3 className="font-bold text-[var(--text)]">
                  Seller Information
                </h3>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-lg font-bold text-[var(--accent)]">
                  {sellerInitials || <UserRound size={24} />}
                </div>

                <div className="min-w-0">
                  <p className="break-words font-bold text-[var(--text)]">
                    {sellerName}
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {sellerType}
                  </p>

                  {dealerProfilePath && (
                    <Link
                      to={dealerProfilePath}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] transition hover:opacity-80"
                    >
                      View Seller Profile
                      <ArrowLeft className="rotate-180" size={13} />
                    </Link>
                  )}
                </div>
              </div>

              {/* Verification */}

              {isSellerVerified ? (
                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-500">
                  <BadgeCheck size={15} />
                  Verified Seller
                </div>
              ) : (
                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-500">
                  <ShieldCheck size={15} />
                  Seller Not Verified
                </div>
              )}

              {/* Contact */}

              <div className="mt-5 flex items-start gap-3 text-sm text-[var(--muted)]">
                <MapPin
                  size={17}
                  className="mt-0.5 shrink-0 text-[var(--accent)]"
                />

                <span>{carLocation}</span>
              </div>

              <ContactActions compact />

              {/* Report Actions */}

              {!isOwnListing && (
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleOpenReport("listing")}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3 py-3 text-xs font-semibold text-[var(--text)] transition hover:border-red-500/50 hover:bg-red-500/5 hover:text-red-500"
                  >
                    <Flag size={15} />
                    Report Listing
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenReport("seller")}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3 py-3 text-xs font-semibold text-[var(--text)] transition hover:border-red-500/50 hover:bg-red-500/5 hover:text-red-500"
                  >
                    <ShieldCheck size={15} />
                    Report Seller
                  </button>
                </div>
              )}

              {isOwnListing && (
                <p className="mt-5 rounded-xl bg-[var(--surface-secondary)] p-3 text-center text-xs text-[var(--muted)]">
                  You are the owner of this listing.
                </p>
              )}

              <p className="mt-4 text-center text-xs leading-5 text-[var(--muted)]">
                Always verify the seller, vehicle documents and condition before
                purchasing.
              </p>
            </section>

            {/* Vehicle Inspection Reminder */}

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <FileCheck2 size={20} className="text-[var(--accent)]" />

                <h3 className="font-bold text-[var(--text)]">Before You Buy</h3>
              </div>

              <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--muted)]">
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />
                  Inspect the vehicle physically.
                </li>

                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />
                  Verify registration and ownership documents.
                </li>

                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />
                  Confirm mileage and accident history.
                </li>

                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />
                  Agree on the final price before payment.
                </li>
              </ul>
            </section>

            {/* Back Link */}

            <Link
              to="/cars"
              className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ArrowLeft size={16} />
              Back to Used Cars
            </Link>
          </aside>
        </div>
      </div>

      {/* Report Modal */}

      {isReportModalOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/60 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsReportModalOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
            className="my-auto w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <Flag size={22} />
                </div>

                <h2
                  id="report-modal-title"
                  className="mt-4 text-xl font-bold text-[var(--text)]"
                >
                  Report {reportTargetType === "listing" ? "Listing" : "Seller"}
                </h2>

                <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                  Help us keep AutoNest safe by sharing accurate information
                  about your concern.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsReportModalOpen(false)}
                aria-label="Close report dialog"
                className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text)]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 rounded-xl bg-[var(--surface-secondary)] p-4">
              <p className="text-xs text-[var(--muted)]">
                {reportTargetType === "listing"
                  ? "Reported Listing"
                  : "Reported Seller"}
              </p>

              <p className="mt-1 break-words font-semibold text-[var(--text)]">
                {reportTargetType === "listing" ? car.title : sellerName}
              </p>
            </div>

            <form onSubmit={handleReportSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="report-target-type"
                  className="mb-2 block text-sm font-semibold text-[var(--text)]"
                >
                  What would you like to report?
                </label>

                <select
                  id="report-target-type"
                  value={reportTargetType}
                  onChange={(event) => {
                    const nextTarget = event.target.value as ReportTargetType;

                    setReportTargetType(nextTarget);

                    setReportReason(
                      nextTarget === "seller"
                        ? "suspicious_seller"
                        : "misleading_information",
                    );

                    setReportError("");
                  }}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
                >
                  <option value="listing">This car listing</option>
                  <option value="seller">This seller</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="report-reason"
                  className="mb-2 block text-sm font-semibold text-[var(--text)]"
                >
                  Reason for reporting
                </label>

                <select
                  id="report-reason"
                  value={reportReason}
                  onChange={(event) => {
                    setReportReason(event.target.value as ReportReason);
                    setReportError("");
                  }}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
                  required
                >
                  {availableReportReasons.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="report-description"
                  className="mb-2 block text-sm font-semibold text-[var(--text)]"
                >
                  Additional details
                </label>

                <textarea
                  id="report-description"
                  value={reportDescription}
                  onChange={(event) => {
                    setReportDescription(event.target.value);
                    setReportError("");
                  }}
                  rows={5}
                  maxLength={2000}
                  placeholder="Describe what happened or why you believe this listing or seller should be reviewed..."
                  className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm leading-6 text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                  required
                />

                <div className="mt-2 flex justify-between gap-3 text-xs text-[var(--muted)]">
                  <span>Minimum 10 characters</span>
                  <span>{reportDescription.length}/2000</span>
                </div>
              </div>

              {reportError && (
                <div className="flex items-start gap-2 rounded-xl bg-red-500/10 p-3 text-sm leading-5 text-red-500">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{reportError}</p>
                </div>
              )}

              <div className="rounded-xl bg-[var(--surface-secondary)] p-3 text-xs leading-5 text-[var(--muted)]">
                Your report will be saved for review. Please provide truthful
                information. Submitting a report does not automatically remove
                the listing or suspend the seller.
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="flex-1 rounded-xl border border-[var(--border)] px-5 py-3.5 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-red-600"
                >
                  <Flag size={17} />
                  Submit Report
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Make an Offer Modal */}

      {isOfferModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isOfferSubmitting) {
              setIsOfferModalOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="offer-modal-title"
            className="my-auto w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
                  <HandCoins size={23} />
                </div>

                <h2
                  id="offer-modal-title"
                  className="mt-4 text-xl font-bold text-[var(--text)]"
                >
                  Make an Offer
                </h2>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  Submit your offer directly through AutoNest.
                </p>
              </div>

              <button
                type="button"
                disabled={isOfferSubmitting}
                onClick={() => setIsOfferModalOpen(false)}
                aria-label="Close offer dialog"
                className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text)] disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 rounded-xl bg-[var(--surface-secondary)] p-4">
              <p className="text-xs text-[var(--muted)]">Vehicle</p>

              <p className="mt-1 font-semibold text-[var(--text)]">
                {car.title}
              </p>

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-sm text-[var(--muted)]">
                  Asking Price
                </span>

                <span className="font-bold text-[var(--accent)]">
                  {formatPrice(car.price)}
                </span>
              </div>
            </div>

            <form onSubmit={handleOfferSubmit} className="mt-6">
              <label
                htmlFor="offer-amount"
                className="mb-2 block text-sm font-semibold text-[var(--text)]"
              >
                Your Offer Amount (BDT)
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-[var(--muted)]">
                  ৳
                </span>

                <input
                  id="offer-amount"
                  type="number"
                  min="1"
                  max={car.price - 1}
                  step="1"
                  value={offerAmount}
                  onChange={(event) => {
                    setOfferAmount(event.target.value);
                    setOfferError("");
                  }}
                  placeholder="Enter your offer"
                  disabled={isOfferSubmitting}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-3.5 pl-9 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)] disabled:opacity-60"
                  required
                />
              </div>

              {offerError && (
                <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{offerError}</p>
                </div>
              )}

              <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
                Your offer must be lower than the asking price. Once submitted,
                the seller can review, accept, reject or counter your offer.
              </p>

              <button
                type="submit"
                disabled={isOfferSubmitting}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isOfferSubmitting ? (
                  "Submitting Offer..."
                ) : (
                  <>
                    <Send size={17} />
                    Submit Offer
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isOfferSubmitting}
                onClick={() => setIsOfferModalOpen(false)}
                className="mt-3 w-full rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] disabled:opacity-50"
              >
                Cancel
              </button>
            </form>

            <p className="mt-5 text-center text-xs leading-5 text-[var(--muted)]">
              Your offer will be saved to your AutoNest account and associated
              with this vehicle.
            </p>
          </section>
        </div>
      )}
    </main>
  );
}

// --------------------------------------------------
// Reusable information card
// --------------------------------------------------

interface InfoCardProps {
  label: string;
  value: string;
  icon: typeof CalendarDays;
}

function InfoCard({ label, value, icon: Icon }: InfoCardProps) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
      <div className="flex items-center gap-2 text-[var(--accent)]">
        <Icon size={17} />
        <span className="text-xs text-[var(--muted)]">{label}</span>
      </div>

      <p className="mt-2 break-words text-sm font-semibold text-[var(--text)]">
        {value}
      </p>
    </div>
  );
}

// --------------------------------------------------
// Vehicle History Row
// --------------------------------------------------

interface HistoryRowProps {
  label: string;
  value: string;
}

function HistoryRow({ label, value }: HistoryRowProps) {
  return (
    <div className="flex flex-wrap justify-between gap-3 py-4 text-sm">
      <span className="text-[var(--muted)]">{label}</span>

      <span className="text-right font-semibold text-[var(--text)]">
        {value}
      </span>
    </div>
  );
}

export default UsedCarDetailsPage;
