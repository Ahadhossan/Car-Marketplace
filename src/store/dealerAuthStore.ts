import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type DealerRegistrationCategory =
  | "authorized-dealer"
  | "registered-showroom";

export type DealerRegistrationStatus = "pending" | "approved" | "rejected";
export type DealerAccountStatus = "active" | "inactive";

export interface ContactPrivacySettings {
  showPhone: boolean;
  showWhatsApp: boolean;
}

export interface DealerBusinessHours {
  days: string;
  hours: string;
}

export interface DealerSocialLinks {
  facebook?: string;
  instagram?: string;
  youtube?: string;
}

export const DEFAULT_CONTACT_PRIVACY: ContactPrivacySettings = {
  showPhone: true,
  showWhatsApp: true,
};

export interface DealerRegistrationData {
  category: DealerRegistrationCategory;
  businessName: string;
  address: string;
  phone: string;
  email: string;
  licenseNumber: string;
  contactPerson: string;
  description: string;
  specialties: string[];
  district?: string;
  city?: string;
  area?: string;
  businessHours?: DealerBusinessHours;
  website?: string;
  socialLinks?: DealerSocialLinks;
  logo?: string;
  coverImage?: string;
  showroomPhotos?: string[];
  businessDocuments?: string[];
  authorizationDocuments?: string[];
}

export interface Dealer {
  id: string;
  slug: string;
  businessName: string;
  email: string;
  phone: string;
  password: string;
  address: string;
  createdAt: string;

  district?: string;
  city?: string;
  area?: string;
  businessHours?: DealerBusinessHours;

  website?: string;
  socialLinks?: DealerSocialLinks;

  accountStatus?: DealerAccountStatus;

  mustChangePassword?: boolean;
  passwordResetAt?: string | null;
  passwordChangedAt?: string | null;

  registrationCategory?: DealerRegistrationCategory;
  registrationStatus?: DealerRegistrationStatus;
  registrationCompletedAt?: string;
  rejectionReason?: string;

  licenseNumber?: string;
  contactPerson?: string;
  description?: string;
  specialties?: string[];

  logo?: string;
  coverImage?: string;

  showroomPhotos?: string[];
  businessDocuments?: string[];
  authorizationDocuments?: string[];

  contactPrivacy?: ContactPrivacySettings;
}

export type LoggedInDealer = Omit<Dealer, "password">;

export interface DealerRegisterData {
  businessName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  address: string;
}

export interface DealerLoginData {
  email: string;
  password: string;
}

interface DealerActionResponse {
  success: boolean;
  message: string;
}

type DealerProfileUpdateData = Partial<
  Pick<
    Dealer,
    | "businessName"
    | "phone"
    | "address"
    | "district"
    | "city"
    | "area"
    | "businessHours"
    | "website"
    | "socialLinks"
    | "contactPerson"
    | "description"
    | "logo"
    | "coverImage"
    | "specialties"
  >
> & {
  contactPrivacy?: Partial<ContactPrivacySettings>;
  businessHours?: Partial<DealerBusinessHours>;
  socialLinks?: Partial<DealerSocialLinks>;
};

interface DealerAuthState {
  dealers: Dealer[];
  currentDealer: LoggedInDealer | null;

  registerDealer: (data: DealerRegisterData) => DealerActionResponse;
  loginDealer: (data: DealerLoginData) => DealerActionResponse;
  completeDealerRegistration: (
    data: DealerRegistrationData,
  ) => DealerActionResponse;
  updateDealerProfile: (data: DealerProfileUpdateData) => DealerActionResponse;

  approveDealer: (dealerId: string) => DealerActionResponse;
  rejectDealer: (dealerId: string, reason?: string) => DealerActionResponse;

  setDealerAccountStatus: (
    dealerId: string,
    status: DealerAccountStatus,
  ) => DealerActionResponse;

  resetDealerPasswordByAdmin: (
    dealerId: string,
    temporaryPassword: string,
  ) => DealerActionResponse;

