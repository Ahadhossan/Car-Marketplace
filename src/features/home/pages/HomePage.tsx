import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CarFront,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react";

import { Link } from "react-router-dom";

import CarSearch from "../components/CarSearch";
import PopularSearches from "../components/PopularSearches";
import FeaturedNewCars from "../components/FeaturedNewCars";
import FeaturedCars from "../components/FeaturedCars";
import SpecialOffersSection from "../components/SpecialOffersSection";
import PopularBrands from "../components/PopularBrands";
import CarCategories from "../components/CarCategories";
import FeaturedShowrooms from "../components/FeaturedShowrooms";
import RecentlyViewedCars from "../components/RecentlyViewedCars";
import SellerCTA from "../components/SellerCTA";

const heroSlides = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1920&q=75",
    alt: "Premium luxury sports car",
    eyebrow: "YOUR JOURNEY STARTS HERE",
    title: "Find Your Dream Car,",
    highlight: "Drive Your Future.",
    description:
      "Discover new and pre-owned cars from trusted dealers and sellers across Bangladesh.",
  },
  {
    id: 2,
    image:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1920&q=75",
    alt: "Modern sports car on the road",
    eyebrow: "EXPLORE THE LATEST MODELS",
    title: "Discover Your Next",
    highlight: "New Car.",
    description:
      "Explore the latest models, compare features and find the right car for your lifestyle.",
  },
  {
    id: 3,
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1920&q=75",
    alt: "Premium car in a scenic location",
    eyebrow: "SELL WITH CONFIDENCE",
    title: "Ready for a New",
    highlight: "Adventure?",
    description:
      "List your car and connect with potential buyers through Bangladesh's car marketplace.",
  },
];

const AUTO_SLIDE_INTERVAL = 5000;

const HomePage = () => {
  const prefersReducedMotion = useReducedMotion();

  const [activeSlide, setActiveSlide] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );

  const currentSlide = heroSlides[activeSlide];

  const shouldAutoplay = !prefersReducedMotion && !isPaused && isPageVisible;

  // --------------------------------------------------
  // Slider Navigation
  // --------------------------------------------------

  const goToNext = useCallback(() => {
    setActiveSlide((previous) => (previous + 1) % heroSlides.length);
  }, []);

  const goToPrevious = useCallback(() => {
    setActiveSlide(
      (previous) => (previous - 1 + heroSlides.length) % heroSlides.length,
    );
  }, []);

  const goToSlide = useCallback((index: number) => {
    if (index < 0 || index >= heroSlides.length) return;

    setActiveSlide(index);
  }, []);

  // --------------------------------------------------
  // Autoplay
  // Manual navigation automatically resets this timer.
  // --------------------------------------------------

  useEffect(() => {
    if (!shouldAutoplay) return;

    const interval = window.setInterval(() => {
      setActiveSlide((previous) => (previous + 1) % heroSlides.length);
    }, AUTO_SLIDE_INTERVAL);

    return () => window.clearInterval(interval);
  }, [shouldAutoplay, activeSlide]);

  // --------------------------------------------------
  // Browser Visibility
  // Pause autoplay when the tab is inactive.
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
  // Reduced Motion Preference
  // --------------------------------------------------

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsPaused(true);
    }
  }, [prefersReducedMotion]);

  return (
    <main className="min-h-screen overflow-hidden bg-background">
      {/* Hero Slider */}
      <section
        className="relative isolate flex min-h-[620px] items-center overflow-hidden bg-[#080b12] sm:min-h-[680px] lg:min-h-[760px]"
        aria-roledescription="carousel"
        aria-label="AutoNest featured cars"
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
                key={currentSlide.id}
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

            {/* Hero Actions */}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {/* Buy New Car */}
              <Link
                to="/new-cars"
                className="group inline-flex min-h-13 items-center justify-center gap-3 rounded-xl bg-[var(--accent)] px-7 py-4 text-sm font-bold text-[#101510] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_35px_rgba(183,243,107,0.2)]"
              >
                Buy New Car
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              {/* Buy Used Car */}
              <Link
                to="/cars"
                className="inline-flex min-h-13 items-center justify-center gap-3 rounded-xl border border-white/25 bg-white/5 px-7 py-4 text-sm font-bold text-white backdrop-blur-md transition-all duration-300 hover:border-white/50 hover:bg-white/10"
              >
                Buy Used Car
                <CarFront size={18} />
              </Link>

              {/* Sell Your Car */}
              <Link
                to="/sell-car"
                className="inline-flex min-h-13 items-center justify-center gap-3 rounded-xl border border-white/25 bg-white/5 px-7 py-4 text-sm font-bold text-white backdrop-blur-md transition-all duration-300 hover:border-[var(--accent)] hover:bg-white/10"
              >
                Sell Your Car
                <Store size={18} />
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-4 border-t border-white/10 pt-7">
              <div className="flex items-center gap-2 text-xs text-gray-300">
                <ShieldCheck size={17} className="text-[var(--accent)]" />
                <span>Trusted Marketplace</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-300">
                <BadgeCheck size={17} className="text-[var(--accent)]" />
                <span>Dealer Network</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-300">
                <CarFront size={17} className="text-[var(--accent)]" />
                <span>New & Used Cars</span>
              </div>
            </div>
          </div>
        </div>

        {/* Slider Controls */}
        <div className="absolute bottom-16 left-0 right-0 z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 sm:bottom-20 sm:px-6 lg:px-8">
          {/* Slide Indicators */}
          <div className="flex items-center gap-2.5" aria-label="Choose slide">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goToSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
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
            {/* Autoplay Toggle */}
            {!prefersReducedMotion && (
              <button
                type="button"
                onClick={() => setIsPaused((previous) => !previous)}
                aria-label={isPaused ? "Resume slideshow" : "Pause slideshow"}
                aria-pressed={isPaused}
                title={isPaused ? "Resume slideshow" : "Pause slideshow"}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white backdrop-blur-md transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#101510]"
              >
                {isPaused ? <Play size={16} /> : <Pause size={16} />}
              </button>
            )}

            {/* Previous */}
            <button
              type="button"
              onClick={goToPrevious}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white backdrop-blur-md transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#101510]"
            >
              <ArrowLeft size={18} />
            </button>

            {/* Next */}
            <button
              type="button"
              onClick={goToNext}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white backdrop-blur-md transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#101510]"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Homepage Sections */}
      <CarSearch />

      <PopularSearches />

      <FeaturedNewCars />

      <FeaturedCars />

      <SpecialOffersSection />

      <PopularBrands />

      <CarCategories />

      <FeaturedShowrooms />

      <RecentlyViewedCars />

      <SellerCTA />
    </main>
  );
};

export default HomePage;
