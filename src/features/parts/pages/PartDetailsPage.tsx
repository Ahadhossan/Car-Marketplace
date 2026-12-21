import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";

import { useLanguage } from "../../../i18n/useLanguage";
import { usePartStore } from "../store/partStore";

import type {
  PartCategory,
  PartCondition,
  PartProduct,
  PartVehicleType,
} from "../types/part.types";

function formatPrice(price: number, isBn: boolean) {
  return new Intl.NumberFormat(isBn ? "bn-BD" : "en-BD", {
    maximumFractionDigits: 0,
  }).format(price);
}

function formatLabel(value: string) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getLocalizedLabel(value: string, isBn: boolean): string {
  if (!isBn) return formatLabel(value);

  const labels: Record<string, string> = {
    car: "গাড়ি",
    motorcycle: "মোটরসাইকেল",
    bicycle: "সাইকেল",
    universal: "সর্বজনীন",

    new: "নতুন",
    used: "ব্যবহৃত",
    refurbished: "পুনর্নির্মিত",

    "engine-mechanical": "ইঞ্জিন ও মেকানিক্যাল",
    "electrical-electronics": "ইলেকট্রিক্যাল ও ইলেকট্রনিক্স",
    "exterior-body-parts": "এক্সটেরিয়র ও বডি পার্টস",
    "interior-comfort": "ইন্টেরিয়র ও কমফোর্ট",
    "wheels-tyres": "চাকা ও টায়ার",
    "brakes-suspension": "ব্রেক ও সাসপেনশন",
    "lubricants-care": "লুব্রিকেন্ট ও কেয়ার",
    "safety-accessories": "সেফটি অ্যাক্সেসরিজ",
    "body-exterior": "বডি ও এক্সটেরিয়র",
    "tyres-wheels-brakes": "টায়ার, চাকা ও ব্রেক",
    "helmets-riding-gear": "হেলমেট ও রাইডিং গিয়ার",
    "lubricants-accessories": "লুব্রিকেন্ট ও অ্যাক্সেসরিজ",
    "frames-forks": "ফ্রেম ও ফর্ক",
    "chains-gears-pedals": "চেইন, গিয়ার ও প্যাডেল",
    "brakes-wheels": "ব্রেক ও চাকা",
    "saddles-handlebars": "স্যাডল ও হ্যান্ডেলবার",
    "lights-safety": "লাইট ও সেফটি",
    "repair-tools-kits": "রিপেয়ার টুলস ও কিট",
    "tools-workshop-equipment": "টুলস ও ওয়ার্কশপ ইকুইপমেন্ট",
  };

  return labels[value] ?? formatLabel(value);
}