  changeDealerPassword: (data: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => DealerActionResponse;

  getDealerById: (dealerId: string) => LoggedInDealer | undefined;
  getDealerBySlug: (slug: string) => LoggedInDealer | undefined;
  logoutDealer: () => void;
}

interface PersistedDealerAuthState {
  dealers?: Dealer[];
  currentDealer?: LoggedInDealer | null;
}

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const normalizeEmail = (email: string): string => email.trim().toLowerCase();

const normalizeSlug = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

const createDealerSlug = (businessName: string, dealerId: string): string => {
  const businessSlug = normalizeSlug(businessName) || "dealer";
  const idSlug = normalizeSlug(dealerId);
  return `${businessSlug}-${idSlug}`;
};

const createUniqueDealerId = (dealers: Dealer[]): string => {
  const existingIds = new Set(dealers.map((dealer) => dealer.id));

  let id = `dealer-${Date.now()}`;
  let attempt = 0;

  while (existingIds.has(id)) {
    attempt += 1;
    id = `dealer-${Date.now()}-${attempt}`;
  }

  return id;
};

const getDealerWithoutPassword = (dealer: Dealer): LoggedInDealer => {
  const { password: _password, ...safeDealer } = dealer;
  return safeDealer;
};

const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidRegistrationCategory = (
  category: unknown,
): category is DealerRegistrationCategory =>
  category === "authorized-dealer" || category === "registered-showroom";

const isValidAccountStatus = (status: unknown): status is DealerAccountStatus =>
  status === "active" || status === "inactive";

const isValidRegistrationStatus = (
  status: unknown,
): status is DealerRegistrationStatus =>
  status === "pending" || status === "approved" || status === "rejected";

const normalizeStringArray = (items: unknown): string[] => {
  if (!Array.isArray(items)) return [];

  return [
    ...new Set(
      items
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
};

const normalizeOptionalString = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  return value.trim() || undefined;
};

function normalizeWebsiteUrl(value: unknown): string | undefined {
  const normalized = normalizeOptionalString(value);

  if (!normalized) return undefined;

  const withProtocol = /^https?:\/\//i.test(normalized)
    ? normalized
    : `https://${normalized}`;

  try {
    const url = new URL(withProtocol);

    if (!["http:", "https:"].includes(url.protocol)) return undefined;
    if (!url.hostname.includes(".")) return undefined;

    return url.toString().replace(/\/$/, "");
  } catch {
    return undefined;
  }
}

function normalizeSocialLinks(value: unknown): DealerSocialLinks {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  const links = value as Partial<DealerSocialLinks>;

  return {
    facebook: normalizeWebsiteUrl(links.facebook),
    instagram: normalizeWebsiteUrl(links.instagram),
    youtube: normalizeWebsiteUrl(links.youtube),
  };
}

/**
 * Normalize showroom business hours.
 * Older dealer records without business hours remain valid.
 */
export function normalizeBusinessHours(
  value: unknown,
): DealerBusinessHours | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return undefined;
  }

  const hours = value as Partial<DealerBusinessHours>;

  const days = normalizeOptionalString(hours.days);
  const time = normalizeOptionalString(hours.hours);

  if (!days && !time) return undefined;

  return {
    days: days ?? "",
    hours: time ?? "",
  };
}

export function normalizeContactPrivacy(
  value: unknown,
): ContactPrivacySettings {
  if (!value || typeof value !== "object") {
    return { ...DEFAULT_CONTACT_PRIVACY };
  }

  const privacy = value as Partial<ContactPrivacySettings>;

  return {
    showPhone:
      typeof privacy.showPhone === "boolean"
        ? privacy.showPhone
        : DEFAULT_CONTACT_PRIVACY.showPhone,

    showWhatsApp:
      typeof privacy.showWhatsApp === "boolean"
        ? privacy.showWhatsApp
        : DEFAULT_CONTACT_PRIVACY.showWhatsApp,
  };
}

/**
 * Public inventory eligibility.
 *
 * A dealer must have completed registration,
 * admin approval and an active account.
 *
 * Frontend visibility only. Production authorization
 * must be enforced by the backend.
 */
export function isDealerEligibleForPublicListings(
  dealer:
    | Pick<
        Dealer,
        "registrationStatus" | "registrationCompletedAt" | "accountStatus"
      >
    | null
    | undefined,
): boolean {
  if (!dealer) return false;

  return (
    dealer.registrationStatus === "approved" &&
    Boolean(dealer.registrationCompletedAt) &&
    (dealer.accountStatus ?? "active") === "active"
  );
}

/**
 * Normalize a dealer record from localStorage.
 */
