import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Language = "en" | "bn";

const LANGUAGE_STORAGE_KEY = "autonest-language";

const en = {
  // Common
  "common.loading": "Loading...",
  "common.search": "Search",
  "common.cancel": "Cancel",
  "common.save": "Save Changes",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.viewDetails": "View Details",
  "common.back": "Back",
  "common.next": "Next",
  "common.previous": "Previous",
  "common.submit": "Submit",
  "common.confirm": "Confirm",
  "common.close": "Close",
  "common.noResults": "No results found",
  "common.error": "Something went wrong",
  "common.success": "Operation completed successfully",

  // Navigation
  "nav.home": "Home",
  "nav.cars": "Cars",
  "nav.newCars": "New Cars",
  "nav.usedCars": "Used Cars",
  "nav.motorcycles": "Motorcycles",
  "nav.newMotorcycles": "New Motorcycles",
  "nav.usedMotorcycles": "Used Motorcycles",
  "nav.bicycles": "Bicycles",
  "nav.newBicycles": "New Bicycles",
  "nav.usedBicycles": "Used Bicycles",
  "nav.partsAccessories": "Parts & Accessories",
  "nav.dealers": "Dealers",
  "nav.showroomsShops": "Showrooms & Shops",
  "nav.showrooms": "Showrooms",
  "nav.motorcycleShops": "Motorcycle Shops",
  "nav.bicycleShops": "Bicycle Shops",
  "nav.partsShops": "Parts Shops",
  "nav.compare": "Compare",
  "nav.promotions": "Promotions",
  "nav.services": "Services",
  "nav.contact": "Contact",
  "nav.sellVehicle": "Sell Your Vehicle",
  "nav.wishlist": "Wishlist",
  "nav.login": "Login",
  "nav.register": "Register",
  "nav.myAccount": "My Account",
  "nav.logout": "Logout",

  // Authentication
  "auth.email": "Email Address",
  "auth.phone": "Phone Number",
  "auth.password": "Password",
  "auth.confirmPassword": "Confirm Password",
  "auth.fullName": "Full Name",
  "auth.login": "Login to Your Account",
  "auth.register": "Create an Account",
  "auth.forgotPassword": "Forgot Password?",
  "auth.changePassword": "Change Password",

  // Homepage
  "home.heroTitle": "Find Your Perfect Vehicle",
  "home.heroDescription":
    "Discover cars, motorcycles, bicycles and automotive services in Bangladesh.",
  "home.findVehicle": "Find Your Vehicle",
  "home.featuredCars": "Featured Cars",
  "home.latestCars": "Latest Cars",
  "home.popularBrands": "Popular Brands",
  "home.viewAll": "View All",
} as const;

type TranslationKey = keyof typeof en;

const bn: Record<TranslationKey, string> = {
  // Common
  "common.loading": "লোড হচ্ছে...",
  "common.search": "খুঁজুন",
  "common.cancel": "বাতিল",
  "common.save": "পরিবর্তন সংরক্ষণ করুন",
  "common.delete": "মুছে ফেলুন",
  "common.edit": "সম্পাদনা",
  "common.viewDetails": "বিস্তারিত দেখুন",
  "common.back": "পেছনে",
  "common.next": "পরবর্তী",
  "common.previous": "পূর্ববর্তী",
  "common.submit": "জমা দিন",
  "common.confirm": "নিশ্চিত করুন",
  "common.close": "বন্ধ করুন",
  "common.noResults": "কোনো ফলাফল পাওয়া যায়নি",
  "common.error": "কিছু একটা সমস্যা হয়েছে",
  "common.success": "সফলভাবে সম্পন্ন হয়েছে",

  // Navigation
  "nav.home": "হোম",
  "nav.cars": "গাড়ি",
  "nav.newCars": "নতুন গাড়ি",
  "nav.usedCars": "ব্যবহৃত গাড়ি",
  "nav.motorcycles": "মোটরসাইকেল",
  "nav.newMotorcycles": "নতুন মোটরসাইকেল",
  "nav.usedMotorcycles": "ব্যবহৃত মোটরসাইকেল",
  "nav.bicycles": "সাইকেল",
  "nav.newBicycles": "নতুন সাইকেল",
  "nav.usedBicycles": "ব্যবহৃত সাইকেল",
  "nav.partsAccessories": "পার্টস ও অ্যাক্সেসরিজ",
  "nav.dealers": "ডিলার",
  "nav.showroomsShops": "শোরুম ও শপ",
  "nav.showrooms": "শোরুম",
  "nav.motorcycleShops": "মোটরসাইকেল শপ",
  "nav.bicycleShops": "সাইকেল শপ",
  "nav.partsShops": "পার্টস শপ",
  "nav.compare": "তুলনা করুন",
  "nav.promotions": "অফার",
  "nav.services": "সার্ভিস",
  "nav.contact": "যোগাযোগ",
  "nav.sellVehicle": "আপনার গাড়ি বিক্রি করুন",
  "nav.wishlist": "পছন্দের তালিকা",
  "nav.login": "লগইন",
  "nav.register": "রেজিস্টার",
  "nav.myAccount": "আমার অ্যাকাউন্ট",
  "nav.logout": "লগআউট",

  // Authentication
  "auth.email": "ইমেইল ঠিকানা",
  "auth.phone": "ফোন নম্বর",
  "auth.password": "পাসওয়ার্ড",
  "auth.confirmPassword": "পাসওয়ার্ড নিশ্চিত করুন",
  "auth.fullName": "পুরো নাম",
  "auth.login": "আপনার অ্যাকাউন্টে লগইন করুন",
  "auth.register": "অ্যাকাউন্ট তৈরি করুন",
  "auth.forgotPassword": "পাসওয়ার্ড ভুলে গেছেন?",
  "auth.changePassword": "পাসওয়ার্ড পরিবর্তন করুন",

  // Homepage
  "home.heroTitle": "আপনার পছন্দের গাড়ি খুঁজুন",
  "home.heroDescription":
    "বাংলাদেশে গাড়ি, মোটরসাইকেল, সাইকেল এবং অটোমোটিভ সার্ভিস খুঁজুন।",
  "home.findVehicle": "আপনার গাড়ি খুঁজুন",
  "home.featuredCars": "বিশেষ গাড়ি",
  "home.latestCars": "সর্বশেষ গাড়ি",
  "home.popularBrands": "জনপ্রিয় ব্র্যান্ড",
  "home.viewAll": "সব দেখুন",
};

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function getInitialLanguage(): Language {
  try {
    const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);

    if (savedLanguage === "bn" || savedLanguage === "en") {
      return savedLanguage;
    }
  } catch {
    // Use the default language if localStorage is unavailable.
  }

  return "en";
}

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);

  const setLanguage = useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage);

    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    } catch {
      // Language still changes for the current session.
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      return language === "bn" ? bn[key] : en[key];
    },
    [language],
  );

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const contextValue = useMemo(
    () => ({
      language,
      setLanguage,
      t,
    }),
    [language, setLanguage, t],
  );

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside a LanguageProvider.");
  }

  return context;
}

export type { TranslationKey };
