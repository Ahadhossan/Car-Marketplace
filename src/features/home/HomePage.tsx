import { motion } from "framer-motion";
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CarFront,
  Store,
  BadgeCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

import CarSearch from "./components/CarSearch";
import FeaturedNewCars from "./components/FeaturedNewCars";
import FeaturedCars from "./components/FeaturedCars";
import SpecialOffersSection from "./components/SpecialOffersSection";
import PopularBrands from "./components/PopularBrands";
import CarCategories from "./components/CarCategories";
import SellerCTA from "./components/SellerCTA";

function HomePage() {
  return (
    <>
      {/* HERO SECTION */}
      <section className="relative flex min-h-[650px] items-center overflow-hidden bg-[#101214] md:min-h-[720px]">
        {/* Background Image */}
        <img
          src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=2000&q=90"
          alt="Premium luxury car"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#101214] via-[#101214]/90 to-[#101214]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101214]/90 via-transparent to-[#101214]/20" />

        {/* Decorative Glow */}
        <div className="absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-[#B7F36B]/10 blur-[120px]" />

        <div className="relative mx-auto w-full max-w-7xl px-5 py-24 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-3xl"
          >
            {/* Badge */}
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#B7F36B]/30 bg-[#B7F36B]/10 px-4 py-2 text-xs font-semibold tracking-wide text-[#B7F36B] backdrop-blur-md sm:text-sm">
              <Sparkles size={16} />
              Bangladesh's Smarter Car Marketplace
            </div>

            {/* Heading */}
            <h1 className="font-heading text-5xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-[70px]">
              Find Your Dream Car,
              <span className="mt-2 block text-[#B7F36B]">
                Drive Your Future.
              </span>
            </h1>

            {/* Description */}
            <p className="mt-7 max-w-xl text-base leading-8 text-gray-300 md:text-lg">
              Discover new and used cars, compare your favorite models and
              connect with trusted dealers across Bangladesh. Your next journey
              starts here.
            </p>

            {/* Action Buttons */}

            {/* Action Buttons */}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/new-cars"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#B7F36B] px-6 py-4 text-sm font-bold text-[#101214] shadow-lg shadow-[#B7F36B]/10 transition duration-300 hover:-translate-y-1 hover:bg-[#a4df59]"
              >
                <CarFront size={19} />
                Explore New Cars
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                to="/cars"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-4 text-sm font-bold text-white backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-[#B7F36B] hover:text-[#B7F36B]"
              >
                Explore Used Cars
              </Link>

              <Link
                to="/sell-car"
                className="group inline-flex items-center gap-2 rounded-xl border border-[#B7F36B]/50 bg-[#B7F36B]/10 px-6 py-4 text-sm font-bold text-[#B7F36B] backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-[#B7F36B] hover:text-[#101214]"
              >
                <Store size={19} />
                Sell Your Car
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/15 pt-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B7F36B]/10 text-[#B7F36B]">
                  <ShieldCheck size={21} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    Trusted Marketplace
                  </p>
                  <p className="text-xs text-gray-400">Shop with confidence</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B7F36B]/10 text-[#B7F36B]">
                  <BadgeCheck size={21} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    Verified Dealers
                  </p>
                  <p className="text-xs text-gray-400">Connect with dealers</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B7F36B]/10 text-[#B7F36B]">
                  <Store size={21} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    Easy Car Discovery
                  </p>
                  <p className="text-xs text-gray-400">New and used vehicles</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SEARCH PANEL */}
      <CarSearch />

      {/* FEATURED NEW CARS */}
      <FeaturedNewCars />

      {/* FEATURED USED CARS */}
      <FeaturedCars />

      {/* SPECIAL OFFERS & PROMOTIONS */}
      <SpecialOffersSection />

      {/* POPULAR BRANDS */}
      <PopularBrands />

      {/* BODY TYPES */}
      <CarCategories />

      {/* SELLER CTA */}
      <SellerCTA />
    </>
  );
}

export default HomePage;
