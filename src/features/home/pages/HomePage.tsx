import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bike,
  CarFront,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useLanguage } from "../../../i18n/useLanguage";

import CarSearch from "../components/CarSearch";
import PopularSearches from "../components/PopularSearches";

// Car Featured Sections
import FeaturedNewCars from "../components/FeaturedNewCars";
import FeaturedCars from "../components/FeaturedCars";

// Motorcycle Featured Sections
import FeaturedNewMotorcycles from "../components/FeaturedNewMotorcycles";
import FeaturedUsedMotorcycles from "../components/FeaturedUsedMotorcycles";

// Bicycle Featured Sections
import FeaturedNewBicycles from "../components/FeaturedNewBicycles";
import FeaturedUsedBicycles from "../components/FeaturedUsedBicycles";

// Other Homepage Sections
import SpecialOffersSection from "../components/SpecialOffersSection";
import PopularBrands from "../components/PopularBrands";
import CarCategories from "../components/CarCategories";
import FeaturedShowrooms from "../components/FeaturedShowrooms";
import RecentlyViewedCars from "../components/RecentlyViewedCars";
import SellerCTA from "../components/SellerCTA";

const AUTO_SLIDE_INTERVAL = 5000;

const translations = {
  en: {
    heroLabel: "AutoNest Marketplace",
    slides: [
      {
        eyebrow: "YOUR JOURNEY STARTS HERE",
        title: "Find Your Dream Vehicle,",
        highlight: "Drive Your Future.",
        description:
          "Discover cars, motorcycles and bicycles from trusted dealers and sellers across Bangladesh.",
        alt: "Premium vehicle marketplace",
      },
      {
        eyebrow: "EXPLORE THE LATEST MODELS",
        title: "Discover Your Next",
        highlight: "New Vehicle.",
        description:
          "Explore new cars, motorcycles and bicycles. Compare options and find the right vehicle for your lifestyle.",
        alt: "Explore new vehicles",
      },
      {
        eyebrow: "SELL WITH CONFIDENCE",
        title: "Ready for a New",
        highlight: "Adventure?",
        description:
          "List your vehicle on AutoNest and connect with potential buyers across Bangladesh.",
        alt: "Vehicle marketplace for sellers",
      },
    ],
    actions: [
      { label: "New Cars", path: "/new-cars", category: "car" },
      { label: "Used Cars", path: "/cars", category: "car" },
      {
        label: "Motorcycles",
        path: "/motorcycles",
        category: "motorcycle",
      },
      {
        label: "Bicycles",
        path: "/bicycles",
        category: "bicycle",
      },
    ],
    sell: "Sell Your Vehicle",
    trust: [
      "Trusted Marketplace",
      "Dealer & Seller Network",
      "Multiple Vehicle Categories",
    ],
    chooseSlide: "Choose slide",
    goToSlide: "Go to slide",
    pause: "Pause slideshow",
    resume: "Resume slideshow",
    previous: "Previous slide",
    next: "Next slide",
  },
  bn: {
    heroLabel: "অটোনেস্ট মার্কেটপ্লেস",
    slides: [
      {
        eyebrow: "আপনার যাত্রা শুরু হোক এখান থেকে",
        title: "আপনার পছন্দের যানবাহন খুঁজুন,",
        highlight: "এগিয়ে যান ভবিষ্যতের পথে।",
        description:
          "বাংলাদেশজুড়ে বিশ্বস্ত ডিলার ও বিক্রেতাদের কাছ থেকে গাড়ি, মোটরসাইকেল এবং সাইকেল খুঁজুন।",
        alt: "যানবাহন কেনাবেচার মার্কেটপ্লেস",
      },
      {
        eyebrow: "নতুন মডেলগুলো ঘুরে দেখুন",
        title: "আপনার পরবর্তী",
        highlight: "নতুন যানবাহন খুঁজুন।",
        description:
          "নতুন গাড়ি, মোটরসাইকেল এবং সাইকেল দেখুন। বিভিন্ন বিকল্প তুলনা করে আপনার পছন্দের যানবাহন বেছে নিন।",
        alt: "নতুন যানবাহন খুঁজুন",
      },
      {
        eyebrow: "আত্মবিশ্বাসের সাথে বিক্রি করুন",
        title: "নতুন একটি",
        highlight: "যাত্রার জন্য প্রস্তুত?",
        description:
          "AutoNest-এ আপনার যানবাহনের লিস্টিং তৈরি করুন এবং বাংলাদেশের সম্ভাব্য ক্রেতাদের সাথে যুক্ত হন।",
        alt: "বিক্রেতাদের জন্য যানবাহনের মার্কেটপ্লেস",
      },
    ],
    actions: [
      { label: "নতুন গাড়ি", path: "/new-cars", category: "car" },
      { label: "ব্যবহৃত গাড়ি", path: "/cars", category: "car" },
      {
        label: "মোটরসাইকেল",
        path: "/motorcycles",
        category: "motorcycle",
      },
      {
        label: "সাইকেল",
        path: "/bicycles",
        category: "bicycle",
      },
    ],
    sell: "যানবাহন বিক্রি করুন",
    trust: [
      "বিশ্বস্ত মার্কেটপ্লেস",
      "ডিলার ও বিক্রেতা নেটওয়ার্ক",
      "বিভিন্ন যানবাহনের ক্যাটাগরি",
    ],
    chooseSlide: "স্লাইড নির্বাচন করুন",
    goToSlide: "স্লাইডে যান",
    pause: "স্লাইড বন্ধ করুন",
    resume: "স্লাইড চালু করুন",
    previous: "আগের স্লাইড",
    next: "পরের স্লাইড",
  },
};

