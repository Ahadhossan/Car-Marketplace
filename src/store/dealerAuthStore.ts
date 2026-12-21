import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type DealerRegistrationCategory =
  | "authorized-dealer"
  | "registered-showroom";

export type DealerRegistrationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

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

type DealerProfileUpdateData = Omit<
  Partial<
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
  >,
  "businessHours" | "socialLinks"
> & {
  contactPrivacy?: Partial<ContactPrivacySettings>;
  businessHours?: Partial<DealerBusinessHours>;
  socialLinks?: Partial<DealerSocialLinks>;
};

interface DealerAuthState {
  dealers: Dealer[];
  currentDealer: LoggedInDealer | null;
  isAuthenticated: () => boolean;

  registerDealer: (
    data: DealerRegisterData,
    category?: DealerRegistrationCategory,
  ) => DealerActionResponse;

  loginDealer: (
    data: DealerLoginData,
    expectedCategory?: DealerRegistrationCategory,
  ) => DealerActionResponse;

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

  suspendDealer: (dealerId: string, reason?: string) => DealerActionResponse;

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
  dealers?: unknown;
  currentDealer?: unknown;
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

  return `${businessSlug}-${normalizeSlug(dealerId)}`;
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

const isPlainObject = (value: unknown): value is Record<string, any> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const isValidEmail = (email: unknown): email is string =>
  typeof email === "string" &&
  email.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidPassword = (password: unknown): password is string =>
  typeof password === "string" &&
  password.length >= 8 &&
  password.length <= 128;

const isValidRegistrationCategory = (
  value: unknown,
): value is DealerRegistrationCategory =>
  value === "authorized-dealer" || value === "registered-showroom";

const isValidAccountStatus = (value: unknown): value is DealerAccountStatus =>
  value === "active" || value === "inactive";

const isValidRegistrationStatus = (
  value: unknown,
): value is DealerRegistrationStatus =>
  value === "pending" ||
  value === "approved" ||
  value === "rejected" ||
  value === "suspended";

const normalizeOptionalString = (
  value: unknown,
  maxLength = 5000,
): string | undefined => {
  if (typeof value !== "string") return undefined;

  const normalized = value.trim();

  if (!normalized) return undefined;

  return normalized.slice(0, maxLength);
};

const normalizeStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  return [
    ...new Set(
      value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
};

function normalizeWebsiteUrl(value: unknown): string | undefined {
  const normalized = normalizeOptionalString(value, 500);

  if (!normalized) return undefined;

  const withProtocol = /^https?:\/\//i.test(normalized)
    ? normalized
    : `https://${normalized}`;

  try {
    const url = new URL(withProtocol);

    if (!["http:", "https:"].includes(url.protocol)) {
      return undefined;
    }

    if (!url.hostname.includes(".")) {
      return undefined;
    }

    return url.toString().replace(/\/$/, "");
  } catch {
    return undefined;
  }
}

function normalizeSocialLinks(value: unknown): DealerSocialLinks {
  if (!isPlainObject(value)) return {};

  return {
    facebook: normalizeWebsiteUrl(value.facebook),
    instagram: normalizeWebsiteUrl(value.instagram),
    youtube: normalizeWebsiteUrl(value.youtube),
  };
}

export function normalizeBusinessHours(
  value: unknown,
): DealerBusinessHours | undefined {
  if (!isPlainObject(value)) return undefined;

  const days = normalizeOptionalString(value.days, 200);
  const hours = normalizeOptionalString(value.hours, 200);

  if (!days && !hours) return undefined;

  return {
    days: days ?? "",
    hours: hours ?? "",
  };
}

export function normalizeContactPrivacy(
  value: unknown,
): ContactPrivacySettings {
  if (!isPlainObject(value)) {
    return {
      showPhone: false,
      showWhatsApp: false,
    };
  }

  return {
    showPhone: value.showPhone === true,
    showWhatsApp: value.showWhatsApp === true,
  };
}

/**
 * Public listing eligibility.
 * Frontend visibility only. Backend authorization is required in production.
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

function isDealerAllowedToLogin(dealer: Dealer): boolean {
  return (
    (dealer.accountStatus ?? "active") === "active" &&
    dealer.registrationStatus !== "suspended"
  );
}

function normalizeDealer(value: unknown): Dealer | null {
  if (!isPlainObject(value)) return null;

  const dealer = value;

  if (
    typeof dealer.id !== "string" ||
    !dealer.id.trim() ||
    dealer.id.length > 150 ||
    typeof dealer.businessName !== "string" ||
    !dealer.businessName.trim() ||
    dealer.businessName.length > 150 ||
    !isValidEmail(dealer.email) ||
    typeof dealer.phone !== "string" ||
    dealer.phone.length > 30 ||
    typeof dealer.password !== "string" ||
    !dealer.password ||
    dealer.password.length > 128 ||
    typeof dealer.address !== "string" ||
    dealer.address.length > 300 ||
    typeof dealer.createdAt !== "string" ||
    !Number.isFinite(Date.parse(dealer.createdAt))
  ) {
    return null;
  }

  const id = dealer.id.trim();
  const businessName = dealer.businessName.trim();

  return {
    ...dealer,

    id,

    slug:
      normalizeSlug(typeof dealer.slug === "string" ? dealer.slug : "") ||
      createDealerSlug(businessName, id),

    businessName,
    email: normalizeEmail(dealer.email),
    phone: dealer.phone.trim(),
    address: dealer.address.trim(),

    district: normalizeOptionalString(dealer.district, 100),
    city: normalizeOptionalString(dealer.city, 100),
    area: normalizeOptionalString(dealer.area, 100),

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

    rejectionReason: normalizeOptionalString(dealer.rejectionReason, 500),

    licenseNumber: normalizeOptionalString(dealer.licenseNumber, 100),

    contactPerson: normalizeOptionalString(dealer.contactPerson, 100),

    description: normalizeOptionalString(dealer.description, 3000),

    specialties: normalizeStringArray(dealer.specialties),

    logo: normalizeOptionalString(dealer.logo, 2000),
    coverImage: normalizeOptionalString(dealer.coverImage, 2000),

    showroomPhotos: normalizeStringArray(dealer.showroomPhotos),
    businessDocuments: normalizeStringArray(dealer.businessDocuments),
    authorizationDocuments: normalizeStringArray(dealer.authorizationDocuments),

    contactPrivacy: normalizeContactPrivacy(dealer.contactPrivacy),
  } as Dealer;
}

function validateRegistrationData(data: DealerRegistrationData): string | null {
  if (!isPlainObject(data)) {
    return "Invalid registration information.";
  }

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
    data.description,
  ];

  if (
    requiredFields.some((value) => typeof value !== "string" || !value.trim())
  ) {
    return "Please complete all required registration fields.";
  }

  if (
    data.businessName.length > 150 ||
    data.address.length > 300 ||
    data.phone.length > 30 ||
    data.licenseNumber.length > 100 ||
    data.contactPerson.length > 100 ||
    data.description.length > 3000
  ) {
    return "Some registration fields exceed the allowed length.";
  }

  if (!isValidEmail(data.email.trim())) {
    return "Please enter a valid business email address.";
  }

  if (
    !Array.isArray(data.specialties) ||
    !data.specialties.every(
      (item) => typeof item === "string" && item.length <= 100,
    )
  ) {
    return "Invalid specialties information.";
  }

  const optionalArrays = [
    data.showroomPhotos,
    data.businessDocuments,
    data.authorizationDocuments,
  ];

  if (
    optionalArrays.some(
      (items) =>
        items !== undefined &&
        (!Array.isArray(items) ||
          !items.every(
            (item) => typeof item === "string" && item.length <= 2000,
          )),
    )
  ) {
    return "Invalid documents or images information.";
  }

  const optionalStrings = [
    data.district,
    data.city,
    data.area,
    data.logo,
    data.coverImage,
  ];

  if (
    optionalStrings.some(
      (value) => value !== undefined && typeof value !== "string",
    )
  ) {
    return "Invalid optional registration information.";
  }

  if (
    data.businessHours !== undefined &&
    (!isPlainObject(data.businessHours) ||
      typeof data.businessHours.days !== "string" ||
      typeof data.businessHours.hours !== "string" ||
      data.businessHours.days.length > 200 ||
      data.businessHours.hours.length > 200)
  ) {
    return "Invalid business hours information.";
  }

  if (
    data.website !== undefined &&
    (typeof data.website !== "string" ||
      (data.website.trim() && !normalizeWebsiteUrl(data.website)))
  ) {
    return "Please enter a valid website URL.";
  }

  if (data.socialLinks !== undefined) {
    if (
      !isPlainObject(data.socialLinks) ||
      Object.values(data.socialLinks).some(
        (value) => value !== undefined && typeof value !== "string",
      )
    ) {
      return "Invalid social links information.";
    }

    if (
      Object.values(data.socialLinks).some(
        (value) => value && !normalizeWebsiteUrl(value),
      )
    ) {
      return "Please enter valid social media URLs.";
    }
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
  currentDealer: unknown,
): LoggedInDealer | null {
  if (!isPlainObject(currentDealer) || typeof currentDealer.id !== "string") {
    return null;
  }

  const dealer = dealers.find((item) => item.id === currentDealer.id);

  if (!dealer || !isDealerAllowedToLogin(dealer)) {
    return null;
  }

  return getDealerWithoutPassword(dealer);
}

function actionError(message: string): DealerActionResponse {
  return {
    success: false,
    message,
  };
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
      // AUTHENTICATION CHECK
      // ----------------------------------------------

      isAuthenticated: () => {
        const state = get();

        if (!state.currentDealer?.id) return false;

        const dealer = state.dealers.find(
          (item) => item.id === state.currentDealer?.id,
        );

        return Boolean(dealer && isDealerAllowedToLogin(dealer));
      },

      // ----------------------------------------------
      // REGISTER DEALER / SHOWROOM ACCOUNT
      // ----------------------------------------------

      registerDealer: (data, category = "authorized-dealer") => {
        if (!isPlainObject(data)) {
          return actionError("Invalid registration information.");
        }

        if (!isValidRegistrationCategory(category)) {
          return actionError("Invalid business category.");
        }

        const businessName =
          typeof data.businessName === "string" ? data.businessName.trim() : "";

        const email =
          typeof data.email === "string" ? normalizeEmail(data.email) : "";

        const phone = typeof data.phone === "string" ? data.phone.trim() : "";

        const address =
          typeof data.address === "string" ? data.address.trim() : "";

        if (!businessName || !email || !phone || !address) {
          return actionError("Please complete all required fields.");
        }

        if (
          businessName.length > 150 ||
          phone.length > 30 ||
          address.length > 300
        ) {
          return actionError("Some fields exceed the allowed length.");
        }

        if (!isValidEmail(email)) {
          return actionError("Please enter a valid email address.");
        }

        if (!isValidPassword(data.password)) {
          return actionError("Password must be between 8 and 128 characters.");
        }

        if (
          typeof data.confirmPassword !== "string" ||
          data.password !== data.confirmPassword
        ) {
          return actionError("Passwords do not match.");
        }

        const dealers = get().dealers;

        if (hasDuplicateEmail(dealers, email)) {
          return actionError("An account with this email already exists.");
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

          // Account category is assigned at account creation.
          registrationCategory: category,

          accountStatus: "active",
          mustChangePassword: false,
          passwordResetAt: null,
          passwordChangedAt: null,

          contactPrivacy: {
            ...DEFAULT_CONTACT_PRIVACY,
          },
        };

        set((state) => ({
          dealers: [...state.dealers, newDealer],
        }));

        return {
          success: true,
          message:
            category === "authorized-dealer"
              ? "Authorized Dealer account created successfully."
              : "Registered Showroom account created successfully.",
        };
      },

      // ----------------------------------------------
      // CATEGORY-SPECIFIC LOGIN
      // ----------------------------------------------

      loginDealer: (data, expectedCategory) => {
        if (
          !isPlainObject(data) ||
          typeof data.email !== "string" ||
          typeof data.password !== "string" ||
          !data.email.trim() ||
          !data.password ||
          data.password.length > 128
        ) {
          return actionError("Please enter your email and password.");
        }

        if (
          expectedCategory !== undefined &&
          !isValidRegistrationCategory(expectedCategory)
        ) {
          return actionError("Invalid account category.");
        }

        const email = normalizeEmail(data.email);

        const dealer = get().dealers.find(
          (item) =>
            normalizeEmail(item.email) === email &&
            item.password === data.password,
        );

        if (!dealer) {
          return actionError("Invalid email or password.");
        }

        // Strict category verification.
        // An account without a category cannot use either portal.
        if (
          expectedCategory &&
          dealer.registrationCategory !== expectedCategory
        ) {
          return actionError(
            expectedCategory === "authorized-dealer"
              ? "This account is not registered as an Authorized Dealer."
              : "This account is not registered as a Registered Showroom.",
          );
        }

        if ((dealer.accountStatus ?? "active") !== "active") {
          return actionError(
            "Your account is inactive. Please contact AutoNest administration.",
          );
        }

        if (dealer.registrationStatus === "suspended") {
          return actionError(
            "Your account is suspended. Please contact AutoNest administration.",
          );
        }

        set({
          currentDealer: getDealerWithoutPassword(dealer),
        });

        return {
          success: true,
          message: dealer.mustChangePassword
            ? "Login successful. Please change your temporary password."
            : "Login successful.",
        };
      },

      // ----------------------------------------------
      // COMPLETE DEALER / SHOWROOM REGISTRATION
      // ----------------------------------------------

      completeDealerRegistration: (data) => {
        const currentDealer = get().currentDealer;

        if (!currentDealer || !get().isAuthenticated()) {
          return actionError("Please login to complete dealer registration.");
        }

        const existingDealer = get().dealers.find(
          (dealer) => dealer.id === currentDealer.id,
        );

        if (!existingDealer) {
          return actionError("Dealer account could not be found.");
        }

        if (existingDealer.registrationStatus === "approved") {
          return actionError(
            "Your dealer registration is already approved. Please contact administration for profile changes.",
          );
        }

        if (existingDealer.registrationStatus === "suspended") {
          return actionError(
            "Your dealer account is suspended. Contact administration.",
          );
        }

        const validationError = validateRegistrationData(data);

        if (validationError) {
          return actionError(validationError);
        }

        // Prevent switching between Dealer and Showroom categories.
        if (existingDealer.registrationCategory !== data.category) {
          return actionError(
            "The selected registration category does not match your account type.",
          );
        }

        const businessName = data.businessName.trim();
        const address = data.address.trim();
        const phone = data.phone.trim();
        const email = normalizeEmail(data.email);
        const licenseNumber = data.licenseNumber.trim();
        const contactPerson = data.contactPerson.trim();

        if (hasDuplicateEmail(get().dealers, email, existingDealer.id)) {
          return actionError(
            "This email address is already used by another account.",
          );
        }

        const updatedDealer: Dealer = {
          ...existingDealer,

          slug: createDealerSlug(businessName, existingDealer.id),

          businessName,
          address,
          phone,
          email,

          district: normalizeOptionalString(data.district, 100),

          city: normalizeOptionalString(data.city, 100),

          area: normalizeOptionalString(data.area, 100),

          businessHours: normalizeBusinessHours(data.businessHours),

          website: normalizeWebsiteUrl(data.website),

          socialLinks: normalizeSocialLinks(data.socialLinks),

          // Keep the original account category.
          registrationCategory: existingDealer.registrationCategory,

          registrationStatus: "pending",
          registrationCompletedAt: new Date().toISOString(),

          rejectionReason: undefined,

          licenseNumber,
          contactPerson,
          description: data.description.trim(),

          specialties: normalizeStringArray(data.specialties),

          logo: normalizeOptionalString(data.logo, 2000),

          coverImage: normalizeOptionalString(data.coverImage, 2000),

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
      // UPDATE DEALER / SHOWROOM PROFILE
      // ----------------------------------------------

      updateDealerProfile: (data) => {
        const currentDealer = get().currentDealer;

        if (!currentDealer || !get().isAuthenticated()) {
          return actionError("Please login to update your dealer profile.");
        }

        if (!isPlainObject(data)) {
          return actionError("Invalid profile information.");
        }

        const dealer = get().dealers.find(
          (item) => item.id === currentDealer.id,
        );

        if (!dealer) {
          return actionError("Dealer account not found.");
        }

        const stringFields = [
          data.businessName,
          data.phone,
          data.address,
          data.district,
          data.city,
          data.area,
          data.website,
          data.contactPerson,
          data.description,
          data.logo,
          data.coverImage,
        ];

        if (
          stringFields.some(
            (value) => value !== undefined && typeof value !== "string",
          )
        ) {
          return actionError("Invalid profile information.");
        }

        const limits: Array<[unknown, number, string]> = [
          [data.businessName, 150, "Business name is too long."],
          [data.phone, 30, "Phone number is too long."],
          [data.address, 300, "Address is too long."],
          [data.district, 100, "District name is too long."],
          [data.city, 100, "City name is too long."],
          [data.area, 100, "Area name is too long."],
          [data.contactPerson, 100, "Contact person name is too long."],
          [data.description, 3000, "Description is too long."],
          [data.logo, 2000, "Logo URL is too long."],
          [data.coverImage, 2000, "Cover image URL is too long."],
        ];

        for (const [value, maxLength, message] of limits) {
          if (typeof value === "string" && value.length > maxLength) {
            return actionError(message);
          }
        }

        if (data.businessName !== undefined && !data.businessName.trim()) {
          return actionError("Please enter a valid business name.");
        }

        if (data.phone !== undefined && !data.phone.trim()) {
          return actionError("Please enter a valid phone number.");
        }

        if (
          data.website !== undefined &&
          data.website.trim() &&
          !normalizeWebsiteUrl(data.website)
        ) {
          return actionError("Please enter a valid website URL.");
        }

        if (data.businessHours !== undefined) {
          if (
            !isPlainObject(data.businessHours) ||
            (data.businessHours.days !== undefined &&
              (typeof data.businessHours.days !== "string" ||
                data.businessHours.days.length > 200)) ||
            (data.businessHours.hours !== undefined &&
              (typeof data.businessHours.hours !== "string" ||
                data.businessHours.hours.length > 200))
          ) {
            return actionError("Invalid business hours information.");
          }
        }

        if (data.socialLinks !== undefined) {
          if (
            !isPlainObject(data.socialLinks) ||
            Object.values(data.socialLinks).some(
              (value) => value !== undefined && typeof value !== "string",
            ) ||
            Object.values(data.socialLinks).some(
              (value) => value && !normalizeWebsiteUrl(value),
            )
          ) {
            return actionError("Please enter valid social media URLs.");
          }
        }

        if (
          data.contactPrivacy !== undefined &&
          (!isPlainObject(data.contactPrivacy) ||
            (data.contactPrivacy.showPhone !== undefined &&
              typeof data.contactPrivacy.showPhone !== "boolean") ||
            (data.contactPrivacy.showWhatsApp !== undefined &&
              typeof data.contactPrivacy.showWhatsApp !== "boolean"))
        ) {
          return actionError("Invalid contact privacy settings.");
        }

        if (
          data.specialties !== undefined &&
          (!Array.isArray(data.specialties) ||
            !data.specialties.every(
              (item) => typeof item === "string" && item.length <= 100,
            ))
        ) {
          return actionError("Invalid specialties information.");
        }

        const businessName =
          data.businessName !== undefined
            ? data.businessName.trim()
            : dealer.businessName;

        const updatedDealer: Dealer = {
          ...dealer,

          businessName,

          slug:
            data.businessName !== undefined
              ? createDealerSlug(businessName, dealer.id)
              : dealer.slug,

          phone: data.phone !== undefined ? data.phone.trim() : dealer.phone,

          address:
            data.address !== undefined ? data.address.trim() : dealer.address,

          district:
            data.district !== undefined
              ? normalizeOptionalString(data.district, 100)
              : dealer.district,

          city:
            data.city !== undefined
              ? normalizeOptionalString(data.city, 100)
              : dealer.city,

          area:
            data.area !== undefined
              ? normalizeOptionalString(data.area, 100)
              : dealer.area,

          businessHours:
            data.businessHours !== undefined
              ? normalizeBusinessHours({
                  ...dealer.businessHours,
                  ...data.businessHours,
                })
              : dealer.businessHours,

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
              ? normalizeOptionalString(data.contactPerson, 100)
              : dealer.contactPerson,

          description:
            data.description !== undefined
              ? normalizeOptionalString(data.description, 3000)
              : dealer.description,

          specialties:
            data.specialties !== undefined
              ? normalizeStringArray(data.specialties)
              : dealer.specialties,

          logo:
            data.logo !== undefined
              ? normalizeOptionalString(data.logo, 2000)
              : dealer.logo,

          coverImage:
            data.coverImage !== undefined
              ? normalizeOptionalString(data.coverImage, 2000)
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
      // ADMIN: APPROVE DEALER / SHOWROOM
      // ----------------------------------------------

      approveDealer: (dealerId) => {
        const dealer = get().dealers.find((item) => item.id === dealerId);

        if (!dealer) {
          return actionError("Dealer application not found.");
        }

        if (!dealer.registrationCompletedAt || !dealer.registrationCategory) {
          return actionError("Dealer has not completed registration.");
        }

        if (dealer.registrationStatus === "approved") {
          return actionError("This dealer is already approved.");
        }

        if (dealer.registrationStatus === "suspended") {
          return actionError(
            "Suspended dealers must be reactivated through administration.",
          );
        }

        if (
          !dealer.businessName.trim() ||
          !dealer.address.trim() ||
          !dealer.phone.trim() ||
          !dealer.email.trim() ||
          !dealer.licenseNumber?.trim() ||
          !dealer.contactPerson?.trim()
        ) {
          return actionError("Dealer registration information is incomplete.");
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
      // ADMIN: REJECT DEALER / SHOWROOM
      // ----------------------------------------------

      rejectDealer: (dealerId, reason) => {
        const dealer = get().dealers.find((item) => item.id === dealerId);

        if (!dealer) {
          return actionError("Dealer application not found.");
        }

        if (!dealer.registrationCategory) {
          return actionError("Dealer has not completed registration.");
        }

        if (dealer.registrationStatus === "approved") {
          return actionError(
            "Approved dealers cannot be rejected. Deactivate or suspend the account if necessary.",
          );
        }

        if (dealer.registrationStatus === "suspended") {
          return actionError("Suspended dealers cannot be rejected.");
        }

        if (dealer.registrationStatus === "rejected") {
          return actionError("This dealer is already rejected.");
        }

        const updatedDealer: Dealer = {
          ...dealer,

          registrationStatus: "rejected",

          rejectionReason:
            typeof reason === "string" && reason.trim()
              ? reason.trim().slice(0, 500)
              : "Please contact AutoNest administration.",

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
      // ADMIN: SUSPEND DEALER / SHOWROOM
      // ----------------------------------------------

      suspendDealer: (dealerId, reason) => {
        const dealer = get().dealers.find((item) => item.id === dealerId);

        if (!dealer) {
          return actionError("Dealer account not found.");
        }

        if (dealer.registrationStatus !== "approved") {
          return actionError("Only approved dealers can be suspended.");
        }

        const updatedDealer: Dealer = {
          ...dealer,

          registrationStatus: "suspended",

          rejectionReason:
            typeof reason === "string" && reason.trim()
              ? reason.trim().slice(0, 500)
              : "This account has been suspended by AutoNest administration.",
        };

        set((state) => ({
          dealers: state.dealers.map((item) =>
            item.id === dealerId ? updatedDealer : item,
          ),

          currentDealer:
            state.currentDealer?.id === dealerId ? null : state.currentDealer,
        }));

        return {
          success: true,
          message: "Dealer account suspended successfully.",
        };
      },

      // ----------------------------------------------
      // ADMIN: ACTIVATE / DEACTIVATE
      // ----------------------------------------------

      setDealerAccountStatus: (dealerId, status) => {
        if (!isValidAccountStatus(status)) {
          return actionError("Invalid dealer account status.");
        }

        const dealer = get().dealers.find((item) => item.id === dealerId);

        if (!dealer) {
          return actionError("Dealer account not found.");
        }

        if (dealer.registrationStatus === "suspended") {
          return actionError(
            "Suspended dealers must be reinstated separately.",
          );
        }

        if (dealer.registrationStatus !== "approved") {
          return actionError(
            "Only approved dealers can be activated or deactivated.",
          );
        }

        if ((dealer.accountStatus ?? "active") === status) {
          return actionError(
            status === "active"
              ? "This dealer account is already active."
              : "This dealer account is already inactive.",
          );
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
          return actionError("Dealer account not found.");
        }

        if (!isValidPassword(temporaryPassword)) {
          return actionError(
            "Temporary password must be between 8 and 128 characters.",
          );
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

        if (!currentDealer || !get().isAuthenticated()) {
          return actionError("Please login to change your password.");
        }

        if (
          !isPlainObject(data) ||
          typeof data.currentPassword !== "string" ||
          typeof data.newPassword !== "string" ||
          typeof data.confirmPassword !== "string"
        ) {
          return actionError("Invalid password information.");
        }

        const dealer = get().dealers.find(
          (item) => item.id === currentDealer.id,
        );

        if (!dealer) {
          return actionError("Dealer account not found.");
        }

        if (
          !dealer.mustChangePassword &&
          dealer.password !== data.currentPassword
        ) {
          return actionError("Your current password is incorrect.");
        }

        if (!isValidPassword(data.newPassword)) {
          return actionError(
            "New password must be between 8 and 128 characters.",
          );
        }

        if (data.newPassword !== data.confirmPassword) {
          return actionError("New password and confirm password do not match.");
        }

        if (dealer.password === data.newPassword) {
          return actionError(
            "New password must be different from current password.",
          );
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
        if (typeof dealerId !== "string" || !dealerId) {
          return undefined;
        }

        const dealer = get().dealers.find((item) => item.id === dealerId);

        return dealer ? getDealerWithoutPassword(dealer) : undefined;
      },

      getDealerBySlug: (slug) => {
        if (typeof slug !== "string" || !slug) {
          return undefined;
        }

        const normalizedSlug = normalizeSlug(slug);

        const dealer = get().dealers.find(
          (item) => normalizeSlug(item.slug) === normalizedSlug,
        );

        return dealer ? getDealerWithoutPassword(dealer) : undefined;
      },

      // ----------------------------------------------
      // LOGOUT
      // ----------------------------------------------

      logoutDealer: () => {
        set({
          currentDealer: null,
        });
      },
    }),

    {
      name: "autonest-dealer-auth",

      storage: createJSONStorage(() => localStorage),

      partialize: (state) => ({
        dealers: state.dealers,
        currentDealer: state.currentDealer,
      }),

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

          if (dealersById.has(dealer.id)) {
            continue;
          }

          const email = normalizeEmail(dealer.email);

          if (dealersByEmail.has(email)) {
            continue;
          }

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