function normalizeDealer(value: unknown): Dealer | null {
  if (!value || typeof value !== "object") return null;

  const dealer = value as Partial<Dealer>;

  if (
    typeof dealer.id !== "string" ||
    !dealer.id.trim() ||
    typeof dealer.businessName !== "string" ||
    !dealer.businessName.trim() ||
    typeof dealer.email !== "string" ||
    !isValidEmail(dealer.email) ||
    typeof dealer.phone !== "string" ||
    typeof dealer.password !== "string" ||
    !dealer.password ||
    typeof dealer.address !== "string" ||
    typeof dealer.createdAt !== "string"
  ) {
    return null;
  }

  return {
    ...dealer,

    id: dealer.id.trim(),

    slug:
      normalizeSlug(dealer.slug || "") ||
      createDealerSlug(dealer.businessName, dealer.id),

    businessName: dealer.businessName.trim(),
    email: normalizeEmail(dealer.email),
    phone: dealer.phone.trim(),
    address: dealer.address.trim(),

    district: normalizeOptionalString(dealer.district),
    city: normalizeOptionalString(dealer.city),
    area: normalizeOptionalString(dealer.area),
    businessHours: normalizeBusinessHours(dealer.businessHours),

    website: normalizeWebsiteUrl(dealer.website),
    socialLinks: normalizeSocialLinks(dealer.socialLinks),

    accountStatus: isValidAccountStatus(dealer.accountStatus)
      ? dealer.accountStatus
      : "active",

    mustChangePassword: dealer.mustChangePassword === true,

    passwordResetAt:
      typeof dealer.passwordResetAt === "string"
        ? dealer.passwordResetAt
        : null,

    passwordChangedAt:
      typeof dealer.passwordChangedAt === "string"
        ? dealer.passwordChangedAt
        : null,

    registrationCategory: isValidRegistrationCategory(
      dealer.registrationCategory,
    )
      ? dealer.registrationCategory
      : undefined,

    registrationStatus: isValidRegistrationStatus(dealer.registrationStatus)
      ? dealer.registrationStatus
      : undefined,

    registrationCompletedAt:
      typeof dealer.registrationCompletedAt === "string"
        ? dealer.registrationCompletedAt
        : undefined,

    rejectionReason: normalizeOptionalString(dealer.rejectionReason),
    licenseNumber: normalizeOptionalString(dealer.licenseNumber),
    contactPerson: normalizeOptionalString(dealer.contactPerson),
    description: normalizeOptionalString(dealer.description),

    specialties: normalizeStringArray(dealer.specialties),

    logo: normalizeOptionalString(dealer.logo),
    coverImage: normalizeOptionalString(dealer.coverImage),

    showroomPhotos: normalizeStringArray(dealer.showroomPhotos),
    businessDocuments: normalizeStringArray(dealer.businessDocuments),
    authorizationDocuments: normalizeStringArray(dealer.authorizationDocuments),

    contactPrivacy: normalizeContactPrivacy(dealer.contactPrivacy),
  } as Dealer;
}

/**
 * Validate complete registration information.
 */
function validateRegistrationData(data: DealerRegistrationData): string | null {
  if (!isValidRegistrationCategory(data.category)) {
    return "Please select a valid business category.";
  }

  const requiredFields = [
    data.businessName,
    data.address,
    data.phone,
    data.email,
    data.licenseNumber,
    data.contactPerson,
  ];

  if (
    requiredFields.some((value) => typeof value !== "string" || !value.trim())
  ) {
    return "Please complete all required registration fields.";
  }

  if (!isValidEmail(data.email.trim())) {
    return "Please enter a valid business email address.";
  }

  if (
    !Array.isArray(data.specialties) ||
    !Array.isArray(data.showroomPhotos ?? []) ||
    !Array.isArray(data.businessDocuments ?? []) ||
    !Array.isArray(data.authorizationDocuments ?? [])
  ) {
    return "Invalid registration information.";
  }

  if (
    data.businessHours !== undefined &&
    (!data.businessHours ||
      typeof data.businessHours.days !== "string" ||
      typeof data.businessHours.hours !== "string")
  ) {
    return "Invalid business hours information.";
  }

  if (
    data.website !== undefined &&
    data.website.trim() &&
    !normalizeWebsiteUrl(data.website)
  ) {
    return "Please enter a valid website URL.";
  }

  if (
    data.socialLinks !== undefined &&
    (!data.socialLinks ||
      typeof data.socialLinks !== "object" ||
      Object.values(data.socialLinks).some(
        (value) => value !== undefined && typeof value !== "string",
      ))
  ) {
    return "Invalid social links information.";
  }

  if (
    Object.values(data.socialLinks ?? {}).some(
      (value) => value && !normalizeWebsiteUrl(value),
    )
  ) {
    return "Please enter valid social media URLs.";
  }

  return null;
}