const heroImages = [
  "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1920&q=75",
  "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1920&q=75",
  "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1920&q=75",
];

const HomePage = () => {
  const { language } = useLanguage();

  const t = language === "bn" ? translations.bn : translations.en;

  const prefersReducedMotion = useReducedMotion();

  const heroSlides = useMemo(
    () =>
      t.slides.map((slide, index) => ({
        ...slide,
        id: index + 1,
        image: heroImages[index],
      })),
    [t.slides],
  );

  const [activeSlide, setActiveSlide] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const [isPageVisible, setIsPageVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );

  const currentSlide = heroSlides[activeSlide] ?? heroSlides[0];

  const shouldAutoplay = !prefersReducedMotion && !isPaused && isPageVisible;

  // --------------------------------------------------
  // Slider Navigation
  // --------------------------------------------------

  const goToNext = useCallback(() => {
    setActiveSlide((previous) => (previous + 1) % heroSlides.length);
  }, [heroSlides.length]);

  const goToPrevious = useCallback(() => {
    setActiveSlide(
      (previous) => (previous - 1 + heroSlides.length) % heroSlides.length,
    );
  }, [heroSlides.length]);

  const goToSlide = useCallback(
    (index: number) => {
      if (index < 0 || index >= heroSlides.length) return;
      setActiveSlide(index);
    },
    [heroSlides.length],
  );

  // --------------------------------------------------
  // Autoplay
  // --------------------------------------------------

  useEffect(() => {
    if (!shouldAutoplay) return;

    const interval = window.setInterval(() => {
      setActiveSlide((previous) => (previous + 1) % heroSlides.length);
    }, AUTO_SLIDE_INTERVAL);

    return () => window.clearInterval(interval);
  }, [shouldAutoplay, activeSlide, heroSlides.length]);

  // --------------------------------------------------
  // Browser Visibility
  // --------------------------------------------------

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPageVisible(!document.hidden);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // --------------------------------------------------
  // Image Fallback
  // --------------------------------------------------

  useEffect(() => {
    setImageFailed(false);
  }, [activeSlide]);

  // --------------------------------------------------
  // Keep slide index valid
  // --------------------------------------------------

  useEffect(() => {
    setActiveSlide((previous) =>
      previous >= heroSlides.length ? 0 : previous,
    );
  }, [heroSlides.length]);

  return (
    <main className="min-h-screen overflow-hidden bg-background">
      {/* ==================================================
          HERO SLIDER
      ================================================== */}

      <section
        className="relative isolate flex min-h-[620px] items-center overflow-hidden bg-[#080b12] sm:min-h-[680px] lg:min-h-[760px]"
        aria-roledescription="carousel"
        aria-label={t.heroLabel}
      >
        {/* Background Images */}
        <div
          className="absolute inset-0 -z-20 overflow-hidden"
          aria-hidden="true"
        >
          {!imageFailed && (
            <AnimatePresence mode="sync">
              <motion.img
                key={currentSlide.id}
                src={currentSlide.image}
                alt=""
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 1.1,
                  ease: "easeInOut",
                }}
                onError={() => setImageFailed(true)}
                loading={activeSlide === 0 ? "eager" : "lazy"}
                decoding="async"
                fetchPriority={activeSlide === 0 ? "high" : "auto"}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </AnimatePresence>
          )}

          {/* Fallback Background */}
          {imageFailed && (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#101820] via-[#080b12] to-[#1b2920]">
              <CarFront size={180} strokeWidth={0.7} className="text-white/5" />
            </div>
          )}
        </div>

        {/* Dark Overlay */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#080b12] via-[#080b12]/85 to-[#080b12]/25" />

        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#080b12] via-transparent to-[#080b12]/30" />

        {/* Decorative Glow */}
        <div className="absolute -right-40 top-1/4 -z-10 h-[420px] w-[420px] rounded-full bg-[var(--accent)]/10 blur-[140px]" />

        {/* Hero Content */}
        <div className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            {/* Dynamic Slide Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentSlide.id}-${language}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -16 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.65,
                  ease: "easeInOut",
                }}
                aria-live="off"
              >
                {/* Eyebrow */}
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 backdrop-blur-md">
                  <Sparkles size={15} className="text-[var(--accent)]" />

                  <span className="text-[10px] font-bold tracking-[0.2em] text-white/85 sm:text-xs">
                    {currentSlide.eyebrow}
                  </span>
                </div>

                {/* Heading */}
                <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
                  {currentSlide.title}

                  <span className="mt-1 block text-[var(--accent)]">
                    {currentSlide.highlight}
                  </span>
                </h1>

                {/* Description */}
                <p className="mt-6 max-w-2xl text-sm leading-7 text-gray-300 sm:text-base sm:leading-8 lg:text-lg">
                  {currentSlide.description}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Vehicle Discovery Actions */}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {t.actions.map((action, index) => {
                const Icon = action.category === "car" ? CarFront : Bike;

                return (
                  <Link
                    key={action.path}
                    to={action.path}
                    className={`group inline-flex min-h-13 items-center justify-center gap-3 rounded-xl px-5 py-4 text-sm font-bold transition-all duration-300 ${
                      index === 0
                        ? "bg-[var(--accent)] text-[#101510] hover:-translate-y-1 hover:shadow-[0_10px_35px_rgba(183,243,107,0.2)]"
                        : "border border-white/25 bg-white/5 text-white backdrop-blur-md hover:border-[var(--accent)] hover:bg-white/10"
                    }`}
                  >
                    {action.label}
                    <Icon size={18} />
                  </Link>
                );
              })}

              {/* Sell Vehicle */}
              <Link
                to="/sell-car"
                className="inline-flex min-h-13 items-center justify-center gap-3 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-5 py-4 text-sm font-bold text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:bg-[var(--accent)]/20"
              >
                {t.sell}
                <Store size={18} className="text-[var(--accent)]" />
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-white/10 pt-7">
              <div className="flex items-center gap-2 text-xs text-gray-300">
                <ShieldCheck size={17} className="text-[var(--accent)]" />
                <span>{t.trust[0]}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-300">
                <BadgeCheck size={17} className="text-[var(--accent)]" />
                <span>{t.trust[1]}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-300">
                <Bike size={17} className="text-[var(--accent)]" />
                <span>{t.trust[2]}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Slider Controls */}
        <div className="absolute bottom-16 left-0 right-0 z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 sm:bottom-20 sm:px-6 lg:px-8">
          {/* Slide Indicators */}
          <div className="flex items-center gap-2.5" aria-label={t.chooseSlide}>
            {heroSlides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goToSlide(index)}
                aria-label={`${t.goToSlide} ${index + 1}`}
                aria-current={activeSlide === index ? "true" : undefined}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeSlide === index
                    ? "w-9 bg-[var(--accent)]"
                    : "w-2 bg-white/40 hover:bg-white/75"
                }`}
              />
            ))}
          </div>

          {/* Previous / Next / Autoplay Controls */}
          <div className="flex items-center gap-2">
            {!prefersReducedMotion && (
              <button
                type="button"
                onClick={() => setIsPaused((previous) => !previous)}
                aria-label={isPaused ? t.resume : t.pause}
                aria-pressed={isPaused}
                title={isPaused ? t.resume : t.pause}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white backdrop-blur-md transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#101510]"
              >
                {isPaused ? <Play size={16} /> : <Pause size={16} />}
              </button>
            )}

            {/* Previous */}
            <button
              type="button"
              onClick={goToPrevious}
              aria-label={t.previous}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white backdrop-blur-md transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#101510]"
            >
              <ArrowLeft size={18} />
            </button>

            {/* Next */}
            <button
              type="button"
              onClick={goToNext}
              aria-label={t.next}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white backdrop-blur-md transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#101510]"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* ==================================================
          VEHICLE SEARCH & DISCOVERY
      ================================================== */}

      <CarSearch />

      <PopularSearches />

      {/* ==================================================
          FEATURED CARS
      ================================================== */}

      <FeaturedNewCars />

      <FeaturedCars />

      {/* ==================================================
          FEATURED MOTORCYCLES
      ================================================== */}

      <FeaturedNewMotorcycles />

      <FeaturedUsedMotorcycles />

      {/* ==================================================
          FEATURED BICYCLES
      ================================================== */}

      <FeaturedNewBicycles />

      <FeaturedUsedBicycles />

      {/* ==================================================
          MARKETPLACE PROMOTIONS
      ================================================== */}

      <SpecialOffersSection />

      {/* ==================================================
          BRAND & CATEGORY DISCOVERY
      ================================================== */}

      <PopularBrands />

      <CarCategories />

      {/* ==================================================
          SHOWROOM DISCOVERY
      ================================================== */}

      <FeaturedShowrooms />

      {/* ==================================================
          RECENTLY VIEWED
      ================================================== */}

      <RecentlyViewedCars />

      {/* ==================================================
          SELLER CTA
      ================================================== */}

      <SellerCTA />
    </main>
  );
};

export default HomePage;
