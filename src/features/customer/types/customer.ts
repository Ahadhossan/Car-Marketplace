/**
 * Customer contact privacy preferences.
 */
export interface ContactPrivacySettings {
  showPhone: boolean;
  showWhatsApp: boolean;
}

/**
 * Customer account model.
 *
 * Password is included only for the current frontend demo store.
 * Production authentication must be handled securely by the backend.
 */
export interface Customer {
  id: string;
  fullName: string;
  email: string;

  /**
   * Bangladesh mobile number.
   * Stored in normalized local format: 01XXXXXXXXX
   */
  phone: string;

  password: string;
  profileImage?: string;
  address?: string;
  createdAt: string;

  /**
   * Controls public phone and WhatsApp visibility on car listings.
   */
  contactPrivacy?: ContactPrivacySettings;
}

/**
 * Safe customer profile.
 * Never exposes password to UI components or public API responses.
 */
export type CustomerProfile = Omit<Customer, "password">;

/**
 * Customer registration form data.
 * confirmPassword is only used for frontend form validation.
 */
export interface CustomerRegisterData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

/**
 * Customer login form data.
 */
export interface CustomerLoginData {
  email: string;
  password: string;
}

/**
 * Customer profile update data.
 */
export interface CustomerProfileUpdateData {
  fullName?: string;
  phone?: string;
  address?: string;
  profileImage?: string;
  contactPrivacy?: ContactPrivacySettings;
}