function hasDuplicateEmail(
  dealers: Dealer[],
  email: string,
  excludeDealerId?: string,
): boolean {
  const normalizedEmail = normalizeEmail(email);

  return dealers.some(
    (dealer) =>
      dealer.id !== excludeDealerId &&
      normalizeEmail(dealer.email) === normalizedEmail,
  );
}

function resolveCurrentDealer(
  dealers: Dealer[],
  currentDealer: LoggedInDealer | null | undefined,
): LoggedInDealer | null {
  if (!currentDealer?.id) return null;

  const dealer = dealers.find((item) => item.id === currentDealer.id);

  if (!dealer || (dealer.accountStatus ?? "active") !== "active") {
    return null;
  }

  return getDealerWithoutPassword(dealer);
}

// --------------------------------------------------
// STORE
// --------------------------------------------------

export const useDealerAuthStore = create<DealerAuthState>()(
  persist(
    (set, get) => ({
      dealers: [],
      currentDealer: null,

      // ----------------------------------------------
      // DEALER ACCOUNT REGISTRATION
      // ----------------------------------------------

      registerDealer: (data) => {
        const dealers = get().dealers;

        const businessName = data.businessName.trim();
        const email = normalizeEmail(data.email);
        const phone = data.phone.trim();
        const address = data.address.trim();

        if (!businessName || !email || !phone || !address) {
          return {
            success: false,
            message: "Please complete all required fields.",
          };
        }

        if (!isValidEmail(email)) {
          return {
            success: false,
            message: "Please enter a valid email address.",
          };
        }

        if (hasDuplicateEmail(dealers, email)) {
          return {
            success: false,
            message: "An account with this email already exists.",
          };
        }

        if (typeof data.password !== "string" || data.password.length < 8) {
          return {
            success: false,
            message: "Password must be at least 8 characters.",
          };
        }

        if (data.password !== data.confirmPassword) {
          return {
            success: false,
            message: "Passwords do not match.",
          };
        }

        const id = createUniqueDealerId(dealers);

        const newDealer: Dealer = {
          id,
          slug: createDealerSlug(businessName, id),
          businessName,
          email,
          phone,
          password: data.password,
          address,
          createdAt: new Date().toISOString(),
          accountStatus: "active",
          mustChangePassword: false,
          passwordResetAt: null,
          passwordChangedAt: null,
          contactPrivacy: { ...DEFAULT_CONTACT_PRIVACY },
        };

        set((state) => ({
          dealers: [...state.dealers, newDealer],
        }));

        return {
          success: true,
          message: "Dealer account created successfully.",
        };
      },

      // ----------------------------------------------
      // DEALER LOGIN
      // ----------------------------------------------

      loginDealer: (data) => {
        const email = normalizeEmail(data.email);

        const dealer = get().dealers.find(
          (item) =>
            normalizeEmail(item.email) === email &&
            item.password === data.password,
        );

        if (!dealer) {
          return {
            success: false,
            message: "Invalid dealer email or password.",
          };
        }

        if ((dealer.accountStatus ?? "active") !== "active") {
          return {
            success: false,
            message:
              "Your dealer account is inactive. Please contact AutoNest administration.",
          };
        }

        set({
          currentDealer: getDealerWithoutPassword(dealer),
        });

        return {
          success: true,
          message: dealer.mustChangePassword
            ? "Login successful. Please change your temporary password."
            : "Dealer login successful.",
        };
      },

      // ----------------------------------------------
      // COMPLETE DEALER REGISTRATION
      // ----------------------------------------------

      completeDealerRegistration: (data) => {
        const currentDealer = get().currentDealer;

        if (!currentDealer) {
          return {
            success: false,
            message: "Please login to complete dealer registration.",
          };
        }

        const existingDealer = get().dealers.find(
          (dealer) => dealer.id === currentDealer.id,
        );

        if (!existingDealer) {
          return {
            success: false,
            message: "Dealer account could not be found.",
          };
        }

        if ((existingDealer.accountStatus ?? "active") !== "active") {
          return {
            success: false,
            message: "Your dealer account is inactive.",
          };
        }

        if (existingDealer.registrationStatus === "approved") {
          return {
            success: false,
            message:
              "Your dealer registration is already approved. Please contact administration for profile changes.",
          };
        }

        const validationError = validateRegistrationData(data);

        if (validationError) {
          return {
            success: false,
            message: validationError,
          };
        }

        const businessName = data.businessName.trim();
        const address = data.address.trim();
        const phone = data.phone.trim();
        const email = normalizeEmail(data.email);
        const licenseNumber = data.licenseNumber.trim();
        const contactPerson = data.contactPerson.trim();

        if (hasDuplicateEmail(get().dealers, email, existingDealer.id)) {
          return {
            success: false,
            message: "This email address is already used by another account.",
          };
        }

        const updatedDealer: Dealer = {
          ...existingDealer,

          slug:
            existingDealer.slug ||
            createDealerSlug(businessName, existingDealer.id),

          businessName,
          address,
          phone,
          email,

          district: normalizeOptionalString(data.district),
          city: normalizeOptionalString(data.city),
          area: normalizeOptionalString(data.area),
          businessHours: normalizeBusinessHours(data.businessHours),

          website: normalizeWebsiteUrl(data.website),
          socialLinks: normalizeSocialLinks(data.socialLinks),

          registrationCategory: data.category,
          registrationStatus: "pending",
          registrationCompletedAt: new Date().toISOString(),

          rejectionReason: undefined,

          licenseNumber,
          contactPerson,
          description: data.description.trim(),

          specialties: normalizeStringArray(data.specialties),

          logo: normalizeOptionalString(data.logo),
          coverImage: normalizeOptionalString(data.coverImage),

          showroomPhotos: normalizeStringArray(data.showroomPhotos),
          businessDocuments: normalizeStringArray(data.businessDocuments),
          authorizationDocuments: normalizeStringArray(
            data.authorizationDocuments,
          ),

          contactPrivacy: normalizeContactPrivacy(
            existingDealer.contactPrivacy,
          ),
        };

        set((state) => ({
          dealers: state.dealers.map((dealer) =>
            dealer.id === existingDealer.id ? updatedDealer : dealer,
          ),
          currentDealer: getDealerWithoutPassword(updatedDealer),
        }));

        return {
          success: true,
          message: "Dealer registration submitted successfully.",
        };
      },

      // ----------------------------------------------
      // DEALER: UPDATE PROFILE AND CONTACT PRIVACY
      // ----------------------------------------------

      updateDealerProfile: (data) => {
        const currentDealer = get().currentDealer;

        if (!currentDealer) {
          return {
            success: false,
            message: "Please login to update your dealer profile.",
          };
        }

        const dealer = get().dealers.find(
          (item) => item.id === currentDealer.id,
        );

        if (!dealer) {
          return {
            success: false,
            message: "Dealer account not found.",
          };
        }

        if ((dealer.accountStatus ?? "active") !== "active") {
          set({ currentDealer: null });

          return {
            success: false,
            message: "Your dealer account is inactive.",
          };
        }

        if (data.businessName !== undefined && !data.businessName.trim()) {
          return {
            success: false,
            message: "Business name cannot be empty.",
          };
        }

        if (data.phone !== undefined && !data.phone.trim()) {
          return {
            success: false,
            message: "Phone number cannot be empty.",
          };
        }

        const optionalLocationFields = [data.district, data.city, data.area];

        if (
          optionalLocationFields.some(
            (value) => value !== undefined && typeof value !== "string",
          )
        ) {
          return {
            success: false,
            message: "Invalid showroom location information.",
          };
        }

        if (
          data.businessHours !== undefined &&
          (!data.businessHours ||
            typeof data.businessHours !== "object" ||
            (data.businessHours.days !== undefined &&
              typeof data.businessHours.days !== "string") ||
            (data.businessHours.hours !== undefined &&
              typeof data.businessHours.hours !== "string"))
        ) {
          return {
            success: false,
            message: "Invalid business hours information.",
          };
        }

        if (
          data.website !== undefined &&
          data.website.trim() &&
          !normalizeWebsiteUrl(data.website)
        ) {
          return {
            success: false,
            message: "Please enter a valid website URL.",
          };
        }

        if (
          data.socialLinks !== undefined &&
          (!data.socialLinks ||
            typeof data.socialLinks !== "object" ||
            Array.isArray(data.socialLinks) ||
            Object.values(data.socialLinks).some(
              (value) => value !== undefined && typeof value !== "string",
            ))
        ) {
          return {
            success: false,
            message: "Invalid social links information.",
          };
        }

        if (
          Object.values(data.socialLinks ?? {}).some(
            (value) => value && !normalizeWebsiteUrl(value),
          )
        ) {
          return {
            success: false,
            message: "Please enter valid social media URLs.",
          };
        }

        if (
          data.contactPrivacy !== undefined &&
          (typeof data.contactPrivacy !== "object" ||
            data.contactPrivacy === null ||
            (data.contactPrivacy.showPhone !== undefined &&
              typeof data.contactPrivacy.showPhone !== "boolean") ||
            (data.contactPrivacy.showWhatsApp !== undefined &&
              typeof data.contactPrivacy.showWhatsApp !== "boolean"))
        ) {
          return {
            success: false,
            message: "Invalid contact privacy settings.",
          };
        }

        const updatedBusinessHours =
          data.businessHours !== undefined
            ? normalizeBusinessHours({
                ...dealer.businessHours,
                ...data.businessHours,
              })
            : dealer.businessHours;

        const updatedDealer: Dealer = {
          ...dealer,
          ...data,

          businessName:
            data.businessName !== undefined
              ? data.businessName.trim()
              : dealer.businessName,

          phone: data.phone !== undefined ? data.phone.trim() : dealer.phone,

          address:
            data.address !== undefined ? data.address.trim() : dealer.address,

          district:
            data.district !== undefined
              ? normalizeOptionalString(data.district)
              : dealer.district,

          city:
            data.city !== undefined
              ? normalizeOptionalString(data.city)
              : dealer.city,

          area:
            data.area !== undefined
              ? normalizeOptionalString(data.area)
              : dealer.area,

          businessHours: updatedBusinessHours,

          website:
            data.website !== undefined
              ? normalizeWebsiteUrl(data.website)
              : dealer.website,

          socialLinks:
            data.socialLinks !== undefined
              ? {
                  ...normalizeSocialLinks(dealer.socialLinks),
                  ...normalizeSocialLinks(data.socialLinks),
                }
              : dealer.socialLinks,

          contactPerson:
            data.contactPerson !== undefined
              ? normalizeOptionalString(data.contactPerson)
              : dealer.contactPerson,

          description:
            data.description !== undefined
              ? normalizeOptionalString(data.description)
              : dealer.description,

          specialties:
            data.specialties !== undefined
              ? normalizeStringArray(data.specialties)
              : dealer.specialties,

          logo:
            data.logo !== undefined
              ? normalizeOptionalString(data.logo)
              : dealer.logo,

          coverImage:
            data.coverImage !== undefined
              ? normalizeOptionalString(data.coverImage)
              : dealer.coverImage,

          contactPrivacy: {
            ...normalizeContactPrivacy(dealer.contactPrivacy),
            ...(data.contactPrivacy ?? {}),
          },
        };

        set((state) => ({
          dealers: state.dealers.map((item) =>
            item.id === dealer.id ? updatedDealer : item,
          ),
          currentDealer: getDealerWithoutPassword(updatedDealer),
        }));

        return {
          success: true,
          message: "Dealer profile updated successfully.",
        };
      },

      // ----------------------------------------------
      // ADMIN: APPROVE DEALER
      // ----------------------------------------------

      approveDealer: (dealerId) => {
        const dealer = get().dealers.find((item) => item.id === dealerId);

        if (!dealer) {
          return {
            success: false,
            message: "Dealer application not found.",
          };
        }

        if (!dealer.registrationCompletedAt || !dealer.registrationCategory) {
          return {
            success: false,
            message: "Dealer has not completed registration.",
          };
        }

        if (dealer.registrationStatus === "approved") {
          return {
            success: false,
            message: "This dealer is already approved.",
          };
        }

        if (
          !dealer.businessName.trim() ||
          !dealer.address.trim() ||
          !dealer.phone.trim() ||
          !dealer.email.trim() ||
          !dealer.licenseNumber?.trim() ||
          !dealer.contactPerson?.trim()
        ) {
          return {
            success: false,
            message: "Dealer registration information is incomplete.",
          };
        }

        const updatedDealer: Dealer = {
          ...dealer,
          registrationStatus: "approved",
          rejectionReason: undefined,
          contactPrivacy: normalizeContactPrivacy(dealer.contactPrivacy),
        };

        set((state) => ({
          dealers: state.dealers.map((item) =>
            item.id === dealerId ? updatedDealer : item,
          ),
          currentDealer:
            state.currentDealer?.id === dealerId
              ? getDealerWithoutPassword(updatedDealer)
              : state.currentDealer,
        }));

        return {
          success: true,
          message: "Dealer approved successfully.",
        };
      },

      // ----------------------------------------------
      // ADMIN: REJECT DEALER
      // ----------------------------------------------

      rejectDealer: (dealerId, reason) => {
        const dealer = get().dealers.find((item) => item.id === dealerId);

        if (!dealer) {
          return {
            success: false,
            message: "Dealer application not found.",
          };
        }

        if (!dealer.registrationCategory) {
          return {
            success: false,
            message: "Dealer has not completed registration.",
          };
        }

        if (dealer.registrationStatus === "approved") {
          return {
            success: false,
            message:
              "Approved dealers cannot be rejected. Deactivate the dealer account if necessary.",
          };
        }

        if (dealer.registrationStatus === "rejected") {
          return {
            success: false,
            message: "This dealer is already rejected.",
          };
        }

        const updatedDealer: Dealer = {
          ...dealer,
          registrationStatus: "rejected",
          rejectionReason:
            reason?.trim() || "Please contact AutoNest administration.",
          contactPrivacy: normalizeContactPrivacy(dealer.contactPrivacy),
        };

        set((state) => ({
          dealers: state.dealers.map((item) =>
            item.id === dealerId ? updatedDealer : item,
          ),
          currentDealer:
            state.currentDealer?.id === dealerId
              ? getDealerWithoutPassword(updatedDealer)
              : state.currentDealer,
        }));

        return {
          success: true,
          message: "Dealer application rejected successfully.",
        };
      },

      // ----------------------------------------------
      // ADMIN: ACTIVATE / DEACTIVATE DEALER
      // ----------------------------------------------

      setDealerAccountStatus: (dealerId, status) => {
        if (!isValidAccountStatus(status)) {
          return {
            success: false,
            message: "Invalid dealer account status.",
          };
        }

        const dealer = get().dealers.find((item) => item.id === dealerId);

        if (!dealer) {
          return {
            success: false,
            message: "Dealer account not found.",
          };
        }

        if (dealer.registrationStatus !== "approved") {
          return {
            success: false,
            message: "Only approved dealers can be activated or deactivated.",
          };
        }

        if ((dealer.accountStatus ?? "active") === status) {
          return {
            success: false,
            message:
              status === "active"
                ? "This dealer account is already active."
                : "This dealer account is already inactive.",
          };
        }

        const updatedDealer: Dealer = {
          ...dealer,
          accountStatus: status,
          contactPrivacy: normalizeContactPrivacy(dealer.contactPrivacy),
        };

        set((state) => ({
          dealers: state.dealers.map((item) =>
            item.id === dealerId ? updatedDealer : item,
          ),
          currentDealer:
            state.currentDealer?.id === dealerId
              ? status === "inactive"
                ? null
                : getDealerWithoutPassword(updatedDealer)
              : state.currentDealer,
        }));

        return {
          success: true,
          message:
            status === "active"
              ? "Dealer account activated successfully."
              : "Dealer account deactivated successfully.",
        };
      },

      // ----------------------------------------------
      // ADMIN: RESET DEALER PASSWORD
      // ----------------------------------------------

      resetDealerPasswordByAdmin: (dealerId, temporaryPassword) => {
        const dealer = get().dealers.find((item) => item.id === dealerId);

        if (!dealer) {
          return {
            success: false,
            message: "Dealer account not found.",
          };
        }

        if (
          typeof temporaryPassword !== "string" ||
          temporaryPassword.trim().length < 8
        ) {
          return {
            success: false,
            message: "Temporary password must be at least 8 characters.",
          };
        }

        const now = new Date().toISOString();

        const updatedDealer: Dealer = {
          ...dealer,
          password: temporaryPassword,
          mustChangePassword: true,
          passwordResetAt: now,
        };

        set((state) => ({
          dealers: state.dealers.map((item) =>
            item.id === dealerId ? updatedDealer : item,
          ),
          currentDealer:
            state.currentDealer?.id === dealerId
              ? {
                  ...getDealerWithoutPassword(updatedDealer),
                  mustChangePassword: true,
                  passwordResetAt: now,
                }
              : state.currentDealer,
        }));

        return {
          success: true,
          message:
            "Temporary password set successfully. Password change is required at next login.",
        };
      },

      // ----------------------------------------------
      // DEALER: CHANGE PASSWORD
      // ----------------------------------------------

      changeDealerPassword: (data) => {
        const currentDealer = get().currentDealer;

        if (!currentDealer) {
          return {
            success: false,
            message: "Please login to change your password.",
          };
        }

        const dealer = get().dealers.find(
          (item) => item.id === currentDealer.id,
        );

        if (!dealer) {
          return {
            success: false,
            message: "Dealer account not found.",
          };
        }

        if ((dealer.accountStatus ?? "active") !== "active") {
          set({ currentDealer: null });

          return {
            success: false,
            message: "Your dealer account is inactive.",
          };
        }

        if (
          !dealer.mustChangePassword &&
          dealer.password !== data.currentPassword
        ) {
          return {
            success: false,
            message: "Your current password is incorrect.",
          };
        }

        if (
          typeof data.newPassword !== "string" ||
          data.newPassword.length < 8
        ) {
          return {
            success: false,
            message: "New password must be at least 8 characters.",
          };
        }

        if (data.newPassword !== data.confirmPassword) {
          return {
            success: false,
            message: "New password and confirm password do not match.",
          };
        }

        if (dealer.password === data.newPassword) {
          return {
            success: false,
            message: "New password must be different from current password.",
          };
        }

        const now = new Date().toISOString();

        const updatedDealer: Dealer = {
          ...dealer,
          password: data.newPassword,
          mustChangePassword: false,
          passwordChangedAt: now,
          passwordResetAt: null,
        };

        set((state) => ({
          dealers: state.dealers.map((item) =>
            item.id === dealer.id ? updatedDealer : item,
          ),
          currentDealer: getDealerWithoutPassword(updatedDealer),
        }));

        return {
          success: true,
          message: "Your password has been changed successfully.",
        };
      },

      // ----------------------------------------------
      // SAFE DEALER LOOKUP
      // ----------------------------------------------

      getDealerById: (dealerId) => {
        if (!dealerId) return undefined;

        const dealer = get().dealers.find((item) => item.id === dealerId);

        return dealer ? getDealerWithoutPassword(dealer) : undefined;
      },

      getDealerBySlug: (slug) => {
        if (!slug) return undefined;

        const normalizedSlug = normalizeSlug(slug);

        const dealer = get().dealers.find(
          (item) => normalizeSlug(item.slug) === normalizedSlug,
        );

        return dealer ? getDealerWithoutPassword(dealer) : undefined;
      },

      // ----------------------------------------------
      // DEALER LOGOUT
      // ----------------------------------------------

      logoutDealer: () => {
        set({ currentDealer: null });
      },
    }),

    {
      name: "autonest-dealer-auth",
      storage: createJSONStorage(() => localStorage),

      partialize: (state) => ({
        dealers: state.dealers,
        currentDealer: state.currentDealer,
      }),

      // ----------------------------------------------
      // MIGRATE EXISTING DEALER RECORDS
      // ----------------------------------------------

      merge: (persistedState, currentState) => {
        const persisted = persistedState as
          | PersistedDealerAuthState
          | undefined;

        const persistedDealers = Array.isArray(persisted?.dealers)
          ? persisted.dealers
          : [];

        const dealersById = new Map<string, Dealer>();
        const dealersByEmail = new Set<string>();

        for (const item of persistedDealers) {
          const dealer = normalizeDealer(item);

          if (!dealer) continue;
          if (dealersById.has(dealer.id)) continue;

          const email = normalizeEmail(dealer.email);

          if (dealersByEmail.has(email)) continue;

          dealersById.set(dealer.id, dealer);
          dealersByEmail.add(email);
        }

        const dealers = Array.from(dealersById.values());

        const currentDealer = resolveCurrentDealer(
          dealers,
          persisted?.currentDealer,
        );

        return {
          ...currentState,
          dealers,
          currentDealer,
        };
      },
    },
  ),
);
