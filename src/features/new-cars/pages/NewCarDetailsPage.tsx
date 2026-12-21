import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  AlertCircle,
  BadgeCheck,
  CalendarDays,
  CarFront,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Flag,
  Fuel,
  Gauge,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  Send,
  Settings2,
  ShieldCheck,
  Warehouse,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import { newCars } from "../../../data/newCars";
import { dealers as demoDealers } from "../../../data/dealers";

import CarImageGallery from "../../../components/common/CarImageGallery";
import EMICalculator from "../../../components/common/EMICalculator";
import TotalCostEstimator from "../../../components/common/TotalCostEstimator";
import CarInspectionChecklist from "../../../components/cars/CarInspectionChecklist";

import { useRecentlyViewedStore } from "../../../store/recentlyViewedStore";
import { useNewCarStore } from "../../../store/newCarStore";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useInquiryStore } from "../../../store/inquiryStore";
import { useReportStore } from "../../../store/reportStore";
import { useOfferStore } from "../../../features/offer/store/offerStore";

import type { ReportReason, ReportTargetType } from "../../../types/report";
import type { CarOffer } from "../../../features/offer/types/offer";

type BusinessType = "authorized-dealer" | "registered-showroom";

interface DealerLookupRecord {
  id: string;
  slug?: string;
  name?: string;
  businessName?: string;
  type?: BusinessType;
  registrationCategory?: BusinessType;
  registrationStatus?: string;
  registrationCompletedAt?: string;
  accountStatus?: string;
  address?: string;
  phone?: string;
  logo?: string;
  verified?: boolean;
  contactPrivacy?: {
    showPhone: boolean;
    showWhatsApp: boolean;
  };
}

function getDealerType(dealer?: DealerLookupRecord) {
  const type = dealer?.registrationCategory || dealer?.type;

  if (type === "authorized-dealer") return "Authorized Dealer";
  if (type === "registered-showroom") return "Registered Showroom";

  return "Car Dealer";
}

function getBusinessLabel(dealer?: DealerLookupRecord) {
  const type = dealer?.registrationCategory || dealer?.type;

  return type === "registered-showroom"
    ? "Showroom Information"
    : "Dealer Information";
}

function getDealerInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `88${digits}`;

  return digits;
}

function isValidBangladeshPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");

  return /^(?:8801[3-9]\d{8}|01[3-9]\d{8})$/.test(digits);
}

function formatPrice(price: number) {
  if (!Number.isFinite(price) || price < 0) {
    return "Price unavailable";
  }

  return `৳${price.toLocaleString("en-BD")}`;
}

function formatEngineCC(engineCC: number) {
  if (!Number.isFinite(engineCC) || engineCC <= 0) {
    return "N/A";
  }

  return `${engineCC.toLocaleString("en-BD")} cc`;
}

function formatInspectionStatus(status?: string) {
  const labels: Record<string, string> = {
    "not-inspected": "Not Inspected",
    scheduled: "Scheduled",
    inspected: "Inspected",
    failed: "Inspection Failed",
  };

  return status ? labels[status] || "Unknown Status" : "Not Provided";
}

function getInspectionStatusClass(status?: string) {
  switch (status) {
    case "inspected":
      return "bg-emerald-500/10 text-emerald-500";
    case "scheduled":
      return "bg-blue-500/10 text-blue-500";
    case "failed":
      return "bg-red-500/10 text-red-500";
    case "not-inspected":
      return "bg-amber-500/10 text-amber-500";
    default:
      return "bg-[var(--surface-secondary)] text-[var(--muted)]";
  }
}

function formatDocumentStatus(status?: string) {
  const labels: Record<string, string> = {
    available: "Available",
    "not-available": "Not Available",
    pending: "Pending",
    "not-applicable": "Not Applicable",
  };

  return status ? labels[status] || "Unknown Status" : "Not Provided";
}

function getDocumentStatusClass(status?: string) {
  switch (status) {
    case "available":
      return "bg-emerald-500/10 text-emerald-500";
    case "pending":
      return "bg-amber-500/10 text-amber-500";
    case "not-available":
      return "bg-red-500/10 text-red-500";
    case "not-applicable":
      return "bg-blue-500/10 text-blue-500";
    default:
      return "bg-[var(--surface-secondary)] text-[var(--muted)]";
  }
}

