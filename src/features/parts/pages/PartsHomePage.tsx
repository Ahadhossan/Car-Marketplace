import {
  ArrowRight,
  Bike,
  CarFront,
  Cog,
  Package,
  ShieldCheck,
  ShoppingBag,
  Wrench,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../../i18n/useLanguage";

const translations = {
  en: {
    eyebrow: "AUTONEST PARTS MARKETPLACE",
    title: "Find the Right Parts",
    highlight: "For Every Ride.",
    description:
      "Explore parts and accessories for cars, motorcycles and bicycles. Discover the components you need for maintenance, upgrades and everyday riding.",
    browseParts: "Browse All Parts",
    categoriesTitle: "Shop by Vehicle Type",
    categoriesDescription:
      "Choose a vehicle category and explore its dedicated parts and accessories.",
    explore: "Explore Parts",
    toolsTitle: "Tools & Workshop Equipment",
    toolsDescription:
      "Discover tools and equipment for vehicle maintenance, repair and workshop needs.",
    exploreTools: "Explore Tools",
    benefits: [
      {
        title: "Multiple Categories",
        description: "Parts for cars, motorcycles and bicycles.",
      },
      {
        title: "Compatibility Focus",
        description: "Find components suited to your vehicle.",
      },
      {
        title: "Convenient Shopping",
        description: "Explore products from the AutoNest marketplace.",
      },
    ],
    categories: [
      {
        title: "Car Parts & Accessories",
        description:
          "Explore automotive components, replacement parts and accessories for your car.",
        label: "CAR PARTS",
        items: [
          {
            title: "Engine & Mechanical",
            path: "/parts/car/engine-mechanical",
          },
          {
            title: "Electrical & Electronics",
            path: "/parts/car/electrical-electronics",
          },
          {
            title: "Exterior & Body Parts",
            path: "/parts/car/exterior-body-parts",
          },
          { title: "Interior & Comfort", path: "/parts/car/interior-comfort" },
          { title: "Wheels & Tyres", path: "/parts/car/wheels-tyres" },
          {
            title: "Brakes & Suspension",
            path: "/parts/car/brakes-suspension",
          },
          { title: "Lubricants & Care", path: "/parts/car/lubricants-care" },
          {
            title: "Safety & Accessories",
            path: "/parts/car/safety-accessories",
          },
        ],
      },
      {
        title: "Motorcycle Parts & Accessories",
        description:
          "Find motorcycle components, riding accessories and maintenance essentials.",
        label: "MOTORCYCLE PARTS",
        items: [
          {
            title: "Engine & Mechanical",
            path: "/parts/motorcycle/engine-mechanical",
          },
          { title: "Body & Exterior", path: "/parts/motorcycle/body-exterior" },
          {
            title: "Tyres, Wheels & Brakes",
            path: "/parts/motorcycle/tyres-wheels-brakes",
          },
          {
            title: "Helmets & Riding Gear",
            path: "/parts/motorcycle/helmets-riding-gear",
          },
          {
            title: "Electrical & Lighting",
            path: "/parts/motorcycle/electrical-electronics",
          },
          {
            title: "Lubricants & Accessories",
            path: "/parts/motorcycle/lubricants-accessories",
          },
        ],
      },
      {
        title: "Bicycle Parts & Accessories",
        description:
          "Explore bicycle components, cycling accessories and essential equipment.",
        label: "BICYCLE PARTS",
        items: [
          { title: "Frames & Forks", path: "/parts/bicycle/frames-forks" },
          {
            title: "Chains, Gears & Pedals",
            path: "/parts/bicycle/chains-gears-pedals",
          },
          { title: "Brakes & Wheels", path: "/parts/bicycle/brakes-wheels" },
          {
            title: "Saddles & Handlebars",
            path: "/parts/bicycle/saddles-handlebars",
          },
          { title: "Lights & Safety", path: "/parts/bicycle/lights-safety" },
          {
            title: "Repair Tools & Kits",
            path: "/parts/bicycle/repair-tools-kits",
          },
        ],
      },
    ],
  },
  bn: {
    eyebrow: "অটোনেস্ট পার্টস মার্কেটপ্লেস",
    title: "আপনার প্রয়োজনীয় পার্টস খুঁজুন",
    highlight: "প্রতিটি যানের জন্য।",
    description:
      "গাড়ি, মোটরসাইকেল ও সাইকেলের পার্টস এবং অ্যাক্সেসরিজ খুঁজুন। রক্ষণাবেক্ষণ, আপগ্রেড ও দৈনন্দিন ব্যবহারের প্রয়োজনীয় পণ্য আবিষ্কার করুন।",
    browseParts: "সব পার্টস দেখুন",
    categoriesTitle: "যানের ধরন অনুযায়ী কিনুন",
    categoriesDescription:
      "যানের ক্যাটাগরি নির্বাচন করে নির্দিষ্ট পার্টস ও অ্যাক্সেসরিজ খুঁজুন।",
    explore: "পার্টস দেখুন",
    toolsTitle: "টুলস ও ওয়ার্কশপ সরঞ্জাম",
    toolsDescription:
      "যানবাহনের রক্ষণাবেক্ষণ, মেরামত ও ওয়ার্কশপের প্রয়োজনীয় টুলস এবং সরঞ্জাম খুঁজুন।",
    exploreTools: "টুলস দেখুন",
    benefits: [
      {
        title: "বিভিন্ন ক্যাটাগরি",
        description: "গাড়ি, মোটরসাইকেল ও সাইকেলের পার্টস।",
      },
      {
        title: "সামঞ্জস্যপূর্ণ পার্টস",
        description: "আপনার যানের উপযোগী যন্ত্রাংশ খুঁজুন।",
      },
      {
        title: "সহজ কেনাকাটা",
        description: "AutoNest মার্কেটপ্লেসে পণ্য ঘুরে দেখুন।",
      },
    ],
    categories: [
      {
        title: "গাড়ির পার্টস ও অ্যাক্সেসরিজ",
        description:
          "গাড়ির বিভিন্ন যন্ত্রাংশ, রিপ্লেসমেন্ট পার্টস ও প্রয়োজনীয় অ্যাক্সেসরিজ খুঁজুন।",
        label: "গাড়ির পার্টস",
        items: [
          {
            title: "ইঞ্জিন ও মেকানিক্যাল",
            path: "/parts/car/engine-mechanical",
          },
          {
            title: "ইলেকট্রিক্যাল ও ইলেকট্রনিক্স",
            path: "/parts/car/electrical-electronics",
          },
          {
            title: "এক্সটেরিয়র ও বডি পার্টস",
            path: "/parts/car/exterior-body-parts",
          },
          { title: "ইন্টেরিয়র ও কমফোর্ট", path: "/parts/car/interior-comfort" },
          { title: "হুইল ও টায়ার", path: "/parts/car/wheels-tyres" },
          { title: "ব্রেক ও সাসপেনশন", path: "/parts/car/brakes-suspension" },
          { title: "লুব্রিকেন্ট ও কেয়ার", path: "/parts/car/lubricants-care" },
          {
            title: "সেফটি ও অ্যাক্সেসরিজ",
            path: "/parts/car/safety-accessories",
          },
        ],
      },
      {
        title: "মোটরসাইকেলের পার্টস ও অ্যাক্সেসরিজ",
        description:
          "মোটরসাইকেলের যন্ত্রাংশ, রাইডিং অ্যাক্সেসরিজ ও রক্ষণাবেক্ষণের পণ্য খুঁজুন।",
        label: "মোটরসাইকেলের পার্টস",
        items: [
          {
            title: "ইঞ্জিন ও মেকানিক্যাল",
            path: "/parts/motorcycle/engine-mechanical",
          },
          {
            title: "বডি ও এক্সটেরিয়র",
            path: "/parts/motorcycle/body-exterior",
          },
          {
            title: "টায়ার, হুইল ও ব্রেক",
            path: "/parts/motorcycle/tyres-wheels-brakes",
          },
          {
            title: "হেলমেট ও রাইডিং গিয়ার",
            path: "/parts/motorcycle/helmets-riding-gear",
          },
          {
            title: "ইলেকট্রিক্যাল ও লাইটিং",
            path: "/parts/motorcycle/electrical-electronics",
          },
          {
            title: "লুব্রিকেন্ট ও অ্যাক্সেসরিজ",
            path: "/parts/motorcycle/lubricants-accessories",
          },
        ],
      },
      {
        title: "সাইকেলের পার্টস ও অ্যাক্সেসরিজ",
        description:
          "সাইকেলের যন্ত্রাংশ, সাইক্লিং অ্যাক্সেসরিজ ও প্রয়োজনীয় সরঞ্জাম খুঁজুন।",
        label: "সাইকেলের পার্টস",
        items: [
          { title: "ফ্রেম ও ফর্ক", path: "/parts/bicycle/frames-forks" },
          {
            title: "চেইন, গিয়ার ও প্যাডেল",
            path: "/parts/bicycle/chains-gears-pedals",
          },
          { title: "ব্রেক ও হুইল", path: "/parts/bicycle/brakes-wheels" },
          {
            title: "স্যাডল ও হ্যান্ডেলবার",
            path: "/parts/bicycle/saddles-handlebars",
          },
          { title: "লাইট ও সেফটি", path: "/parts/bicycle/lights-safety" },
          {
            title: "রিপেয়ার টুলস ও কিট",
            path: "/parts/bicycle/repair-tools-kits",
          },
        ],
      },
    ],
  },
};

const categoryIcons = [CarFront, Bike, Cog];

const PartsHomePage = () => {
  const { language } = useLanguage();
  const t = language === "bn" ? translations.bn : translations.en;

  return (
    <main className="min-h-screen overflow-hidden bg-background">
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[#080b12]">
        <div
          className="absolute -right-40 top-0 -z-10 h-[480px] w-[480px] rounded-full bg-[var(--accent)]/10 blur-[140px]"
          aria-hidden="true"
        />

        <div
          className="absolute -bottom-48 -left-32 -z-10 h-[420px] w-[420px] rounded-full bg-emerald-500/10 blur-[130px]"
          aria-hidden="true"
        />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 backdrop-blur-md">
              <ShoppingBag size={15} className="text-[var(--accent)]" />
              <span className="text-[10px] font-bold tracking-[0.18em] text-white/85 sm:text-xs">
                {t.eyebrow}
              </span>
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t.title}
              <span className="mt-2 block text-[var(--accent)]">
                {t.highlight}
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-gray-300 sm:text-base sm:leading-8">
              {t.description}
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#vehicle-categories"
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[#101510] transition hover:-translate-y-1 hover:shadow-lg"
              >
                {t.browseParts}
                <ArrowRight size={18} />
              </a>

              <Link
                to="/parts/tools"
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl border border-white/25 bg-white/5 px-6 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:border-[var(--accent)] hover:bg-white/10"
              >
                <Wrench size={17} />
                {t.exploreTools}
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl backdrop-blur-xl sm:p-8">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[var(--accent)]/10 blur-3xl" />

              <div className="relative grid grid-cols-2 gap-4">
                {categoryIcons.map((Icon, index) => (
                  <div
                    key={t.categories[index].label}
                    className={`flex min-h-40 flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.06] p-5 ${
                      index % 2 === 1 ? "mt-8" : ""
                    }`}
                  >
                    <Icon size={34} className="text-[var(--accent)]" />
                    <span className="text-sm font-bold text-white">
                      {t.categories[index].label}
                    </span>
                  </div>
                ))}

                <div className="mt-8 flex min-h-40 flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.06] p-5">
                  <Wrench size={34} className="text-[var(--accent)]" />
                  <span className="text-sm font-bold text-white">
                    {t.toolsTitle}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MARKETPLACE BENEFITS */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-3 lg:px-8">
          {t.benefits.map((benefit, index) => {
            const icons = [Package, ShieldCheck, ShoppingBag];
            const Icon = icons[index];

            return (
              <div key={benefit.title} className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                  <Icon size={21} />
                </div>

                <div>
                  <h2 className="text-sm font-bold text-foreground">
                    {benefit.title}
                  </h2>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* VEHICLE CATEGORIES */}
      <section
        id="vehicle-categories"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="mb-10 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">
            {t.eyebrow}
          </span>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t.categoriesTitle}
          </h2>

          <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
            {t.categoriesDescription}
          </p>
        </div>

        <div className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3">
          {t.categories.map((category, index) => {
            const Icon = categoryIcons[index];

            return (
              <article
                key={category.label}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]/60 hover:shadow-xl"
              >
                <div className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[var(--accent)]/5 blur-3xl transition group-hover:bg-[var(--accent)]/15" />

                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)] transition group-hover:bg-[var(--accent)] group-hover:text-[#101510]">
                  <Icon size={28} />
                </div>

                <div className="relative mt-6">
                  <h3 className="text-lg font-bold text-foreground">
                    {category.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {category.description}
                  </p>
                </div>

                <div className="relative mt-6 border-t border-border pt-5">
                  <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {t.explore}
                  </h4>

                  <div className="space-y-1">
                    {category.items.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-[var(--accent)]/10 hover:text-[var(--accent)]"
                      >
                        <span>{item.title}</span>
                        <ArrowRight
                          size={15}
                          className="shrink-0 transition group-hover:translate-x-0.5"
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* TOOLS & WORKSHOP */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-surface p-7 sm:p-10 lg:p-14">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[var(--accent)]/10 blur-[100px]" />

          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                <Wrench size={25} />
              </div>

              <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
                {t.toolsTitle}
              </h2>

              <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
                {t.toolsDescription}
              </p>
            </div>

            <Link
              to="/parts/tools"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[#101510] transition hover:-translate-y-1"
            >
              {t.exploreTools}
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default PartsHomePage;
