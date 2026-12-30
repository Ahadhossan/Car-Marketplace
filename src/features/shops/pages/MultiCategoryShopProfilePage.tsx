import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CalendarDays,
  CarFront,
  Bike,
  Clock,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Store,
  Wrench,
} from "lucide-react";

import { useShopStore } from "../store/shopStore";
import type { ShopCategory } from "../types/shop.types";
import { useLanguage } from "../../../i18n/useLanguage";

const categoryLabels: Record<ShopCategory, { en: string; bn: string }> = {
  "car-showroom": {
    en: "Car Showroom",
    bn: "গাড়ির শোরুম",
  },
  "authorized-dealer": {
    en: "Authorized Dealer",
    bn: "অনুমোদিত ডিলার",
  },
  "motorcycle-showroom": {
    en: "Motorcycle Showroom",
    bn: "মোটরসাইকেল শোরুম",
  },
  "bicycle-shop": {
    en: "Bicycle Shop",
    bn: "সাইকেল শপ",
  },
  "parts-shop": {
    en: "Parts Shop",
    bn: "পার্টস শপ",
  },
  "multi-category": {
    en: "Multi-category",
    bn: "মাল্টি-ক্যাটাগরি",
  },
};

function formatDate(value: string, isBn: boolean) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(isBn ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getCategoryIcon(category: ShopCategory) {
  switch (category) {
    case "car-showroom":
    case "authorized-dealer":
      return CarFront;
    case "motorcycle-showroom":
    case "bicycle-shop":
      return Bike;
    case "parts-shop":
      return Wrench;
    default:
      return Building2;
  }
}

function MultiCategoryShopProfilePage() {
  const { slug } = useParams();
  const { language } = useLanguage();
  const isBn = language === "bn";

  const shops = useShopStore((state) => state.shops);
  const inventoryReferences = useShopStore(
    (state) => state.inventoryReferences,
  );

  const shop = useMemo(
    () => shops.find((item) => item.slug === slug && item.status === "active"),
    [shops, slug],
  );

  const inventory = useMemo(
    () =>
      shop
        ? inventoryReferences.filter(
            (reference) => reference.shopId === shop.id,
          )
        : [],
    [inventoryReferences, shop],
  );

  const labels = {
    home: isBn ? "হোম" : "Home",
    shops: isBn ? "শপ" : "Shops",
    back: isBn ? "সকল মাল্টি-ক্যাটাগরি শপ" : "All Multi-category Shops",
    about: isBn ? "ব্যবসা সম্পর্কে" : "About Business",
    categories: isBn ? "ব্যবসার ক্যাটাগরি" : "Business Categories",
    brands: isBn ? "ব্র্যান্ডসমূহ" : "Brands",
    specialties: isBn ? "বিশেষত্ব" : "Specialties",
    information: isBn ? "শপের তথ্য" : "Shop Information",
    contact: isBn ? "যোগাযোগের তথ্য" : "Contact Information",
    inventory: isBn ? "ইনভেন্টরি" : "Inventory",
    inventoryText: isBn
      ? "এই ব্যবসার সঙ্গে সংযুক্ত পণ্যের রেফারেন্স।"
      : "Product references connected to this business.",
    totalReferences: isBn ? "ইনভেন্টরি রেফারেন্স" : "Inventory References",
    categoriesCount: isBn ? "ক্যাটাগরি" : "Categories",
    brandsCount: isBn ? "ব্র্যান্ড" : "Brands",
    verified: isBn ? "ভেরিফায়েড ব্যবসা" : "Verified Business",
    unverified: isBn ? "ভেরিফায়েড নয়" : "Not Verified",
    district: isBn ? "জেলা" : "District",
    city: isBn ? "শহর" : "City",
    area: isBn ? "এলাকা" : "Area",
    address: isBn ? "ঠিকানা" : "Address",
    website: isBn ? "ওয়েবসাইট" : "Website",
    email: isBn ? "ইমেইল" : "Email",
    phone: isBn ? "ফোন" : "Phone",
    whatsapp: isBn ? "হোয়াটসঅ্যাপ" : "WhatsApp",
    established: isBn ? "প্রতিষ্ঠিত" : "Established",
    updated: isBn ? "সর্বশেষ আপডেট" : "Last Updated",
    businessHours: isBn ? "ব্যবসার সময়সূচি" : "Business Hours",
    noContact: isBn
      ? "প্রকাশযোগ্য যোগাযোগের তথ্য দেওয়া হয়নি।"
      : "No public contact information is available.",
    noInventory: isBn
      ? "এখনো কোনো ইনভেন্টরি রেফারেন্স যুক্ত করা হয়নি।"
      : "No inventory references have been added yet.",
    noDescription: isBn
      ? "এই ব্যবসা সম্পর্কে বিস্তারিত তথ্য এখনো যোগ করা হয়নি।"
      : "Business description has not been added yet.",
    noBrands: isBn
      ? "এখনো কোনো ব্র্যান্ড যোগ করা হয়নি।"
      : "No brands have been added yet.",
    noSpecialties: isBn
      ? "বিশেষত্বের তথ্য দেওয়া হয়নি।"
      : "No specialties have been added.",
    itemId: isBn ? "আইটেম আইডি" : "Item ID",
    itemType: isBn ? "আইটেমের ধরন" : "Item Type",
    viewCategory: isBn ? "ক্যাটাগরি দেখুন" : "View Category",
    notFound: isBn ? "শপ পাওয়া যায়নি" : "Shop Not Found",
    notFoundText: isBn
      ? "এই শপটি পাওয়া যায়নি অথবা বর্তমানে প্রকাশিত নয়।"
      : "This shop could not be found or is not currently public.",
    browse: isBn ? "সকল শপ দেখুন" : "Browse Shops",
    closed: isBn ? "বন্ধ" : "Closed",
  };

  const getCategoryName = (category: ShopCategory) =>
    categoryLabels[category]?.[isBn ? "bn" : "en"] ?? category;

  const getItemTypeName = (type: string) => {
    const names: Record<string, { en: string; bn: string }> = {
      vehicle: { en: "Car", bn: "গাড়ি" },
      motorcycle: { en: "Motorcycle", bn: "মোটরসাইকেল" },
      bicycle: { en: "Bicycle", bn: "সাইকেল" },
      part: { en: "Parts", bn: "পার্টস" },
    };

    return names[type]?.[isBn ? "bn" : "en"] ?? type;
  };

  if (!shop) {
    return (
      <div className="min-h-screen bg-[var(--background)] px-4 py-20 text-[var(--text)]">
        <div className="mx-auto max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
          <Store size={45} className="mx-auto mb-4 text-[var(--muted)]" />

          <h1 className="text-2xl font-bold">{labels.notFound}</h1>

          <p className="mt-3 text-sm text-[var(--muted)]">
            {labels.notFoundText}
          </p>

          <Link
            to="/shops/multi-category"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)]"
          >
            {labels.browse}
          </Link>
        </div>
      </div>
    );
  }

  const location = [
    shop.location.area,
    shop.location.city,
    shop.location.district,
  ]
    .filter(Boolean)
    .join(", ");

  const publicContacts = [
    shop.contact.showPhone && shop.contact.phone
      ? {
          label: labels.phone,
          value: shop.contact.phone,
          icon: Phone,
          href: `tel:${shop.contact.phone}`,
        }
      : null,
    shop.contact.showWhatsApp && shop.contact.whatsapp
      ? {
          label: labels.whatsapp,
          value: shop.contact.whatsapp,
          icon: Phone,
          href: `https://wa.me/${shop.contact.whatsapp.replace(/\D/g, "")}`,
        }
      : null,
    shop.contact.showEmail && shop.contact.email
      ? {
          label: labels.email,
          value: shop.contact.email,
          icon: Mail,
          href: `mailto:${shop.contact.email}`,
        }
      : null,
  ].filter(
    (
      item,
    ): item is {
      label: string;
      value: string;
      icon: typeof Phone;
      href: string;
    } => item !== null,
  );

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text)]">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
        {/* BREADCRUMB */}
        <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
          <Link to="/" className="hover:text-[var(--accent)]">
            {labels.home}
          </Link>
          <span>/</span>
          <Link to="/shops" className="hover:text-[var(--accent)]">
            {labels.shops}
          </Link>
          <span>/</span>
          <Link
            to="/shops/multi-category"
            className="hover:text-[var(--accent)]"
          >
            {labels.back}
          </Link>
          <span>/</span>
          <span className="text-[var(--text)]">{shop.businessName}</span>
        </div>

        {/* BACK */}
        <Link
          to="/shops/multi-category"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--accent)]"
        >
          <ArrowLeft size={17} />
          {labels.back}
        </Link>

        {/* COVER */}
        <div className="relative mb-8 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="relative h-48 bg-[var(--surface-secondary)] sm:h-64">
            {shop.coverImage ? (
              <img
                src={shop.coverImage}
                alt={shop.businessName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-gradient-to-br from-[var(--surface-secondary)] to-[var(--border)]">
                <Building2
                  size={75}
                  className="text-[var(--muted)] opacity-40"
                />
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

            {shop.verified && (
              <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold text-emerald-700 shadow">
                <BadgeCheck size={15} />
                {labels.verified}
              </div>
            )}
          </div>

          <div className="relative px-5 pb-6 sm:px-8">
            <div className="-mt-14 mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-[var(--surface)] bg-[var(--surface)] shadow-lg">
              {shop.logo ? (
                <img
                  src={shop.logo}
                  alt={`${shop.businessName} logo`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Store size={40} className="text-[var(--muted)]" />
              )}
            </div>

            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  {shop.verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600">
                      <ShieldCheck size={14} />
                      {labels.verified}
                    </span>
                  ) : (
                    <span className="rounded-full bg-[var(--surface-secondary)] px-3 py-1 text-xs text-[var(--muted)]">
                      {labels.unverified}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl font-bold sm:text-3xl">
                  {shop.businessName}
                </h1>

                {location && (
                  <p className="mt-2 flex items-center gap-2 text-sm text-[var(--muted)]">
                    <MapPin size={16} />
                    {location}
                  </p>
                )}
              </div>

              {shop.contact.website && (
                <a
                  href={
                    shop.contact.website.startsWith("http")
                      ? shop.contact.website
                      : `https://${shop.contact.website}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-semibold hover:bg-[var(--surface-secondary)]"
                >
                  {labels.website}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={<Building2 size={19} />}
            label={labels.categoriesCount}
            value={shop.categories.length}
          />
          <StatCard
            icon={<Package size={19} />}
            label={labels.totalReferences}
            value={inventory.length}
          />
          <StatCard
            icon={<Store size={19} />}
            label={labels.brandsCount}
            value={shop.brands.length}
          />
          <StatCard
            icon={<BadgeCheck size={19} />}
            label={labels.verified}
            value={
              shop.verified ? (isBn ? "হ্যাঁ" : "Yes") : isBn ? "না" : "No"
            }
          />
        </div>

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <main className="min-w-0 space-y-6">
            {/* ABOUT */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <h2 className="mb-4 text-lg font-bold">{labels.about}</h2>

              <p className="whitespace-pre-line text-sm leading-7 text-[var(--muted)]">
                {shop.description || labels.noDescription}
              </p>
            </section>

            {/* CATEGORIES */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <h2 className="mb-4 text-lg font-bold">{labels.categories}</h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {shop.categories.map((category) => {
                  const CategoryIcon = getCategoryIcon(category);

                  return (
                    <div
                      key={category}
                      className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)]">
                        <CategoryIcon size={20} />
                      </div>

                      <span className="text-sm font-semibold">
                        {getCategoryName(category)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* BRANDS */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <h2 className="mb-4 text-lg font-bold">{labels.brands}</h2>

              {shop.brands.length ? (
                <div className="flex flex-wrap gap-2">
                  {shop.brands.map((brand) => (
                    <span
                      key={brand}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm font-medium"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--muted)]">{labels.noBrands}</p>
              )}
            </section>

            {/* SPECIALTIES */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <h2 className="mb-4 text-lg font-bold">{labels.specialties}</h2>

              {shop.specialties.length ? (
                <div className="flex flex-wrap gap-2">
                  {shop.specialties.map((specialty) => (
                    <span
                      key={specialty}
                      className="rounded-lg bg-[var(--surface-secondary)] px-3 py-2 text-sm"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--muted)]">
                  {labels.noSpecialties}
                </p>
              )}
            </section>

            {/* SHOP INFORMATION */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <h2 className="mb-5 text-lg font-bold">{labels.information}</h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoItem
                  label={labels.district}
                  value={shop.location.district}
                />
                <InfoItem label={labels.city} value={shop.location.city} />
                <InfoItem label={labels.area} value={shop.location.area} />
                <InfoItem
                  label={labels.address}
                  value={shop.location.address}
                />

                <InfoItem
                  label={labels.established}
                  value={formatDate(shop.createdAt, isBn)}
                />

                <InfoItem
                  label={labels.updated}
                  value={formatDate(shop.updatedAt, isBn)}
                />
              </div>

              {shop.businessHours && shop.businessHours.length > 0 && (
                <div className="mt-6 border-t border-[var(--border)] pt-5">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                    <Clock size={17} />
                    {labels.businessHours}
                  </h3>

                  <div className="space-y-2">
                    {shop.businessHours.map((hours) => (
                      <div
                        key={hours.day}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="text-[var(--muted)]">{hours.day}</span>

                        <span className="font-medium">
                          {hours.closed
                            ? labels.closed
                            : `${hours.open} - ${hours.close}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* INVENTORY REFERENCES */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">{labels.inventory}</h2>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {labels.inventoryText}
                  </p>
                </div>

                <span className="rounded-lg bg-[var(--surface-secondary)] px-3 py-2 text-sm font-semibold tabular-nums">
                  {inventory.length}
                </span>
              </div>

              {inventory.length === 0 ? (
                <div className="rounded-xl bg-[var(--surface-secondary)] px-4 py-10 text-center">
                  <Package
                    size={32}
                    className="mx-auto mb-3 text-[var(--muted)]"
                  />
                  <p className="text-sm text-[var(--muted)]">
                    {labels.noInventory}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {inventory.map((reference) => (
                    <div
                      key={reference.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border)] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="break-all text-sm font-semibold">
                          {reference.itemSlug}
                        </p>

                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {labels.itemId}: {reference.itemId}
                        </p>

                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {labels.itemType}:{" "}
                          {getItemTypeName(reference.itemType)}
                        </p>
                      </div>

                      <span className="w-fit shrink-0 rounded-lg bg-[var(--surface-secondary)] px-3 py-2 text-xs font-semibold">
                        {getCategoryName(reference.category)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </main>

          {/* SIDEBAR */}
          <aside className="min-w-0 self-start space-y-5">
            {/* CONTACT */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="mb-4 text-lg font-bold">{labels.contact}</h2>

              {publicContacts.length ? (
                <div className="space-y-3">
                  {publicContacts.map((contact) => {
                    const ContactIcon = contact.icon;

                    return (
                      <a
                        key={contact.label}
                        href={contact.href}
                        target={
                          contact.href.startsWith("https://")
                            ? "_blank"
                            : undefined
                        }
                        rel={
                          contact.href.startsWith("https://")
                            ? "noreferrer"
                            : undefined
                        }
                        className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-3 transition hover:bg-[var(--surface-secondary)]"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)]">
                          <ContactIcon size={18} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-[var(--muted)]">
                            {contact.label}
                          </p>
                          <p className="break-all text-sm font-semibold">
                            {contact.value}
                          </p>
                        </div>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl bg-[var(--surface-secondary)] p-4 text-center">
                  <ShieldCheck
                    size={26}
                    className="mx-auto mb-2 text-[var(--muted)]"
                  />
                  <p className="text-sm text-[var(--muted)]">
                    {labels.noContact}
                  </p>
                </div>
              )}

              {shop.contact.website && (
                <div className="mt-4 border-t border-[var(--border)] pt-4">
                  <p className="mb-2 text-xs text-[var(--muted)]">
                    {labels.website}
                  </p>

                  <a
                    href={
                      shop.contact.website.startsWith("http")
                        ? shop.contact.website
                        : `https://${shop.contact.website}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-sm font-medium text-[var(--accent)] hover:underline"
                  >
                    {shop.contact.website}
                  </a>
                </div>
              )}
            </section>

            {/* LOCATION */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="mb-3 text-lg font-bold">{labels.location}</h2>

              <div className="flex items-start gap-3">
                <MapPin
                  size={19}
                  className="mt-0.5 shrink-0 text-[var(--muted)]"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium">{location || "—"}</p>

                  {shop.location.address && (
                    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                      {shop.location.address}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* INVENTORY SUMMARY */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="mb-4 text-lg font-bold">{labels.inventory}</h2>

              <div className="space-y-3">
                <SummaryRow
                  label={labels.categoriesCount}
                  value={shop.categories.length}
                />
                <SummaryRow
                  label={labels.brandsCount}
                  value={shop.brands.length}
                />
                <SummaryRow
                  label={labels.totalReferences}
                  value={inventory.length}
                />
                <SummaryRow
                  label={labels.verified}
                  value={
                    shop.verified
                      ? isBn
                        ? "হ্যাঁ"
                        : "Yes"
                      : isBn
                        ? "না"
                        : "No"
                  }
                />
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--muted)]">
        {icon}
      </div>
      <p className="text-xl font-bold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-[var(--muted)]">{label}</p>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value?: string }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-xs text-[var(--muted)]">{label}</p>
      <p className="break-words text-sm font-medium">{value || "—"}</p>
    </div>
  );
}

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-[var(--muted)]">{label}</span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  );
}

export default MultiCategoryShopProfilePage;
