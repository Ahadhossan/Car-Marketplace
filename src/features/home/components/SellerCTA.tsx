import {
  ArrowRight,
  CarFront,
  CheckCircle2,
  Camera,
  Users,
  BadgeCheck,
  Bike,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../../i18n/useLanguage";

const translations = {
  en: {
    badge: "Become a Seller",
    titleStart: "Ready to Sell Your",
    titleEnd: "Vehicle?",
    description:
      "Connect with potential buyers and showcase your vehicle on AutoNest. Choose your vehicle category and create your listing to get started.",
    benefits: [
      "Create your vehicle listing",
      "Showcase your vehicle details and photos",
      "Connect with interested buyers",
    ],
    categoriesTitle: "Choose What You Want to Sell",
    categories: [
      {
        title: "Cars",
        description: "Sell your new or used car.",
        button: "Sell a Car",
        path: "/sell-car",
      },
      {
        title: "Motorcycles",
        description: "List your motorcycle for interested buyers.",
        button: "Sell a Motorcycle",
        path: "/sell-motorcycle",
      },
      {
        title: "Bicycles",
        description: "Find buyers for your bicycle.",
        button: "Sell a Bicycle",
        path: "/sell-bicycle",
      },
    ],
    sellerNote: "For individual sellers",
    showcaseTitle: "Showcase Your Vehicle",
    showcaseDescription: "Add vehicle details and photos to your listing.",
    reachTitle: "Reach Potential Buyers",
    reachDescription: "Make your vehicle discoverable to interested buyers.",
    manageTitle: "Manage Your Listing",
    manageDescription: "Keep your vehicle information up to date.",
  },
  bn: {
    badge: "বিক্রেতা হিসেবে যুক্ত হন",
    titleStart: "আপনার যানবাহন",
    titleEnd: "বিক্রি করতে প্রস্তুত?",
    description:
      "AutoNest-এ আপনার যানবাহন প্রদর্শন করুন এবং সম্ভাব্য ক্রেতাদের কাছে পৌঁছান। আপনার যানবাহনের ধরন নির্বাচন করে লিস্টিং তৈরি করুন।",
    benefits: [
      "আপনার যানবাহনের লিস্টিং তৈরি করুন",
      "যানবাহনের বিবরণ ও ছবি যুক্ত করুন",
      "আগ্রহী ক্রেতাদের সাথে যোগাযোগ করুন",
    ],
    categoriesTitle: "আপনি কী বিক্রি করতে চান?",
    categories: [
      {
        title: "গাড়ি",
        description: "নতুন অথবা ব্যবহৃত গাড়ি বিক্রি করুন।",
        button: "গাড়ি বিক্রি করুন",
        path: "/sell-car",
      },
      {
        title: "মোটরসাইকেল",
        description: "আপনার মোটরসাইকেলের লিস্টিং তৈরি করুন।",
        button: "মোটরসাইকেল বিক্রি করুন",
        path: "/sell-motorcycle",
      },
      {
        title: "সাইকেল",
        description: "আপনার সাইকেলের জন্য ক্রেতা খুঁজুন।",
        button: "সাইকেল বিক্রি করুন",
        path: "/sell-bicycle",
      },
    ],
    sellerNote: "ব্যক্তিগত বিক্রেতাদের জন্য",
    showcaseTitle: "যানবাহন প্রদর্শন করুন",
    showcaseDescription: "আপনার লিস্টিংয়ে যানবাহনের বিবরণ ও ছবি যুক্ত করুন।",
    reachTitle: "সম্ভাব্য ক্রেতাদের কাছে পৌঁছান",
    reachDescription: "আগ্রহী ক্রেতাদের কাছে আপনার যানবাহন দৃশ্যমান করুন।",
    manageTitle: "লিস্টিং পরিচালনা করুন",
    manageDescription: "আপনার যানবাহনের তথ্য হালনাগাদ রাখুন।",
  },
};

function SellerCTA() {
  const { language } = useLanguage();
  const t = language === "bn" ? translations.bn : translations.en;

  const sellerBenefits = [
    {
      icon: Camera,
      title: t.showcaseTitle,
      description: t.showcaseDescription,
    },
    {
      icon: Users,
      title: t.reachTitle,
      description: t.reachDescription,
    },
    {
      icon: BadgeCheck,
      title: t.manageTitle,
      description: t.manageDescription,
    },
  ];

  const categoryIcons = [CarFront, Bike, Bike];

  return (
    <section
      className="px-5 py-20 lg:px-8"
      aria-labelledby="seller-cta-heading"
    >
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-white/5 bg-[#191D20] px-7 py-14 md:px-14 lg:py-20">
        {/* Background Effects */}
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#B7F36B]/10 blur-[100px]" />

        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#B7F36B]/5 blur-[100px]" />

        <div className="relative grid items-center gap-12 lg:grid-cols-2">
          {/* Content */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#B7F36B]/20 bg-[#B7F36B]/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#B7F36B]">
              <CarFront size={15} />
              {t.badge}
            </span>

            <h2
              id="seller-cta-heading"
              className="mt-6 max-w-xl font-heading text-3xl font-extrabold leading-tight text-white md:text-5xl"
            >
              {t.titleStart}{" "}
              <span className="text-[#B7F36B]">{t.titleEnd}</span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-gray-400 md:text-base">
              {t.description}
            </p>

            {/* Benefits */}
            <ul className="mt-8 space-y-4">
              {t.benefits.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-sm text-gray-300"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#B7F36B]/10">
                    <CheckCircle2 size={15} className="text-[#B7F36B]" />
                  </span>

                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Visual */}
          <div className="relative flex min-h-72 items-center justify-center">
            <div className="absolute h-64 w-64 rounded-full bg-[#B7F36B]/5 blur-3xl md:h-80 md:w-80" />

            <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-[#B7F36B]/20 bg-[#B7F36B]/5 md:h-80 md:w-80">
              <div className="flex h-48 w-48 items-center justify-center rounded-full border border-[#B7F36B]/20 bg-[#B7F36B]/10 md:h-64 md:w-64">
                <CarFront
                  size={130}
                  strokeWidth={1}
                  className="text-[#B7F36B] md:h-40 md:w-40"
                />
              </div>

              {/* Decorative Benefit Cards */}
              <div className="absolute -left-3 top-8 rounded-xl border border-white/10 bg-[#22282B] p-3 shadow-xl md:-left-5">
                <Camera size={21} className="text-[#B7F36B]" />
              </div>

              <div className="absolute -right-3 bottom-10 rounded-xl border border-white/10 bg-[#22282B] p-3 shadow-xl md:-right-5">
                <BadgeCheck size={21} className="text-[#B7F36B]" />
              </div>
            </div>
          </div>
        </div>

        {/* Category Selling Options */}
        <div className="relative mt-14 border-t border-white/10 pt-8">
          <h3 className="mb-6 text-lg font-bold text-white md:text-xl">
            {t.categoriesTitle}
          </h3>

          <div className="grid gap-4 md:grid-cols-3">
            {t.categories.map((category, index) => {
              const Icon = categoryIcons[index];

              return (
                <div
                  key={category.path}
                  className="rounded-2xl border border-white/10 bg-[#22282B] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#B7F36B]/40"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B7F36B]/10">
                    <Icon size={23} className="text-[#B7F36B]" />
                  </div>

                  <h4 className="mt-4 text-base font-bold text-white">
                    {category.title}
                  </h4>

                  <p className="mt-2 min-h-10 text-xs leading-5 text-gray-400">
                    {category.description}
                  </p>

                  <Link
                    to={category.path}
                    className="group mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B7F36B] px-4 py-3 text-sm font-bold text-[#101214] transition duration-300 hover:bg-[#a4df59]"
                  >
                    {category.button}
                    <ArrowRight
                      size={17}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </Link>

                  <p className="mt-3 text-center text-[11px] text-gray-500">
                    {t.sellerNote}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Benefits */}
        <div className="relative mt-10 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
          {sellerBenefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div key={benefit.title} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B7F36B]/10">
                  <Icon size={19} className="text-[#B7F36B]" />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white">
                    {benefit.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-gray-400">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default SellerCTA;
