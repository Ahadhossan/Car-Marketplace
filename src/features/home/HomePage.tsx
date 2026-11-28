import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import CarSearch from "./components/CarSearch";
import FeaturedCars from "./components/FeaturedCars";
import PopularBrands from "./components/PopularBrands";
import CarCategories from "./components/CarCategories";
import SellerCTA from "./components/SellerCTA";

function HomePage() {
  return (
    <>
      {/* HERO SECTION */}
      <section className="relative flex min-h-[620px] items-center overflow-hidden bg-[#101214] md:min-h-[700px]">
        <img
          src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=2000&q=90"
          alt="Premium car on the road"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#101214] via-[#101214]/90 to-[#101214]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101214]/80 via-transparent to-[#101214]/20" />

        <div className="relative mx-auto w-full max-w-7xl px-5 py-24 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#B7F36B]/30 bg-[#B7F36B]/10 px-4 py-2 text-sm font-medium text-[#B7F36B] backdrop-blur">
              <Sparkles size={16} />
              Discover a better way to buy and sell cars
            </div>

            <h1 className="font-heading text-5xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Find Your Dream Car,
              <span className="mt-2 block text-[#B7F36B]">
                Drive Your Future.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-gray-300 md:text-lg">
              Explore quality vehicles, compare your options and connect with
              sellers across Bangladesh. Your next journey starts with the right
              car.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/cars"
                className="inline-flex items-center gap-2 rounded-xl bg-[#B7F36B] px-6 py-4 text-sm font-bold text-[#101214] transition hover:-translate-y-0.5 hover:bg-[#a4df59]"
              >
                Explore Cars
                <ArrowRight size={18} />
              </Link>

              <div className="flex items-center gap-2 text-sm text-gray-300">
                <ShieldCheck size={19} className="text-[#B7F36B]" />A smarter
                car marketplace
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SEARCH PANEL */}
      <CarSearch />

      {/* FEATURED CARS */}
      <FeaturedCars />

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