function formatInspectionDate(value?: string) {
  if (!value) return "Not Provided";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Invalid date";

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function createInquiryId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createInquiryReference() {
  return `INQ-${Date.now().toString(36).toUpperCase()}`;
}

/**
 * A registered dealer is publicly eligible only when:
 * - Registration is completed.
 * - Registration status is approved.
 * - Account status is active.
 */
function isRegisteredDealerApproved(dealer?: DealerLookupRecord) {
  if (!dealer) return false;

  return isDealerEligibleForPublicListings(
    dealer as Parameters<typeof isDealerEligibleForPublicListings>[0],
  );
}

/**
 * Resolve dealer identity based on the inventory source.
 */
function resolveDealer(
  dealerId: string | undefined,
  registeredDealers: DealerLookupRecord[],
  demoRecords: DealerLookupRecord[],
  isDealerInventory: boolean,
) {
  if (!dealerId) {
    return {
      dealer: undefined,
      isRegistered: false,
    };
  }

  if (isDealerInventory) {
    const registeredDealer = registeredDealers.find(
      (item) => item.id === dealerId,
    );

    return {
      dealer:
        registeredDealer && isRegisteredDealerApproved(registeredDealer)
          ? registeredDealer
          : undefined,
      isRegistered: true,
    };
  }

  return {
    dealer: demoRecords.find((item) => item.id === dealerId),
    isRegistered: false,
  };
}

/**
 * Resolve publicly accessible car inventory.
 */
function resolveCar(
  slug: string | undefined,
  activeDealerCars: ReturnType<typeof useNewCarStore.getState>["cars"],
  deletedDealerCars: ReturnType<typeof useNewCarStore.getState>["deletedCars"],
  registeredDealers: DealerLookupRecord[],
) {
  if (!slug) return undefined;

  const isDeleted = deletedDealerCars.some((item) => item.car.slug === slug);
  if (isDeleted) return undefined;

  const dealerCar = activeDealerCars.find((item) => item.slug === slug);

  if (dealerCar) {
    if ((dealerCar.listingStatus ?? "active") !== "active") {
      return undefined;
    }

    const dealer = registeredDealers.find(
      (item) => item.id === dealerCar.dealerId,
    );

    if (!dealer || !isRegisteredDealerApproved(dealer)) {
      return undefined;
    }

    return {
      car: dealerCar,
      isDealerInventory: true,
    };
  }

  const demoCar = newCars.find((item) => item.slug === slug);

  if (!demoCar || (demoCar.listingStatus ?? "active") !== "active") {
    return undefined;
  }

  return {
    car: demoCar,
    isDealerInventory: false,
  };
}

export default function NewCarDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const dealerCars = useNewCarStore((state) => state.cars);
  const deletedCars = useNewCarStore((state) => state.deletedCars);

  const registeredDealers = useDealerAuthStore((state) => state.dealers);
  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const addRecentlyViewed = useRecentlyViewedStore(
    (state) => state.addRecentlyViewed,
  );

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const isCustomerAuthenticated = useCustomerAuthStore(
    (state) => state.isAuthenticated,
  );

  const addInquiry = useInquiryStore((state) => state.addInquiry);
  const createReport = useReportStore((state) => state.createReport);
  const createOffer = useOfferStore((state) => state.createOffer);

  const [showFullDescription, setShowFullDescription] = useState(false);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [inquirySubject, setInquirySubject] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [inquiryError, setInquiryError] = useState("");
  const [inquirySuccess, setInquirySuccess] = useState("");
  const [isSubmittingInquiry, setIsSubmittingInquiry] = useState(false);

  // Report state
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportTargetType, setReportTargetType] =
    useState<ReportTargetType>("listing");
  const [reportReason, setReportReason] = useState<ReportReason | "">("");
  const [reportDescription, setReportDescription] = useState("");
  const [reportError, setReportError] = useState("");
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  // Make an Offer state
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [offerError, setOfferError] = useState("");
  const [offerMessage, setOfferMessage] = useState("");
  const [offerSuccess, setOfferSuccess] = useState<CarOffer | null>(null);
  const [isSubmittingOffer, setIsSubmittingOffer] = useState(false);

  const inquirySubmittingRef = useRef(false);

  // --------------------------------------------------
  // Resolve active public vehicle inventory
  // --------------------------------------------------

  const carResolution = useMemo(
    () =>
      resolveCar(
        slug,
        dealerCars,
        deletedCars,
        registeredDealers as unknown as DealerLookupRecord[],
      ),
    [slug, dealerCars, deletedCars, registeredDealers],
  );

  const car = carResolution?.car;
  const isDealerInventory = carResolution?.isDealerInventory ?? false;

  // --------------------------------------------------
  // Resolve dealer identity and public eligibility
  // --------------------------------------------------

  const dealerResolution = useMemo(() => {
    return resolveDealer(
      car?.dealerId,
      registeredDealers as unknown as DealerLookupRecord[],
      demoDealers as unknown as DealerLookupRecord[],
      isDealerInventory,
    );
  }, [car?.dealerId, registeredDealers, isDealerInventory]);

  const dealer = dealerResolution.dealer;
  const isDealerPublic = !isDealerInventory
    ? true
    : Boolean(
        dealer &&
        dealerResolution.isRegistered &&
        isRegisteredDealerApproved(dealer),
      );

  const dealerVerified = dealerResolution.isRegistered
    ? Boolean(dealer && isRegisteredDealerApproved(dealer))
    : dealer?.verified === true;

  // --------------------------------------------------
  // Recently viewed tracking
  // --------------------------------------------------

  useEffect(() => {
    if (car?.slug && isDealerPublic) {
      addRecentlyViewed(car.slug, "new");
    }
  }, [car?.slug, isDealerPublic, addRecentlyViewed]);

  // --------------------------------------------------
  // Inquiry modal keyboard handling
  // --------------------------------------------------

  useEffect(() => {
    if (!showInquiryForm) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmittingInquiry) {
        handleCloseInquiry();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showInquiryForm, isSubmittingInquiry]);

  useEffect(() => {
    if (currentDealer && showInquiryForm && !inquirySubmittingRef.current) {
      setShowInquiryForm(false);
      setInquiryError("");
      setInquirySuccess("");
      setInquirySubject("");
      setInquiryMessage("");

      toast.error("Dealer accounts cannot use the customer inquiry feature.");
    }
  }, [currentDealer, showInquiryForm]);

  // --------------------------------------------------
  // Car not found / not publicly accessible
  // --------------------------------------------------

  if (!car || !isDealerPublic) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-20 text-center">
        <CarFront size={52} className="mx-auto mb-5 text-[var(--muted)]" />

        <h1 className="text-2xl font-bold text-[var(--text)]">Car Not Found</h1>

        <p className="mt-2 text-[var(--muted)]">
          The car you are looking for is not available.
        </p>

        <Link
          to="/new-cars"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--accent-foreground)]"
        >
          <ArrowLeft size={17} />
          Browse New Cars
        </Link>
      </main>
    );
  }

  // --------------------------------------------------
  // Availability — stock + dealer verification
  // --------------------------------------------------

  const availableStock =
    Number.isFinite(car.stock) && Number.isInteger(car.stock) && car.stock > 0
      ? car.stock
      : 0;

  const hasStock = availableStock > 0;
  const isAvailable = hasStock && dealerVerified;

  const availabilityLabel = !hasStock
    ? "Out of Stock"
    : !dealerVerified
      ? "Seller Not Verified"
      : "Available";

  const availabilityClass = !hasStock
    ? "bg-red-500/10 text-red-500"
    : !dealerVerified
      ? "bg-amber-500/10 text-amber-500"
      : "bg-emerald-500/10 text-emerald-500";

  // --------------------------------------------------
  // Car location
  // --------------------------------------------------

  const carLocation =
    [
      car.locationDetails?.area,
      car.locationDetails?.city,
      car.locationDetails?.district,
      car.locationDetails?.division,
    ]
      .filter(Boolean)
      .filter((value, index, array) => array.indexOf(value) === index)
      .join(", ") ||
    car.location ||
    "Location not specified";

  // --------------------------------------------------
  // Dealer / showroom information
  // --------------------------------------------------

  const dealerName =
    dealer?.businessName || dealer?.name || car.dealerName || "Car Dealer";

  const dealerType = getDealerType(dealer);
  const businessLabel = getBusinessLabel(dealer);

  const businessType =
    dealer?.registrationCategory || dealer?.type || "authorized-dealer";

  const isShowroom = businessType === "registered-showroom";

  const dealerAddress = dealer?.address || carLocation;
  const dealerPhone = dealer?.phone || "";
  const dealerLogo = dealer?.logo;

  const dealerInitials = getDealerInitials(dealerName);

  const dealerProfileSlug = dealer
    ? dealer.slug ||
      `${slugify(dealer.businessName || dealer.name || "dealer")}-${dealer.id}`
    : "";

  const dealerProfilePath = dealer
    ? `${isShowroom ? "/showrooms" : "/dealers"}/${dealerProfileSlug}`
    : "";

  // --------------------------------------------------
  // Dealer Contact Privacy
  // --------------------------------------------------

  // Privacy by default: contact options remain hidden unless
  // the seller explicitly enables them.
  const dealerContactPrivacy = {
    showPhone: dealer?.contactPrivacy?.showPhone ?? false,
    showWhatsApp: dealer?.contactPrivacy?.showWhatsApp ?? false,
  };

  const normalizedDealerPhone = isValidBangladeshPhone(dealerPhone)
    ? normalizePhone(dealerPhone)
    : "";

  // Direct contact is available only for verified sellers.
  const visibleDealerPhone =
    dealerVerified && dealerContactPrivacy.showPhone
      ? normalizedDealerPhone
      : "";

  const dealerWhatsApp =
    dealerVerified && dealerContactPrivacy.showWhatsApp && normalizedDealerPhone
      ? `https://wa.me/${normalizedDealerPhone}?text=${encodeURIComponent(
          `Hi, I'm interested in ${car.title} listed on AutoNest.`,
        )}`
      : "";

  // --------------------------------------------------
  // Inspection and document information
  // --------------------------------------------------

  const inspection = car.inspection;

  const documentItems = [
    {
      label: "Purchase Invoice",
      status: car.documents?.invoice,
    },
    {
      label: "Warranty Certificate",
      status: car.documents?.warrantyCertificate,
    },
    {
      label: "Registration Assistance",
      status: car.documents?.registrationAssistance,
    },
    {
      label: "Insurance",
      status: car.documents?.insurance,
    },
  ];

  const otherDocuments = car.documents?.otherDocuments || [];

  // --------------------------------------------------
  // Report Listing / Report Seller
  // --------------------------------------------------

  const reportReasons: {
    value: ReportReason;
    label: string;
    targets: ReportTargetType[];
  }[] = [
    {
      value: "misleading_information",
      label: "Misleading Information",
      targets: ["listing", "seller"],
    },
    {
      value: "fake_listing",
      label: "Fake Listing",
      targets: ["listing"],
    },
    {
      value: "fraud_or_scam",
      label: "Fraud or Scam",
      targets: ["listing", "seller"],
    },
    {
      value: "wrong_price",
      label: "Incorrect Price",
      targets: ["listing"],
    },
    {
      value: "duplicate_listing",
      label: "Duplicate Listing",
      targets: ["listing"],
    },
    {
      value: "stolen_vehicle",
      label: "Suspected Stolen Vehicle",
      targets: ["listing"],
    },
    {
      value: "suspicious_seller",
      label: "Suspicious Seller",
      targets: ["seller"],
    },
    {
      value: "inappropriate_content",
      label: "Inappropriate Content",
      targets: ["listing", "seller"],
    },
    {
      value: "other",
      label: "Other",
      targets: ["listing", "seller"],
    },
  ];

  const handleOpenReport = (targetType: ReportTargetType) => {
    if (useDealerAuthStore.getState().currentDealer) {
      toast.error("Dealer accounts cannot submit customer reports.");
      return;
    }

    if (!isCustomerAuthenticated() || !currentCustomer) {
      navigate("/customer/login", {
        state: {
          from: {
            pathname: location.pathname,
            search: location.search,
            hash: location.hash,
          },
        },
      });
      return;
    }

    if (targetType === "seller" && !car.dealerId) {
      toast.error("Seller information is unavailable.");
      return;
    }

    if (currentDealer?.id && currentDealer.id === car.dealerId) {
      toast.error("You cannot report your own listing.");
      return;
    }

    setReportTargetType(targetType);
    setReportReason("");
    setReportDescription("");
    setReportError("");
    setIsReportModalOpen(true);
  };

  const handleCloseReport = () => {
    if (isSubmittingReport) return;

    setIsReportModalOpen(false);
    setReportReason("");
    setReportDescription("");
    setReportError("");
  };

  const handleSubmitReport = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmittingReport) return;

    if (useDealerAuthStore.getState().currentDealer) {
      setReportError("Dealer accounts cannot submit customer reports.");
      return;
    }

    const latestCustomerState = useCustomerAuthStore.getState();
    const latestCustomer = latestCustomerState.currentCustomer;

    if (
      !latestCustomer ||
      !latestCustomerState.isAuthenticated() ||
      latestCustomer.id !== currentCustomer?.id
    ) {
      navigate("/customer/login", {
        state: {
          from: {
            pathname: location.pathname,
            search: location.search,
            hash: location.hash,
          },
        },
      });
      return;
    }

    if (targetIsOwnDealerListing()) {
      setReportError("You cannot report your own listing.");
      return;
    }

    if (reportTargetType === "seller" && !car.dealerId) {
      setReportError("Seller information is unavailable.");
      return;
    }

    if (!reportReason) {
      setReportError("Please select a report reason.");
      return;
    }

    const description = reportDescription.trim();

    if (!description) {
      setReportError("Please describe the reason for this report.");
      return;
    }

    if (description.length > 2000) {
      setReportError("Description cannot exceed 2000 characters.");
      return;
    }

    const targetId = reportTargetType === "listing" ? car.id : car.dealerId;

    if (!targetId) {
      setReportError("The selected report target is unavailable.");
      return;
    }

    setIsSubmittingReport(true);
    setReportError("");

    try {
      const result = createReport({
        targetType: reportTargetType,
        targetId,
        targetName: reportTargetType === "listing" ? car.title : dealerName,
        targetSlug: reportTargetType === "listing" ? car.slug : undefined,
        reporterId: latestCustomer.id,
        reporterName: latestCustomer.fullName || "AutoNest Customer",
        reason: reportReason,
        description,
      });

      if (!result.success) {
        setReportError(result.message);
        toast.error(result.message);
        return;
      }

      toast.success(
        `Report submitted successfully. Reference: ${result.report?.reference}`,
      );

      setIsReportModalOpen(false);
      setReportReason("");
      setReportDescription("");
      setReportError("");
    } catch (error) {
      console.error("Report submission failed:", error);
      setReportError("Unable to submit your report. Please try again.");
      toast.error("Unable to submit your report.");
    } finally {
      setIsSubmittingReport(false);
    }
  };

  function targetIsOwnDealerListing() {
    const latestDealer = useDealerAuthStore.getState().currentDealer;

    return Boolean(latestDealer?.id && car && latestDealer.id === car.dealerId);
  }

  // --------------------------------------------------
  // Make an Offer — persist through the shared Offer Store
  // --------------------------------------------------

  const isOwnListing = Boolean(
    (currentDealer?.id && currentDealer.id === car.dealerId) ||
    (currentCustomer?.id && currentCustomer.id === car.dealerId),
  );

  // The Offer Store accepts persisted, active New Car dealer listings.
  // Demo-only cars remain browseable but cannot receive stored offers.
  const canMakeOffer =
    isDealerInventory &&
    isAvailable &&
    car.negotiable === true &&
    !isOwnListing &&
    !currentDealer;

  const handleOpenOffer = () => {
    if (useDealerAuthStore.getState().currentDealer) {
      toast.error("Dealer accounts cannot make customer offers.");
      return;
    }

    if (!isCustomerAuthenticated() || !currentCustomer) {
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
      return;
    }

    if (isOwnListing) {
      toast.error("You cannot make an offer on your own listing.");
      return;
    }

    if (!isDealerInventory) {
      toast.error("Offers are available only for active dealer listings.");
      return;
    }

    if (!isAvailable || car.negotiable !== true) {
      toast.error("Offers are unavailable for this vehicle.");
      return;
    }

    if (!dealer || !dealerVerified || !car.dealerId) {
      toast.error("Verified seller information is required.");
      return;
    }

    setOfferAmount("");
    setOfferMessage("");
    setOfferError("");
    setOfferSuccess(null);
    setIsOfferModalOpen(true);
  };

  const handleCloseOffer = () => {
    if (isSubmittingOffer) return;

    setIsOfferModalOpen(false);
    setOfferAmount("");
    setOfferMessage("");
    setOfferError("");
    setOfferSuccess(null);
  };

  const handleSubmitOffer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmittingOffer) return;

    if (useDealerAuthStore.getState().currentDealer) {
      setOfferError("Dealer accounts cannot make customer offers.");
      return;
    }

    const latestCustomerState = useCustomerAuthStore.getState();
    const latestCustomer = latestCustomerState.currentCustomer;

    if (
      !latestCustomer ||
      !latestCustomerState.isAuthenticated() ||
      latestCustomer.id !== currentCustomer?.id
    ) {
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
      return;
    }

    const latestDealerAuth = useDealerAuthStore.getState();

    if (latestDealerAuth.currentDealer?.id === car.dealerId) {
      setOfferError("You cannot make an offer on your own listing.");
      return;
    }

    const latestInventory = useNewCarStore.getState();
    const latestDealers =
      latestDealerAuth.dealers as unknown as DealerLookupRecord[];

    const latestResolution = resolveCar(
      slug,
      latestInventory.cars,
      latestInventory.deletedCars,
      latestDealers,
    );

    const latestCar = latestResolution?.car;

    if (
      !latestCar ||
      !latestResolution?.isDealerInventory ||
      latestCar.id !== car.id ||
      latestCar.slug !== car.slug ||
      latestCar.dealerId !== car.dealerId ||
      latestCar.listingStatus !== "active" ||
      latestCar.status !== "available" ||
      latestCar.negotiable !== true
    ) {
      setOfferError("This vehicle is no longer eligible for offers.");
      return;
    }

    const latestDealer = latestDealers.find(
      (item) => item.id === latestCar.dealerId,
    );

    if (
      !latestDealer ||
      latestDealer.registrationCategory !== "authorized-dealer" ||
      !isRegisteredDealerApproved(latestDealer)
    ) {
      setOfferError("The dealer is no longer eligible to receive offers.");
      return;
    }

    const latestStock =
      Number.isInteger(latestCar.stock) && latestCar.stock > 0
        ? latestCar.stock
        : 0;

    if (!latestStock) {
      setOfferError("This vehicle is currently out of stock.");
      return;
    }

    if (!Number.isSafeInteger(latestCar.price) || latestCar.price <= 0) {
      setOfferError("The current asking price is invalid.");
      return;
    }

    const amount = Number(offerAmount);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      setOfferError("Enter a valid whole-number offer amount.");
      return;
    }

    if (amount >= latestCar.price) {
      setOfferError(
        `Your offer must be lower than the current asking price (${formatPrice(latestCar.price)}).`,
      );
      return;
    }

    const latestSellerName =
      latestDealer.businessName ||
      latestDealer.name ||
      latestCar.dealerName ||
      "Car Dealer";

    setIsSubmittingOffer(true);
    setOfferError("");

    try {
      const createdOffer = createOffer({
        listingType: "new",
        carId: latestCar.id,
        carSlug: latestCar.slug,
        carTitle: latestCar.title,
        carImage: latestCar.images?.[0] ?? "",
        askingPrice: latestCar.price,
        offeredPrice: amount,
        sellerId: latestCar.dealerId,
        sellerType: "dealer",
        sellerName: latestSellerName,
        message: offerMessage.trim() || undefined,
      });

      setOfferSuccess(createdOffer);
      setOfferAmount("");
      setOfferMessage("");
      toast.success("Your offer has been submitted successfully!");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to submit your offer. Please try again.";

      setOfferError(message);
      toast.error(message);
    } finally {
      setIsSubmittingOffer(false);
    }
  };

  // --------------------------------------------------
  // Inquiry handlers
  // --------------------------------------------------

  const handleOpenInquiry = () => {
    if (useDealerAuthStore.getState().currentDealer) {
      toast.error(
        "Please log out of your dealer account before sending an inquiry.",
      );
      return;
    }

    if (!isCustomerAuthenticated() || !currentCustomer) {
      navigate("/customer/login", {
        state: { from: location.pathname },
      });
      return;
    }

    if (!car.dealerId || !dealer || !dealerVerified) {
      toast.error(
        "Inquiry is unavailable because seller verification is not confirmed.",
      );
      return;
    }

    setInquiryError("");
    setInquirySuccess("");
    setShowInquiryForm(true);
  };

  const handleCloseInquiry = () => {
    if (inquirySubmittingRef.current) return;

    setShowInquiryForm(false);
    setInquiryError("");
    setInquirySuccess("");
    setInquirySubject("");
    setInquiryMessage("");
  };

  const handleSubmitInquiry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (inquirySubmittingRef.current) return;

    if (useDealerAuthStore.getState().currentDealer) {
      const errorMessage =
        "Please log out of your dealer account before submitting an inquiry.";

      setInquiryError(errorMessage);
      toast.error(errorMessage);
      return;
    }

    if (!isCustomerAuthenticated() || !currentCustomer) {
      navigate("/customer/login", {
        state: { from: location.pathname },
      });
      return;
    }

    if (!car.dealerId || !dealer || !dealerVerified) {
      setInquiryError(
        "Inquiry is unavailable because seller verification is not confirmed.",
      );
      return;
    }

    const trimmedMessage = inquiryMessage.trim();
    const trimmedSubject = inquirySubject.trim();

    if (!trimmedMessage) {
      setInquiryError("Please enter your inquiry message.");
      return;
    }

    if (trimmedMessage.length > 3000) {
      setInquiryError("Message cannot exceed 3000 characters.");
      return;
    }

    if (trimmedSubject.length > 150) {
      setInquiryError("Subject cannot exceed 150 characters.");
      return;
    }

    inquirySubmittingRef.current = true;
    setIsSubmittingInquiry(true);
    setInquiryError("");

    try {
      if (useDealerAuthStore.getState().currentDealer) {
        const errorMessage =
          "Dealer accounts cannot submit customer inquiries.";

        setInquiryError(errorMessage);
        toast.error(errorMessage);
        return;
      }

      const latestCustomerState = useCustomerAuthStore.getState();
      const latestCustomer = latestCustomerState.currentCustomer;

      if (
        !latestCustomer ||
        !latestCustomerState.isAuthenticated() ||
        latestCustomer.id !== currentCustomer.id
      ) {
        const errorMessage =
          "Your customer session is no longer active. Please log in again.";

        setInquiryError(errorMessage);
        toast.error(errorMessage);
        return;
      }

      const latestInventory = useNewCarStore.getState();

      const latestRegisteredDealers = useDealerAuthStore.getState()
        .dealers as unknown as DealerLookupRecord[];

      const latestCarResolution = resolveCar(
        slug,
        latestInventory.cars,
        latestInventory.deletedCars,
        latestRegisteredDealers,
      );

      const latestCar = latestCarResolution?.car;

      if (
        !latestCar ||
        latestCar.id !== car.id ||
        latestCar.dealerId !== car.dealerId
      ) {
        setInquiryError(
          "This vehicle is no longer available. Please refresh the page.",
        );
        toast.error("Vehicle information has changed.");
        return;
      }

      const latestDealerResolution = resolveDealer(
        latestCar.dealerId,
        latestRegisteredDealers,
        demoDealers as unknown as DealerLookupRecord[],
        latestCarResolution.isDealerInventory,
      );

      if (!latestDealerResolution.dealer) {
        setInquiryError("Seller information is currently unavailable.");
        toast.error("Seller information is unavailable.");
        return;
      }

      const latestDealerVerified = latestDealerResolution.isRegistered
        ? isRegisteredDealerApproved(latestDealerResolution.dealer)
        : latestDealerResolution.dealer.verified === true;

      if (!latestDealerVerified) {
        setInquiryError(
          "This seller is not verified and cannot receive inquiries.",
        );
        toast.error("Seller verification is required.");
        return;
      }

      if (!Number.isFinite(latestCar.price) || latestCar.price < 0) {
        setInquiryError("Vehicle price information is invalid.");
        toast.error("Vehicle information is invalid.");
        return;
      }

      const latestDealerName =
        latestDealerResolution.dealer.businessName ||
        latestDealerResolution.dealer.name ||
        latestCar.dealerName ||
        "Car Dealer";

      const now = new Date().toISOString();
      const referenceNumber = createInquiryReference();

      const inquiry = {
        id: createInquiryId(),
        referenceNumber,
        carId: latestCar.id,
        carSlug: latestCar.slug,
        carTitle: latestCar.title,
        carImage: latestCar.images?.[0],
        carPrice: latestCar.price,
        customerId: latestCustomer.id,
        customerName: latestCustomer.fullName,
        customerEmail: latestCustomer.email,
        customerPhone: latestCustomer.phone,
        dealerId: latestCar.dealerId,
        dealerName: latestDealerName,
        subject: trimmedSubject || undefined,
        message: trimmedMessage,
        status: "new" as const,
        createdAt: now,
        updatedAt: now,
      };

      const success = addInquiry(inquiry);

      if (!success) {
        const errorMessage = "Unable to submit your inquiry. Please try again.";

        setInquiryError(errorMessage);
        toast.error(errorMessage);
        return;
      }

      toast.success("Inquiry submitted successfully!");

      setInquirySuccess(referenceNumber);
      setInquirySubject("");
      setInquiryMessage("");
      setInquiryError("");
    } catch (error) {
      console.error("Inquiry submission failed:", error);

      const errorMessage =
        "Something went wrong while submitting your inquiry.";

      setInquiryError(errorMessage);
      toast.error(errorMessage);
    } finally {
      inquirySubmittingRef.current = false;
      setIsSubmittingInquiry(false);
    }
  };

  // --------------------------------------------------
  // Technical specifications
  // --------------------------------------------------

  const specifications = [
    { label: "Brand", value: car.brand, icon: CarFront },
    { label: "Model", value: car.model, icon: CarFront },
    {
      label: "Manufacturing Year",
      value: car.manufacturingYear,
      icon: CalendarDays,
    },
    {
      label: "Model Year",
      value: car.modelYear,
      icon: CalendarDays,
    },
    { label: "Fuel Type", value: car.fuel, icon: Fuel },
    {
      label: "Transmission",
      value: car.transmission,
      icon: Settings2,
    },
    {
      label: "Engine Capacity",
      value: formatEngineCC(Number(car.engineCC)),
      icon: Gauge,
    },
    { label: "Body Type", value: car.bodyType, icon: CarFront },
    {
      label: "Exterior Color",
      value: car.exteriorColor,
      icon: Palette,
    },
    {
      label: "Interior Color",
      value: car.interiorColor,
      icon: Palette,
    },
    {
      label: "Available Stock",
      value: `${availableStock} Units`,
      icon: Warehouse,
    },
    {
      label: "Warranty",
      value: car.warranty || "Not specified",
      icon: ShieldCheck,
    },
  ];

  // --------------------------------------------------
  // Description
  // --------------------------------------------------

  const fullDescription = car.description || "";

  const description =
    fullDescription.length > 240 && !showFullDescription
      ? `${fullDescription.slice(0, 240)}...`
      : fullDescription;

  const features = car.features || [];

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

          <Link
            to="/new-cars"
            className="transition hover:text-[var(--accent)]"
          >
            New Cars
          </Link>

          <span>/</span>
          <span className="font-medium text-[var(--text)]">{car.title}</span>
        </div>

        {/* Back Button */}
        <Link
          to="/new-cars"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--accent)]"
        >
          <ArrowLeft size={17} />
          Back to New Cars
        </Link>

        {/* Header */}
        <div className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-bold text-[var(--accent)]">
                BRAND NEW
              </span>

              {dealerVerified && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--text)]">
                  <BadgeCheck size={14} className="text-[var(--accent)]" />
                  Verified Business
                </span>
              )}

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${availabilityClass}`}
              >
                {availabilityLabel}
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
              {car.title}
            </h1>

            <p className="mt-2 text-[var(--muted)]">
              {car.variant} · {car.modelYear}
            </p>

            <div className="mt-3 flex items-center gap-2 text-sm text-[var(--muted)]">
              <MapPin size={16} />
              {carLocation}
            </div>
          </div>

          <div className="lg:text-right">
            <p className="text-sm text-[var(--muted)]">Starting Price</p>

            <p className="mt-1 text-3xl font-bold text-[var(--accent)]">
              {formatPrice(car.price)}
            </p>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Price may vary by variant and availability
            </p>
          </div>
        </div>

        {/* Image Gallery */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <CarImageGallery images={car.images || []} title={car.title} />
        </section>

        {/* Main Content */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_350px]">
          {/* Left Content */}
          <div className="min-w-0 space-y-8">
            {/* Overview */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Vehicle Overview
              </h2>

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  { label: "Fuel Type", value: car.fuel, icon: Fuel },
                  {
                    label: "Transmission",
                    value: car.transmission,
                    icon: Settings2,
                  },
                  {
                    label: "Engine",
                    value: formatEngineCC(Number(car.engineCC)),
                    icon: Gauge,
                  },
                  {
                    label: "Model Year",
                    value: car.modelYear,
                    icon: CalendarDays,
                  },
                  {
                    label: "Body Type",
                    value: car.bodyType,
                    icon: CarFront,
                  },
                  {
                    label: "Stock",
                    value: `${availableStock} Units`,
                    icon: Warehouse,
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

            {/* Vehicle Inspection Information */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
                  <ClipboardCheck size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-[var(--text)]">
                    Vehicle Inspection
                  </h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Inspection information provided by the seller.
                  </p>
                </div>
              </div>

              {inspection ? (
                <div className="mt-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm font-medium text-[var(--muted)]">
                      Inspection Status
                    </span>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getInspectionStatusClass(inspection.status)}`}
                    >
                      {formatInspectionStatus(inspection.status)}
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                      <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                        <CalendarDays size={16} />
                        Inspection Date
                      </div>

                      <p className="mt-2 font-semibold text-[var(--text)]">
                        {formatInspectionDate(inspection.inspectedAt)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                      <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                        <ShieldCheck size={16} />
                        Inspector
                      </div>

                      <p className="mt-2 font-semibold text-[var(--text)]">
                        {inspection.inspectorName || "Not Provided"}
                      </p>
                    </div>
                  </div>

                  {inspection.note && (
                    <div className="rounded-xl border border-[var(--border)] p-4">
                      <p className="text-sm font-semibold text-[var(--text)]">
                        Inspection Note
                      </p>

                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[var(--muted)]">
                        {inspection.note}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-6 flex items-start gap-3 rounded-xl bg-[var(--surface-secondary)] p-4">
                  <AlertCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-[var(--muted)]"
                  />

                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">
                      Inspection Information Not Provided
                    </p>

                    <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                      The seller has not provided vehicle inspection information
                      for this listing.
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Vehicle Document Status */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
                  <FileCheck2 size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-[var(--text)]">
                    Document Status
                  </h2>

                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Document availability information provided by the seller.
                  </p>
                </div>
              </div>

              {car.documents ? (
                <div className="mt-6 space-y-3">
                  {documentItems.map((document) => (
                    <div
                      key={document.label}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] p-4"
                    >
                      <div className="flex items-center gap-3">
                        <FileCheck2
                          size={18}
                          className="shrink-0 text-[var(--accent)]"
                        />

                        <span className="text-sm font-medium text-[var(--text)]">
                          {document.label}
                        </span>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getDocumentStatusClass(document.status)}`}
                      >
                        {formatDocumentStatus(document.status)}
                      </span>
                    </div>
                  ))}
                  {otherDocuments.map((document, index) => (
                    <div
                      key={`${document}-${index}`}
                      className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4"
                    >
                      <FileCheck2
                        size={18}
                        className="shrink-0 text-[var(--accent)]"
                      />

                      <span className="text-sm font-medium text-[var(--text)]">
                        {document}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-6 flex items-start gap-3 rounded-xl bg-[var(--surface-secondary)] p-4">
                  <AlertCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-[var(--muted)]"
                  />

                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">
                      Document Information Not Provided
                    </p>

                    <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                      The seller has not provided document availability
                      information for this vehicle.
                    </p>
                  </div>
                </div>
              )}

              <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
                Document statuses are seller-provided information. Always verify
                original documents before completing a purchase.
              </p>
            </section>

            {/* Car Inspection Checklist */}
            <section>
              <CarInspectionChecklist carType="new" />
            </section>

            {/* EMI Calculator */}
            <section>
              <EMICalculator carPrice={car.price} />
            </section>

            {/* Total Cost Estimator */}
            <section>
              <TotalCostEstimator carPrice={car.price} />
            </section>

            {/* Specifications */}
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

            {/* Features */}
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
                      <BadgeCheck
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

            {/* Description */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                About This Car
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[var(--muted)]">
                {description || "No description available."}
              </p>

              {fullDescription.length > 240 && (
                <button
                  type="button"
                  onClick={() => setShowFullDescription((value) => !value)}
                  className="mt-3 text-sm font-semibold text-[var(--accent)]"
                >
                  {showFullDescription ? "Show Less" : "Read More"}
                </button>
              )}
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {/* Price and Booking Card */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <p className="text-sm text-[var(--muted)]">Vehicle Price</p>

              <p className="mt-2 text-3xl font-bold text-[var(--accent)]">
                {formatPrice(car.price)}
              </p>

              <div className="my-5 h-px bg-[var(--border)]" />

              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Seller</span>

                  <span className="text-right font-medium text-[var(--text)]">
                    {dealerName}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Location</span>

                  <span className="text-right font-medium text-[var(--text)]">
                    {carLocation}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Availability</span>

                  <span
                    className={`font-semibold ${availabilityClass.split(" ").at(-1)}`}
                  >
                    {availabilityLabel}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-[var(--muted)]">Available Stock</span>

                  <span className="font-semibold text-[var(--text)]">
                    {availableStock} Units
                  </span>
                </div>
              </div>

              {isAvailable ? (
                <Link
                  to={`/new-cars/${car.slug}/book`}
                  className="mt-6 flex w-full items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  Book This Car
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-6 w-full cursor-not-allowed rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] opacity-50"
                >
                  Currently Unavailable
                </button>
              )}

              {isAvailable ? (
                <Link
                  to={`/new-cars/${car.slug}/test-drive`}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent)] transition hover:bg-[var(--accent)]/10"
                >
                  <CalendarDays size={18} />
                  Book a Test Drive
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-3 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3.5 font-bold text-[var(--muted)] opacity-50"
                >
                  <CalendarDays size={18} />
                  Test Drive Unavailable
                </button>
              )}

              {car.negotiable === true && (
                <button
                  type="button"
                  onClick={handleOpenOffer}
                  disabled={!canMakeOffer}
                  title={
                    isOwnListing
                      ? "You cannot make an offer on your own listing."
                      : !isDealerInventory
                        ? "Offers are available for active dealer listings."
                        : Boolean(currentDealer)
                          ? "Dealer accounts cannot make customer offers."
                          : !isAvailable
                            ? "Offers require an available vehicle and verified dealer."
                            : undefined
                  }
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent)] transition hover:bg-[var(--accent)]/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ArrowUpRight size={18} />
                  {isOwnListing
                    ? "Your Own Listing"
                    : !isDealerInventory
                      ? "Offer Unavailable"
                      : Boolean(currentDealer)
                        ? "Customer Account Required"
                        : !isAvailable
                          ? "Offer Unavailable"
                          : "Make an Offer"}
                </button>
              )}

              <button
                type="button"
                onClick={handleOpenInquiry}
                disabled={
                  !car.dealerId ||
                  !dealer ||
                  !dealerVerified ||
                  Boolean(currentDealer)
                }
                title={
                  !dealerVerified
                    ? "Inquiry requires a verified seller."
                    : Boolean(currentDealer)
                      ? "Dealer accounts cannot send customer inquiries."
                      : undefined
                }
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent)] transition hover:bg-[var(--accent)]/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <MessageCircle size={18} />
                {!dealerVerified
                  ? "Seller Verification Required"
                  : Boolean(currentDealer)
                    ? "Customer Account Required"
                    : "Send Inquiry"}
              </button>

              <p className="mt-3 text-center text-xs leading-5 text-[var(--muted)]">
                Demo booking only. No actual reservation or payment is
                processed.
              </p>
            </div>

            {/* Dealer / Showroom Information */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="text-[var(--accent)]" />

                <h3 className="font-bold text-[var(--text)]">
                  {businessLabel}
                </h3>
              </div>

              {/* Business Identity */}
              <div className="mt-5 flex items-center gap-3">
                {dealerLogo ? (
                  <img
                    src={dealerLogo}
                    alt={`${dealerName} logo`}
                    className="h-14 w-14 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] object-contain p-1"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-lg font-bold text-[var(--accent)]">
                    {dealerInitials || "D"}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="break-words font-bold text-[var(--text)]">
                    {dealerName}
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {dealerType}
                  </p>
                </div>
              </div>

              {/* Verification */}
              {dealerVerified ? (
                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-500">
                  <BadgeCheck size={15} />
                  Verified {dealerType}
                </div>
              ) : (
                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-500">
                  <ShieldCheck size={15} />
                  Verification not confirmed
                </div>
              )}

              {/* Dealer / Showroom Profile */}
              {dealer && dealerProfilePath && (
                <Link
                  to={dealerProfilePath}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  View Business Profile
                  <ArrowUpRight size={16} />
                </Link>
              )}

              {/* Business Address */}
              <div className="mt-5 flex items-start gap-3 text-sm text-[var(--muted)]">
                <MapPin
                  size={17}
                  className="mt-0.5 shrink-0 text-[var(--accent)]"
                />

                <span>{dealerAddress}</span>
              </div>

              {/* Contact Actions — Respect Dealer Privacy */}
              {visibleDealerPhone || dealerWhatsApp ? (
                <div className="mt-4 flex flex-col gap-2">
                  {visibleDealerPhone && (
                    <a
                      href={`tel:+${visibleDealerPhone}`}
                      className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <Phone size={16} />
                      Call {dealerType}
                    </a>
                  )}

                  {dealerWhatsApp && (
                    <a
                      href={dealerWhatsApp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <MessageCircle size={16} />
                      WhatsApp
                      <ArrowUpRight size={16} />
                    </a>
                  )}
                </div>
              ) : (
                <div className="mt-4 rounded-xl bg-[var(--surface-secondary)] px-4 py-3 text-center text-xs leading-5 text-[var(--muted)]">
                  {!dealerVerified
                    ? "Direct contact is unavailable until seller verification is confirmed."
                    : !dealerContactPrivacy.showPhone &&
                        !dealerContactPrivacy.showWhatsApp
                      ? "This business has disabled direct contact."
                      : "Valid contact number is currently unavailable."}
                </div>
              )}

              {/* Report Actions */}
              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleOpenReport("listing")}
                  disabled={Boolean(currentDealer)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3 py-3 text-sm font-semibold text-[var(--muted)] transition hover:border-red-500/50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Flag size={16} />
                  Report Listing
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenReport("seller")}
                  disabled={!car.dealerId || Boolean(currentDealer)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3 py-3 text-sm font-semibold text-[var(--muted)] transition hover:border-red-500/50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Flag size={16} />
                  Report Seller
                </button>
              </div>

              <p className="mt-3 text-center text-xs leading-5 text-[var(--muted)]">
                Contact options are displayed according to the business privacy
                preferences.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Report Listing / Seller Modal */}
      {isReportModalOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseReport();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
            className="relative my-auto w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <Flag size={22} />
                </div>

                <h2
                  id="report-modal-title"
                  className="text-xl font-bold text-[var(--text)]"
                >
                  Report {reportTargetType === "listing" ? "Listing" : "Seller"}
                </h2>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  Help us keep the AutoNest marketplace safe.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseReport}
                disabled={isSubmittingReport}
                aria-label="Close report form"
                className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
              <p className="text-xs text-[var(--muted)]">Reporting</p>

              <p className="mt-1 font-semibold text-[var(--text)]">
                {reportTargetType === "listing" ? car.title : dealerName}
              </p>
            </div>

            <form onSubmit={handleSubmitReport} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="report-reason"
                  className="mb-2 block text-sm font-semibold text-[var(--text)]"
                >
                  Report Reason <span className="text-red-500">*</span>
                </label>

                <select
                  id="report-reason"
                  required
                  value={reportReason}
                  onChange={(event) =>
                    setReportReason(event.target.value as ReportReason | "")
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                >
                  <option value="">Select a reason</option>

                  {reportReasons
                    .filter((reason) =>
                      reason.targets.includes(reportTargetType),
                    )
                    .map((reason) => (
                      <option key={reason.value} value={reason.value}>
                        {reason.label}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="report-description"
                  className="mb-2 block text-sm font-semibold text-[var(--text)]"
                >
                  Additional Details <span className="text-red-500">*</span>
                </label>

                <textarea
                  id="report-description"
                  rows={5}
                  required
                  maxLength={2000}
                  value={reportDescription}
                  onChange={(event) => setReportDescription(event.target.value)}
                  placeholder="Explain why you are reporting this listing or seller..."
                  className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm leading-6 text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />

                <p className="mt-1 text-right text-xs text-[var(--muted)]">
                  {reportDescription.length}/2000
                </p>
              </div>

              {reportError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500"
                >
                  {reportError}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleCloseReport}
                  disabled={isSubmittingReport}
                  className="flex-1 rounded-xl border border-[var(--border)] px-5 py-3 font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    !reportReason ||
                    !reportDescription.trim() ||
                    isSubmittingReport
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Flag size={17} />
                  {isSubmittingReport ? "Submitting..." : "Submit Report"}
                </button>
              </div>

              <p className="text-center text-xs leading-5 text-[var(--muted)]">
                Reports are stored for review. Please provide accurate
                information.
              </p>
            </form>
          </div>
        </div>
      )}

      {/* Make an Offer Modal */}
      {isOfferModalOpen && (
        <div
          className="fixed inset-0 z-[105] flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseOffer();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="offer-modal-title"
            className="relative my-auto w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
                  {offerSuccess ? (
                    <CheckCircle2 size={22} />
                  ) : (
                    <ArrowUpRight size={22} />
                  )}
                </div>

                <h2
                  id="offer-modal-title"
                  className="text-xl font-bold text-[var(--text)]"
                >
                  {offerSuccess ? "Offer Submitted" : "Make an Offer"}
                </h2>

                <p className="mt-1 text-sm text-[var(--muted)]">
                  {offerSuccess
                    ? "Your offer has been saved to your customer account."
                    : "Submit your proposed price directly through AutoNest."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseOffer}
                disabled={isSubmittingOffer}
                aria-label="Close offer form"
                className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
              {car.images?.[0] ? (
                <img
                  src={car.images[0]}
                  alt={car.title}
                  className="h-16 w-20 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg bg-[var(--surface)]">
                  <CarFront size={25} className="text-[var(--muted)]" />
                </div>
              )}

              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-bold text-[var(--text)]">
                  {car.title}
                </p>

                <p className="mt-1 text-sm font-semibold text-[var(--accent)]">
                  Asking Price: {formatPrice(car.price)}
                </p>

                <p className="mt-1 truncate text-xs text-[var(--muted)]">
                  Seller: {dealerName}
                </p>
              </div>
            </div>

            {offerSuccess ? (
              <div className="py-7 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                  <CheckCircle2 size={34} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-[var(--text)]">
                  Your Offer Has Been Submitted!
                </h3>

                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  The offer is now saved in My Offers. You can track the
                  seller's response from your customer account.
                </p>

                <div className="mt-5 space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4 text-left">
                  <div>
                    <p className="text-xs text-[var(--muted)]">
                      Offer Reference
                    </p>
                    <p className="mt-1 font-bold tracking-wider text-[var(--accent)]">
                      {offerSuccess.reference}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-[var(--muted)]">Your Offer</span>
                    <span className="font-bold text-[var(--text)]">
                      {formatPrice(offerSuccess.offeredPrice)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-[var(--muted)]">Asking Price</span>
                    <span className="font-semibold text-[var(--text)]">
                      {formatPrice(offerSuccess.askingPrice)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-[var(--muted)]">Status</span>
                    <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-500">
                      Pending Seller Response
                    </span>
                  </div>
                </div>

                <Link
                  to="/account?tab=offers"
                  onClick={handleCloseOffer}
                  className="mt-6 flex w-full items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  View My Offers
                </Link>

                <button
                  type="button"
                  onClick={handleCloseOffer}
                  className="mt-3 w-full rounded-xl border border-[var(--border)] px-5 py-3 font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitOffer} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="offer-amount"
                    className="mb-2 block text-sm font-semibold text-[var(--text)]"
                  >
                    Your Offer Amount (BDT)
                    <span className="ml-1 text-red-500">*</span>
                  </label>

                  <input
                    id="offer-amount"
                    type="number"
                    min="1"
                    max={Math.max(0, car.price - 1)}
                    step="1"
                    required
                    value={offerAmount}
                    onChange={(event) => {
                      setOfferAmount(event.target.value);
                      setOfferError("");
                    }}
                    placeholder="Enter your offer amount"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
                  />

                  <p className="mt-2 text-xs text-[var(--muted)]">
                    Your offer must be lower than the current asking price of{" "}
                    {formatPrice(car.price)}.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="offer-message"
                    className="mb-2 block text-sm font-semibold text-[var(--text)]"
                  >
                    Message to Seller{" "}
                    <span className="font-normal text-[var(--muted)]">
                      (Optional)
                    </span>
                  </label>

                  <textarea
                    id="offer-message"
                    rows={4}
                    maxLength={1000}
                    value={offerMessage}
                    onChange={(event) => setOfferMessage(event.target.value)}
                    placeholder="Add a message or details about your offer..."
                    className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm leading-6 text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
                  />
                  <p className="mt-1 text-right text-xs text-[var(--muted)]">
                    {offerMessage.length}/1000
                  </p>
                </div>

                {offerError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500"
                  >
                    {offerError}
                  </div>
                )}

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCloseOffer}
                    disabled={isSubmittingOffer}
                    className="flex-1 rounded-xl border border-[var(--border)] px-5 py-3 font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      !offerAmount ||
                      !Number.isSafeInteger(Number(offerAmount)) ||
                      Number(offerAmount) <= 0 ||
                      isSubmittingOffer
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-bold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send size={17} />
                    {isSubmittingOffer ? "Submitting..." : "Submit Offer"}
                  </button>
                </div>

                <p className="text-center text-xs leading-5 text-[var(--muted)]">
                  Your offer will be stored in AutoNest and remain pending until
                  the seller responds. Offers expire after seven days.
                </p>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Send Inquiry Modal */}
      {showInquiryForm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseInquiry();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="inquiry-modal-title"
            aria-describedby="inquiry-modal-description"
            className="relative my-auto w-full max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl sm:p-7"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
                  <MessageCircle size={22} />
                </div>

                <h2
                  id="inquiry-modal-title"
                  className="text-xl font-bold text-[var(--text)]"
                >
                  Send an Inquiry
                </h2>

                <p
                  id="inquiry-modal-description"
                  className="mt-1 text-sm text-[var(--muted)]"
                >
                  Contact the seller about this vehicle.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseInquiry}
                disabled={isSubmittingInquiry}
                aria-label="Close inquiry form"
                className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-[var(--surface-secondary)] hover:text-[var(--text)] disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            {/* Car Summary */}
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-3">
              {car.images?.[0] ? (
                <img
                  src={car.images[0]}
                  alt={car.title}
                  className="h-16 w-20 shrink-0 rounded-lg object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg bg-[var(--surface)]">
                  <CarFront size={25} className="text-[var(--muted)]" />
                </div>
              )}

              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-bold text-[var(--text)]">
                  {car.title}
                </p>

                <p className="mt-1 text-sm font-semibold text-[var(--accent)]">
                  {formatPrice(car.price)}
                </p>

                <p className="mt-1 truncate text-xs text-[var(--muted)]">
                  Seller: {dealerName}
                </p>
              </div>
            </div>

            {/* Success State */}
            {inquirySuccess ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                  <CheckCircle2 size={34} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-[var(--text)]">
                  Inquiry Submitted!
                </h3>

                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  Your inquiry has been submitted successfully. The seller can
                  now review your message.
                </p>

                <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
                  <p className="text-xs text-[var(--muted)]">
                    Inquiry Reference
                  </p>

                  <p className="mt-1 font-bold tracking-wider text-[var(--accent)]">
                    {inquirySuccess}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCloseInquiry}
                  className="mt-6 w-full rounded-xl bg-[var(--accent)] px-5 py-3 font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitInquiry} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="inquiry-customer-name"
                    className="mb-2 block text-sm font-semibold text-[var(--text)]"
                  >
                    Your Name
                  </label>

                  <input
                    id="inquiry-customer-name"
                    type="text"
                    value={currentCustomer?.fullName || ""}
                    disabled
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--muted)] outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-customer-email"
                    className="mb-2 block text-sm font-semibold text-[var(--text)]"
                  >
                    Email Address
                  </label>

                  <input
                    id="inquiry-customer-email"
                    type="email"
                    value={currentCustomer?.email || ""}
                    disabled
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--muted)] outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inquiry-subject"
                    className="mb-2 block text-sm font-semibold text-[var(--text)]"
                  >
                    Subject
                    <span className="ml-1 font-normal text-[var(--muted)]">
                      (Optional)
                    </span>
                  </label>

                  <input
                    id="inquiry-subject"
                    type="text"
                    maxLength={150}
                    value={inquirySubject}
                    onChange={(event) => setInquirySubject(event.target.value)}
                    placeholder="e.g. Vehicle availability and price"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
                  />

                  <p className="mt-1 text-right text-xs text-[var(--muted)]">
                    {inquirySubject.length}/150
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-message"
                    className="mb-2 block text-sm font-semibold text-[var(--text)]"
                  >
                    Your Message <span className="text-red-500">*</span>
                  </label>

                  <textarea
                    id="inquiry-message"
                    rows={5}
                    maxLength={3000}
                    required
                    value={inquiryMessage}
                    onChange={(event) => setInquiryMessage(event.target.value)}
                    placeholder="Write your questions about this vehicle..."
                    className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm leading-6 text-[var(--text)] outline-none transition focus:border-[var(--accent)]"
                  />

                  <p className="mt-1 text-right text-xs text-[var(--muted)]">
                    {inquiryMessage.length}/3000
                  </p>
                </div>

                {inquiryError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500"
                  >
                    {inquiryError}
                  </div>
                )}

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCloseInquiry}
                    disabled={isSubmittingInquiry}
                    className="flex-1 rounded-xl border border-[var(--border)] px-5 py-3 font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      !inquiryMessage.trim() ||
                      !car.dealerId ||
                      !dealer ||
                      !dealerVerified ||
                      isSubmittingInquiry ||
                      Boolean(currentDealer)
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-bold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send size={17} />
                    {isSubmittingInquiry ? "Submitting..." : "Submit Inquiry"}
                  </button>
                </div>

                <p className="text-center text-xs leading-5 text-[var(--muted)]">
                  By submitting this inquiry, you agree to share your registered
                  name, email address, and phone number with the seller so they
                  can respond to your inquiry.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