function ProductGallery({
  product,
  isBn,
}: {
  product: PartProduct;
  isBn: boolean;
}) {
  const images = product.images ?? [];

  const [selectedImage, setSelectedImage] = useState(images[0] ?? "");
  const [failedImages, setFailedImages] = useState<string[]>([]);

  useEffect(() => {
    setSelectedImage(product.images?.[0] ?? "");
    setFailedImages([]);
  }, [product.id, product.images]);

  const imageAvailable =
    Boolean(selectedImage) && !failedImages.includes(selectedImage);

  const handleImageError = (image: string) => {
    setFailedImages((current) =>
      current.includes(image) ? current : [...current, image],
    );
  };

  return (
    <div>
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
        {imageAvailable ? (
          <img
            src={selectedImage}
            alt={product.name}
            className="h-full w-full object-contain"
            onError={() => handleImageError(selectedImage)}
          />
        ) : (
          <div className="flex flex-col items-center gap-3 text-gray-400">
            <Package size={64} strokeWidth={1.2} />
            <span className="text-sm">
              {isBn ? "ছবি পাওয়া যায়নি" : "Image not available"}
            </span>
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {images.map((image, index) => {
            const failed = failedImages.includes(image);

            return (
              <button
                key={`${image}-${index}`}
                type="button"
                aria-label={
                  isBn ? `ছবি ${index + 1} দেখুন` : `View image ${index + 1}`
                }
                aria-pressed={selectedImage === image}
                onClick={() => setSelectedImage(image)}
                className={`h-20 w-20 overflow-hidden rounded-lg border-2 bg-gray-100 dark:bg-gray-800 ${
                  selectedImage === image
                    ? "border-[var(--accent)]"
                    : "border-transparent"
                }`}
              >
                {!failed ? (
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    loading="lazy"
                    onError={() => handleImageError(image)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Package className="mx-auto text-gray-400" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function PartDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { language } = useLanguage();

  const isBn = language === "bn";

  const product = usePartStore((state) =>
    state.products.find((item) => item.slug === slug),
  );

  const translations = {
    back: isBn ? "পার্টস ও অ্যাক্সেসরিজে ফিরে যান" : "Back to Parts",
    notFound: isBn ? "পণ্য পাওয়া যায়নি" : "Product Not Found",
    notFoundDesc: isBn
      ? "পণ্যটি মুছে ফেলা হয়েছে অথবা আর উপলব্ধ নেই।"
      : "This product may have been removed or is no longer available.",
    overview: isBn ? "পণ্যের বিবরণ" : "Product Overview",
    specifications: isBn ? "পণ্যের স্পেসিফিকেশন" : "Specifications",
    compatibility: isBn ? "যেসব গাড়িতে ব্যবহারযোগ্য" : "Vehicle Compatibility",
    seller: isBn ? "বিক্রেতার তথ্য" : "Seller Information",
    warranty: isBn ? "ওয়ারেন্টি" : "Warranty",
    available: isBn ? "স্টকে আছে" : "In Stock",
    outOfStock: isBn ? "স্টক শেষ" : "Out of Stock",
    discontinued: isBn ? "বিক্রি বন্ধ" : "Discontinued",
    unavailable: isBn ? "বর্তমানে উপলব্ধ নয়" : "Currently Unavailable",
    stock: isBn ? "স্টক পরিমাণ" : "Stock Quantity",
    units: isBn ? "টি" : "units",
    brand: isBn ? "ব্র্যান্ড" : "Brand",
    manufacturer: isBn ? "প্রস্তুতকারক" : "Manufacturer",
    condition: isBn ? "পণ্যের অবস্থা" : "Condition",
    category: isBn ? "ক্যাটাগরি" : "Category",
    sku: "SKU",
    location: isBn ? "অবস্থান" : "Location",
    verified: isBn ? "ভেরিফায়েড বিক্রেতা" : "Verified Seller",
    unverified: isBn ? "ভেরিফায়েড নয়" : "Not Verified",
    warrantyUnavailable: isBn ? "ওয়ারেন্টি নেই" : "No Warranty",
    warrantyAvailable: isBn ? "ওয়ারেন্টি উপলব্ধ" : "Warranty Available",
    negotiable: isBn ? "দাম আলোচনা সাপেক্ষে" : "Price Negotiable",
    fixedPrice: isBn ? "নির্ধারিত দাম" : "Fixed Price",
    universal: isBn ? "সর্বজনীন ব্যবহারযোগ্য" : "Universal Compatibility",
    years: isBn ? "মডেল বছর" : "Model Years",
    engine: isBn ? "ইঞ্জিন ক্যাপাসিটি" : "Engine Capacity",
    notes: isBn ? "বিশেষ নির্দেশনা" : "Compatibility Notes",
    brands: isBn ? "ব্র্যান্ডসমূহ" : "Brands",
    models: isBn ? "মডেলসমূহ" : "Models",
    sellerType: isBn ? "বিক্রেতার ধরন" : "Seller Type",
    shop: isBn ? "শপ" : "Shop",
    dealer: isBn ? "অনুমোদিত ডিলার" : "Authorized Dealer",
    individual: isBn ? "ব্যক্তিগত বিক্রেতা" : "Individual Seller",
    delivery: isBn ? "ডেলিভারি ও সংগ্রহ" : "Delivery & Collection",
    deliveryDesc: isBn
      ? "ডেলিভারি এবং সংগ্রহের ব্যবস্থা জানতে বিক্রেতার সঙ্গে যোগাযোগ করুন।"
      : "Contact the seller to discuss delivery and collection arrangements.",
  };

  if (!product) {
    return (
      <main className="min-h-[65vh] bg-gray-50 px-4 py-20 dark:bg-gray-950">
        <div className="mx-auto max-w-xl text-center">
          <Package className="mx-auto mb-5 h-16 w-16 text-gray-400" />

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {translations.notFound}
          </h1>

          <p className="mt-3 text-gray-500 dark:text-gray-400">
            {translations.notFoundDesc}
          </p>

          <Link
            to="/parts"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-3 font-semibold text-gray-900"
          >
            <ArrowLeft size={18} />
            {translations.back}
          </Link>
        </div>
      </main>
    );
  }

  const isAvailable =
    product.active && product.availability === "available" && product.stock > 0;

  const sellerTypeLabel =
    product.seller.sellerType === "shop"
      ? translations.shop
      : product.seller.sellerType === "authorized-dealer"
        ? translations.dealer
        : translations.individual;

  const availabilityLabel = !product.active
    ? translations.unavailable
    : product.availability === "discontinued"
      ? translations.discontinued
      : product.availability === "out-of-stock" || product.stock <= 0
        ? translations.outOfStock
        : translations.available;

  const compatibility = product.compatibility ?? [];

  return (
    <main className="min-h-screen bg-gray-50 pb-16 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <Link
          to="/parts"
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
        >
          <ArrowLeft size={17} />
          {translations.back}
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <ProductGallery product={product} isBn={isBn} />

          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {product.featured && (
                <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-gray-900">
                  {isBn ? "ফিচার্ড" : "Featured"}
                </span>
              )}

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isAvailable
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                }`}
              >
                {availabilityLabel}
              </span>
            </div>

            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {getLocalizedLabel(product.category, isBn)}
            </p>

            <h1 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
              {product.name}
            </h1>

            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
              {product.brand}
              {product.manufacturer ? ` · ${product.manufacturer}` : ""}
            </p>

            <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
              <div className="flex flex-wrap items-end gap-3">
                <span className="text-3xl font-bold text-gray-900 dark:text-white">
                  ৳{formatPrice(product.price, isBn)}
                </span>

                {product.originalPrice &&
                  product.originalPrice > product.price && (
                    <span className="pb-1 text-lg text-gray-400 line-through">
                      ৳{formatPrice(product.originalPrice, isBn)}
                    </span>
                  )}
              </div>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                {product.negotiable
                  ? translations.negotiable
                  : translations.fixedPrice}
              </p>

              <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4 text-sm dark:border-gray-800">
                {isAvailable ? (
                  <CheckCircle2 className="text-green-600" size={18} />
                ) : (
                  <Package className="text-red-500" size={18} />
                )}

                <span className="font-medium text-gray-700 dark:text-gray-200">
                  {availabilityLabel}
                </span>

                {isAvailable && (
                  <span className="ml-auto text-gray-500 dark:text-gray-400">
                    {translations.stock}: {formatPrice(product.stock, isBn)}{" "}
                    {translations.units}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <InfoItem label={translations.brand} value={product.brand} />

              <InfoItem
                label={translations.condition}
                value={getLocalizedLabel(
                  product.condition as PartCondition,
                  isBn,
                )}
              />

              <InfoItem
                label={translations.category}
                value={getLocalizedLabel(
                  product.category as PartCategory,
                  isBn,
                )}
              />

              {product.sku && (
                <InfoItem label={translations.sku} value={product.sku} />
              )}

              {product.manufacturer && (
                <InfoItem
                  label={translations.manufacturer}
                  value={product.manufacturer}
                />
              )}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-xl bg-white p-4 dark:bg-gray-900">
              <MapPin className="mt-0.5 shrink-0 text-gray-500" size={20} />

              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {translations.location}
                </p>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {[
                    product.location.area,
                    product.location.city,
                    product.location.district,
                  ]
                    .filter(Boolean)
                    .join(", ") || "—"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <section className="mt-12 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
            <Package size={21} />
            {translations.overview}
          </h2>

          <p className="mt-5 whitespace-pre-line text-sm leading-7 text-gray-600 dark:text-gray-300">
            {product.description}
          </p>
        </section>

        {product.specifications &&
          Object.keys(product.specifications).length > 0 && (
            <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
              <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
                <Wrench size={21} />
                {translations.specifications}
              </h2>

              <div className="mt-5 divide-y divide-gray-100 dark:divide-gray-800">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-2"
                  >
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      {getLocalizedLabel(key, isBn)}
                    </span>

                    <span className="text-sm text-gray-900 dark:text-white">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {translations.compatibility}
          </h2>

          {product.vehicleType === "universal" || compatibility.length === 0 ? (
            <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
              {translations.universal}
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {compatibility.map((item, index) => (
                <div
                  key={`${item.vehicleType}-${index}`}
                  className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800"
                >
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {getLocalizedLabel(
                      item.vehicleType as PartVehicleType,
                      isBn,
                    )}
                  </p>

                  {item.brands && item.brands.length > 0 && (
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                      <strong>{translations.brands}:</strong>{" "}
                      {item.brands.join(", ")}
                    </p>
                  )}

                  {item.models && item.models.length > 0 && (
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                      <strong>{translations.models}:</strong>{" "}
                      {item.models.join(", ")}
                    </p>
                  )}

                  {(item.yearFrom != null || item.yearTo != null) && (
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                      <strong>{translations.years}:</strong>{" "}
                      {item.yearFrom ?? "—"} – {item.yearTo ?? "—"}
                    </p>
                  )}

                  {item.engineCapacity && (
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                      <strong>{translations.engine}:</strong>{" "}
                      {item.engineCapacity}
                    </p>
                  )}

                  {item.notes && (
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                      {translations.notes}: {item.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
            <ShieldCheck size={21} />
            {translations.warranty}
          </h2>

          {product.warranty?.available ? (
            <div className="mt-4">
              <p className="font-semibold text-gray-900 dark:text-white">
                {product.warranty.duration || translations.warrantyAvailable}
              </p>

              {product.warranty.description && (
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  {product.warranty.description}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              {translations.warrantyUnavailable}
            </p>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {translations.seller}
          </h2>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">
                {product.seller.businessName || sellerTypeLabel}
              </p>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {translations.sellerType}: {sellerTypeLabel}
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold ${
                product.seller.verified
                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              <ShieldCheck size={15} />
              {product.seller.verified
                ? translations.verified
                : translations.unverified}
            </span>
          </div>
        </section>

        <section className="mt-6 flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
          <Truck className="mt-1 shrink-0 text-gray-500" size={24} />

          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">
              {translations.delivery}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
              {translations.deliveryDesc}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white p-4 dark:bg-gray-900">
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>

      <p className="mt-1 break-words text-sm font-semibold text-gray-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}
